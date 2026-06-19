// apps/qubra-api/src/modules/achievements/achievementsService.ts
import { db } from '@/src/common/db';

const APP_URL = process.env['NEXT_PUBLIC_APP_URL'] ?? 'https://qubra.in';

export async function getMyAchievements(userId: string) {
  const [earned, all] = await Promise.all([
    db<{
      achievement_id: string; earned_at: string; share_card_url: string | null;
      key: string; title: string; title_ta: string | null; description: string;
      icon_emoji: string | null; qubit_reward: number;
    }[]>`
      SELECT ua.achievement_id, ua.earned_at, ua.share_card_url,
             a.key, a.title, a.title_ta, a.description, a.icon_emoji, a.qubit_reward
      FROM user_achievements ua
      JOIN achievements a ON a.id = ua.achievement_id
      WHERE ua.user_id = ${userId}
      ORDER BY ua.earned_at DESC
    `,
    db<{ id: string; key: string; title: string; title_ta: string | null; description: string; icon_emoji: string | null; qubit_reward: number; }[]>`
      SELECT id, key, title, title_ta, description, icon_emoji, qubit_reward
      FROM achievements
      WHERE is_secret = false
      ORDER BY qubit_reward DESC
    `,
  ]);

  const earnedIds = new Set(earned.map(e => e.achievement_id));
  return {
    earned: earned.map(e => ({ ...e, shareCardUrl: e.share_card_url, earnedAt: e.earned_at })),
    locked: all.filter(a => !earnedIds.has(a.id)),
  };
}

export async function getOrCreateShareUrl(userId: string, achievementId: string) {
  const [ua] = await db<{ share_card_url: string | null }[]>`
    SELECT share_card_url FROM user_achievements
    WHERE user_id = ${userId} AND achievement_id = ${achievementId}
    LIMIT 1
  `;

  if (!ua) throw new Error('Achievement not found or not earned');

  if (ua.share_card_url) return { shareCardUrl: ua.share_card_url };

  const shareUrl = `${APP_URL}/share/achievement/${achievementId}?user=${userId}`;
  await db`
    UPDATE user_achievements
    SET share_card_url = ${shareUrl}
    WHERE user_id = ${userId} AND achievement_id = ${achievementId}
  `;
  return { shareCardUrl: shareUrl };
}
