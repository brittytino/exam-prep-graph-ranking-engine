import 'package:flutter/material.dart';
import 'package:flutter_windowmanager/flutter_windowmanager.dart';
import 'package:screen_protector/screen_protector.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Wraps any authenticated screen with screen capture protection
/// and logs backgrounding events to Supabase for integrity tracking.
class SecurityGuard extends StatefulWidget {
  const SecurityGuard({super.key, required this.child});

  final Widget child;

  @override
  State<SecurityGuard> createState() => _SecurityGuardState();
}

class _SecurityGuardState extends State<SecurityGuard> with WidgetsBindingObserver {
  bool _blurOnBackground = false;
  final _supabase = Supabase.instance.client;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _activateProtection();
  }

  Future<void> _activateProtection() async {
    try {
      await FlutterWindowManager.addFlags(FlutterWindowManager.FLAG_SECURE);
      await ScreenProtector.preventScreenshotOn();
      await ScreenProtector.protectDataLeakageOn();
    } catch (_) {
      // Intentionally ignored — unsupported on some platforms.
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused || state == AppLifecycleState.inactive) {
      setState(() => _blurOnBackground = true);
      _logViolation('backgrounded');
    }
    if (state == AppLifecycleState.resumed) {
      setState(() => _blurOnBackground = false);
    }
  }

  Future<void> _logViolation(String type) async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;
    try {
      await _supabase.from('integrity_violations').insert({
        'user_id': userId,
        'violation_type': type,
      });
    } catch (_) {
      // Non-fatal — security logging best-effort
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    ScreenProtector.preventScreenshotOff().catchError((_) {});
    ScreenProtector.protectDataLeakageOff().catchError((_) {});
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        widget.child,
        if (_blurOnBackground)
          Positioned.fill(
            child: Container(
              color: Colors.black.withAlpha(235), // ~0.92 opacity
              alignment: Alignment.center,
              child: const Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.lock_outline, color: Colors.white, size: 40),
                  SizedBox(height: 16),
                  Text(
                    'Session hidden for security',
                    style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
