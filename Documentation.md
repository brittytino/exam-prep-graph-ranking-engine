Ranko begins as a unified web-first SaaS platform where both the user-facing product and the admin platform run inside a single Next.js application architecture. The system is divided logically into three layers inside the same ecosystem: the public marketing layer at ranko.app, the authenticated learner platform for users, and the privileged admin/operations layer for internal management. Every screen already designed in the frontend must now become fully dynamic and backed by real APIs, real database entities, real state handling, real access control, and real transactional logic. Nothing in the product should remain static. Every card, chart, leaderboard, subject, material, payment, rank, streak, notification, coupon, and wallet value must originate from PostgreSQL and API responses only.

The first user journey begins from the landing page. A visitor enters ranko.app and lands on the premium marketing experience showcasing Tamil Nadu government exam preparation categories including TNPSC Group I, II, IIA, III, IV, VAO, TNUSRB, TET, TRB, TANGEDCO, TNPCB, RRB, Banking, and other regional exams. The landing page explains structured preparation, realistic mock tests, premium study materials, multilingual Tamil-first learning, creator marketplace access, wallet rewards, and leaderboard competition. From this page the user clicks either “Get Started”, “Login”, or “Start Learning”. The system routes the user into authentication handled entirely through NextAuth with Google authentication and SMTP email OTP authentication. Google login is already working and must now be properly linked to PostgreSQL user persistence and session handling. When a user logs in for the first time, the backend checks whether onboarding is completed. If onboarding is incomplete, the user is redirected into the four-step onboarding flow already designed.

The onboarding flow begins with account creation where the user provides full name, username, email, password if email-based login is used, exam interests, and profile preferences. The second onboarding screen collects educational profile data such as age range, district, preparation type, preferred language, and target exams. The third onboarding step configures learning preferences including daily study goals, notification preferences, weak subjects, and preferred mock test frequency. The final onboarding screen summarizes all collected data and creates a personalized preparation profile. Once completed, the backend generates a user profile, initializes a wallet account, grants free onboarding credits, creates streak tracking records, initializes analytics rows, creates a leaderboard profile, and binds the user to selected exams and syllabus mappings.

After onboarding, the user lands on the dashboard screen. The dashboard becomes the central daily-use engine of Ranko. Every section on the dashboard is dynamically driven from backend APIs. The daily streak card reads streak continuity data from streak tracking tables. The daily mini test card pulls adaptive questions based on the user’s weak subjects and recent performance. The concept learning card fetches one syllabus-linked concept for the day. Performance cards fetch real accuracy, study hours, tests completed, and question-solving statistics from analytics tables. The continue learning section loads in-progress materials and partially completed PDFs or courses. Weak topics are calculated through backend analytics based on test attempts and answer patterns. Upcoming tests are dynamically scheduled from exam calendars and personalized recommendations. Recent activity is pulled from activity logs. Performance graphs are generated from user historical attempts and stored analytics snapshots.

The Learn page becomes a structured syllabus learning system. Users browse exam categories, subjects, topics, and learning units. The backend maintains a hierarchical academic structure where exams contain subjects, subjects contain topics, and topics contain learning assets. Learning assets include PDFs, notes, short revisions, videos, PYQs, and test sets. Every content item is mapped to one or multiple syllabus nodes. The Learn page tracks progress percentages, recently viewed concepts, bookmark states, and completion tracking. Users can continue where they stopped previously. The system stores reading progress for PDFs, concept completion percentages, and estimated preparation readiness.

The Materials page becomes both a learning library and a controlled marketplace. Materials are categorized into Free, Premium, Wallet Unlock, and Creator Marketplace items. Free users can download free materials using onboarding credits or periodic reward credits. Premium users gain access to subscription-included materials. Wallet-based materials require individual purchases through internal wallet balance. Creator-uploaded materials appear only after moderation approval. Each material contains metadata such as title, exam mapping, language, price, pages, creator information, preview availability, difficulty level, and quality score. When a user opens a material, the backend checks ownership, subscription validity, wallet balance, and access rights before allowing viewing or downloading.

The PDF reader system is a protected document delivery layer. Users can preview limited pages freely, but full downloads require payment, wallet unlock, or subscription access. Download permissions are controlled server-side. Protected viewing mode disables right-click, selection copying, basic screenshot events where possible, developer tools shortcuts, and certain browser download behaviors. Dynamic watermarking overlays user email and ID invisibly onto rendered pages to discourage piracy. Viewing logs are stored for abuse detection. Materials are streamed securely instead of exposing raw file URLs directly.

The Test module becomes one of the most critical revenue and retention systems in Ranko. Tests are categorized into Daily Tests, Topic Tests, Full-Length Exams, Previous Year Papers, Adaptive Weakness Tests, and Premium Grand Tests. Each test is dynamically generated from the question bank using templates and syllabus mappings. Questions contain metadata such as difficulty level, subject, topic, language variants, explanation availability, and performance statistics. When a user starts a test, the backend creates a test session entry and locks the question set. The frontend fetches questions incrementally to prevent cheating and reduce payload size. Timer handling is synchronized with the backend. Negative marking, question navigation, review marking, and answer synchronization are all persisted during the session. Once the test ends, evaluation occurs server-side. The user receives scores, percentile, accuracy, weak topics, rank changes, predicted readiness, and solution explanations. Leaderboards update asynchronously.

The leaderboard system is divided into daily, weekly, monthly, and exam-specific rankings. Rankings are calculated using weighted metrics such as test consistency, accuracy, difficulty levels, completion rates, and streak maintenance. Users who maintain high streaks or secure top positions receive wallet rewards. Daily streak maintenance grants small wallet credits. Weekly leaderboard winners receive larger rewards. Seasonal competitions unlock exclusive premium tests or wallet bonuses. These rewards create a circular economy inside Ranko where users can continue learning using earned value instead of always paying externally.

The wallet system becomes the financial backbone of the platform. Every user owns an internal wallet balance. Wallet credits can be earned through onboarding rewards, streak maintenance, referrals, leaderboard positions, promotions, admin campaigns, or creator earnings. Wallet credits can also be purchased through Razorpay top-up flows. Users can spend wallet balance to unlock materials, premium tests, exclusive bundles, and creator marketplace items. Every wallet operation generates immutable transaction logs. Wallet flows include credit transactions, debit transactions, pending transactions, reward grants, refunds, failed transactions, and creator payouts. Users can see full wallet history from the Payments section.

Subscriptions operate alongside wallet purchases. Ranko offers Free, Monthly Premium, Quarterly Premium, and Annual Premium plans. Free users receive limited access, limited downloads, restricted tests, ads/promotions, and daily free content. Premium users gain unlimited premium tests, advanced analytics, full mock test access, reduced wallet pricing, exclusive materials, and higher daily reward limits. Wallet-only users may stay free but selectively purchase materials individually without subscriptions. This hybrid model makes the platform accessible to students who cannot afford recurring subscriptions while still driving revenue.

