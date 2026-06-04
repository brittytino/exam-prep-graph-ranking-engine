import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";
import prisma from "@/src/common/prisma";

export async function GET(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const newsletters = await prisma.newsletter.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, newsletters });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSession(request, ["admin"]);
    const body = await request.json();
    
    if (!body.subject || !body.contentHtml) {
      return NextResponse.json({ success: false, error: "Subject and content required" }, { status: 400 });
    }

    const newsletter = await prisma.newsletter.create({
      data: {
        subject: body.subject,
        contentHtml: body.contentHtml,
        audience: body.audience || {},
        status: body.scheduledAt ? 'scheduled' : 'draft',
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
      }
    });

    return NextResponse.json({ success: true, newsletter });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: "Failed to create newsletter" }, { status: 500 });
  }
}
