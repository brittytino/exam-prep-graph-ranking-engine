import "package:flutter/material.dart";
import "package:flutter_windowmanager/flutter_windowmanager.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:screen_protector/screen_protector.dart";

class SecurityGuard extends StatefulWidget {
  const SecurityGuard({super.key, required this.child, required this.apiClient});

  final Widget child;
  final ApiClient apiClient;

  @override
  State<SecurityGuard> createState() => _SecurityGuardState();
}

class _SecurityGuardState extends State<SecurityGuard> with WidgetsBindingObserver {
  bool _blurOnBackground = false;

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
      // Intentionally ignored for unsupported platforms.
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused || state == AppLifecycleState.inactive) {
      setState(() => _blurOnBackground = true);
      widget.apiClient.logIntegrityViolation("backgrounded").catchError((_) {});
    }
    if (state == AppLifecycleState.resumed) {
      setState(() => _blurOnBackground = false);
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
              color: Colors.black.withOpacity(0.88),
              alignment: Alignment.center,
              child: const Text(
                "Session hidden for security",
                style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w600)
              )
            )
          )
      ]
    );
  }
}
