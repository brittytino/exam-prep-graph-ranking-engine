import "package:flutter/material.dart";
import "package:flutter/services.dart";
import "package:google_fonts/google_fonts.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/core/session_store.dart";
import "package:ranko_mobile/src/features/material/material_page.dart";
import "package:ranko_mobile/src/features/test/test_page.dart";
import "package:ranko_mobile/src/models.dart";
import "package:ranko_mobile/src/theme/app_colors.dart";

class HomePage extends StatefulWidget {
  const HomePage({
    super.key,
    required this.currentUserEmail,
    required this.examId,
    this.onNavigateToProfile,
    this.onNavigateToMaterials,
    this.onNavigateToAnalytics,
    this.onNavigateToLeaderboard,
  });

  final String currentUserEmail;
  final String examId;
  final VoidCallback? onNavigateToProfile;
  final VoidCallback? onNavigateToMaterials;
  final VoidCallback? onNavigateToAnalytics;
  final VoidCallback? onNavigateToLeaderboard;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  DailySessionBundle? _dailySession;
  Map<String, dynamic>? _dashboard;
  bool _loading = true;
  int _selectedNavIndex = 0;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    final apiClient = context.read<ApiClient>();
    try {
      final daily = await apiClient.createDailySession(
          examId: widget.examId.isEmpty ? widget.examId : widget.examId);
      final dashboard = await apiClient
          .getDashboard(widget.examId.isEmpty ? widget.examId : widget.examId);
      if (!mounted) return;
      setState(() {
        _dailySession = daily;
        _dashboard = dashboard;
        _loading = false;
      });
      await SessionStore.instance.saveCachedJson("dashboard_cache", dashboard);
    } catch (_) {
      final cached =
          await SessionStore.instance.getCachedJson("dashboard_cache");
      if (!mounted) return;
      setState(() {
        _dashboard = cached;
        _loading = false;
      });
    }
  }

  String _getGreeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return "Good Morning,";
    if (hour < 17) return "Good Afternoon,";
    return "Good Evening,";
  }

  // ─── HEADER ───────────────────────────────────────────────────────────────
  Widget _buildHeader() {
    return Row(
      children: [
        // Ranko Logo Icon
        Image.asset(
          'assets/Ranko-logo.png',
          height: 32,
          fit: BoxFit.contain,
        ),
        const SizedBox(width: 12),
        // Ranko Text
        Text(
          "Ranko",
          style: GoogleFonts.montserrat(
            fontSize: 28,
            fontWeight: FontWeight.w500,
            color: AppColors.textPrimary,
            letterSpacing: -1,
          ),
        ),
        const Spacer(),
        // Bell Icon
        Container(
          width: 42,
          height: 42,
          decoration: BoxDecoration(
            color: AppColors.cardBackground,
            shape: BoxShape.circle,
            border: Border.all(color: AppColors.borderSubtle, width: 1.5),
          ),
          child: const Icon(Icons.notifications_none_rounded,
              color: AppColors.textPrimary, size: 20),
        ),
        const SizedBox(width: 12),
        // Profile Avatar
        const CircleAvatar(
          radius: 21,
          backgroundImage: NetworkImage('https://i.pravatar.cc/150?u=sathish'),
        ),
      ],
    );
  }

  // ─── GREETING + STREAK ────────────────────────────────────────────────────
  Widget _buildGreetingSection(int streak) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        // Greeting text
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                _getGreeting(),
                style: const TextStyle(
                  color: AppColors.textSecondary,
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 4),
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Text(
                    "Sathish",
                    style: GoogleFonts.montserrat(
                      fontSize: 28,
                      fontWeight: FontWeight.w600,
                      color: const Color(0xFF0F172A),
                      letterSpacing: -0.5,
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Text("👋", style: TextStyle(fontSize: 26)),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                "Let's achieve your goal today!",
                style: GoogleFonts.montserrat(
                  color: const Color(0xFF64748B),
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
        // Streak Card
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(24),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.04),
                blurRadius: 20,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.local_fire_department_rounded,
                      color: Color(0xFFFF5200), size: 28),
                  const SizedBox(width: 6),
                  Text(
                    "$streak",
                    style: GoogleFonts.montserrat(
                      fontSize: 28,
                      fontWeight: FontWeight.w700,
                      color: const Color(0xFFFF5200),
                      letterSpacing: -1,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                "Day Streak",
                style: GoogleFonts.montserrat(
                  fontSize: 12,
                  color: const Color(0xFFFF5200),
                  fontWeight: FontWeight.w700,
                  letterSpacing: 0.2,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  // ─── DAILY MINI TEST CARD ─────────────────────────────────────────────────
  Widget _buildMiniTestCard() {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF1D4ED8), Color(0xFF3B82F6)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF2563EB).withOpacity(0.4),
            blurRadius: 10,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Stack(
        children: [
          // Soft Decorative Glow
          Positioned(
            right: -50,
            top: 0,
            bottom: 0,
            child: Container(
              width: 180,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    Colors.white.withOpacity(0.15),
                    Colors.white.withOpacity(0),
                  ],
                ),
              ),
            ),
          ),
          Positioned(
            right: -40,
            top: 0,
            bottom: 0,
            child: Transform.rotate(
              angle: -0.1, // Subtle dynamic tilt
              child: Image.asset(
                'assets/target.png',
                width: 150,
                fit: BoxFit.contain,
                errorBuilder: (context, error, stackTrace) => const Icon(
                    Icons.track_changes_rounded,
                    color: Colors.white30,
                    size: 100),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Container(
                            padding: const EdgeInsets.all(7),
                            decoration: BoxDecoration(
                              color: Colors.white.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Icon(Icons.track_changes_rounded,
                                color: Colors.white, size: 18),
                          ),
                          const SizedBox(width: 10),
                          const Expanded(
                            child: Text(
                              "Start Daily Mini Test",
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 17,
                                fontWeight: FontWeight.w800,
                                height: 1.2,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        "10 Questions \u2022 10 Minutes",
                        style: TextStyle(color: Colors.white70, fontSize: 12),
                      ),
                      const SizedBox(height: 14),
                      GestureDetector(
                        onTap: _dailySession == null
                            ? null
                            : () {
                                Navigator.of(context).push(MaterialPageRoute(
                                  builder: (_) => TestPage(
                                      miniTest: _dailySession!.miniTest),
                                ));
                              },
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 18, vertical: 10),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(12),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.15),
                                blurRadius: 8,
                                offset: const Offset(0, 3),
                              ),
                            ],
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                "Start Now",
                                style: TextStyle(
                                  color: Color(0xFF2563EB),
                                  fontWeight: FontWeight.w700,
                                  fontSize: 13,
                                ),
                              ),
                              SizedBox(width: 5),
                              Icon(Icons.arrow_forward_rounded,
                                  color: Color(0xFF2563EB), size: 13),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 80),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ─── TODAY'S CONCEPT CARD ─────────────────────────────────────────────────
  Widget _buildConceptCard() {
    final title =
        (_dailySession?.concept?["title"] ?? "Fundamental Rights") as String;
    final subject =
        (_dailySession?.concept?["subject"] ?? "Indian Polity") as String;
    final materialId = (_dailySession?.concept?["id"] ?? "polity_1") as String;

    return GestureDetector(
      onTap: () {
        Navigator.of(context).push(MaterialPageRoute(
            builder: (_) => StudyMaterialPage(materialId: materialId)));
      },
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.cardBackground,
          borderRadius: BorderRadius.circular(24),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // Left content
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    "Today's Concept",
                    style: TextStyle(
                      color: AppColors.textSecondary,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textPrimary,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    subject,
                    style: const TextStyle(
                      color: AppColors.textSecondary,
                      fontSize: 13,
                      fontWeight: FontWeight.w400,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: const [
                      Text(
                        "Continue Learning",
                        style: TextStyle(
                          color: Color(0xFF2563EB),
                          fontWeight: FontWeight.w700,
                          fontSize: 14,
                        ),
                      ),
                      SizedBox(width: 4),
                      Icon(Icons.arrow_forward_rounded,
                          color: Color(0xFF2563EB), size: 15),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            // Building image
            Image.asset(
              'assets/building.png',
              width: 120,
              height: 120,
              errorBuilder: (context, error, stackTrace) => const Icon(
                  Icons.account_balance_rounded,
                  color: Color(0xFF94A3B8),
                  size: 60),
            ),
          ],
        ),
      ),
    );
  }

  // ─── STAT CARD ────────────────────────────────────────────────────────────
  Widget _buildStatCard(
      String label, String value, String trend, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        decoration: BoxDecoration(
          color: AppColors.cardBackground,
          borderRadius: BorderRadius.circular(18),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.2),
              blurRadius: 2,
              offset: const Offset(0, 1),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            // Label on left, icon on far right
            Row(
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 11,
                    fontWeight: FontWeight.w600, // bolder label
                  ),
                ),
                const Spacer(),
                Icon(icon, color: color, size: 15),
              ],
            ),
            const SizedBox(height: 8),
            // Large bold value
            Text(
              value,
              style: const TextStyle(
                fontSize: 26, // bigger
                fontWeight: FontWeight.w900,
                color: AppColors.textPrimary, // darker for contrast
                letterSpacing: -1.0,
              ),
            ),
            const SizedBox(height: 5),
            // Green trend arrow
            Row(
              children: [
                const Icon(Icons.arrow_upward_rounded,
                    color: Color(0xFF22C55E), size: 12),
                const SizedBox(width: 2),
                Text(
                  trend,
                  style: const TextStyle(
                    color: Color(0xFF22C55E),
                    fontSize: 12,
                    fontWeight: FontWeight.w700, // bolder trend
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // ─── WEAK TOPICS LIST ─────────────────────────────────────────────────────
  Widget _buildWeakTopicsSection(List<dynamic> weakTopics) {
    if (weakTopics.isEmpty) return const SizedBox();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 32),
        const Text("Weak Topics Focus",
            style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimary)),
        const SizedBox(height: 16),
        ...weakTopics.map((item) {
          final t = item as Map<String, dynamic>;
          final name = t["nameTa"] ?? t["nameEn"] ?? t["topicId"] ?? "-";
          final accuracy = (t["accuracy"] as num?)?.toStringAsFixed(1) ?? "0.0";
          return Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            decoration: BoxDecoration(
              color: AppColors.cardBackground,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.borderSubtle),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    name.toString(),
                    style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                        fontSize: 14),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEF4444).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    "$accuracy%",
                    style: const TextStyle(
                        color: Color(0xFFEF4444),
                        fontWeight: FontWeight.bold,
                        fontSize: 12),
                  ),
                ),
              ],
            ),
          );
        }).toList(),
      ],
    );
  }

  // ─── BUILD ────────────────────────────────────────────────────────────────
  @override
  Widget build(BuildContext context) {
    final streak = _dailySession?.currentStreak ??
        (_dashboard?["streak"]?["current_streak"] ?? 0) as int;
    final stats = _dashboard?["stats"] ??
        {"accuracy": "78%", "rank": "#142", "tests": "24"};
    final weakTopics = (_dashboard?["weakTopics"] as List<dynamic>?) ?? [];

    return Scaffold(
      backgroundColor: AppColors.scaffoldBackground,
      appBar: AppBar(
        backgroundColor: AppColors.scaffoldBackground,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        automaticallyImplyLeading: false,
        toolbarHeight: 60,
        titleSpacing: 20,
        systemOverlayStyle: SystemUiOverlayStyle.dark,
        title: _buildHeader(),
      ),
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.accent,
          onRefresh: () async {
            setState(() => _loading = true);
            await _loadDashboard();
          },
          child: CustomScrollView(
            slivers: [
              SliverToBoxAdapter(
                child: Padding(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 20, vertical: 0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 20),
                      // 2. Greeting + Streak
                      _buildGreetingSection(streak),
                      const SizedBox(height: 18),

                      // 3. Daily Mini Test Card
                      _buildMiniTestCard(),
                      const SizedBox(height: 20),

                      // 4. Today's Concept Card
                      _buildConceptCard(),
                      const SizedBox(height: 28),

                      // 5. Your Progress
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            "Your Progress",
                            style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textPrimary),
                          ),
                          TextButton(
                            onPressed: widget.onNavigateToAnalytics,
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  "See All",
                                  style: GoogleFonts.montserrat(
                                      color: const Color(0xFF3B82F6),
                                      fontSize: 13,
                                      fontWeight: FontWeight.bold),
                                ),
                                const SizedBox(width: 4),
                                const Icon(
                                  Icons.arrow_forward_ios_rounded,
                                  size: 12,
                                  color: Color(0xFF3B82F6),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          _buildStatCard(
                            "Accuracy",
                            stats["accuracy"] ?? "78%",
                            "12%",
                            Icons.insights_rounded,
                            Colors.green,
                          ),
                          const SizedBox(width: 10),
                          _buildStatCard(
                            "Rank",
                            stats["rank"] ?? "#142",
                            "32",
                            Icons.emoji_events_rounded,
                            Colors.orange,
                          ),
                          const SizedBox(width: 10),
                          _buildStatCard(
                            "Tests",
                            stats["tests"] ?? "24",
                            "6",
                            Icons.assignment_rounded,
                            Colors.blue,
                          ),
                        ],
                      ),

                      // 6. Weak Topics (if any)
                      _buildWeakTopicsSection(weakTopics),

                      const SizedBox(height: 40),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
