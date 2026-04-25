# 🎯 Ranko Onboarding - Complete Implementation Guide

## ✅ What's Working Now

### Backend (Next.js API)
- **Google OAuth profile pictures** automatically synced to Supabase
- **Public exams API** (`GET /api/exams`) returns all active exams
- **Auth callback** saves target exams and profile data
- **Dashboard redirect logic** sends users to onboarding if no exams selected

### Web (Next.js Frontend)
- **Login page** with magic link + Google OAuth
- **Onboarding page** (`/onboarding`) with responsive exam selector
- **Dashboard** displays profile picture in navbar and shows exam targets
- **Responsive design** optimized for desktop, tablet, and mobile

### Mobile (Flutter)
- **Exam selection page** fetches exams from API at runtime
- **Profile integration** shows user name and email
- **Error handling** with retry capability
- **Responsive UI** optimized for small screens

---

## 🚀 End-to-End Testing Flow

### Prerequisites
1. Ensure migrations are applied in Supabase:
   ```sql
   -- Check if these columns exist:
   SELECT column_name FROM information_schema.columns 
   WHERE table_name = 'users' AND column_name IN ('profile_picture_url', 'full_name', 'google_sub');
   ```

2. Start the dev server:
   ```bash
   npm run dev
   ```

### Test 1: Email Magic Link (Web)
1. Go to `http://localhost:3000/login`
2. Enter any email address
3. Check inbox for magic link
4. Click magic link → should redirect to `/auth/callback`
5. After auth → should redirect to `/onboarding`
6. Select an exam and click "Continue"
7. Should redirect to `/dashboard` with exam showing in navbar

### Test 2: Google OAuth (Web)
1. Go to `http://localhost:3000/login`
2. Click "Sign in with Google"
3. Complete Google auth flow
4. Should redirect to `/onboarding`
5. Select an exam and click "Continue"
6. Should show **profile picture in navbar** (top right)
7. Dashboard shows selected exam

### Test 3: Profile Picture Display (Web)
1. After Google auth, go to dashboard
2. **Navbar should show:**
   - User's Google profile picture (circular, 36px)
   - User's full name
   - Email address
   - Profile picture with border

### Test 4: Responsive Design (Web)
1. Open DevTools (F12)
2. Toggle device toolbar (mobile view)
3. Test on different screen sizes:
   - Mobile (375px): Single column layout
   - Tablet (768px): Responsive scaling
   - Desktop (1920px): Full width with padding

### Test 5: Flutter Mobile
1. Launch Flutter app
2. Login with credentials
3. ExamSelectionPage should load
4. Exams should appear (loaded from API)
5. Select an exam and tap "Continue"
6. Should navigate to home/dashboard

---

## 📁 Key Files Modified

### Backend
- `supabase/migrations/202604250005_add_profile_picture.sql` - DB schema
- `apps/api/app/api/exams/route.ts` - Public exam listing
- `apps/api/src/modules/auth/service.ts` - Google picture sync
- `apps/api/app/api/auth/me/route.ts` - Profile endpoint

### Web Frontend
- `apps/web/app/onboarding/page.tsx` - Exam selection UI
- `apps/web/app/dashboard/page.tsx` - Profile picture display
- `apps/web/app/(public)/auth/callback/page.tsx` - Auth flow

### Mobile Frontend
- `apps/mobile/lib/src/features/onboarding/exam_selection_page.dart` - Dynamic exam loading

---

## 🔐 Authentication Flow

```
User visits /login
    ↓
[Choose: Magic Link OR Google OAuth]
    ↓
Supabase Auth validates
    ↓
/auth/callback exchanges code
    ↓
syncSupabaseUser() stores profile + picture
    ↓
User redirected to /dashboard
    ↓
Check: Has target exams?
  NO  → Redirect to /onboarding
  YES → Show dashboard with exam cards & profile picture
```

---

## 🎨 Responsive Breakpoints

### Mobile (< 640px)
- Single column layout
- Full-width buttons
- Larger tap targets (48px minimum)
- Vertical stacking of profile picture + name

### Tablet (640px - 1024px)
- 2-column grid where appropriate
- Optimized spacing
- Readable font sizes

### Desktop (> 1024px)
- Multi-column layouts
- Max-width container (1280px)
- Hover effects on buttons

---

## 📊 Database Schema

### users table
```sql
id (uuid, PK)
email (text, unique)
full_name (text)
profile_picture_url (text) ← NEW
google_sub (text)
role (user_role enum)
is_active (boolean)
created_at (timestamptz)
updated_at (timestamptz)
```

### user_target_exams table
```sql
user_id (uuid, FK → users.id)
exam_id (uuid, FK → exams.id)
created_at (timestamptz)
```

### exams table
```sql
id (uuid, PK)
code (text, unique)
name_ta (text) - Tamil name
name_en (text) - English name
is_active (boolean)
sort_order (int)
```

---

## 🐛 Troubleshooting

### Issue: 404 on `/onboarding`
**Solution:** Rebuild with `npm run build` - new route might not be hot-reloaded

### Issue: Google picture not showing
**Solution:** 
- Check if `profile_picture_url` was saved: `SELECT profile_picture_url FROM users WHERE email='...';`
- Verify Google account has public profile picture
- URL format should be: `https://lh3.googleusercontent.com/a/{sub}?sz=200`

### Issue: Exams not loading on mobile
**Solution:**
- Verify `/api/exams` returns data: `curl http://localhost:3000/api/exams`
- Check Flutter ApiClient configuration (base URL)
- Look for network errors in Flutter console

### Issue: Build fails with ESLint errors
**Solution:** Ensure all unused imports are removed (prefix with `_` or delete)

---

## ✨ Next Steps (Future Enhancements)

1. **Profile page** - Allow users to update profile picture
2. **Multi-exam selection** - Let users select multiple target exams
3. **Exam change** - Allow changing target exam from dashboard
4. **Social sharing** - Share exam selection with friends
5. **Progress tracking** - Show per-exam progress in dashboard

---

## 📞 Support

For issues or questions about the implementation:
1. Check the server logs: `npm run dev`
2. Verify Supabase connection in `.env.local`
3. Ensure all migrations are applied
4. Clear browser cache (Ctrl+Shift+Delete)

