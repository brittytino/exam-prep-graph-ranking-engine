import { db } from "@/src/common/db";

export async function listExams() {
  return db`
    SELECT id, code, name_ta, name_en, sort_order
    FROM exams
    WHERE is_active = TRUE
    ORDER BY sort_order ASC
  `;
}

export async function getExamHierarchy(examId: string) {
  const subjects = await db`
    SELECT id, code, name_ta, name_en
    FROM subjects
    WHERE exam_id = ${examId} AND is_active = TRUE
    ORDER BY sort_order ASC
  `;

  for (const subject of subjects) {
    subject.topics = await db`
      SELECT id, code, name_ta, name_en
      FROM topics
      WHERE subject_id = ${subject.id} AND is_active = TRUE
      ORDER BY sort_order ASC
    `;
  }

  return subjects;
}

export async function getUserTargetExams(userId: string) {
  return db`
    SELECT e.id, e.code, e.name_ta, e.name_en
    FROM exams e
    JOIN user_target_exams ute ON ute.exam_id = e.id
    WHERE ute.user_id = ${userId}
    ORDER BY e.sort_order ASC
  `;
}
