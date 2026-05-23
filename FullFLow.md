# RANKO — COMPLETE PRODUCT FLOW & TEST CASE DOCUMENTATION

## Product Overview

Ranko is a Tamil Nadu government examination preparation ecosystem built as a daily-use educational platform where learners continuously study, attempt mock tests, improve weak subjects, earn rewards, unlock premium materials, participate in leaderboard competitions, interact with creators, and prepare for long-term examination success. The platform supports multiple Tamil Nadu and Indian competitive examinations including TNPSC Group I, Group II, Group IIA, Group III, Group IV, TNUSRB SI, Police Constable, TET, TRB, TANGEDCO, TNPCB, Banking, and Railway Recruitment exams. The system combines learning infrastructure, secure testing, creator monetization, subscription commerce, analytics tracking, wallet rewards, and marketplace economics into a unified ecosystem.

---

# 1. LANDING PAGE FLOW

When a visitor enters Ranko through Google Search, advertisements, referral links, creator links, YouTube promotions, WhatsApp sharing, or direct URL access, the landing page dynamically adapts to showcase Tamil Nadu government examination preparation experiences. The user is introduced to premium mock tests, structured syllabus learning, creator marketplace materials, leaderboard competitions, wallet rewards, Tamil-first learning support, subscription plans, and exam categories. The platform immediately stores marketing attribution data such as UTM parameters, referral source, campaign identifiers, and user device metadata before authentication begins.

The user may explore exam categories, preview materials, browse sample questions, view leaderboard rankings, check exam countdowns, read student testimonials, inspect premium features, compare plans, or enter the onboarding process. If the user exits without authentication, the platform still preserves analytics attribution for future retargeting campaigns and recommendation personalization.

### Landing Page Test Cases

A user arriving from a TNPSC Group I advertisement should automatically see TNPSC-focused recommendations and category prioritization on the landing page. A user entering through a referral link should have referral information persisted before authentication begins. A user clicking “Start Learning” without authentication should either receive a controlled guest preview or be redirected safely to login without breaking navigation flow. If the landing page APIs fail, fallback skeleton states and cached promotional content should still load without rendering a blank screen. If a visitor attempts to access a premium route directly without authentication, the system should safely redirect the user to authentication while preserving intended navigation state.

---

# 2. AUTHENTICATION FLOW

Users authenticate into Ranko using Google OAuth, Email OTP authentication, and future mobile OTP support. During authentication, the platform validates whether the user already exists, whether onboarding has been completed, whether referral attribution exists, and whether the account has suspicious activity or moderation restrictions.

If the same email previously authenticated using another provider, the system merges the identity into a single Ranko account instead of creating duplicates. Wallet balances, purchases, leaderboard history, streaks, creator data, subscriptions, and analytics remain unified under a single account identity.

Upon successful authentication, the platform restores user sessions, validates active device sessions, applies rate limiting protection, initializes notification channels, restores unfinished onboarding progress if necessary, and routes the user to onboarding or dashboard depending on completion state.

### Authentication Test Cases

A new user signing in through Google should immediately enter onboarding and receive a new profile session. An existing user signing in again should directly enter the dashboard without re-triggering onboarding. A user who first signed up with Email OTP and later attempts Google Login using the same email should have accounts merged correctly without duplicate wallet balances or duplicated analytics. If OTP expires, the user should receive a secure expiration message and resend flow. If multiple failed login attempts occur repeatedly, temporary lockout and abuse detection should activate. If authentication succeeds from a suspicious device or unusual region, the system should generate security notifications. If a user session expires during active navigation, the user should be redirected safely without data corruption.

---

# 3. ONBOARDING FLOW

The onboarding flow personalizes the Ranko ecosystem for every learner. The first onboarding stage collects user identity information such as full name, username, exam interests, referral codes, and language preference. Username uniqueness validation occurs in real-time while referral codes are validated instantly.

The second onboarding stage captures educational profile details including district, education level, exam timeline, preparation intensity, and preferred study structure. The third onboarding stage configures learning preferences such as weak subjects, daily goals, preferred test frequency, and notification settings.

The final onboarding stage summarizes the complete preparation profile before account activation. Once completed, the backend creates user profile records, initializes wallet systems, grants onboarding rewards, creates leaderboard entries, initializes analytics engines, activates streak systems, creates syllabus mappings, and initializes recommendation systems.

