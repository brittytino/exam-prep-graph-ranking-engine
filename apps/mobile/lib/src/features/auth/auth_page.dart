import "package:flutter/material.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/core/session_store.dart";
import "package:ranko_mobile/src/features/home/home_page.dart";

class AuthPage extends StatefulWidget {
  const AuthPage({super.key});

  @override
  State<AuthPage> createState() => _AuthPageState();
}

class _AuthPageState extends State<AuthPage> {
  final _emailController = TextEditingController();
  final _otpController = TextEditingController();
  final _examIdController = TextEditingController();

  bool _requestingOtp = false;
  bool _verifying = false;
  String _status = "Use OTP login to start daily Ranko sessions.";

  @override
  void initState() {
    super.initState();
    SessionStore.instance.getSelectedExamId().then((value) {
      if (value != null && mounted) {
        _examIdController.text = value;
      }
    });
  }

  @override
  void dispose() {
    _emailController.dispose();
    _otpController.dispose();
    _examIdController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final apiClient = context.read<ApiClient>();

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text("Ranko", style: TextStyle(fontSize: 36, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  const Text(
                    "Tamil Nadu exam preparation powered by adaptive daily practice.",
                    style: TextStyle(color: Color(0xFFD5D0C5))
                  ),
                  const SizedBox(height: 22),
                  TextField(
                    controller: _emailController,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(labelText: "Email")
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _otpController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(labelText: "OTP")
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _examIdController,
                    decoration: const InputDecoration(labelText: "Target Exam UUID")
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: _requestingOtp
                        ? null
                        : () async {
                            setState(() {
                              _requestingOtp = true;
                              _status = "Sending OTP...";
                            });
                            try {
                              await apiClient.requestOtp(_emailController.text.trim());
                              setState(() => _status = "OTP sent. Check your inbox.");
                            } catch (error) {
                              setState(() => _status = error.toString());
                            } finally {
                              if (mounted) {
                                setState(() => _requestingOtp = false);
                              }
                            }
                          },
                    child: const Text("Request OTP")
                  ),
                  const SizedBox(height: 8),
                  ElevatedButton(
                    onPressed: _verifying
                        ? null
                        : () async {
                            setState(() {
                              _verifying = true;
                              _status = "Verifying OTP...";
                            });

                            try {
                              final targetExamId = _examIdController.text.trim();
                              final user = await apiClient.verifyOtp(
                                email: _emailController.text.trim(),
                                otp: _otpController.text.trim(),
                                targetExamIds: targetExamId.isEmpty ? const [] : [targetExamId]
                              );

                              if (targetExamId.isNotEmpty) {
                                await SessionStore.instance.setSelectedExamId(targetExamId);
                              }

                              if (!mounted) {
                                return;
                              }

                              Navigator.of(context).pushReplacement(
                                MaterialPageRoute(
                                  builder: (_) => HomePage(
                                    currentUserEmail: user.email,
                                    examId: targetExamId
                                  )
                                )
                              );
                            } catch (error) {
                              setState(() => _status = error.toString());
                            } finally {
                              if (mounted) {
                                setState(() => _verifying = false);
                              }
                            }
                          },
                    child: const Text("Login")
                  ),
                  const SizedBox(height: 14),
                  Text(_status, style: const TextStyle(color: Color(0xFFD5D0C5)))
                ]
              )
            )
          )
        )
      )
    );
  }
}
