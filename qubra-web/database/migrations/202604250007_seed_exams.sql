-- Seed required Tamil Nadu & Banking exams into the dynamically generated exams table.
INSERT INTO exams (code, name_ta, name_en, sort_order)
VALUES 
  ('TNPSC', 'தமிழ்நாடு அரசுப் பணியாளர் தேர்வாணையம்', 'Tamil Nadu Public Service Commission', 1),
  ('TNPCB', 'தமிழ்நாடு மாசுக்கட்டுப்பாடு வாரியம்', 'Tamil Nadu Pollution Control Board', 2),
  ('TNUSRB', 'தமிழ்நாடு சீருடைப் பணியாளர் தேர்வு வாரியம்', 'Tamil Nadu Uniformed Services Recruitment Board', 3),
  ('TNTRB', 'தமிழ்நாடு ஆசிரியர் தேர்வு வாரியம்', 'Tamil Nadu Teachers Recruitment Board', 4),
  ('TNEB', 'தமிழ்நாடு மின்சார வாரியம்', 'Tamil Nadu Electricity Board', 5),
  ('TNFUSRC', 'தமிழ்நாடு வனச் சீருடைப் பணியாளர்கள் தேர்வுக் குழுமம்', 'Tamil Nadu Forest Uniformed Services Recruitment Committee', 6),
  ('TNSTC', 'தமிழ்நாடு அரசுப் போக்குவரத்து கழகம்', 'Tamil Nadu State Transport Corporation', 7),
  ('TNAU', 'தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழகம்', 'Tamil Nadu Agriculture University', 8),
  ('BANK_RRB', 'வங்கி மற்றும் ரயில்வே பணியாளர் தேர்வு வாரியம்', 'Banking & Railway Recruitment Board', 9)
ON CONFLICT (code) DO NOTHING;
