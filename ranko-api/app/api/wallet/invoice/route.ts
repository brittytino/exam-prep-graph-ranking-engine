import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import { db } from "@/src/common/db";
import PDFDocument from "pdfkit";
import { handleError } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const url = new URL(request.url);
    const transactionId = url.searchParams.get("transactionId");

    if (!transactionId) {
      return NextResponse.json({ error: "Missing transactionId" }, { status: 400 });
    }

    const txs = await db`
      SELECT t.*, u.full_name as user_name, u.email as user_email 
      FROM transactions t
      JOIN users u ON u.id = t.user_id
      WHERE t.id = ${transactionId} AND t.user_id = ${session.sub}
    ` as any[];

    const tx = txs[0];
    if (!tx) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Generate PDF using pdfkit
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      doc.on("data", chunk => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // PDF Content
      doc.fontSize(20).text("INVOICE", { align: "right" });
      doc.fontSize(10).text("Ranko EdTech", { align: "right" });
      doc.text("Chennai, Tamil Nadu, India", { align: "right" });
      doc.text("Email: support@ranko.com", { align: "right" });
      doc.moveDown();

      doc.fontSize(12).text(`Bill To:`, { underline: true });
      doc.fontSize(10).text(`Name: ${tx.user_name || 'N/A'}`);
      doc.text(`Email: ${tx.user_email}`);
      doc.text(`User ID: ${tx.user_id}`);
      doc.moveDown();

      doc.fontSize(12).text(`Transaction Details:`, { underline: true });
      doc.fontSize(10).text(`Invoice Number: INV-${tx.id.substring(0, 8).toUpperCase()}`);
      doc.text(`Date: ${new Date(tx.created_at).toLocaleString()}`);
      doc.text(`Payment Method: ${tx.payment_method || 'Online'}`);
      doc.text(`Transaction Status: ${tx.status.toUpperCase()}`);
      doc.text(`Order ID: ${tx.provider_order_id || 'N/A'}`);
      doc.moveDown(2);

      // Table Header
      const tableTop = doc.y;
      doc.font("Helvetica-Bold");
      doc.text("Item Type", 50, tableTop);
      doc.text("Description", 200, tableTop);
      doc.text("Amount (INR)", 400, tableTop, { width: 100, align: "right" });
      
      // Line
      doc.moveTo(50, doc.y + 5).lineTo(500, doc.y + 5).stroke();
      doc.moveDown();

      // Table Row
      const rowY = doc.y;
      doc.font("Helvetica");
      doc.text(tx.item_type.toUpperCase(), 50, rowY);
      doc.text(tx.item_id ? `ID: ${tx.item_id}` : "N/A", 200, rowY);
      doc.text(`Rs. ${(tx.amount_paise / 100).toFixed(2)}`, 400, rowY, { width: 100, align: "right" });
      
      // Line
      doc.moveTo(50, doc.y + 15).lineTo(500, doc.y + 15).stroke();
      doc.moveDown(2);

      // Total
      doc.font("Helvetica-Bold").fontSize(12);
      doc.text(`Total Paid: Rs. ${(tx.amount_paise / 100).toFixed(2)}`, { align: "right" });

      doc.end();
    });

    return new NextResponse(pdfBuffer as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${tx.id.substring(0, 8)}.pdf"`,
      },
    });
  } catch (error) {
    return handleError(error, "Failed to generate invoice");
  }
}
