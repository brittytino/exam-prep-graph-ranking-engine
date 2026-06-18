# QUBRA: COMPLETE PRODUCT FLOW RECONSTRUCTION

## SECTION 1 — PRODUCT OVERVIEW

Qubra is a comprehensive ed-tech platform and creator economy ecosystem designed primarily for competitive exam preparation (specifically targeting bilingual English/Tamil audiences, such as TNPSC). It solves the problem of decentralized study materials and unorganized test preparation by providing a unified, gamified learning environment where students can purchase materials, take adaptive tests, and track their analytics, while creators can monetize their educational content.

**Roles:**
* **Student:** The primary consumer. They buy materials, take daily tests, maintain streaks, and compete on leaderboards.
* **Creator:** The content provider. They undergo KYC verification, upload materials (PDFs, videos), and earn a revenue share from student purchases.
* **Admin:** The platform moderator. They manage users, approve creators, handle disputes, and monitor anti-piracy alerts.
* **Platform:** The automated system. It handles gamification, SM2 spaced repetition for revision, recommendation engines, and leaderboard calculations.

**Money Flow:**
Money enters the system via a Wallet Top-up (using Razorpay). Students maintain a wallet balance (`balance_paise`). When a student purchases a material or subscription, the amount is deducted from their wallet, and a ledger entry is created. A percentage of that amount is credited to the Creator's earnings (`creator_earning`). Creators can request withdrawals once they hit a minimum threshold, which the admin processes.