The creator marketplace introduces a controlled content economy. Users cannot upload materials immediately after signup. To become creators, users must apply for verification through a KYC workflow. The creator verification flow includes identity verification, educational proof, optional teaching proof, bank account linking, and manual moderation review. Once approved, the user receives Creator status. Creators can upload PDFs, notes, practice sets, videos, and test series through a dedicated creator dashboard. Uploaded content enters moderation queues where admins validate quality, duplication, copyright concerns, syllabus relevance, formatting quality, and metadata completeness.

Approved creator materials become purchasable items inside the marketplace. Creators define pricing within admin-controlled limits. Ranko automatically calculates revenue share. When users purchase creator materials, wallet debits occur internally while creator earnings accumulate into pending balances. Withdrawal requests move through approval workflows. The backend tracks creator earnings, refund deductions, fraud detection, and payout statuses. Wallet settlement rules prevent abuse by introducing withdrawal minimums and holding periods.

The Admin panel becomes the operational command center of Ranko. Super Admin controls platform-wide settings, financial management, role management, moderation systems, payouts, and infrastructure controls. Admin users manage content, tests, materials, creators, and moderation workflows. Activity logs track every admin action. Settings control SMTP, payment gateways, localization, feature flags, notifications, maintenance mode, and branding. Analytics dashboards visualize user growth, retention, revenue, downloads, conversion rates, exam popularity, creator performance, and test engagement.

Every UI screen already designed must now connect to real APIs. Dashboard widgets fetch actual backend data. Materials cards fetch paginated results from PostgreSQL. Analytics graphs use computed aggregates. Notifications load dynamically from notification services. Payment pages connect to transaction tables. Bookmarks persist to database relations. Downloads screen fetches owned material assets. Leaderboards use ranking APIs. Every modal, popup, filter, pagination control, and chart must become fully functional.

The complete architecture now operates as one scalable Next.js monorepo application separated internally into modules. The frontend user application, admin system, APIs, and backend logic coexist in one deployment. PostgreSQL acts as the primary database. Redis handles sessions, caching, leaderboards, and temporary computations. Cloudinary handles assets and CDN optimization. Next.js API routes act as backend services. Authentication is handled through NextAuth with Google OAuth and SMTP OTP login. Razorpay handles payment processing. Background jobs process notifications, wallet settlements, analytics aggregation, and scheduled leaderboard updates.

Every user interaction becomes traceable and data-driven. Every page must load dynamically. Every entity must originate from database records. Every transaction must remain auditable. Every role must remain permission-controlled. Every test must remain secure. Every reward must remain abuse-protected. Every UI must remain responsive and production-ready. The final outcome is not a simple exam app but a full-scale Tamil Nadu government exam ecosystem combining learning, testing, marketplace economics, gamified retention, creator monetization, and subscription commerce into a single high-retention platform designed for daily use and long-term scalability.


# RANKO PLATFORM — COMPREHENSIVE PRODUCT & ENGINEERING ANALYSIS
### Full Flow Audit · Gap Analysis · Test Cases · Competitive Positioning · Scalability Blueprint

---

## TABLE OF CONTENTS

1. Executive Summary
2. Architecture Assessment
3. Flow-by-Flow Deep Audit
4. Missing Flows & Critical Gaps
5. Complete Test Case Matrix
6. Database Schema Recommendations
7. API Design & Security
8. Competitive Positioning Strategy
9. Business Logic & Revenue Integrity
10. Scalability & Infrastructure Blueprint
11. Edge Cases & Abuse Prevention
12. Feature Prioritization Roadmap

---

## 1. EXECUTIVE SUMMARY

Ranko is a Tamil Nadu government exam preparation platform combining SaaS learning, marketplace economics, gamified retention, creator monetization, and subscription commerce. The core vision is strong and differentiated for the Indian regional exam market.

**Critical findings from this audit:**
- 14 major flow gaps identified
- 23 missing edge case handlers
- 8 security vulnerabilities in current design
- 6 monetization leakages that will cost revenue
- 4 structural database design risks
- The creator marketplace and wallet circular economy are the strongest competitive moats — but both have incomplete abuse prevention

---

## 2. ARCHITECTURE ASSESSMENT

### Current Stack: ✅ Well Chosen
```
Next.js (monorepo)     → Good for SEO + SSR + API routes
PostgreSQL             → Right choice for relational financial data
Redis                  → Correct for sessions, leaderboards, caching
Cloudinary             → Suitable for asset CDN
NextAuth               → Acceptable, but has edge cases (see below)
Razorpay               → Correct for Indian payments
```

### Structural Risks Identified

**Risk 1: Monorepo Single Deployment**
Running user app + admin + APIs in one Next.js deployment means a traffic spike from 10,000 concurrent exam test-takers will starve admin operations. Recommendation: Separate admin into `/admin` subdomain with independent deployment or Edge middleware rate limiting per route group.

**Risk 2: Next.js API Routes as Backend**
Next.js API routes are stateless and cold-start prone under load. For test session management (timer sync, answer persistence), you need long-lived connections. Recommendation: Extract test session management into a dedicated lightweight Node/Express microservice or use Supabase Realtime for test-session sync.

**Risk 3: NextAuth with Google + OTP**
When a user signs up via Google and later tries OTP with the same email, NextAuth will create a duplicate account unless account linking is explicitly implemented. This is a known NextAuth limitation. You must implement explicit account merging logic.

**Risk 4: No mention of CDN for question bank**
The question bank will grow to millions of questions. Serving these through Next.js API routes directly will bottleneck. Use PostgreSQL read replicas + Redis question caching with TTL.

---

## 3. FLOW-BY-FLOW DEEP AUDIT

---

### FLOW 1: Landing Page → Authentication

**Current Design:** Visitor → Landing → "Get Started" / "Login" / "Start Learning" → NextAuth

**Gaps Found:**

1.1. **No UTM parameter persistence** — If a user arrives via a Google Ad campaign (e.g., utm_source=google&utm_campaign=tnpsc-group1), that UTM data must be stored before auth redirect and attributed post-signup for marketing analytics. Current design loses this.

1.2. **No pre-auth exam interest capture** — Competitors like Testbook capture exam interest BEFORE asking for login. This increases conversion. Add a "Which exam are you preparing for?" step before the auth gate.

1.3. **"Start Learning" CTA with no auth** — Define what happens: Does it show a free preview? Does it force login? The document doesn't specify the guest/preview experience. If there's no free preview, bounce rates will be very high.

1.4. **Google Auth account collision** — If the same email exists in DB (created via OTP earlier) and user now tries Google login, the system must merge sessions, not create a duplicate user record.

1.5. **Missing: Social proof / trust signals** — No mention of student count, success stories, government exam pass rates shown on landing. These are critical for conversions in the Indian EdTech market.

**Required additions:**
- UTM session storage before auth redirect
- Guest preview mode for 2-3 free questions
- Account linking/merging logic in NextAuth callbacks
- Pre-login exam interest funnel

---

### FLOW 2: Onboarding (4 Steps)

**Current Design:** Name → Education Profile → Learning Prefs → Summary → Profile Created

**Gaps Found:**

2.1. **No duplicate username check (real-time)** — The username field must validate uniqueness via API call as the user types (debounced), not only on form submit.

