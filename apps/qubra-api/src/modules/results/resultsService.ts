// apps/qubra-api/src/modules/results/resultsService.ts
import { db } from '@/src/common/db';
import { publishQueueEvent } from '@/src/common/rabbitmq';

export async function listResults(filters: { examId?: string; district?: string; year?: number }) {
  // Build query dynamically
  const conditions = ["vr.status = 'VERIFIED'"];
  const params: any[] = [];
  
  if (filters.examId) {
    params.push(filters.examId);
    conditions.push(`vr.exam_id = $${params.length}`);
  }
  if (filters.district) {
    params.push(filters.district);
    conditions.push(`vr.district = $${params.length}`);
  }
  if (filters.year) {
    params.push(filters.year);
    conditions.push(`vr.year = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Use raw postgres.js without template tags for dynamic query, or just use template tags with conditional fragments
  const results = await db.unsafe(`
    SELECT vr.id, vr.exam_name as "examName", vr.post_name as "postName", 
           vr.district, vr.category, vr.score, vr.year, vr.testimonial,
           json_build_object('id', u.id, 'fullName', u.full_name, 'profilePictureUrl', u.profile_picture_url) as user
    FROM verified_results vr
    JOIN users u ON u.id = vr.user_id
    ${whereClause}
    ORDER BY vr.year DESC, vr.score DESC NULLS LAST
    LIMIT 50
  `, params);

  return { results };
}

export async function submitResult(userId: string, data: any) {
  const result = await db<{ id: string }[]>`
    INSERT INTO verified_results (
      user_id, exam_id, exam_name, post_name, district, category, score, year, testimonial, allow_public, status
    ) VALUES (
      ${userId}, ${data.examId ?? null}, ${data.examName}, ${data.postName ?? null}, ${data.district},
      ${data.category}, ${data.score ?? null}, ${data.year}, ${data.testimonial ?? null}, ${data.allowPublic}, 'PENDING'
    )
    RETURNING id
  `;
  const id = result[0]?.id;
  if (!id) throw new Error('Failed to insert result');
  return { id, message: 'Result submitted for verification' };
}

export async function verifyResult(resultId: string) {
  const [res] = await db<{ user_id: string }[]>`
    UPDATE verified_results
    SET status = 'VERIFIED', verified_at = NOW()
    WHERE id = ${resultId}
    RETURNING user_id
  `;

  if (!res) throw new Error('Result not found');

  // Trigger achievement evaluation
  await publishQueueEvent('achievement.evaluate', {
    userId: res.user_id,
    event: 'RESULT_VERIFIED'
  });

  return { success: true };
}