**Content Flow:**
Creators draft materials and submit them for review. Admins moderate and publish them. Once published, materials become available on the marketplace. PDFs are secured via Cloudinary with DRM, signed URLs, and dynamic watermarking (stamping the user's details on the PDF to prevent piracy).

**Learning Flow:**
Learning is structured hierarchically: `Exam -> Subject -> Topic -> Material / Question`. Students consume materials to understand concepts and take tests to validate knowledge. The system tracks their accuracy per topic (`UserTopicStat`) and uses this to calculate a `burnout_score` and `test_readiness`.

---

## SECTION 2 — STUDENT JOURNEY

**Landing Page & Login:**
The student lands on the Next.js frontend. They click "Login" and enter their phone number or email. The system generates an OTP (`AuthOtp`), hashes it, stores it in the database, and sends it via the `qubra_email` or SMS queue. Alternatively, they can use Google OAuth (`googleSub`).

**Session & User Creation:**
Upon verifying the OTP, the API generates a JWT. If the user doesn't exist, a new `User` record is created with the `student` role. 

**Onboarding:**
The user is redirected to the `/onboarding` route. They fill in their `fullName`, `district`, and language preferences (`ta` or `en`). Crucially, they select their `TargetExams` (e.g., TNPSC Group 4). They can also enter a referral code, which triggers the `qubra_referral` queue to evaluate and credit the referrer.

**Post-Onboarding:**
Once `onboardingCompleted` is true, they are dropped into the main Dashboard.

---

## SECTION 3 — DASHBOARD FLOW

**Dashboard Loading:**
The dashboard aggregates data from multiple sources. It fetches the `UserStreak` (current streak, best streak). It fetches `UserTopicStat` to identify "Weak Topics" (topics with the lowest accuracy). It fetches `DailySession` to see if the user has completed their daily goal (`daily_goal_minutes`).

**Recommendations:**
A recommendation engine evaluates the student's `test_readiness` and `topicStats` to suggest materials or tests. If a student failed a test on "Polity", the engine recommends a Polity PDF. 

**Fallback Behaviour:**
If the Redis cache (which stores dashboard aggregates) is down, the system falls back to querying PostgreSQL. If the user is brand new, the recommendation engine shows trending or default PYQ (Previous Year Questions) materials.

---

## SECTION 4 — LEARNING FLOW

**Learn Page:**
The user navigates to `/user/learn`. They browse by `Subject` and `Topic`. For each topic, they see associated `Materials` and `Questions`.

**Revision Queue & SM2 Logic:**
Qubra employs a Spaced Repetition System (SM2). A nightly cron job (`qubra_cron` -> `calculate_revisions`) evaluates the student's past performance. If a student struggled with a concept (`ConceptMastery`), it gets added to their `RevisionQueue` to be tested again the next day. 

**Content Access:**
When a student clicks a material, the API checks `MaterialAccessLog` and `Purchase` tables. If they haven't bought it, they are prompted to pay.

---

## SECTION 5 — MATERIALS FLOW

**Browse & Purchase:**
The student browses the `/user/materials` route. They see the price in paise. Clicking "Buy" triggers a transaction against their `Wallet`.

**Access Checks & DRM:**
Once purchased, the student can view the material. For PDFs, Qubra employs strict DRM. The file is not served directly. Instead, the backend generates a short-lived signed URL (`signed_url_expires_at`).

**Watermarking & Security:**
Before the PDF is served, a worker dynamically stamps the PDF with `watermarkText` (usually the student's email/phone and a transaction ID). This deters piracy. Progress is tracked in `MaterialReadingProgress` (last page read), syncing back to the DB to allow resuming.

---

## SECTION 6 — TEST ENGINE FLOW

**Lifecycle:**
1. **Student starts test:** The frontend hits `/api/tests/start`. A `TestSession` is created in PostgreSQL with status `active`.
2. **Question Selection:** The adaptive engine selects questions based on `UserTopicStat`. It heavily weights "weak concepts". It also pulls PYQs if applicable.
3. **Delivery:** Questions are sent to the client. A `serverDeadline` is set.
4. **Heartbeat & Autosave:** The frontend sends a heartbeat via SSE (Server-Sent Events) or periodic polling. Selected answers update `TestAttemptAnswer` in real-time.
5. **Integrity:** The frontend captures a `tabFingerprint` to detect cheating. `warningCount` increments if they switch tabs.
6. **Submission:** User clicks submit, or time expires. The API calculates the `score`, applies `negativeMarks`, and calculates `accuracy`. 
7. **Scoring:** The `TestAttempt` is finalized.
8. **Updates:** The `qubra_analytics` queue is triggered to update `UserTopicStat`. The `qubra_leaderboard` queue is triggered to update their rank.

---

## SECTION 7 — ANALYTICS FLOW

**User Analytics:**
Analytics are deeply granular. Every test attempt updates `correctCount` and `attemptedCount` in `UserTopicStat`. 

**Calculation:**
`accuracy` is simply `(correctCount / attemptCount) * 100`. The `burnoutScore` and `testReadiness` are calculated by background workers analyzing the frequency of tests and score trajectory.

**Snapshots:**
A cron job creates `UserAnalyticsSnapshot` records daily or weekly to plot historical trend graphs on the frontend (`recharts` is used).

---

## SECTION 8 — LEADERBOARD FLOW

**Redis Sorted Sets:**
Leaderboards require high performance. Qubra uses Redis Sorted Sets (`ZADD`). When a test finishes, the `qubra_leaderboard` worker updates the user's score in the `daily`, `weekly`, and `monthly` sorted sets.

**Sync back to DB:**
To ensure persistence, the Redis data periodically syncs back to the `LeaderboardProfile` table in PostgreSQL. At the end of the week, a `LeaderboardSnapshot` is captured and saved as JSON.

---

## SECTION 9 — SEARCH FLOW

**Search:**
The user clicks the search modal (`/search/page.tsx`). Qubra supports Full-Text Search across English and Tamil (`name_ta`, `name_en`). 
The backend queries the `Material`, `Exam`, and `Topic` tables using PostgreSQL text search vectors or trigram matching. 

---

## SECTION 10 — BOOKMARKS FLOW

**Bookmarks:**
A simple feature where students save materials for later. Handled via the `MaterialBookmark` table. The frontend fetches this list on `/user/bookmarks`.

---

## SECTION 11 — DOWNLOADS FLOW

**Offline Support:**
On mobile (Capacitor), users can download materials. The frontend hits an endpoint that validates permissions. The downloaded encrypted file is stored locally using `@capacitor/filesystem` and `capacitor-secure-storage-plugin`. Access is tracked in `MaterialAccessLog`.

---

## SECTION 12 — PAYMENTS FLOW

**Wallet Topup:**
1. Student clicks "Add Money".
2. Backend creates a Razorpay order and returns `providerOrderId`.
3. Frontend opens Razorpay UI.
4. On success, Razorpay fires a webhook to `/api/payments/webhook`.
5. Backend verifies the signature. 
6. Using an `idempotencyKey`, it creates a `WalletTransaction` (type `top_up`) and updates `Wallet.balancePaise`.
7. Subscriptions or Purchases then seamlessly deduct from this wallet balance, ensuring zero external payment gateway latency during study sessions.

---

## SECTION 13 — CREATOR ECONOMY FLOW

**Lifecycle:**
1. **Onboarding:** User applies to be a creator (`/creator/onboarding`). Status is `pending`. They provide `panNumber` and `bankAccountEncrypted`.
2. **Approval:** Admin approves them. Status changes to `verified`.
3. **Publishing:** Creator uploads a PDF. Status is `draft`. They submit for review. Admin approves it to `published`.
4. **Earnings:** A student buys the material. The `qubra_payment` worker calculates the revenue share and inserts a `CreatorEarning` record.
5. **Withdrawal:** Creator requests payout once they hit `withdrawalMinimumPaise` (default ₹500). Admin processes it out-of-band and marks it `paid`.

---

## SECTION 14 — NOTIFICATIONS FLOW

**Architecture:**
Notifications are entirely asynchronous. When an event occurs (e.g., test submitted), the backend enqueues a job to `qubra_notifications` or `qubra_email`. 
Workers pick up the job, compile the `EmailTemplate` (e.g., `streak_broken`), and dispatch it via Nodemailer/AWS SES. On mobile, it triggers Capacitor Push Notifications.

---

## SECTION 15 — ADMIN FLOW

**Admin Dashboard:**
The `/admin` routes are protected by role checks (`role === 'admin'`).
Admins have CRUD access to `Exams`, `Subjects`, `Topics`, and `Questions`. 
They handle moderation by reviewing `ContentStatus.review` items.
They monitor the `ContentPiracyEvent` table via the `anti-piracy` module, suspending users who trigger DRM alerts.

---

## SECTION 16 — SECURITY FLOW

* **Auth:** JWTs stored in secure HttpOnly cookies.
* **Proctoring:** During tests, tab switching increments `warningCount` (`tab_fingerprint`).
* **DRM:** Cloudinary signed URLs. PDFs are dynamically watermarked.
* **Data:** Bank accounts in the Creator table are encrypted (`bankAccountEncrypted`).
* **Concurrency:** Wallet updates use strict database transactions and idempotency keys to prevent double-spending.

---

## SECTION 17 — DATABASE FLOW

**Architecture:**
PostgreSQL managed by Prisma. 
* **Core:** `User`, `Exam`, `Subject`, `Topic`.
* **Materials:** `Material`, `MaterialAccessLog`, `MaterialReadingProgress`.
* **Tests:** `TestSession`, `TestAttempt`, `Question`, `UserTopicStat`.
* **Finance:** `Wallet`, `WalletTransaction`, `Purchase`, `CreatorEarning`.
Gamification heavily relies on `UserStreak` and `DailySession`.

---

## SECTION 18 — WORKERS & QUEUES

**BullMQ System:**
Running on Redis, the worker handles:
* `payment`: Payment verification and rev-share calculation.
* `email`: Dispatching transactional emails.
* `leaderboard`: Updating sorted sets.
* `streak`: Updating daily streaks.
* `analytics`: Heavy math for test readiness.
* `cron`: Nightly tasks for SM2 spaced repetition (`calculate_revisions`).

---

## SECTION 19 — MOBILE FLOW

**Capacitor Implementation:**
The codebase is structured to build natively for iOS and Android via `NEXT_PUBLIC_IS_MOBILE=true`. 
* Uses `@capacitor/push-notifications` for alerts.
* Uses `@capgo/capacitor-native-biometric` for FaceID/TouchID login.
* Uses `@capacitor/filesystem` for offline downloaded PDFs.
* UI components adapt using CSS media queries and Capacitor plugins (e.g., safe area insets).

---

## SECTION 20 — COMPLETE END-TO-END USER STORIES

**1. Student purchases content:**
A student taps a premium PDF. The frontend checks the local wallet state. It hits `/api/marketplace/purchase`. The API checks `Wallet.balancePaise`. It deducts the amount, creates a `WalletTransaction`, creates a `Purchase` record, and enqueues a `qubra_payment` job. The worker creates a `CreatorEarning` record. The frontend is told success. The student clicks "Read". The API generates a watermarked signed URL. The PDF renders.

**2. Student becomes top ranker:**
A student completes a Mock Test. `TestAttempt` is saved. `accuracy` is 98%. The API enqueues `update_leaderboard`. The BullMQ worker receives it, increments their score in the Redis Sorted Set `leaderboard:daily:exam123`. Their rank jumps to #1. The frontend, polling the leaderboard API, instantly reflects the gold medal icon next to their `avatarUrl`.

**3. Creator earns money:**
A verified creator uploads "Polity PYQ 2023". Admin approves. A student buys it for ₹100. The worker calculates a 70% rev-share. A `CreatorEarning` of ₹70 is credited. Over a month, this happens 100 times. Their balance hits ₹7000. They go to `/creator/earnings` and click "Withdraw". Status becomes `requested`. Admin reviews, wires the money, and marks it `paid`.

---

## FINAL REQUIREMENT

1. **Fully implemented:** Next.js Auth, PostgreSQL Schema, Prisma ORM, BullMQ Worker infrastructure, Wallet ledger logic, Adaptive testing schema, Creator KYC schema.
2. **Partially implemented:** The SM2 Spaced Repetition (schema exists, logic is queued via cron, but deep UI integration is likely basic).
3. **Technically implemented but not surfaced in UI:** `burnoutScore` and `testReadiness` exist in the DB and are likely calculated, but specific complex UI widgets for them might be missing.
4. **Features that exist in UI but are not used:** N/A (requires deeper dynamic trace, but schemas are tight).
5. **Dead code:** `qubra-api/fix_api_errors.mjs` and `sql-downloads.snippet` are scratch files. 
6. **Dead routes:** `/internal/page.tsx` seems to be an old or shadowed route, likely replaced by proper `/admin` routes.
7. **Duplicate functionality:** `qubra-api` seems to duplicate the `/api` routes inside its `app/api` directory, despite Next.js typically handling APIs in the main web app, implying a strict microservice-like separation.
8. **Overengineered areas:** Using a full Wallet/Ledger system (`WalletTransaction`, `idempotencyKey`) instead of direct Stripe/Razorpay checkouts. This is enterprise-grade but heavily complex for a startup.
9. **Underengineered areas:** Search currently relies on basic PostgreSQL matching; a dedicated engine like Typesense or Elasticsearch is missing for complex Tamil/English phonetic search.
