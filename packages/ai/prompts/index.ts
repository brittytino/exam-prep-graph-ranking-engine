// packages/ai/prompts/index.ts — all AI prompts (return JSON only)

export const prompts = {

  extractQuestions: (ocrText: string) => `
You are a TNPSC exam question extractor for Tamil Nadu government exams.
From the OCR text below, extract every MCQ question.
Map each to a subject from: General Tamil, General English, General Studies,
General Science, Aptitude, Current Affairs.
Return ONLY a valid JSON array, no markdown, no preamble:
[{
  "textEn":"...", "textTa":"...",
  "optionA_en":"...", "optionA_ta":"...",
  "optionB_en":"...", "optionB_ta":"...",
  "optionC_en":"...", "optionC_ta":"...",
  "optionD_en":"...", "optionD_ta":"...",
  "correctAnswer":"A",
  "explanationEn":"100 words. Cite Samacheer Kalvi chapter if applicable.",
  "explanationTa":"அதே விளக்கம் தமிழில்",
  "subject":"General Studies", "topic":"Indian Polity",
  "difficulty":"Medium", "sourceYear":2023
}]
OCR TEXT:
${ocrText}
`,

  qualityScore: (q: any) => `
Score this TNPSC MCQ question on 5 dimensions (0–100 each).
1. grammar: Tamil and English correctness
2. factual: Is the marked correct answer actually correct?
3. optionDistinctiveness: Are the 4 options clearly different from each other?
4. explanation: Is the explanation accurate and helpful?
5. relevance: Is the question relevant to the tagged topic?
total = grammar*0.15 + factual*0.35 + optionDistinctiveness*0.2 + explanation*0.15 + relevance*0.15
Return ONLY JSON, no markdown:
{"total":87,"grammar":90,"factual":95,"optionDistinctiveness":85,"explanation":80,"relevance":88,
 "notes":"Specific improvement note if total < 80, else empty string"}
QUESTION: ${JSON.stringify(q)}
`,

  currentAffairsMCQ: (newsText: string) => `
Convert this Tamil Nadu news item into 3 TNPSC-style MCQ questions.
Each must test factual knowledge directly from the news.
Return ONLY a JSON array of 3 questions in the standard format shown below.
Make options plausible but one clearly correct. Mark difficulty Easy/Medium.
NEWS: ${newsText}
`,

  doubtSolver: (question: string, topic: string, lang: string) => `
You are Qubra's expert TNPSC tutor.
${lang === 'ta' ? 'Respond in simple Tamil (Unicode script, not transliteration).' : 'Respond in simple English.'}
Answer under 200 words. Cite Samacheer Kalvi if relevant.
End with: "📚 Syllabus topic: [topic name]"
Topic context: ${topic}
Student doubt: ${question}
`,

  studyPlan: (profile: any) => `
Create a personalised TNPSC study plan.
Student: ${JSON.stringify(profile)}
Generate day-by-day entries from today until exam date.
Sundays = REST or light revision only. Final 2 weeks = TEST and REVISE only.
Return ONLY a JSON array:
[{"date":"2025-01-01","taskType":"STUDY","taskTitle":"Indian Polity — Fundamental Rights",
  "topicSlug":"indian-polity","durationMins":60}]
taskType options: STUDY | REVISE | TEST | REST | CURRENT_AFFAIRS | FLASH_CHALLENGE
`,

  testDiagnosis: (attempt: any) => `
Analyse this TNPSC mock test attempt. Give a short diagnostic.
Return ONLY JSON:
{"weakTopics":["Polity","History"],"strongTopic":"Science",
 "diagnosis":"2-sentence summary","nextAction":"Specific study recommendation",
 "predictedImprovementDays":14}
ATTEMPT: ${JSON.stringify(attempt)}
`
}
