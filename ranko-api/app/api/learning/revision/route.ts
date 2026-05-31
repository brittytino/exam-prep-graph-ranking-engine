import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/src/common/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request, ["student", "creator", "admin"]);
    
    // Mock SM2 Revision data
    const mockRevisionCards = [
      {
        id: "rev_1",
        question: "Who was the founder of the Chola Empire?",
        answer: "Vijayalaya Chola",
        topicName: "History of Tamil Nadu",
        difficulty: "medium",
        lastReviewedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        nextReviewDue: new Date().toISOString()
      },
      {
        id: "rev_2",
        question: "What is the SI unit of electrical resistance?",
        answer: "Ohm (Ω)",
        topicName: "General Science - Physics",
        difficulty: "easy",
        lastReviewedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        nextReviewDue: new Date().toISOString()
      },
      {
        id: "rev_3",
        question: "Article 370 of the Indian Constitution dealt with which state?",
        answer: "Jammu and Kashmir",
        topicName: "Indian Polity",
        difficulty: "hard",
        lastReviewedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        nextReviewDue: new Date().toISOString()
      }
    ];

    return NextResponse.json({
      success: true,
      data: {
        cards: mockRevisionCards,
        totalDue: 15,
        newCards: 5,
        streakDays: 4
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