Onboarding progress is continuously auto-saved so users can safely close browsers or lose internet connectivity without losing progress.

### Onboarding Test Cases

If a username already exists, the onboarding system should block progression and show a real-time validation message. If the browser closes during onboarding step two, the system should restore onboarding state when the user returns later. If a valid referral code exists, the referral should activate reward eligibility only after onboarding completion. If the onboarding completion endpoint is triggered multiple times simultaneously, wallet creation and reward grants should still occur only once through idempotent protection. If onboarding APIs fail temporarily, partial progress should still remain preserved. If users skip onboarding and attempt direct dashboard access, they should safely redirect back into onboarding completion.

---

# 4. USER DASHBOARD FLOW

The dashboard acts as the primary daily operating center for learners. Every dashboard component dynamically adapts based on the learner’s performance history, weak subjects, streak continuity, recent activities, purchased materials, upcoming exams, and recommendation engine outputs.

The streak engine displays continuous study consistency while reward systems incentivize daily usage. The mini-test engine delivers adaptive question sets targeting weak subjects and low-confidence areas. Continue-learning sections restore incomplete PDFs, paused videos, and partially completed topics. Performance graphs dynamically calculate accuracy trends, completion rates, percentile shifts, and test consistency.

Weak-topic recommendations continuously update using test history, question attempt patterns, skipped concepts, and low-confidence subjects. Upcoming exam countdowns generate urgency while personalized recommendation systems suggest relevant materials and tests.

### Dashboard Test Cases

A new user with no history should see guided onboarding-style dashboard empty states instead of broken graphs. A user maintaining a seven-day streak should receive streak progression rewards and visual streak continuity updates. If dashboard APIs load slowly, skeleton states should appear immediately without layout instability. If a dashboard widget fails independently, the rest of the dashboard should remain operational. If a user finishes a daily mini test, the dashboard should instantly update completion status and refresh analytics. If a learner changes target exams, dashboard recommendations should adapt dynamically.

---

# 5. LEARNING FLOW

The Learn module organizes the syllabus structure hierarchically across exams, subjects, topics, and learning assets. Users browse structured syllabus trees and access notes, revisions, PDFs, PYQs, practice sets, and videos mapped to syllabus nodes.

The recommendation engine continuously tracks learning progress, reading behavior, weak-topic reduction, concept completion, and subject familiarity. The system synchronizes bookmarks, reading progress, and study continuity across all devices.

Offline-aware learning mechanisms preserve recently opened materials for low-connectivity regions. Topic progression systems unlock recommended concepts and suggest prerequisite learning paths.

### Learning Test Cases

If a learner bookmarks a topic on mobile, the bookmark should appear immediately on desktop. If a user partially reads a PDF and exits, reopening the material should restore the exact reading position. If internet connectivity fails during learning, cached content should remain accessible until synchronization resumes. If Tamil-language search is used, the system should return correct Tamil-based syllabus results. If a topic is already completed, recommendation systems should prioritize newer weak areas instead of repeating finished concepts.

---

# 6. MATERIALS FLOW

The Materials module combines structured learning resources and marketplace-based premium content. Materials are categorized into free, premium, wallet-unlock, and creator-marketplace content.

When a learner accesses a material, the system validates ownership, subscription status, creator restrictions, wallet access, and abuse-prevention conditions before generating secure signed viewing sessions.

The material viewer tracks viewing behavior, progress percentage, suspicious activity, and watermarking metadata. Preview systems allow users to view limited sections before purchasing. Purchased materials persist permanently in the learner’s library.

### Material Test Cases

If a free user attempts to access premium content, a subscription or wallet paywall should appear safely. If a signed material URL expires, the platform should regenerate secure access rather than exposing raw file links. If a learner purchases a material, ownership should persist permanently even after logout. If a material is unpublished after purchase, previously purchased users should receive fallback access or refund handling according to policy. If watermark protection detects abnormal access patterns, the material session should safely terminate while preserving forensic logs.

---

# 7. PDF READER FLOW

The PDF Reader system is a protected delivery infrastructure that prevents unrestricted redistribution of premium educational content. Materials stream securely through signed access sessions rather than direct static URLs.

The reader continuously tracks reading progress, session duration, suspicious access behavior, download attempts, and screen interactions. Watermarks dynamically embed learner identity information into rendered pages.

Users may preview selected sections before unlocking full access. Premium or purchased access unlocks complete reading and downloading capabilities depending on content policy.

