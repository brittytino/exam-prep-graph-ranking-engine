import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:ranko_mobile/src/features/test/test_running_page.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class TestsHubPage extends StatefulWidget {
  const TestsHubPage({super.key});

  @override
  State<TestsHubPage> createState() => _TestsHubPageState();
}

class _TestsHubPageState extends State<TestsHubPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // --- Header ---
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Tests',
                    style: GoogleFonts.montserrat(
                      fontSize: 32,
                      fontWeight: FontWeight.w500, // Thin
                      color: AppColors.textPrimary,
                      letterSpacing: -0.5,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Evaluate your preparation',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: AppColors.textTertiary,
                      letterSpacing: 0.1,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // --- Custom Tab Bar ---
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: TabBar(
                controller: _tabController,
                indicatorColor: AppColors.primary,
                indicatorWeight: 3,
                indicatorSize: TabBarIndicatorSize.label,
                labelColor: AppColors.primary,
                unselectedLabelColor: AppColors.textSecondary,
                labelStyle: GoogleFonts.montserrat(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.2,
                ),
                unselectedLabelStyle: GoogleFonts.montserrat(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  letterSpacing: -0.2,
                ),
                labelPadding: const EdgeInsets.symmetric(horizontal: 24),
                isScrollable: false,
                padding: EdgeInsets.zero,
                indicatorPadding: const EdgeInsets.only(top: 45),
                dividerColor: Colors.transparent,
                tabs: const [
                  Tab(text: 'All Tests'),
                  Tab(text: 'Topic Tests'),
                  Tab(text: 'PYQs'),
                ],
              ),
            ),
            Container(
              margin: const EdgeInsets.symmetric(horizontal: 28),
              height: 1,
              color: AppColors.divider,
            ),

            // --- Content ---
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildTestList(),
                  const Center(child: Text('Topic Tests Coming Soon')),
                  const Center(child: Text('Previous Year Questions Coming Soon')),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTestList() {
    final List<Map<String, dynamic>> tests = [
      {
        'category': 'TNPSC Group 4',
        'title': 'Full Length Test 01',
        'questions': '100 Questions',
        'duration': '120 Min',
        'difficulty': 'Medium',
        'diffColor': AppColors.primary,
      },
      {
        'category': 'TNUSRB SI',
        'title': 'Full Length Test 02',
        'questions': '100 Questions',
        'duration': '120 Min',
        'difficulty': 'Hard',
        'diffColor': AppColors.error,
      },
      {
        'category': 'TNPSC Group 2',
        'title': 'General Studies Test',
        'questions': '150 Questions',
        'duration': '180 Min',
        'difficulty': 'Hard',
        'diffColor': AppColors.error,
      },
      {
        'category': 'TNPSC Group 4',
        'title': 'Mental Ability Test',
        'questions': '100 Questions',
        'duration': '90 Min',
        'difficulty': 'Medium',
        'diffColor': AppColors.primary,
      },
    ];

    return ListView.builder(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
      itemCount: tests.length,
      itemBuilder: (context, index) {
        final test = tests[index];
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
          decoration: BoxDecoration(
            color: AppColors.cardBackground,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.02),
                blurRadius: 15,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              // Icon
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.04),
                  shape: BoxShape.circle, // Circular as per image
                ),
                child: const Icon(
                  Icons.article_rounded,
                  color: AppColors.primary,
                  size: 24,
                ),
              ),
              const SizedBox(width: 14),
              // Details
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      test['category'],
                      style: GoogleFonts.montserrat(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textTertiary,
                        letterSpacing: 0.1,
                      ),
                    ),
                    const SizedBox(height: 0), // Very tight spacing
                    Text(
                      test['title'],
                      style: GoogleFonts.montserrat(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                        letterSpacing: -0.3,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${test['questions']}  •  ${test['duration']}',
                      style: GoogleFonts.montserrat(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: const Color.fromARGB(255, 81, 93, 110),
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      test['difficulty'],
                      style: GoogleFonts.montserrat(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: test['diffColor'] as Color,
                      ),
                    ),
                  ],
                ),
              ),
              // Action Button
              ElevatedButton(
                onPressed: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => TestRunningPage(testTitle: test['title']),
                    ),
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.primary,
                  foregroundColor: Colors.white,
                  elevation: 0,
                  fixedSize: const Size.fromHeight(38),
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
                child: Text(
                  'Start Test',
                  style: GoogleFonts.montserrat(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
