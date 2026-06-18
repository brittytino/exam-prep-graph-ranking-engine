import { NextRequest } from "next/server";
import { requireSession } from "@/src/common/auth";
import { createDoubtPost, getDoubtPosts } from "@/src/modules/community/service";
import { fail, handleError, ok } from "@/src/common/http";

export async function GET(request: NextRequest) {
  try {
    const topicId = request.nextUrl.searchParams.get("topicId") || undefined;
    const posts = await getDoubtPosts(topicId);
    return ok({ posts });
  } catch (error) {
    return handleError(error, "Failed to fetch doubts");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await request.json();
    
    if (!body.title || !body.body) {
      return fail("Title and body are required", 400);
    }
    
    const post = await createDoubtPost(session.sub, body.title, body.body, body.topicId);
    return ok({ post });
  } catch (error) {
    return handleError(error, "Failed to create doubt post");
  }
}
