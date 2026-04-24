import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:ranko_mobile/src/core/security_guard.dart';
import 'package:ranko_mobile/src/core/session_store.dart';
import 'package:ranko_mobile/src/features/auth/auth_page.dart';
import 'package:ranko_mobile/src/features/home/home_page.dart';
import 'package:ranko_mobile/src/features/onboarding/exam_selection_page.dart';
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

/// Listens to Supabase auth state and decides the root screen:
/// - Unauthenticated           → AuthPage
/// - Authenticated, no exam    → ExamSelectionPage
/// - Authenticated, exam set   → HomePage (wrapped in SecurityGuard)
class _AuthGate extends StatefulWidget {
  const _AuthGate();

  @override
  State<_AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<_AuthGate> {
  String? _resolvedExamId;
  bool _examResolved = false;

  @override
  Widget build(BuildContext context) {
    final supabase = Supabase.instance.client;

    return StreamBuilder<AuthState>(
      stream: supabase.auth.onAuthStateChange,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const _SplashScreen();
        }

        final session = snapshot.data?.session;
        if (session == null) {
          // Reset cached exam when user signs out.
          _examResolved = false;
          _resolvedExamId = null;
          return const AuthPage();
        }

        // Resolve exam ID on first authenticated frame.
        if (!_examResolved) {
          _examResolved = true;
          _resolveExamId(session);
          return const _SplashScreen();
        }

        if (_resolvedExamId == null || _resolvedExamId!.isEmpty) {
          return ExamSelectionPage(
            userEmail: session.user.email ?? '',
            onExamSelected: (examId) {
              setState(() => _resolvedExamId = examId);
            },
          );
        }

        return SecurityGuard(
          child: HomePage(
            currentUserEmail: session.user.email ?? '',
            examId: _resolvedExamId!,
          ),
        );
      },
    );
  }

  Future<void> _resolveExamId(Session session) async {
    // 1. Check locally stored preference.
    final stored = await SessionStore.instance.getSelectedExamId();
    if (stored != null && stored.isNotEmpty) {
      if (mounted) setState(() => _resolvedExamId = stored);
      return;
    }

    // 2. Fall back to user metadata set during OAuth/magic-link onboarding.
    final meta = session.user.userMetadata;
    final metaExam = meta?['target_exam_id'] as String?;
    if (mounted) setState(() => _resolvedExamId = metaExam ?? '');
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
