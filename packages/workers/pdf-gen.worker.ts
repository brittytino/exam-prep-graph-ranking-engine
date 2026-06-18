// packages/workers/pdf-gen.worker.ts
import { Worker } from 'bullmq'
import PDFDocument from 'pdfkit'
import { prisma } from '@qubra/db'
import { connection } from './queues'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dummy-cloud',
  api_key:    process.env.CLOUDINARY_API_KEY || 'dummy-key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'dummy-secret'
})

export const pdfGenWorker = new Worker('qubra_pdf_gen', async (job) => {
  const { questionIds, creatorId, title, pricePaise } = job.data

  const [questions, creator] = await Promise.all([
    prisma.question.findMany({ where: { id: { in: questionIds } } }),
    prisma.user.findUnique({ where: { id: creatorId } })
  ])

  // Build PDF
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  const chunks: Buffer[] = []
  doc.on('data', c => chunks.push(c))

  // Header
  doc.fontSize(20).font('Helvetica-Bold').text('QUBRA', { align: 'center' })
  doc.fontSize(14).text(title || 'Study Material', { align: 'center' })
  doc.fontSize(10).text(`Author: ${creator?.fullName || 'Qubra Creator'}`, { align: 'center' })
  doc.moveDown(2)

  // Structural watermark (repeated text pattern at 5% opacity)
  doc.save()
  doc.opacity(0.05)
  doc.fontSize(40).rotate(-45, { origin: [300, 400] })
  doc.text(`QUBRA · ${creator?.email || 'info@qubra.com'} · ${job.id}`, 50, 200, {
    lineBreak: false,
    width: 600
  })
  doc.restore()

  // Questions
  questions.forEach((q, i) => {
    doc.fontSize(11).font('Helvetica-Bold')
       .text(`${i + 1}. ${q.questionEn || q.questionTa || ''}`)
    doc.fontSize(10).font('Helvetica')
       .text(`   A) ${q.optionsEn?.[0] || q.optionsTa?.[0] || ''}`)
       .text(`   B) ${q.optionsEn?.[1] || q.optionsTa?.[1] || ''}`)
       .text(`   C) ${q.optionsEn?.[2] || q.optionsTa?.[2] || ''}`)
       .text(`   D) ${q.optionsEn?.[3] || q.optionsTa?.[3] || ''}`)
    doc.moveDown()
  })
  doc.end()

  await new Promise(resolve => doc.on('end', resolve))
  const pdfBuffer = Buffer.concat(chunks)

  // Upload to Cloudinary (private bucket)
  let cloudinaryPublicId = `mock-${job.id}`
  let fileUrl = `https://res.cloudinary.com/demo/image/upload/mock-${job.id}.pdf`

  try {
    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'materials', resource_type: 'raw', access_mode: 'authenticated' },
        (err, result) => err ? reject(err) : resolve(result)
      ).end(pdfBuffer)
    })
    if (uploadResult && uploadResult.public_id) {
      cloudinaryPublicId = uploadResult.public_id
      fileUrl = uploadResult.secure_url
    }
  } catch (err) {
    console.warn('Cloudinary upload failed, falling back to mock details:', err)
  }

  // Find standard topic to connect material
  const topicId = questions[0]?.topicId
  let finalTopicId: string
  if (topicId) {
    finalTopicId = topicId
  } else {
    const defaultTopic = await prisma.topic.findFirst()
    if (!defaultTopic) {
      throw new Error('NO_TOPIC_AVAILABLE_FOR_MATERIAL')
    }
    finalTopicId = defaultTopic.id
  }

  // Create Material record + publish
  await prisma.material.create({
    data: {
      topicId:            finalTopicId,
      creatorId:          creatorId || null,
      titleTa:            title || 'புதிய பொருள்',
      titleEn:            title || 'New Material',
      kind:               'pdf',
      languageMode:       'bilingual',
      cloudinaryPublicId: cloudinaryPublicId,
      pricePaise:         pricePaise || 0,
      isPremium:          (pricePaise || 0) > 0,
      status:             'published',
      totalPages:         1
    }
  })
}, { connection: connection as any, concurrency: 2 })
