// apps/qubra-api/src/modules/district/districtService.ts
import { db } from '@/src/common/db';

export async function getCutoffs(userId: string) {
  const [user] = await db<{ district: string | null; category: string | null }[]>`
    SELECT district, category FROM users WHERE id = ${userId} LIMIT 1
  `;
  if (!user) return { cutoffs: [] };

  const cutoffs = await db`
    SELECT dc.*, e.name_en as exam_name
    FROM district_cutoffs dc
    JOIN exams e ON e.id = dc.exam_id
    WHERE dc.district = ${user.district ?? 'Chennai'}
      AND dc.category = ${user.category ?? 'OC'}
    ORDER BY dc.year DESC
    LIMIT 10
  `;
  return { cutoffs };
}

export async function getDistrictLeaderboard(userId: string) {
  const [user] = await db<{ district: string | null }[]>`
    SELECT district FROM users WHERE id = ${userId} LIMIT 1
  `;
  if (!user?.district) return { entries: [] };

  const entries = await db`
    SELECT lp.*, u.full_name, u.profile_picture_url
    FROM leaderboard_profiles lp
    JOIN users u ON u.id = lp.user_id
    WHERE lp.district = ${user.district} AND lp.is_visible = true
    ORDER BY lp.weekly_score DESC
    LIMIT 100
  `;
  return { entries };
}

export async function hasPro(userId: string): Promise<boolean> {
  const [sub] = await db<{ id: string }[]>`
    SELECT id FROM subscriptions
    WHERE user_id = ${userId}
      AND status = 'active'
      AND expires_at > NOW()
    LIMIT 1
  `;
  return !!sub;
}

export async function getPredictor(userId: string) {
  const [user] = await db<{ district: string | null; category: string | null }[]>`
    SELECT district, category FROM users WHERE id = ${userId} LIMIT 1
  `;
  const district = user?.district ?? 'Chennai';
  const category = user?.category ?? 'OC';

  const [stats, cutoffs] = await Promise.all([
    db<{ avg_accuracy: number }[]>`
      SELECT COALESCE(AVG(accuracy::numeric), 0) as avg_accuracy
      FROM user_topic_stats
      WHERE user_id = ${userId}
    `,
    db<{ cutoff_score: number; total_marks: number }[]>`
      SELECT cutoff_score, total_marks FROM district_cutoffs
      WHERE district = ${district} AND category = ${category}
      ORDER BY year DESC LIMIT 5
    `,
  ]);

  const avgAccuracy = Number(stats[0]?.avg_accuracy ?? 0);
  const avgCutoffPct = cutoffs.length
    ? cutoffs.reduce((s, c) => s + (c.cutoff_score / c.total_marks * 100), 0) / cutoffs.length
    : 70;
  const probability = Math.min(100, Math.max(0,
    Math.round(((avgAccuracy - avgCutoffPct) / 30 + 0.5) * 100)
  ));

  return { probability, avgCutoff: avgCutoffPct, currentAccuracy: avgAccuracy, cutoffs };
}
