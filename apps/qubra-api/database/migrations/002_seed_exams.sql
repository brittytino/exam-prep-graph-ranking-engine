-- ═══════════════════════════════════════════════════
--  Qubra — Exam Seed Data (Tamil Nadu)
-- ═══════════════════════════════════════════════════

INSERT INTO exams (code, name_ta, name_en, sort_order, updated_at) VALUES
('tnpsc-g4', 'TNPSC தொகுதி IV & VAO', 'TNPSC Group IV & VAO', 1, CURRENT_TIMESTAMP),
('tnpsc-g2', 'TNPSC தொகுதி II & IIA', 'TNPSC Group II & IIA', 2, CURRENT_TIMESTAMP),
('tnpsc-g1', 'TNPSC தொகுதி I', 'TNPSC Group I', 3, CURRENT_TIMESTAMP),
('tnusrb-pc', 'TNUSRB காவலர் (PC)', 'TNUSRB Police Constable', 4, CURRENT_TIMESTAMP),
('tnusrb-si', 'TNUSRB சார்பு ஆய்வாளர் (SI)', 'TNUSRB Sub-Inspector', 5, CURRENT_TIMESTAMP),
('tntet', 'ஆசிரியர் தகுதித் தேர்வு (TET)', 'Tamil Nadu Teacher Eligibility Test', 6, CURRENT_TIMESTAMP),
('trb-poly', 'TRB பாலிடெக்னிக் விரிவுரையாளர்', 'TRB Polytechnic Lecturer', 7, CURRENT_TIMESTAMP),
('tneb-ae', 'TANGEDCO உதவிப் பொறியாளர்', 'TANGEDCO Assistant Engineer', 8, CURRENT_TIMESTAMP)
ON CONFLICT (code) DO UPDATE SET
    name_ta = EXCLUDED.name_ta,
    name_en = EXCLUDED.name_en,
    sort_order = EXCLUDED.sort_order,
    updated_at = CURRENT_TIMESTAMP;
