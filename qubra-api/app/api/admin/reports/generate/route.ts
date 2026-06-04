import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import { parseAsync } from 'json2csv';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    
    const body = await request.json();
    const { type, format } = body as { type: string, format: string };
    
    if (!type || !format) {
      return NextResponse.json({ error: "type and format are required" }, { status: 400 });
    }

    let data: any[] = [];
    
    // Fetch data based on type
    if (type === 'users' || type === 'User Report') {
      data = await db`SELECT id, email, full_name, role, created_at FROM users LIMIT 1000`;
    } else if (type === 'payments' || type === 'Revenue Export') {
      data = await db`SELECT id, user_id, amount_paise, status, created_at FROM transactions WHERE status = 'paid' LIMIT 1000`;
    } else if (type === 'tests') {
      data = await db`SELECT id, user_id, exam_id, score, status, created_at FROM test_sessions LIMIT 1000`;
    } else {
      // fallback dummy data
      data = [{ message: "No data available for this report type" }];
    }

    const filename = `qubra_${type}_report_${new Date().toISOString().split('T')[0]}`;

    if (format === 'csv') {
      const csv = await parseAsync(data);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${filename}.csv"`
        }
      });
    }

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Report');
      
      if (data.length > 0) {
        worksheet.columns = Object.keys(data[0]).map(key => ({ header: key, key }));
        worksheet.addRows(data);
      }
      
      const buffer = await workbook.xlsx.writeBuffer();
      
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}.xlsx"`
        }
      });
    }

    if (format === 'pdf') {
      const passThrough = new PassThrough();
      const doc = new PDFDocument({ margin: 30 });
      
      doc.pipe(passThrough);
      
      doc.fontSize(20).text(`Qubra ${type} Report`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`);
      doc.moveDown();
      
      if (data.length > 0) {
        const keys = Object.keys(data[0]);
        doc.fontSize(10);
        data.slice(0, 100).forEach(row => {
          const rowText = keys.map(k => `${k}: ${row[k]}`).join(' | ');
          doc.text(rowText);
        });
        if (data.length > 100) {
          doc.moveDown();
          doc.text(`... and ${data.length - 100} more rows truncated for PDF.`);
        }
      } else {
        doc.text("No data found.");
      }
      
      doc.end();

      // Convert stream to Buffer
      const chunks: Buffer[] = [];
      for await (const chunk of passThrough) {
        chunks.push(Buffer.from(chunk));
      }
      const buffer = Buffer.concat(chunks);
      
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${filename}.pdf"`
        }
      });
    }

    return NextResponse.json({ error: "Unsupported format" }, { status: 400 });

  } catch (error) {
    console.error("Report generation error", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