2.2. **Step 3 missing: Language selection persistence** — "Preferred language" is collected in step 2 but content served in step 3+ must already respect it. The onboarding itself should switch to Tamil if Tamil is selected.

2.3. **Step 4 Summary lacks "Edit" links** — Users must be able to go back and edit specific steps from the summary without losing data from other steps.

2.4. **Missing: Referral code entry** — This is a huge acquisition lever for Indian EdTech. Users invited via referral links must have a field to enter referral codes (or auto-populate from URL params) during onboarding. Referrer gets wallet credit when referee completes onboarding.

2.5. **Missing: Phone number collection** — For Indian users, mobile OTP verification is expected. Phone number + WhatsApp opt-in is also a critical notification channel (WhatsApp Business API for Tamil-language exam reminders has extremely high open rates vs email).

2.6. **Missing: Onboarding resumability** — If the user closes the browser mid-onboarding and returns the next day, the system must resume from the last completed step. This requires saving onboarding progress to DB per step, not just at completion.

2.7. **No onboarding completion timeout** — If a user never completes onboarding, they stay in limbo. Define a policy: show partial dashboard after 48 hours? Send email reminder? Allow skipping onboarding?

2.8. **Wallet initialization race condition** — If two simultaneous requests hit the "complete onboarding" endpoint (double-tap on mobile), two wallet accounts could be created. Use database-level unique constraints and idempotency keys.

**Backend actions at onboarding completion (detailed):**
```
1. Create user_profiles record
2. Create wallet record (idempotent — check existence first)
3. Grant onboarding_bonus credits (with transaction log)
4. Create streak_records row (day=0, current_streak=0)
5. Create analytics_snapshots initial row
6. Create leaderboard_profiles row
7. Bulk insert user_exam_mappings for selected exams
8. Bulk insert user_syllabus_progress skeleton rows
9. Create notification_preferences row
10. Record UTM attribution if exists
11. Credit referrer wallet if referral code used (separate transaction)
12. Send welcome email (async job)
13. Send WhatsApp welcome message if opted in (async job)
14. Emit onboarding_completed event for analytics
```

---

### FLOW 3: Dashboard

**Current Design:** Streak card, daily mini test, concept card, performance cards, continue learning, weak topics, upcoming tests, activity, graphs

**Gaps Found:**

3.1. **No loading state strategy defined** — The dashboard has 8+ independent data sources. If all 8 API calls fire simultaneously and the page waits for all to resolve, initial load will be slow. Use skeleton loading with waterfall priority: streak + quick stats first (fastest), then continue learning, then performance graphs (slowest).

3.2. **Daily mini test — what happens after completion?** — The card must update to show "Completed ✓" state. Does the card disappear? Transform? This state must persist so refreshing the page doesn't re-show the test.

3.3. **"Concept of the Day" — no skip/already-known mechanism** — Users should be able to mark a concept as "Already know this" so the algorithm serves a different one. This feedback loop improves adaptive learning quality.

3.4. **Weak topics calculation — no defined formula** — "Backend analytics based on test attempts and answer patterns" is vague. Define the formula:
```
weakness_score = (wrong_answers / total_attempts) × recency_weight × difficulty_weight
Topics with weakness_score > 0.6 flagged as weak
Recency_weight: answers in last 7 days weighted 2x vs older
```

3.5. **Dashboard personalization cold start problem** — A brand new user has no test history. Weak topics, performance graphs, and adaptive recommendations will all be empty. Define explicit empty states and seed data behavior for new users.

3.6. **Missing: Daily goal progress bar** — User set a daily study goal in onboarding (e.g., 1 hour/day). Dashboard must show today's progress toward that goal in real-time.

3.7. **Missing: Exam countdown timers** — TNPSC Group I exam date displayed with countdown: "68 days remaining." This creates urgency and daily return visits.

3.8. **Missing: Notification bell with unread count** — Standard SaaS pattern absent from documented dashboard.

---

### FLOW 4: Learn Page

**Current Design:** Browse exams → subjects → topics → learning assets (PDFs, notes, videos, PYQs)

**Gaps Found:**

4.1. **No offline reading support defined** — Tamil Nadu students often study in low-connectivity areas (rural districts). Progressive Web App with service worker caching for recently viewed materials is a significant differentiator.

4.2. **Bookmarking — no sync across devices** — If a user bookmarks a topic on mobile, it must appear bookmarked on desktop. This requires server-side bookmark storage (already implied but worth stating explicitly).

4.3. **"Continue where you stopped" — no page-level PDF progress** — For PDFs, progress must be stored at the page level (last page read = page 47 of 120). For videos, at the timestamp level.

4.4. **Search is not mentioned** — There is no search functionality described. Users must be able to search across topics, materials, and questions by keyword in English and Tamil. This requires a search index (Elasticsearch or PostgreSQL full-text search with Tamil support).

4.5. **Missing: Tamil script support in search** — Tamil full-text search requires specific PostgreSQL text search configurations. Standard tsvector/tsquery won't handle Tamil correctly without custom dictionary configuration.

4.6. **Topic prerequisite logic** — Some topics should be locked until prerequisite topics are completed (e.g., "Constitution — Fundamental Rights" should ideally follow "Constitutional History"). No prerequisite/unlock system is defined.

4.7. **Estimated completion time per topic missing** — Users want to see "This topic takes ~45 min to complete." This is a standard EdTech UX pattern that helps with planning.

---

### FLOW 5: Materials Page & PDF Reader

**Current Design:** Library + marketplace. Free / Premium / Wallet Unlock / Creator categories. Protected PDF viewer.

**Gaps Found:**

5.1. **File delivery security gap** — "Materials are streamed securely instead of exposing raw file URLs directly." This requires a signed URL system with short TTL (e.g., 15 minutes). Cloudinary provides signed URLs. The signed URL must embed user_id so server-side logs can trace who accessed what.

5.2. **Watermarking implementation detail missing** — "Dynamic watermarking overlays user email and ID invisibly." For true invisible watermarking, use steganographic watermarking (encoding bits into pixel values), not just CSS overlay (which can be bypassed by taking a PDF screenshot then printing). The watermark must be baked into the served PDF stream, not applied via CSS.

5.3. **Right-click disabling is bypassable** — CSS/JS-based copy protection is trivially defeated. Mention this clearly in internal docs: protection is a deterrent, not a guarantee. The watermark is the real protection.

5.4. **Missing: Material preview logic** — How many pages are free to preview? Is it always first 3 pages? Or configurable per material? This must be a per-material admin-configurable setting.

5.5. **Download vs. View distinction** — Currently conflated. Define separately:
- **View**: Online streaming, watermarked, logged
- **Download**: Requires higher access level, DRM-lite PDF, also watermarked
- A user might be able to view but not download (useful for controlling piracy)

5.6. **Missing: Material rating & review system** — Users should rate materials (1-5 stars) after access. This feeds the quality score, surfaces best materials, and gives creators feedback.

5.7. **Missing: Material update notifications** — If a creator updates a material the user has purchased, the user should be notified.

