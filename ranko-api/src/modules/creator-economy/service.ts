import { db } from "@/src/common/db";

export async function applyAsCreator(userId: string, bio: string) {
  return db`
    INSERT INTO creators (user_id, status, bio)
    VALUES (${userId}, 'pending', ${bio})
    ON CONFLICT (user_id) DO UPDATE SET
      bio = EXCLUDED.bio,
      status = 'pending',
      updated_at = NOW()
    RETURNING *
  `;
}

export async function getCreatorStatus(userId: string) {
  const [creator] = await db`SELECT * FROM creators WHERE user_id = ${userId}`;
  return creator || null;
}

export async function listCreatorSubmissions(userId: string) {
  const creator = await getCreatorStatus(userId);
  if (!creator) return [];
  return db`
    SELECT * FROM creator_submissions 
    WHERE creator_id = ${creator.id} 
    ORDER BY created_at DESC
  `;
}

export async function submitCreatorMaterial(data: { userId: string } & any) {
  const creator = await getCreatorStatus(data.userId);
  if (!creator || creator.status !== 'verified') throw new Error("Only verified creators can submit materials");

  return db`
    INSERT INTO creator_submissions (
      creator_id, topic_id, title_ta, title_en, kind, cloudinary_public_id, language_mode, price_paise, is_premium, status
    ) VALUES (
      ${creator.id}, ${data.topicId}, ${data.titleTa}, ${data.titleEn}, ${data.kind}, 
      ${data.cloudinaryPublicId}, ${data.languageMode}, ${data.pricePaise || 0}, ${data.isPremium || false}, 'review'
    )
    RETURNING *
  `;
}

export async function getCreatorEarnings(userId: string) {
  const earnings = await db`
    SELECT 
      SUM(gross_amount_paise) as total_gross,
      SUM(creator_amount_paise) as total_earnings,
      COUNT(id) as total_sales
    FROM creator_earnings
    WHERE creator_user_id = ${userId}
  `;

  const recentSales = await db`
    SELECT ce.*, m.title_ta as material_title, u.full_name as buyer_name
    FROM creator_earnings ce
    JOIN materials m ON m.id = ce.material_id
    JOIN transactions t ON t.id = ce.purchase_id
    JOIN users u ON u.id = t.user_id
    WHERE ce.creator_user_id = ${userId}
    ORDER BY ce.created_at DESC
    LIMIT 20
  `;

  return {
    summary: earnings[0],
    recentSales
  };
}

export async function requestWithdrawal(userId: string, amountPaise: number) {
  const { summary } = await getCreatorEarnings(userId);
  const totalEarned = Number(summary.total_earnings || 0);
  
  const [alreadyWithdrawn] = await db`
    SELECT SUM(amount_paise) as total 
    FROM creator_withdrawals 
    WHERE creator_user_id = ${userId} AND status IN ('requested', 'approved', 'processing', 'paid')
  `;
  const totalWithdrawn = Number(alreadyWithdrawn?.total || 0);
  
  const balance = totalEarned - totalWithdrawn;

  if (amountPaise > balance) throw new Error("Insufficient balance");
  if (amountPaise < 10000) throw new Error("Minimum withdrawal amount is ₹100 (10000 paise)");

  return db`
    INSERT INTO creator_withdrawals (creator_user_id, amount_paise, status)
    VALUES (${userId}, ${amountPaise}, 'requested')
    RETURNING *
  `;
}

export async function listCreatorsForAdmin() {
  return db`
    SELECT c.*, u.email, u.full_name, u.profile_picture_url
    FROM creators c
    JOIN users u ON u.id = c.user_id
    ORDER BY c.created_at DESC
  `;
}

export async function updateCreatorStatusForAdmin(data: { creatorId: string, status: string, adminUserId: string }) {
  return db`
    UPDATE creators
    SET 
      status = ${data.status},
      verified_at = CASE WHEN ${data.status} = 'verified' THEN NOW() ELSE verified_at END,
      verified_by = CASE WHEN ${data.status} = 'verified' THEN ${data.adminUserId}::UUID ELSE verified_by END,
      updated_at = NOW()
    WHERE id = ${data.creatorId}
    RETURNING *
  `;
}

export async function listPendingCreatorSubmissions() {
  return db`
    SELECT cs.*, u.full_name as creator_name, u.email as creator_email
    FROM creator_submissions cs
    JOIN creators c ON c.id = cs.creator_id
    JOIN users u ON u.id = c.user_id
    WHERE cs.status = 'review'
    ORDER BY cs.created_at ASC
  `;
}

export async function approveCreatorSubmission(data: { submissionId: string, adminUserId: string, reviewNotes?: string }) {
  return db.begin(async sql => {
    const [submission] = await sql`
      SELECT * FROM creator_submissions WHERE id = ${data.submissionId}
    `;
    if (!submission) throw new Error("Submission not found");
    if (submission.status !== 'review') throw new Error("Submission not in review status");

    // 1. Create the actual material
    const [material] = await sql`
      INSERT INTO materials (
        topic_id, creator_id, title_ta, title_en, kind, language_mode, 
        cloudinary_public_id, price_paise, is_premium, status, published_at
      ) VALUES (
        ${submission.topic_id}, ${submission.creator_id}, ${submission.title_ta}, ${submission.title_en}, 
        ${submission.kind}, ${submission.language_mode}, ${submission.cloudinary_public_id}, 
        ${submission.price_paise}, ${submission.is_premium}, 'published', NOW()
      )
      RETURNING id
    `;

    // 2. Update submission status
    await sql`
      UPDATE creator_submissions
      SET 
        status = 'published',
        reviewed_by = ${data.adminUserId},
        reviewed_at = NOW(),
        review_notes = ${data.reviewNotes || null},
        published_material_id = ${material.id},
        updated_at = NOW()
      WHERE id = ${data.submissionId}
    `;

    return material;
  });
}
