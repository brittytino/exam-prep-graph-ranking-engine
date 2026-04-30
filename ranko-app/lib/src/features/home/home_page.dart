import "package:flutter/material.dart";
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
  String _status = "Loading your adaptive session...";
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    final apiClient = context.read<ApiClient>();
    try {
      final daily = await apiClient.createDailySession(examId: widget.examId.isEmpty ? _fallbackExamId() : widget.examId);
      final dashboard = await apiClient.getDashboard(widget.examId.isEmpty ? _fallbackExamId() : widget.examId);

      if (!mounted) return;

      setState(() {
        _dailySession = daily;
        _dashboard = dashboard;
        _status = "Ready to learn!";
        _loading = false;
      });

      await SessionStore.instance.saveCachedJson("dashboard_cache", dashboard);
    } catch (_) {
      final cached = await SessionStore.instance.getCachedJson("dashboard_cache");
      if (!mounted) return;

      setState(() {
        _dashboard = cached;
        _status = cached == null ? "Unable to load data." : "Offline Mode";
        _loading = false;
      });
    }
  }

  String _fallbackExamId() => widget.examId;

  Widget _buildDailyActionCard() {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.primary, AppColors.secondary],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: AppColors.primary.withAlpha(77), // ~0.3 opacity
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.white.withAlpha(51), // ~0.2 opacity
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(Icons.flash_on_rounded, color: Colors.white),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: const [
                    Text(
                      "Daily Mini Test",
                      style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                    ),
                    Text(
                      "5 Questions • Based on weak concepts",
                      style: TextStyle(color: Colors.white70, fontSize: 13),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: _dailySession == null
                ? null
                : () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => TestPage(miniTest: _dailySession!.miniTest),
                      ),
                    );
                  },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white,
              foregroundColor: AppColors.primary,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              padding: const EdgeInsets.symmetric(vertical: 16),
            ),
            child: const Text("Start Now", style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
          ),
        ],
      ),
    );
  }

  Widget _buildStreakCard(int streak) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.backgroundSecondary,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.borderSubtle),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("Current Streak", style: TextStyle(color: AppColors.textSecondary, fontSize: 14)),
              const SizedBox(height: 4),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text("$streak", style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: Colors.white)),
                  const Padding(
                    padding: EdgeInsets.only(bottom: 6, left: 4),
                    child: Text("Days", style: TextStyle(color: AppColors.textSecondary)),
                  ),
                ],
              ),
            ],
          ),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.warning.withValues(alpha: 0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.local_fire_department_rounded, color: AppColors.warning, size: 32),
          ),
        ],
      ),
    );
  }

  Widget _buildConceptCard() {
    if (_dailySession?.concept == null) return const SizedBox();

    return GestureDetector(
      onTap: () {
        final materialId = _dailySession!.concept!["id"] as String;
        Navigator.of(context).push(MaterialPageRoute(builder: (_) => StudyMaterialPage(materialId: materialId)));
      },
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.backgroundSecondary,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: AppColors.borderSubtle),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.menu_book_rounded, color: AppColors.secondary, size: 20),
                const SizedBox(width: 8),
                Text(
                  "High-Value Concept to Read",
                  style: TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w600, fontSize: 13),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              (_dailySession!.concept!["title"] ?? "Concept") as String,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
            ),
            const SizedBox(height: 8),
            Text(
              (_dailySession!.concept!["summary"] ?? "") as String,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(color: AppColors.textSecondary, height: 1.5),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickActions() {
    final actions = [
      {"icon": Icons.library_books_rounded, "label": "Study Materials", "color": AppColors.primary, "onTap": widget.onNavigateToMaterials},
      {"icon": Icons.analytics_rounded, "label": "Analytics", "color": AppColors.secondary, "onTap": widget.onNavigateToAnalytics},
      {"icon": Icons.emoji_events_rounded, "label": "Leaderboard", "color": AppColors.warning, "onTap": widget.onNavigateToLeaderboard},
      {"icon": Icons.quiz_rounded, "label": "Mock Test", "color": AppColors.success, "onTap": () {
        Navigator.of(context).pushNamed("/mock_test");
      }},
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 1.5,
      ),
      itemCount: actions.length,
      itemBuilder: (context, index) {
        final action = actions[index];
        return GestureDetector(
          onTap: action["onTap"] as VoidCallback?,
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.backgroundSecondary,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.borderSubtle),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: (action["color"] as Color).withValues(alpha: 0.15),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(action["icon"] as IconData, color: action["color"] as Color, size: 24),
                ),
                const SizedBox(height: 8),
                Text(
                  action["label"] as String,
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final streak = _dailySession?.currentStreak ?? (_dashboard?["streak"]?["current_streak"] ?? 0);
    final weakTopics = (_dashboard?["weakTopics"] as List<dynamic>?) ?? [];

    return Scaffold(
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.primary,
          backgroundColor: AppColors.backgroundSecondary,
          onRefresh: () async {
            setState(() {
              _loading = true;
              _status = "Refreshing...";
            });
            await _loadDashboard();
          },
          child: CustomScrollView(
            slivers: [
              SliverAppBar(
                floating: true,
                backgroundColor: AppColors.backgroundPrimary,
                elevation: 0,
                title: Row(
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(color: AppColors.success, shape: BoxShape.circle),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      _status,
                      style: TextStyle(fontSize: 14, color: AppColors.textSecondary, fontWeight: FontWeight.normal),
                    ),
                  ],
                ),
                actions: [
                  IconButton(
                    icon: const Icon(Icons.person_outline, color: AppColors.textSecondary),
                    onPressed: widget.onNavigateToProfile,
                  )
                ],
              ),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
                sliver: SliverList(
                  delegate: SliverChildListDelegate([
                    Text("Hello!", style: Theme.of(context).textTheme.displayLarge),
                    const SizedBox(height: 24),
                    
                    if (_loading) const LinearProgressIndicator(color: AppColors.primary, backgroundColor: AppColors.backgroundTertiary),
                    
                    _buildStreakCard(streak),
                    const SizedBox(height: 20),
                    
                    _buildDailyActionCard(),
                    const SizedBox(height: 20),
                    
                    _buildConceptCard(),
                    const SizedBox(height: 20),

                    _buildQuickActions(),
                    const SizedBox(height: 32),

                    Text("Weak Topics Focus", style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 16),
                  ]),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                sliver: weakTopics.isEmpty
                    ? SliverToBoxAdapter(
                        child: Text(
                          "No weak topic data yet. Attempt tests to build insights.",
                          style: TextStyle(color: AppColors.textSecondary),
                        ),
                      )
                    : SliverList(
                        delegate: SliverChildBuilderDelegate(
                          (context, index) {
                            final item = weakTopics[index] as Map<String, dynamic>;
                            final name = item["nameTa"] ?? item["nameEn"] ?? item["topicId"];
                            final accuracy = (item["accuracy"] as num?)?.toStringAsFixed(2) ?? "0.00";
                            
                            return Container(
                              margin: const EdgeInsets.only(bottom: 12),
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: AppColors.backgroundTertiary,
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      name.toString(),
                                      style: const TextStyle(fontWeight: FontWeight.w500, color: Colors.white),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                    decoration: BoxDecoration(
                                      color: AppColors.error.withValues(alpha: 0.1),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                    child: Text(
                                      "$accuracy%",
                                      style: const TextStyle(color: AppColors.error, fontWeight: FontWeight.bold, fontSize: 12),
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                          childCount: weakTopics.length,
                        ),
                      ),
              ),
              const SliverToBoxAdapter(child: SizedBox(height: 40)),
            ],
          ),
        ),
      ),
    );
  }
}
