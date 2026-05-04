import 'package:flutter/material.dart';
import 'package:ranko_mobile/src/features/analytics/analytics_page.dart';
import 'package:ranko_mobile/src/features/home/home_page.dart';
import 'package:ranko_mobile/src/features/learning/materials_page.dart';
import 'package:ranko_mobile/src/features/profile/profile_page.dart';
import 'package:ranko_mobile/src/features/test/tests_hub_page.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

/// MainShell hosts all 5 bottom-nav tabs with persistent state via IndexedStack.
class MainShell extends StatefulWidget {
  const MainShell({
    super.key,
    required this.currentUserEmail,
    required this.examId,
    this.initialIndex = 0,
  });

  final String currentUserEmail;
  final String examId;
  final int initialIndex;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  late int _currentIndex;

  @override
  void initState() {
    super.initState();
    _currentIndex = widget.initialIndex;
  }

  void _goTo(int index) {
    if (index == _currentIndex) return;
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: [
          // 0 – Home
          HomePage(
            currentUserEmail: widget.currentUserEmail,
            examId: widget.examId,
            onNavigateToProfile: () => _goTo(4),
            onNavigateToMaterials: () => _goTo(1),
            onNavigateToAnalytics: () => _goTo(3),
            onNavigateToLeaderboard: () => _goTo(3),
          ),
          // 1 – Materials
          MaterialsPage(examId: widget.examId),
          // 2 – Tests
          const TestsHubPage(),
          // 3 – Analytics
          AnalyticsPage(examId: widget.examId),
          // 4 – Profile
          const ProfilePage(),
        ],
      ),
      bottomNavigationBar: RankoBottomNav(
        currentIndex: _currentIndex,
        onTap: _goTo,
      ),
    );
  }
}

// ─── Reusable Bottom Nav Bar ──────────────────────────────────────────────────
class RankoBottomNav extends StatelessWidget {
  const RankoBottomNav({
    super.key,
    required this.currentIndex,
    required this.onTap,
  });

  final int currentIndex;
  final ValueChanged<int> onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(28),
          topRight: Radius.circular(28),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.10),
            blurRadius: 24,
            offset: const Offset(0, -6),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: const BorderRadius.only(
          topLeft: Radius.circular(28),
          topRight: Radius.circular(28),
        ),
        child: Padding(
          padding: const EdgeInsets.only(top: 10),
          child: BottomNavigationBar(
            type: BottomNavigationBarType.fixed,
            backgroundColor: Colors.white,
            selectedItemColor: const Color(0xFF2563EB),
            unselectedItemColor: const Color(0xFFB0BEC5),
            selectedLabelStyle: const TextStyle(
              fontWeight: FontWeight.w700,
              fontSize: 11,
              letterSpacing: 0.2,
            ),
            unselectedLabelStyle: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 11,
            ),
            currentIndex: currentIndex,
            elevation: 0,
            onTap: onTap,
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.home_outlined),
                activeIcon: Icon(Icons.home_rounded),
                label: 'Home',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.assignment_turned_in_outlined),
                activeIcon: Icon(Icons.assignment_turned_in_rounded),
                label: 'Materials',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.description_outlined),
                activeIcon: Icon(Icons.description_rounded),
                label: 'Tests',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.bar_chart_outlined),
                activeIcon: Icon(Icons.bar_chart_rounded),
                label: 'Analytics',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.person_outline_rounded),
                activeIcon: Icon(Icons.person_rounded),
                label: 'Profile',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ─── Tests Tab Placeholder ────────────────────────────────────────────────────
class _TestsPlaceholder extends StatelessWidget {
  const _TestsPlaceholder();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF1F5F9),
      appBar: AppBar(
        title:
            const Text('Tests', style: TextStyle(fontWeight: FontWeight.w800)),
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: const Color(0xFF1E293B),
      ),
      body: const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.edit_note_rounded, size: 64, color: Color(0xFF94A3B8)),
            SizedBox(height: 16),
            Text(
              'Tests coming soon!',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: Color(0xFF64748B),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