### PDF Reader Test Cases

If a learner refreshes the PDF page, reading position should restore automatically. If a signed viewing session expires during reading, the platform should refresh the access token transparently without losing progress. If users attempt direct URL access outside valid signed sessions, access should safely return forbidden states. If watermark rendering fails, the document should not display until secure rendering completes.

---

# 8. TEST ENGINE FLOW

The Test Engine is the core evaluation infrastructure for Ranko. It supports mock tests, adaptive tests, previous-year tests, daily tests, premium tests, creator tests, and live grand tests.

When a learner starts a test, the backend generates a secure server-authoritative session containing randomized questions, timer synchronization, answer state initialization, and anti-cheat protection metadata.

Questions are fetched incrementally to reduce payload exposure and cheating risk. The answer synchronization engine continuously persists responses in near real-time.

### Test Engine Test Cases

If internet disconnects during a test, the learner’s answers should continue persisting locally while the server timer continues independently. If the learner reconnects before timeout, the session should restore safely with synchronized answers and remaining time. If the learner reconnects after timeout expiration, the test should auto-submit with already synchronized answers.

If a learner opens the same test in another tab or another device, the integrity system should invalidate duplicate sessions according to policy. If a learner manipulates browser time, server-side timing should still remain authoritative. If a test contains image-based questions, all images should render correctly even on low-bandwidth connections. If a learner submits without answering questions, the system should safely calculate zero-score results without crashes.

---

# 9. TEST RESULT FLOW

After submission, the backend evaluates answers server-side using exam-specific negative marking rules, subject mappings, and ranking logic. Results include score breakdowns, accuracy percentages, percentile rankings, weak-topic analysis, speed analytics, and recommendation outputs.

Learners can review solutions, revisit explanations, bookmark difficult questions, and attempt adaptive retests targeting weak areas.

### Result Test Cases

If evaluation queues delay result generation, the learner should see evaluation progress instead of a broken state. If disputed questions are invalidated later by moderators, score recalculations should occur automatically. If leaderboard recalculation occurs after submission, rankings should update without manual refresh. If explanations contain videos or diagrams, all explanation media should load safely.

---

# 10. LEADERBOARD FLOW

The leaderboard system gamifies preparation through daily, weekly, monthly, district-wise, and exam-specific rankings. Rankings consider consistency, accuracy, difficulty weighting, streak continuity, and participation quality.

Top-performing learners receive wallet rewards, badges, premium unlocks, and social recognition. Fraud-detection systems monitor abnormal ranking manipulation.

### Leaderboard Test Cases

If two learners achieve identical scores, tie-breaking should use completion efficiency and ranking policies. If suspicious leaderboard inflation occurs through repeated low-quality attempts, anti-gaming systems should suppress exploitative rankings. If users disable leaderboard visibility, anonymous participation should still preserve ranking logic without exposing identity publicly.

---

# 11. WALLET FLOW

The wallet acts as the internal economic engine of Ranko. Learners earn credits through onboarding rewards, referrals, streaks, leaderboard victories, campaigns, and creator earnings.

Wallet credits can be used for premium materials, exclusive tests, creator content, and premium unlocks.

Every wallet transaction generates immutable logs including transaction references, metadata, balances, and audit trails.

### Wallet Test Cases

If a learner purchases a material while balance becomes insufficient simultaneously in another session, atomic transaction protection should prevent double-spending. If Razorpay webhooks retry repeatedly, duplicate wallet credits should never occur. If a refund is approved, wallet restoration should occur exactly once with immutable logging. If wallet balance falls below required purchase thresholds, the platform should immediately offer integrated top-up flows.

---

# 12. SUBSCRIPTION FLOW

Subscriptions provide enhanced platform access through Monthly, Quarterly, and Annual plans. Premium users gain unlimited premium tests, advanced analytics, premium materials, and reduced marketplace pricing.

The subscription system continuously validates active access, grace periods, renewal status, and billing recovery.

### Subscription Test Cases

If auto-renewal fails, grace periods should temporarily preserve premium access while reminders are sent. If subscriptions expire during active sessions, current sessions should continue safely until completion before downgrade. If users cancel during trial periods, billing should not occur. If users downgrade plans, premium access should remain until the current billing cycle completes.

---

# 13. CREATOR FLOW

