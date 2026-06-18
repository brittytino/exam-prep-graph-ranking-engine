import { db } from "@/src/common/db";
import { aiRouter } from "@qubra/ai/router";

export async function createDoubtPost(
  userId: string,
  title: string,
  body: string,
  topicId?: string
) {
  // Post doubt
  const post = await db.doubtPost.create({
    data: {
      userId,
      title,
      body,
      topicId,
      status: "OPEN",
    },
  });

  // Automatically trigger AI for an instant answer
  try {
    const prompt = `You are an expert TNPSC tutor. A student asked a doubt.
Title: ${title}
Details: ${body}

Provide a concise, highly accurate, and encouraging answer in Tanglish (Tamil + English).
End with a confidence score enclosed in brackets like [CONFIDENCE: 0.95].
If you are unsure, provide the best guess and use a lower score like [CONFIDENCE: 0.50].`;

    const aiResponse = await aiRouter.complete(prompt, "doubt_solving", userId);
    
    // Extract confidence score
    const confMatch = aiResponse.match(/\[CONFIDENCE:\s*([0-9.]+)\]/);
    const confidence = confMatch ? parseFloat(confMatch[1]) : 0.8;
    const cleanAnswer = aiResponse.replace(/\[CONFIDENCE:\s*([0-9.]+)\]/, "").trim();

    // If confidence is very low, we could escalate it, but we always save it
    await db.doubtPost.update({
      where: { id: post.id },
      data: {
        aiAnswer: cleanAnswer,
        aiConfidence: confidence,
        status: confidence >= 0.85 ? "ANSWERED" : "OPEN",
      },
    });
  } catch (e) {
    console.error("AI Doubt Solver failed", e);
  }

  return post;
}

export async function getDoubtPosts(topicId?: string) {
  return await db.doubtPost.findMany({
    where: topicId ? { topicId } : undefined,
    include: {
      user: { select: { fullName: true, profilePictureUrl: true } },
      _count: { select: { answers: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getDoubtPost(id: string) {
  return await db.doubtPost.findUnique({
    where: { id },
    include: {
      user: { select: { fullName: true, profilePictureUrl: true } },
      answers: {
        include: { user: { select: { fullName: true, profilePictureUrl: true } } },
        orderBy: [{ isAccepted: "desc" }, { upvotes: "desc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function addHumanAnswer(userId: string, doubtId: string, body: string) {
  const answer = await db.doubtAnswer.create({
    data: {
      userId,
      doubtId,
      body,
    },
  });

  await db.doubtPost.update({
    where: { id: doubtId },
    data: {
      answerCount: { increment: 1 },
      status: "ANSWERED",
    },
  });

  return answer;
}