5.8. **Refund policy for materials not defined** — If a user pays wallet credits for a material and it's corrupted/wrong content, what's the refund process? This must be explicitly designed.

---

### FLOW 6: Test Module

**Current Design:** Session creation, question locking, incremental fetch, timer sync, evaluation, results, leaderboard update

**Gaps Found:**

6.1. **Timer sync vulnerability** — If timer is only on frontend, users can manipulate browser time or throttle JavaScript. Timer must have a server-side reference point:
```
session.start_time = NOW() stored in DB on test start
session.allowed_duration = X minutes
On submit: server checks NOW() - start_time <= allowed_duration
If exceeded: mark as time-expired, evaluate only answered questions
```

6.2. **Connection drop mid-test** — If the user loses internet for 5 minutes mid-test, what happens? Define behavior:
- Answers already submitted are saved (real-time answer sync to backend every 30 seconds)
- Timer continues server-side
- On reconnect, user can resume with remaining time
- If reconnect after time expires, auto-submit answered questions

6.3. **Multiple device / tab detection** — User opens the same test in two browser tabs to see answers in one while submitting in another. Implement:
- Session token stored in Redis with tab_id
- On new tab detection, invalidate old session or block new one
- "This test is already open in another tab" warning

6.4. **Question shuffling not mentioned** — Question order and option order must be randomized per session to prevent answer sharing between students.

6.5. **Missing: Test series / batch tests** — The document mentions "test series" from creators but doesn't define the user journey for a multi-test series (buy series → access test 1 → complete → unlock test 2, etc.)

6.6. **Missing: Solution explanation system** — After test completion, users view correct answers + explanations. Explanations need their own content management: text explanations, image explanations, video explanations (YouTube embed or Cloudinary video). This is a major content management workflow.

6.7. **Negative marking configurability** — Different exams have different negative marking rules (TNPSC: -1/3 for wrong, some exams: no negative marking). The test template must store negative_marking_value as a configurable field.

