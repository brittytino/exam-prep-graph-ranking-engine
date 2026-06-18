import { NextRequest } from 'next/server';
import { handleError } from '@/src/common/http';
import { generateStudyPlan, getStudyPlan } from '@/src/modules/ai-features/aiService';

// GET /api/ai/study-plan  — fetch current plan
export async function GET(request: NextRequest) {
  try {
    return await getStudyPlan(request);
  } catch (e) {
    return handleError(e, 'Failed to fetch study plan');
  }
}

// POST /api/ai/study-plan/generate  — queue generation
export async function POST(request: NextRequest) {
  try {
    return await generateStudyPlan(request);
  } catch (e) {
    return handleError(e, 'Failed to queue study plan generation');
  }
}
