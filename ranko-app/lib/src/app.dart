import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/auth_provider.dart';
import 'package:ranko_mobile/src/core/security_guard.dart';
import 'package:ranko_mobile/src/core/session_store.dart';
import 'package:ranko_mobile/src/features/analytics/analytics_page.dart';
import 'package:ranko_mobile/src/features/auth/auth_page.dart';
import 'package:ranko_mobile/src/features/home/home_page.dart';
import 'package:ranko_mobile/src/features/leaderboard/leaderboard_page.dart';
import 'package:ranko_mobile/src/features/learning/materials_page.dart';
import 'package:ranko_mobile/src/features/onboarding/exam_selection_page.dart';
import 'package:ranko_mobile/src/features/profile/profile_page.dart';
import 'package:ranko_mobile/src/theme/app_theme.dart';

class RankoApp extends StatelessWidget {
  const RankoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Ranko',
      theme: AppTheme.darkTheme,
      home: const _AuthGate(),
    );
  }
}

class _AuthGate extends StatefulWidget {
  const _AuthGate();

  @override
  State<_AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<_AuthGate> {
  String? _resolvedExamId;
  bool _examResolved = false;
  bool _resolving = false;

  @override
  void initState() {
    super.initState();
    _checkExam();
  }

  Future<void> _checkExam() async {
    if (_resolving) return;
    _resolving = true;
    final stored = await SessionStore.instance.getSelectedExamId();
    if (mounted) {
      setState(() {
        _resolvedExamId = stored;
        _examResolved = true;
        _resolving = false;
      });
    }
  }

  void _onExamSelected(String examId) {
    setState(() {
      _resolvedExamId = examId;
      _examResolved = true;
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    if (auth.status == AuthStatus.unknown) {
      return const _SplashScreen();
    }

    if (auth.status == AuthStatus.unauthenticated) {
      return const AuthPage();
    }

    if (!_examResolved) {
      return const _SplashScreen();
    }

    if (_resolvedExamId == null || _resolvedExamId!.isEmpty) {
      return ExamSelectionPage(
        userEmail: auth.userEmail ?? '',
        onExamSelected: _onExamSelected,
      );
    }

    return SecurityGuard(
      child: HomePage(
        currentUserEmail: auth.userEmail ?? '',
        examId: _resolvedExamId!,
        onNavigateToProfile: () {
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => const ProfilePage()));
        },
        onNavigateToMaterials: () {
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => MaterialsPage(examId: _resolvedExamId!)));
        },
        onNavigateToAnalytics: () {
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => AnalyticsPage(examId: _resolvedExamId!)));
        },
        onNavigateToLeaderboard: () {
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => LeaderboardPage(examId: _resolvedExamId!)));
        },
      ),
    );
  }
}

class _SplashScreen extends StatelessWidget {
  const _SplashScreen();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF3B82F6), Color(0xFF8B5CF6)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(20),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x4D3B82F6),
                    blurRadius: 24,
                    offset: Offset(0, 8),
                  ),
                ],
              ),
              child: const Icon(Icons.school_rounded, color: Colors.white, size: 44),
            ),
            const SizedBox(height: 24),
            const Text(
              'Ranko',
              style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.5,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