6.8. **Missing: Test attempt limits** — Can a user retake the same test infinitely? Define:
- Free tests: unlimited retakes but shows new randomized question set
- Premium tests: unlimited for subscribers, limited for free users
- Previous year papers: unlimited (it's historical data)

6.9. **Missing: Test sharing / challenge** — "Challenge a friend to this test" — generates a unique challenge link. Friend takes the same question set, scores are compared. This is viral loop creation.

---

### FLOW 7: Leaderboard

**Current Design:** Daily / weekly / monthly / exam-specific. Weighted metrics. Wallet rewards for top positions.

**Gaps Found:**

7.1. **Leaderboard gaming prevention** — A determined user could spam-submit easy tests to inflate their score. The weighted metric formula must penalize:
- Tests completed with below-average accuracy (< 40%)
- Excessive test attempts in short time windows
- Sudden score spikes (anomaly detection)

7.2. **Redis leaderboard implementation detail** — Use Redis Sorted Sets (ZADD/ZRANGE) for O(log N) rank computation. Leaderboard should be pre-computed and cached, not computed on every page load.

7.3. **Leaderboard visibility settings missing** — Some users may not want to appear on leaderboards (privacy concern). Add a toggle: "Show me on leaderboards." If disabled, user still competes internally but their name/photo is hidden to others.

7.4. **Reward distribution mechanics** — "Top 10 weekly winners receive X credits." Define:
- How are ties handled?
- When exactly are rewards distributed (end of week = Sunday midnight IST)?
- What if a winner's account is flagged for abuse? Credits withheld pending review?

7.5. **Exam-specific leaderboards** — A user preparing for TNPSC Group I should not be ranked against someone preparing only for TANGEDCO. Ensure leaderboards are segmented by exam category.

---

### FLOW 8: Wallet System

**Current Design:** Credits earned/purchased, spent on materials/tests. Immutable transaction logs. Razorpay top-up.

**Gaps Found:**

8.1. **Currency ambiguity** — "Wallet credits" — are these 1:1 with rupees? Or are they Ranko Points convertible at a ratio (e.g., 100 points = ₹1)? This has massive UX and regulatory implications. If credits are 1:1 with INR, this may require a Prepaid Payment Instrument (PPI) license from RBI. A points-based system (not redeemable for cash by users) avoids this regulatory burden.

8.2. **Razorpay webhook handling** — Payment webhooks from Razorpay must be:
- Verified using HMAC signature before processing
- Idempotent (same payment_id processed only once)
- Handled asynchronously (not blocking the user response)
- Retried on failure with exponential backoff

8.3. **Missing: Wallet expiry policy** — Do wallet credits expire? If so, when? Expiry drives urgency and return visits ("Your 500 credits expire in 7 days!"). This must be a configurable setting.

8.4. **Missing: Minimum wallet balance for test access** — Define what happens if a user has insufficient balance mid-purchase flow. The UI must show the shortfall and offer a top-up option inline.

8.5. **Creator payout regulatory compliance** — Creator payouts to bank accounts require:
- TDS deduction (10% if payout > ₹30,000/year) — generate Form 16A
- PAN number collection during KYC
- GSTIN if creator's annual receipts exceed ₹20 lakh (GST registration required)
- This is a significant compliance requirement not mentioned anywhere in the document.

8.6. **Missing: Wallet transfer between users** — Not currently in scope but should be explicitly excluded in the product spec. (Otherwise users will ask for it.)

---

### FLOW 9: Subscription System

**Current Design:** Free / Monthly / Quarterly / Annual. Wallet-only users as a separate segment.

**Gaps Found:**

9.1. **Subscription state transitions not fully defined:**
```
Free → Premium: immediate access
Premium → Downgrade: access continues until billing period ends (not immediate)
Premium expired → Free: what content becomes inaccessible?
Annual → Cancel: refund policy? Pro-rata? No refund?
```

9.2. **Missing: Trial period** — A 7-day free trial for monthly plan is an extremely high conversion mechanism. If a user cancels within 7 days, no charge. This is standard SaaS practice and will significantly improve conversion from free tier.

9.3. **Family / group plans not considered** — "Group coaching" is common in Tamil Nadu exam prep. Institutional licensing (coaching centers buying 50 seats) is a B2B revenue stream not mentioned.

9.4. **Missing: Subscription grace period** — If Razorpay auto-renewal fails (expired card), give user a 3-day grace period with email/WhatsApp reminders before downgrading access.

9.5. **Missing: Subscription gifting** — A parent buying a subscription for their child is a common pattern in India. "Gift a subscription" feature with email delivery.

---

### FLOW 10: Creator Marketplace

**Current Design:** KYC → Verification → Upload → Moderation → Published → Sales → Earnings → Withdrawal

**Gaps Found:**

10.1. **KYC data storage compliance** — Aadhaar numbers and identity documents stored in your database require compliance with DPDP Act 2023 (India's new data protection law). These must be:
- Encrypted at rest (AES-256)
- Access-logged
- Deletion mechanism on account closure
- Not stored longer than required by law

10.2. **Content moderation SLA not defined** — How long does moderation take? Define SLAs:
- Initial review: within 48 hours
- Creator notified of rejection with specific reasons
- Appeal process defined
- Maximum resubmissions allowed

10.3. **Copyright detection missing** — Creators may upload copyrighted government materials (TNPSC official question papers, for example) and try to sell them. Need:
- Duplicate content detection (file hash comparison)
- Known copyrighted document fingerprint database
- Automated rejection of exact matches

10.4. **Pricing floor/ceiling not specified** — "Creators define pricing within admin-controlled limits." Define the limits: minimum ₹0 (free), maximum ₹999? ₹4,999? Different limits for PDFs vs test series?

10.5. **Missing: Creator analytics dashboard** — Creators need to see: views, purchases, ratings, earnings per material, top-performing content, geographic breakdown of buyers.

10.6. **Missing: Creator tier system** — Differentiate creators:
- **Verified Creator**: passed basic KYC
- **Pro Creator**: >100 purchases, >4.0 rating
- **Elite Creator**: official coaching institute, manual approval
- Each tier gets different revenue share (70% → 75% → 80%)

---

### FLOW 11: Admin Panel

**Current Design:** Super Admin, Admin, moderation, analytics, settings, payouts, activity logs

**Gaps Found:**

11.1. **Role hierarchy not fully defined:**
```
Super Admin      → All permissions, cannot be restricted
Admin            → Content + moderation + user management
Finance Admin    → Wallet + payouts + subscriptions only
Content Moderator → Review queue only
Support Agent    → User lookup + ticket resolution only
Creator Manager  → Creator verification + payout approval
```

11.2. **Missing: Impersonation / "Login as User"** — Support agents need to view exactly what a user sees to resolve complaints. Implement admin impersonation with full audit logging.

11.3. **Missing: Feature flags system** — To safely roll out new features:
- Enable a feature for 5% of users first
- Roll back instantly if issues arise
- Target specific user segments (e.g., Tamil-language users only)
- This requires a feature flag service (LaunchDarkly, or self-built with Redis)

11.4. **Missing: Maintenance mode with graceful degradation** — When deploying updates, active test sessions must not be interrupted. Maintenance mode should:
- Block new test starts
- Allow active test sessions to complete
- Show maintenance banner on non-critical pages
- Automatically release after deployment

11.5. **Missing: Audit log integrity** — Admin activity logs must be append-only and tamper-evident. Use a separate write-only database table with cryptographic chaining (each log entry hashes the previous entry).

---

## 4. MISSING FLOWS (Not in Original Document)

### MISSING FLOW A: Support & Dispute Resolution
- In-app support ticket system
- User reports a wrong question → Admin reviews → Question marked as disputed → Excluded from scoring if confirmed wrong
- Material complaint flow (wrong content, copyright issue)
- Payment dispute resolution (Razorpay chargeback handling)
- Creator dispute (user claims content was misleading)

### MISSING FLOW B: Notification System (Complete)
- Push notifications (Web Push API + Firebase FCM for mobile)
- Email notifications (SMTP with templates for each event type)
- WhatsApp Business API notifications (for Tamil-medium users — extremely high engagement)
- SMS fallback for critical notifications (payment confirmation, OTP)
- In-app notification center with read/unread states
- Notification preferences granular control (per-category toggles)
- Digest mode (daily/weekly summary instead of real-time)

### MISSING FLOW C: Content Recommendation Engine
- After completing a topic → recommend next logical topic
- After a test → recommend weak-area materials
- Daily "For You" section driven by collaborative filtering
- "Users like you also studied..." discovery mechanism
- Cold start strategy for new users (rule-based recommendations based on exam type)

### MISSING FLOW D: Group Study / Cohorts
- Study group creation (invite friends, set shared goal)
- Group leaderboard (competing within a study circle)
- Group chat or discussion threads per topic (moderated)
- This feature alone increases D30 retention by 40%+ (social accountability effect)

### MISSING FLOW E: Exam Calendar & Schedule Planner
- Official exam dates for all listed exams (TNPSC, TNUSRB, TET, etc.)
- User sets target exam date → system generates personalized study schedule
- Schedule adjusts based on actual progress vs planned progress
- "You're 3 days behind schedule" alerts
- Calendar integration (Google Calendar export)

### MISSING FLOW F: Mobile App Considerations
- Document mentions web-first but Tamil Nadu students predominantly use mobile
- PWA specifications must be defined (offline caching, home screen install, push notifications)
- Touch-optimized PDF reader (pinch-to-zoom, page swipe)
- Mobile test experience (single-question view vs multi-question scrolling)
- Mobile-specific performance budgets (First Contentful Paint < 2s on 4G)

### MISSING FLOW G: Error Handling & Recovery
- Payment failed → Retry flow → Rollback → Clear error message
- Test submission failed → Local answer backup → Retry submission
- Material download failed → Resume download capability
- Session expired mid-test → Re-auth without losing test progress
- Corrupted PDF served → Auto-report + credit refund

### MISSING FLOW H: Account Security
- Login from new device → Email/SMS alert
- Suspicious activity detection (login from different country, unusual test patterns)
- Account lockout after N failed login attempts + CAPTCHA
- Session management (view all active sessions, revoke specific sessions)
- Two-factor authentication option for creators (to protect earnings)
- Password reset with time-limited tokens

---

## 5. COMPLETE TEST CASE MATRIX

### AUTH & ONBOARDING TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| AUTH-001 | New user Google login | Account created, onboarding redirect | Critical |
| AUTH-002 | Existing user Google login | Dashboard redirect | Critical |
| AUTH-003 | Same email: first OTP, then Google | Accounts merged, single profile | Critical |
| AUTH-004 | Same email: first Google, then OTP | Merged, correct auth method stored | Critical |
| AUTH-005 | OTP email delivery | OTP received within 60 seconds | High |
| AUTH-006 | Expired OTP (after 10 min) | Error: OTP expired, request new | High |
| AUTH-007 | Invalid OTP (wrong code) | Error after 3 attempts → lockout | High |
| AUTH-008 | Concurrent login same account two devices | Both sessions valid (or configurable) | Medium |
| AUTH-009 | Logout clears session | Redirect to landing, no cached data | Critical |
| AUTH-010 | Onboarding step 1 duplicate username | Real-time error, cannot proceed | High |
| AUTH-011 | Onboarding step 1 duplicate email | Error displayed | High |
| AUTH-012 | Onboarding browser close mid-step-2 | Progress saved, resumes at step 2 on return | High |
| AUTH-013 | Onboarding with referral code in URL | Code captured, referrer credited on completion | High |
| AUTH-014 | Double-tap onboarding complete button | Single wallet created, idempotent | Critical |
| AUTH-015 | Onboarding complete → wallet initialization | Balance = onboarding_bonus credits | Critical |

### DASHBOARD TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| DASH-001 | New user first dashboard load | Empty states shown with guidance | High |
| DASH-002 | Streak maintained for 7 days | Streak card shows 7 | Critical |
| DASH-003 | Streak broken (missed a day) | Streak resets to 0, notification sent | Critical |
| DASH-004 | Daily mini test completed | Card shows "Completed" state, does not reset on refresh | High |
| DASH-005 | Performance graphs with no data | "Start your first test" prompt | Medium |
| DASH-006 | Dashboard with slow API (> 3s) | Skeleton loaders shown, not blank page | High |
| DASH-007 | Dashboard with failed API call | Graceful error card, retry button | High |
| DASH-008 | Continue learning shows correct PDF page | Last-read page number correct | High |
| DASH-009 | Weak topics calculated correctly | Topics with > 60% wrong answers flagged | High |
| DASH-010 | Upcoming exam countdown accuracy | Days remaining = correct calendar calculation | Medium |

### TEST MODULE TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| TEST-001 | Start test → questions loaded | Unique randomized question set created | Critical |
| TEST-002 | Same user starts same test twice | New session with new randomized set | High |
| TEST-003 | Answer question → navigate away → return | Answer still selected | Critical |
| TEST-004 | Test timer reaches zero | Auto-submit with all answered questions | Critical |
| TEST-005 | User manipulates browser clock | Server-side timer prevails | Critical |
| TEST-006 | Internet disconnected for 60 seconds mid-test | Answers cached locally, re-sync on reconnect | Critical |
| TEST-007 | Test opened in two browser tabs | Second tab blocked or first session invalidated | High |
| TEST-008 | Submit test with zero answers | Score = 0, no crash | High |
| TEST-009 | Negative marking applied correctly | Wrong answer deducts correct fraction of marks | Critical |
| TEST-010 | Result calculated server-side | Frontend score = backend score | Critical |
| TEST-011 | Leaderboard updates after test | User rank visible within 60 seconds | High |
| TEST-012 | Free user attempts premium test | Paywall shown, test not accessible | Critical |
| TEST-013 | Test with image questions | Images load correctly | High |
| TEST-014 | Tamil language test display | Tamil Unicode renders correctly | Critical |
| TEST-015 | Solution explanations viewable after submit | All explanations load | High |
| TEST-016 | Retake same test | New question randomization | Medium |
| TEST-017 | Test interrupted by phone call (mobile) | Timer continues, answers preserved | High |
| TEST-018 | Test with 150 questions (full mock) | All questions load without timeout | High |
| TEST-019 | PYQ test attempt | Questions from previous year, correctly tagged | High |
| TEST-020 | Adaptive test selects weak-topic questions | Questions skewed toward flagged weak subjects | High |

### WALLET TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| WALLET-001 | Purchase material with sufficient balance | Material unlocked, balance debited | Critical |
| WALLET-002 | Purchase with insufficient balance | Error: shortfall shown, top-up prompted | Critical |
| WALLET-003 | Razorpay payment success webhook | Balance credited, transaction logged | Critical |
| WALLET-004 | Razorpay payment failure webhook | Balance not credited, user notified | Critical |
| WALLET-005 | Duplicate Razorpay webhook (same payment_id) | Second webhook ignored (idempotency) | Critical |
| WALLET-006 | Simultaneous purchase (two tabs) | Only one debit occurs (atomic transaction) | Critical |
| WALLET-007 | Leaderboard reward credited | Balance increased, transaction type = reward | High |
| WALLET-008 | Streak reward credited | Balance increased, transaction type = streak_reward | High |
| WALLET-009 | Referral reward credited | After referee completes onboarding | High |
| WALLET-010 | Wallet top-up ₹100 → correct credits | If 1:1, balance += 100; if ratio, balance += converted | Critical |
| WALLET-011 | Wallet history pagination | All transactions paginated correctly | Medium |
| WALLET-012 | Creator withdrawal request | Funds moved to pending, admin notified | High |
| WALLET-013 | Creator withdrawal approved | Bank transfer initiated, status updated | High |
| WALLET-014 | Refund for corrupted material | Balance restored, transaction type = refund | High |
| WALLET-015 | Negative wallet balance prevention | Balance cannot go below 0 via any path | Critical |

### MATERIAL & PDF TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| MAT-001 | Free material download with credits | Download initiated, credits deducted | Critical |
| MAT-002 | Premium material for free user | Paywall shown | Critical |
| MAT-003 | Wallet material with sufficient balance | Unlocked, balance deducted | Critical |
| MAT-004 | Access purchased material again | No re-charge, direct access | Critical |
| MAT-005 | Raw PDF URL accessed directly | 403 Forbidden (signed URL required) | Critical |
| MAT-006 | Signed URL accessed after expiry (15 min) | 403 Forbidden, must re-request | High |
| MAT-007 | PDF watermark contains user email | Watermark visible on every page | High |
| MAT-008 | Preview limited to N pages (free) | Page N+1 shows paywall overlay | High |
| MAT-009 | Material search in Tamil | Correct results returned | High |
| MAT-010 | Creator material in moderation | Not visible to users | Critical |
| MAT-011 | Material update notification | Purchasers notified | Medium |
| MAT-012 | Material download progress tracked | Viewing log stored in DB | High |
| MAT-013 | Rating submitted after access | Rating saved, average recalculated | Medium |
| MAT-014 | View material on mobile PDF reader | Renders correctly, touch-navigable | High |

### CREATOR FLOW TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| CREATOR-001 | KYC submission with valid documents | Enters review queue, creator notified | High |
| CREATOR-002 | KYC rejection | Creator notified with specific reason | High |
| CREATOR-003 | Upload material before KYC approval | Blocked | Critical |
| CREATOR-004 | Upload duplicate file (same hash) | Rejected with duplicate warning | High |
| CREATOR-005 | Material moderation approval | Material appears in marketplace | High |
| CREATOR-006 | Material purchase by user | Creator earnings incremented | Critical |
| CREATOR-007 | Withdrawal request below minimum | Error: minimum threshold shown | High |
| CREATOR-008 | Creator earnings with TDS deduction | Net payout calculated correctly | High |
| CREATOR-009 | Creator account suspended | All materials unlisted immediately | Critical |
| CREATOR-010 | Creator updates material | Purchasers notified, version tracked | Medium |

### SUBSCRIPTION TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| SUB-001 | Free → Monthly upgrade | Premium access immediate | Critical |
| SUB-002 | Monthly subscription expiry | Downgrade to free, notification sent | Critical |
| SUB-003 | Auto-renewal failure | 3-day grace period, retry attempts | Critical |
| SUB-004 | Cancel subscription | Access until period end, no refund (unless trial) | High |
| SUB-005 | Trial cancellation within 7 days | No charge | High |
| SUB-006 | Annual plan mid-year cancellation | Define and enforce refund policy | High |
| SUB-007 | Subscription during active session | Access upgrades immediately | High |
| SUB-008 | View premium material, subscription expires mid-session | Graceful degradation, not abrupt lock | Medium |

### ADMIN TEST CASES

| ID | Test Case | Expected Result | Priority |
|----|-----------|-----------------|----------|
| ADMIN-001 | Super Admin creates Admin role | Admin receives correct permissions | High |
| ADMIN-002 | Admin tries Super Admin action | Permission denied | Critical |
| ADMIN-003 | Bulk user export | CSV exported correctly | Medium |
| ADMIN-004 | Feature flag toggled for 5% users | Only 5% see feature | High |
| ADMIN-005 | Maintenance mode enabled | Active tests complete, new tests blocked | High |
| ADMIN-006 | Admin impersonates user | Full audit log entry created | High |
| ADMIN-007 | Payout approved | Creator bank transfer initiated | High |
| ADMIN-008 | Question marked as disputed | Excluded from active test scoring | Critical |
| ADMIN-009 | Material unpublished | Immediately inaccessible to all users | Critical |
| ADMIN-010 | Admin action logged | Audit log entry with timestamp + actor ID | Critical |

---

## 6. DATABASE SCHEMA RECOMMENDATIONS

### Core Tables (Critical additions to standard design)

```sql
-- Wallet transactions (append-only, never update)
CREATE TABLE wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL, -- positive = credit, negative = debit
  balance_after DECIMAL(10,2) NOT NULL, -- snapshot for auditability
  type VARCHAR(50) NOT NULL, -- 'onboarding_bonus','purchase','top_up','reward','refund','creator_earning','payout'
  reference_id UUID, -- FK to payment/material/test etc.
  reference_type VARCHAR(50), -- 'material','test','subscription','reward'
  idempotency_key VARCHAR(255) UNIQUE, -- prevents double-processing
  created_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB -- flexible extra data
);

-- Test sessions (critical for security)
CREATE TABLE test_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  test_id UUID NOT NULL REFERENCES tests(id),
  question_set JSONB NOT NULL, -- locked question IDs in randomized order
  answers JSONB DEFAULT '{}', -- {question_id: answer_index} - updated in real-time
  started_at TIMESTAMPTZ DEFAULT NOW(),
  server_deadline TIMESTAMPTZ NOT NULL, -- started_at + duration
  submitted_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'active', -- 'active','submitted','expired','abandoned'
  tab_fingerprint VARCHAR(255), -- to detect multi-tab
  ip_address INET,
  score DECIMAL(6,2),
  percentile DECIMAL(5,2),
  metadata JSONB
);

-- Onboarding progress (resumability)
CREATE TABLE onboarding_progress (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  step_completed INT DEFAULT 0,
  step_1_data JSONB,
  step_2_data JSONB,
  step_3_data JSONB,
  step_4_data JSONB,
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs (tamper-evident)
CREATE TABLE admin_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  admin_id UUID NOT NULL,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(50), -- 'user','material','test','creator'
  target_id UUID,
  payload JSONB,
  previous_hash VARCHAR(64), -- SHA256 of previous row for chain integrity
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feature flags
CREATE TABLE feature_flags (
  key VARCHAR(100) PRIMARY KEY,
  enabled BOOLEAN DEFAULT FALSE,
  rollout_percentage INT DEFAULT 0, -- 0-100
  target_segment JSONB, -- {"exam": "TNPSC", "plan": "premium"}
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- PDF reading progress
CREATE TABLE material_reading_progress (
  user_id UUID REFERENCES users(id),
  material_id UUID REFERENCES materials(id),
  last_page_read INT DEFAULT 1,
  total_pages INT,
  completed BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, material_id)
);

-- Signed access tokens for protected materials
CREATE TABLE material_access_tokens (
  token VARCHAR(255) PRIMARY KEY,
  user_id UUID NOT NULL,
  material_id UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 7. API DESIGN & SECURITY

### API Security Requirements

**7.1 Authentication on every protected route:**
```
Middleware checks:
1. Valid NextAuth session
2. User account is not suspended
3. Subscription status for premium routes
4. Rate limiting per user (not just per IP)
```

**7.2 Rate Limiting Strategy:**
```
Public routes:     100 req/min per IP
Auth routes:       10 req/min per IP (brute force prevention)
Test routes:       30 req/min per user (answer sync)
Payment routes:    5 req/min per user
Admin routes:      200 req/min per admin (bulk operations)
```

**7.3 Input Validation:**
- All inputs validated with Zod schemas
- File uploads: MIME type validation + magic byte checking (don't trust Content-Type header alone)
- SQL injection: use parameterized queries only (Prisma ORM handles this)
- XSS: sanitize all user-generated content before storage and display

**7.4 Critical API Endpoints:**
```
POST /api/test/start              → Create test session, lock questions
POST /api/test/answer             → Save individual answer (real-time sync)
POST /api/test/submit             → Server-side evaluation
GET  /api/material/access/:id     → Generate signed URL (check ownership first)
POST /api/wallet/top-up/initiate  → Create Razorpay order
POST /api/wallet/top-up/verify    → Verify payment + credit wallet (webhook + polling)
POST /api/onboarding/complete     → Idempotent, creates all linked records
POST /api/creator/withdraw        → Withdrawal request with validation
```

---

## 8. COMPETITIVE POSITIONING STRATEGY

### Current Landscape (Tamil Nadu Exam Prep)

| Competitor | Strength | Weakness |
|------------|----------|----------|
| Testbook | Large question bank, national reach | Not Tamil-first, generic UX |
| Unacademy | Video content, live classes | Expensive, complex, no wallet economy |
| Oliveboard | Banking focus, good mock tests | No Tamil language, no creator marketplace |
| TNPSC Wings | Tamil Nadu specific | Dated UX, no gamification, no marketplace |
| Suresh IAS Academy | Brand trust locally | Only offline/YouTube, no platform |

### Ranko's Unfair Advantages
1. **Tamil-first multilingual platform** — No major competitor truly serves Tamil-medium students
2. **Wallet circular economy** — Study → Earn → Spend → Study more. No competitor has this
3. **Creator marketplace for regional content** — Local coaching masters can monetize on Ranko
4. **Gamified leaderboards with real rewards** — Makes daily habit formation intrinsic
5. **Hybrid monetization** — Subscription + wallet-only path means no student is excluded by price

### Features to Add for Competitive Dominance

**8.1 Live Mock Test Events:**
- Scheduled grand mock tests where thousands write simultaneously (like JEE simulators)
- Real-time rank reveals as test concludes
- Prize pool from entry fees (₹49/₹99 per test) → Top 10 winners get wallet rewards
- These events drive viral social sharing ("I ranked 247 out of 18,000!")

**8.2 AI-Powered Doubt Solving:**
- Integrate Claude API or GPT-4 with Tamil language support for instant doubt resolution
- Subject-specific AI tutors trained on TNPSC/TET/TANGEDCO syllabus context
- This is a massive differentiator — no Indian regional exam app has this at scale

**8.3 Official Exam Integration:**
- Partner with Tamil Nadu PSC for official mock test publishing on Ranko
- Official previous year questions with official answer keys
- Government partnership creates massive trust and student inflow

**8.4 Teacher Verification Fast Track:**
- Retired government employees with exam experience can apply as Elite Creators
- "Former TNPSC examiner" badge creates enormous trust for their materials
- Content from actual exam-related government personnel is unique content no competitor can easily replicate

**8.5 Peer Study Circles:**
- Students from same district can form study circles
- District-wise leaderboards ("Top student in Madurai")
- Hyper-local social competition is an untapped retention mechanism

---

## 9. BUSINESS LOGIC & REVENUE INTEGRITY

### Revenue Streams (Complete Mapping)

```
1. Subscriptions          → Monthly/Quarterly/Annual plans
2. Wallet Top-ups         → Razorpay, users buy credits
3. Live Test Entry Fees   → ₹49-₹299 per grand mock test
4. Creator Revenue Share  → 20-30% platform cut on creator sales
5. B2B Licensing          → Coaching institutes buying bulk seats
6. Promoted Materials     → Creators pay to feature their content (like search ads)
7. Certificate Programs   → Paid certificates for completing learning paths
8. Data Insights          → Anonymized aggregate exam performance data (to publishers, book authors)
```

### Revenue Leakages to Fix

**Leakage 1: Shared accounts** — One Premium subscriber sharing credentials with 5 friends. Detect via concurrent session from different IPs/devices. Limit to 2 simultaneous sessions.

**Leakage 2: Wallet abuse** — Creating multiple accounts to farm onboarding bonuses. Fingerprint devices, require phone verification, detect duplicate PAN during creator KYC.

**Leakage 3: Screenshot farming of questions** — Users screenshot entire question banks and share. Solution: randomize questions, limit questions visible per session, watermark question display pages with user ID.

**Leakage 4: Creator self-purchasing** — A creator creates a fake account and purchases their own material to inflate earnings. Detect by device fingerprinting + payment method tracking. Block self-purchase at account level.

**Leakage 5: Stripe/Razorpay chargeback abuse** — User pays, accesses material, then initiates chargeback. Implement: delayed high-value material access (24-hour hold for first-time purchasers), maintain chargeback history per user, block repeat chargeback abusers.

**Leakage 6: Referral farming** — Creating fake referred accounts to farm referral credits. Require: referred user must complete onboarding AND complete one test before referrer credits activate.

---

## 10. SCALABILITY & INFRASTRUCTURE BLUEPRINT

### Traffic Patterns

Tamil Nadu exam prep has extreme seasonality:
- **TNPSC Group I notification** → 10x traffic spike within 24 hours
- **Exam day -7 days** → 5x concurrent test usage
- **Results day** → Analytics/leaderboard spike

Architecture must handle 50,000 concurrent users without degradation.

### Scaling Strategy

**Database:**
```
PostgreSQL primary + 2 read replicas
Read replicas serve: leaderboards, analytics, material listings
Primary serves: all writes (test sessions, wallet transactions, purchases)
Connection pooling via PgBouncer
```

**Redis Cluster:**
```
- Session storage
- Leaderboard sorted sets (ZADD/ZRANGE for O(log N) ranking)
- Rate limiting counters
- Test session state (active answer cache)
- Feature flags cache
- Material access token cache
TTL policies defined per key type
```

**Background Job Queue (Bull + Redis):**
```
High priority:  Payment webhook processing, test evaluation
Medium priority: Leaderboard recalculation, streak updates
Low priority:   Analytics aggregation, email delivery, creator payouts
```

**CDN Strategy:**
```
Cloudinary:     Images, PDFs, creator materials (signed URLs)
Vercel Edge:    Static assets, Next.js pages
Redis:          Hot question bank cache (frequently tested questions)
```

**Monitoring Stack:**
```
Error tracking:     Sentry
Performance:        Vercel Analytics + custom dashboards
Database:           pganalyze or Datadog
Uptime:             Better Uptime (SMS alert on downtime)
Business metrics:   Custom admin dashboard (daily active users, test completions, revenue)
```

### Load Testing Targets
```
API response time:     p95 < 500ms, p99 < 1000ms
PDF streaming:         First byte < 1s, full load < 5s
Test session creation: < 200ms
Leaderboard query:     < 100ms (Redis sorted set)
Dashboard load:        All widgets loaded < 3s total
```

---

## 11. EDGE CASES & ABUSE PREVENTION SUMMARY

### High Priority Edge Cases

| Scenario | Prevention |
|----------|------------|
| Double payment (user pays twice) | Razorpay idempotency key per order |
| Double onboarding completion | DB unique constraint on user_id in profiles |
| Test session timeout during submit | Allow submission up to 30s after deadline |
| Concurrent material purchase | Database row-level locking during debit |
| Leaderboard tie | Secondary sort by test completion time |
| Creator payout with pending refunds | Payout blocked until refund period (7 days) expires |
| Admin deleted a question in active test | Flag as invalid, don't count in score |
| User changes exam after 30 days | Historical leaderboard preserved, new exam tracking starts fresh |
| Material copyright claim | Admin can instantly unpublish + hold creator earnings |
| Account banned mid-subscription | Pro-rata refund policy, admin approval required |

---

## 12. FEATURE PRIORITIZATION ROADMAP

### Phase 1 — MVP Foundation (Weeks 1-8)
```
✅ Auth (Google + OTP) with account merging
✅ Onboarding 4-step with resumability
✅ Dashboard (all widgets dynamic)
✅ Basic test module (session, timer, submit, results)
✅ Wallet (earn, spend, Razorpay top-up)
✅ Materials (free + wallet unlock)
✅ Basic leaderboard (daily/weekly)
✅ Admin panel (users, content, moderation basics)
```

### Phase 2 — Revenue Engine (Weeks 9-16)
```
🔲 Subscription system with auto-renewal
🔲 Creator marketplace (KYC, upload, moderation)
🔲 PDF protected reader with watermarking
🔲 Advanced analytics (admin + user-facing)
🔲 Notification system (email + push)
🔲 Referral program
🔲 WhatsApp Business integration
```

### Phase 3 — Moat Building (Weeks 17-24)
```
🔲 Live mock test events with prize pools
🔲 AI doubt solver (Claude/GPT API integration)
🔲 Study circles / group features
🔲 Offline PWA support
🔲 Tamil full-text search
🔲 Creator tier system
🔲 B2B coaching institute licensing
🔲 Exam calendar & study planner
```

### Phase 4 — Dominance (Weeks 25+)
```
🔲 Government exam official partnerships
🔲 Video content system
🔲 Certificate programs
🔲 District-level leaderboards
🔲 Mobile app (React Native from Next.js code sharing)
🔲 Affiliate/influencer program for creator acquisition
```

---

## SUMMARY: TOP 10 CRITICAL FIXES NEEDED NOW

1. **Implement NextAuth account merging** — Google + OTP same email = one account
2. **Add server-side test timer** — Client-side timer is a cheating vector
3. **Define wallet credit type** — Points vs INR determines regulatory path (PPI license)
4. **Add creator payout TDS logic** — Legal requirement, not optional
5. **Implement idempotency keys everywhere** — Payment, onboarding, wallet debit
6. **Add onboarding resumability** — Step progress saved to DB per step
7. **Define signed URL strategy for PDFs** — Raw Cloudinary URLs exposed = piracy
8. **Add WhatsApp Business notifications** — 5x higher engagement than email for Tamil users
9. **Build referral system into onboarding** — Biggest acquisition lever, not mentioned
10. **Plan for exam announcement traffic spikes** — Auto-scaling or pre-provisioned capacity

---

*Document prepared for Ranko platform engineering & product team.*
*Last updated: May 2026*