Learners may apply to become creators by submitting KYC details, educational proofs, and payout information. Creator applications enter moderation review before approval.

Approved creators receive creator dashboards containing upload systems, earnings analytics, payout history, moderation feedback, and content management.

Creators upload PDFs, tests, videos, and learning resources which pass through duplication checks, copyright validation, syllabus verification, and moderation.

### Creator Test Cases

If a creator uploads duplicate material, the moderation engine should reject the upload automatically. If KYC documents are invalid, the creator application should enter rejection workflows with clear moderation reasons. If creator content violates policies after publishing, moderators should immediately unpublish materials and freeze pending payouts. If withdrawal requests exceed available balances, the system should reject payout processing safely.

---

# 14. ADMIN FLOW

The Admin platform acts as the operational control center for Ranko. Different admin roles manage users, analytics, moderation, finance operations, subscriptions, disputes, notifications, creator reviews, and fraud systems.

Admins continuously monitor growth metrics, revenue analytics, active test sessions, suspicious activity, moderation queues, creator payouts, support escalations, and infrastructure health.

### Admin Test Cases

If moderators reject content, creators should receive actionable moderation feedback. If finance admins approve payouts, immutable audit logs should record payout actions permanently. If admins impersonate learners for support, all impersonation sessions should remain audit-tracked. If maintenance mode activates, active test sessions should continue while new sessions become temporarily blocked.

---

# 15. SUPPORT FLOW

The support system handles question disputes, payment complaints, account recovery, creator appeals, refund requests, technical issues, and moderation escalations.

Support agents inspect user activity, wallet history, test sessions, creator disputes, and transaction logs to resolve issues.

### Support Test Cases

If users report incorrect questions, moderation review should safely exclude disputed questions from scoring when confirmed invalid. If payment disputes occur, transaction reconciliation should trace Razorpay references, wallet logs, and unlock states correctly. If support agents impersonate accounts, all support actions should remain securely audited.

---

# 16. NOTIFICATION FLOW

Notifications drive daily engagement through streak reminders, leaderboard wins, subscription reminders, material updates, exam alerts, creator announcements, payment confirmations, and recommendation prompts.

Notifications are delivered through in-app alerts, email, push notifications, WhatsApp, and SMS fallback systems.

### Notification Test Cases

If users disable certain notification categories, those channels should immediately stop while preserving critical security alerts. If WhatsApp delivery fails, email fallback should activate automatically. If unread notifications exceed thresholds, digest batching should begin.

---

# 17. ERROR HANDLING FLOW

Ranko continuously handles unexpected states safely through fallback experiences, retry systems, recovery flows, and graceful degradation.

Broken pages should never expose raw server failures, empty crashes, or database stack traces.

### Error Handling Test Cases

If users access deleted materials, contextual recovery pages should appear with recommended alternatives instead of blank 404 screens. If APIs fail temporarily, cached states and retry controls should activate automatically. If users lose internet during purchases, reconciliation systems should restore accurate transaction states after reconnect.

---

# 18. SECURITY FLOW

Security systems continuously protect accounts, wallets, tests, creator payouts, and materials.

The platform monitors:

* suspicious logins
* duplicate sessions
* fraud attempts
* abnormal purchases
* exploit behavior
* referral abuse
* leaderboard manipulation
* creator self-purchases

### Security Test Cases

If suspicious login behavior occurs from unusual locations, the system should generate security alerts immediately. If referral abuse patterns are detected, rewards should freeze pending investigation. If creators attempt self-purchases through linked devices or payment methods, fraud systems should block earnings inflation.

---

# 19. MOBILE & PWA FLOW

Ranko operates as a mobile-first Progressive Web App optimized for low-bandwidth and rural network conditions. Cached offline reading, adaptive loading, responsive testing interfaces, and installable home-screen support improve accessibility.

### Mobile Test Cases

If learners install Ranko as a PWA, offline learning should remain available for cached materials. If mobile internet fluctuates during tests, synchronization recovery should preserve answers safely. If large PDFs load on low-end devices, progressive rendering should prevent crashes.

---

# 20. FUTURE SCALE FLOW

The platform architecture supports future expansion into additional Indian examinations, AI tutors, live mock events, coaching-center ecosystems, district-level competitions, and national creator economies.

Ranko is designed not as a static educational website but as a continuously evolving learning ecosystem capable of supporting millions of learners, creators, moderators, and institutional partners simultaneously.
