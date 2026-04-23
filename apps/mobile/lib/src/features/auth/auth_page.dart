import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class AuthPage extends StatefulWidget {
  const AuthPage({super.key});

  @override
  State<AuthPage> createState() => _AuthPageState();
}

enum _AuthStep { idle, magicLinkSent, otpInput }

class _AuthPageState extends State<AuthPage> {
  final _emailCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();

  _AuthStep _step = _AuthStep.idle;
  bool _loading = false;
  String _errorMsg = '';

  final _supabase = Supabase.instance.client;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _otpCtrl.dispose();
    super.dispose();
  }

  // ── Google Sign-In ────────────────────────────────────────────────────────
  Future<void> _signInWithGoogle() async {
    setState(() { _loading = true; _errorMsg = ''; });
    try {
      await _supabase.auth.signInWithOAuth(
        OAuthProvider.google,
        redirectTo: 'io.ranko.app://login-callback',
      );
      // Auth state change in app.dart drives navigation — nothing to do here
    } on AuthException catch (e) {
      setState(() => _errorMsg = e.message);
    } catch (_) {
      setState(() => _errorMsg = 'Google sign-in failed. Please try again.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  // ── Email Magic Link ──────────────────────────────────────────────────────
  Future<void> _sendMagicLink() async {
    final email = _emailCtrl.text.trim().toLowerCase();
    if (email.isEmpty) {
      setState(() => _errorMsg = 'Please enter your email address.');
      return;
    }

    setState(() { _loading = true; _errorMsg = ''; });
    try {
      await _supabase.auth.signInWithOtp(
        email: email,
        emailRedirectTo: 'io.ranko.app://login-callback',
        shouldCreateUser: true,
      );
      setState(() => _step = _AuthStep.magicLinkSent);
    } on AuthException catch (e) {
      setState(() => _errorMsg = e.message);
    } catch (_) {
      setState(() => _errorMsg = 'Unable to send. Check connection and try again.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  // ── OTP Verification (fallback for users who enter the code manually) ─────
  Future<void> _verifyOtp() async {
    final email = _emailCtrl.text.trim().toLowerCase();
    final token = _otpCtrl.text.trim();

    if (token.length < 6) {
      setState(() => _errorMsg = 'Enter the 6-digit code from your email.');
      return;
    }

    setState(() { _loading = true; _errorMsg = ''; });
    try {
      await _supabase.auth.verifyOTP(
        email: email,
        token: token,
        type: OtpType.email,
      );
      // Auth state change → app.dart routes to HomePage automatically
    } on AuthException catch (e) {
      setState(() {
        _errorMsg = e.message.contains('expired')
            ? 'Code expired. Please request a new magic link.'
            : 'Invalid code. Please check and try again.';
      });
    } catch (_) {
      setState(() => _errorMsg = 'Verification failed. Please try again.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  InputDecoration _inputDeco(String label, IconData icon) => InputDecoration(
    labelText: label,
    prefixIcon: Icon(icon, color: AppColors.textSecondary, size: 20),
    filled: true,
    fillColor: AppColors.backgroundTertiary,
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: AppColors.borderSubtle)),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: AppColors.borderSubtle)),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: AppColors.primary, width: 2)),
    errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: AppColors.error)),
    labelStyle: const TextStyle(color: AppColors.textSecondary, fontSize: 14),
  );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment.topRight,
            radius: 1.5,
            colors: [Color(0xFF14193A), AppColors.backgroundPrimary],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 400),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // ── Logo ─────────────────────────────────────────────
                    Center(
                      child: Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [AppColors.primary, AppColors.secondary],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [BoxShadow(
                            color: AppColors.primary.withValues(alpha: 0.35),
                            blurRadius: 24, offset: const Offset(0, 10),
                          )],
                        ),
                        child: const Icon(Icons.school_rounded, color: Colors.white, size: 44),
                      ),
                    ),
                    const SizedBox(height: 28),
                    Text('Welcome to Ranko',
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.displayMedium),
                    const SizedBox(height: 8),
                    Text('Tamil Nadu\'s premier exam ecosystem.',
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.bodyLarge
                            ?.copyWith(color: AppColors.textSecondary)),
                    const SizedBox(height: 40),

                    // ── Card ──────────────────────────────────────────────
                    Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: AppColors.backgroundSecondary.withValues(alpha: 0.85),
                        borderRadius: BorderRadius.circular(24),
                        border: Border.all(color: AppColors.borderSubtle),
                        boxShadow: const [BoxShadow(
                          color: Colors.black26, blurRadius: 30, offset: Offset(0, 12),
                        )],
                      ),
                      child: _step == _AuthStep.magicLinkSent
                          ? _buildMagicLinkSentState()
                          : _buildLoginForm(),
                    ),

                    // ── Error message ─────────────────────────────────────
                    if (_errorMsg.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        decoration: BoxDecoration(
                          color: AppColors.error.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.error.withValues(alpha: 0.3)),
                        ),
                        child: Text(_errorMsg,
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: AppColors.error, fontSize: 13.5)),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildLoginForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Google Sign-In
        ElevatedButton.icon(
          onPressed: _loading ? null : _signInWithGoogle,
          style: ElevatedButton.styleFrom(
            backgroundColor: Colors.white,
            foregroundColor: Colors.black87,
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            elevation: 2,
          ),
          icon: _buildGoogleIcon(),
          label: Text(_loading ? 'Please wait…' : 'Continue with Google',
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
        ),
        const SizedBox(height: 20),

        // Divider
        Row(children: const [
          Expanded(child: Divider(color: AppColors.borderSubtle)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 12),
            child: Text('or', style: TextStyle(color: AppColors.textTertiary, fontSize: 13)),
          ),
          Expanded(child: Divider(color: AppColors.borderSubtle)),
        ]),
        const SizedBox(height: 20),

        // Email input
        TextField(
          controller: _emailCtrl,
          keyboardType: TextInputType.emailAddress,
          textInputAction: TextInputAction.next,
          style: const TextStyle(color: AppColors.textPrimary),
          decoration: _inputDeco('Email address', Icons.email_outlined),
          onSubmitted: (_) => _step == _AuthStep.otpInput ? _verifyOtp() : _sendMagicLink(),
        ),

        // OTP input (only shown in fallback mode)
        if (_step == _AuthStep.otpInput) ...[
          const SizedBox(height: 16),
          TextField(
            controller: _otpCtrl,
            keyboardType: TextInputType.number,
            maxLength: 6,
            style: const TextStyle(color: AppColors.textPrimary, letterSpacing: 4, fontSize: 20),
            textAlign: TextAlign.center,
            decoration: _inputDeco('6-digit code', Icons.pin_outlined)
                .copyWith(counterText: ''),
            onSubmitted: (_) => _verifyOtp(),
          ),
        ],

        const SizedBox(height: 20),

        // Primary action button
        ElevatedButton(
          onPressed: _loading
              ? null
              : (_step == _AuthStep.otpInput ? _verifyOtp : _sendMagicLink),
          style: ElevatedButton.styleFrom(
            padding: const EdgeInsets.symmetric(vertical: 15),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
          child: _loading
              ? const SizedBox(height: 22, width: 22,
                  child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2.5))
              : Text(
                  _step == _AuthStep.otpInput ? 'Verify Code' : 'Send Magic Link →',
                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                ),
        ),

        // Enter code manually option
        if (_step == _AuthStep.idle) ...[
          const SizedBox(height: 12),
          TextButton(
            onPressed: () => setState(() { _step = _AuthStep.otpInput; _errorMsg = ''; }),
            child: const Text('Enter code manually instead',
                style: TextStyle(color: AppColors.textSecondary, fontSize: 13)),
          ),
        ],
      ],
    );
  }

  Widget _buildMagicLinkSentState() {
    return Column(
      children: [
        Container(
          width: 56, height: 56,
          decoration: BoxDecoration(
            color: const Color(0xFF10B981).withValues(alpha: 0.1),
            shape: BoxShape.circle,
            border: Border.all(color: const Color(0xFF10B981).withValues(alpha: 0.3)),
          ),
          child: const Icon(Icons.mark_email_read_outlined,
              color: Color(0xFF10B981), size: 28),
        ),
        const SizedBox(height: 20),
        const Text('Check your email', textAlign: TextAlign.center,
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        Text('We sent a magic link to\n${_emailCtrl.text.trim()}',
            textAlign: TextAlign.center,
            style: const TextStyle(color: AppColors.textSecondary, fontSize: 14, height: 1.6)),
        const SizedBox(height: 24),
        TextButton(
          onPressed: () => setState(() { _step = _AuthStep.otpInput; _errorMsg = ''; }),
          child: const Text('Enter the code instead',
              style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w600)),
        ),
        TextButton(
          onPressed: () => setState(() { _step = _AuthStep.idle; _errorMsg = ''; }),
          child: const Text('Use a different email',
              style: TextStyle(color: AppColors.textSecondary, fontSize: 13)),
        ),
      ],
    );
  }

  Widget _buildGoogleIcon() {
    return SizedBox(
      width: 20, height: 20,
      child: CustomPaint(painter: _GoogleLogoPainter()),
    );
  }
}

class _GoogleLogoPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..style = PaintingStyle.fill;
    final center = Offset(size.width / 2, size.height / 2);
    final r = size.width / 2;

    // Simple G circle — approximation
    paint.color = const Color(0xFF4285F4);
    canvas.drawArc(Rect.fromCircle(center: center, radius: r),
        -0.5, 4.3, true, paint);
    paint.color = Colors.white;
    canvas.drawCircle(center, r * 0.6, paint);
    paint.color = const Color(0xFF4285F4);
    canvas.drawRect(
      Rect.fromLTWH(center.dx, center.dy - r * 0.15, r * 0.9, r * 0.3),
      paint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
