import "dart:async";

import "package:flutter/material.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/core/security_guard.dart";
import "package:ranko_mobile/src/models.dart";

class TestPage extends StatefulWidget {
  const TestPage({
    super.key,
    this.miniTest,
    this.sessionId,
    this.isMock = false,
    this.totalQuestions = 5,
  });

  final MiniTestPack? miniTest;
  final String? sessionId;
  final bool isMock;
  final int totalQuestions;

  @override
  State<TestPage> createState() => _TestPageState();
}

class _TestPageState extends State<TestPage> {
  late int _remainingSeconds;
  Timer? _timer;
  Timer? _heartbeatTimer;
  final Map<String, int?> _answers = {};
  bool _submitting = false;
  bool _terminated = false;

  @override
  void initState() {
    super.initState();
    _remainingSeconds = widget.isMock ? widget.totalQuestions * 60 : 10 * 60;

    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) return;
      if (_remainingSeconds <= 0) {
        timer.cancel();
        _submit();
        return;
      }
      setState(() => _remainingSeconds -= 1);
    });

    if (widget.isMock && widget.sessionId != null) {
      _heartbeatTimer = Timer.periodic(const Duration(seconds: 30), (_) {
        if (!mounted || _terminated) return;
        context.read<ApiClient>().sendHeartbeat(widget.sessionId!).catchError((_) {});
      });
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _heartbeatTimer?.cancel();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_submitting || _terminated) return;

    setState(() => _submitting = true);
    final apiClient = context.read<ApiClient>();

    try {
      final sessionId = widget.sessionId ?? widget.miniTest?.sessionId;
      if (sessionId == null) {
        throw Exception("No session ID available");
      }

      final elapsed = (widget.isMock ? widget.totalQuestions * 60 : 10 * 60) - _remainingSeconds;
      final result = await apiClient.submitTest(
        sessionId: sessionId,
        elapsedSeconds: elapsed,
        answers: _answers,
      );

      if (!mounted) return;

      _terminated = true;
      _timer?.cancel();

      final score = result['score'] ?? 0;
      final maxScore = result['maxScore'] ?? 0;
      final accuracy = result['accuracy'] ?? 0.0;
      final percentile = result['percentile'] ?? 0.0;

      await showDialog<void>(
        context: context,
        barrierDismissible: false,
        builder: (context) => AlertDialog(
          backgroundColor: Theme.of(context).cardTheme.color,
          title: const Text("Test Completed"),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _resultRow("Score", "$score / $maxScore"),
              _resultRow("Accuracy", "${accuracy.toStringAsFixed(1)}%"),
              _resultRow("Percentile", "${percentile.toStringAsFixed(1)}%"),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text("OK"),
            ),
          ],
        ),
      );

      if (mounted) {
        Navigator.of(context).popUntil((route) => route.isFirst);
      }
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.toString())));
      setState(() => _submitting = false);
    }
  }

  Widget _resultRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(color: Theme.of(context).textTheme.bodyMedium?.color)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final minutes = (_remainingSeconds ~/ 60).toString().padLeft(2, "0");
    final seconds = (_remainingSeconds % 60).toString().padLeft(2, "0");
    final questions = widget.miniTest?.questions ?? [];

    return SecurityGuard(
      child: Scaffold(
        appBar: AppBar(
          title: Text(widget.isMock ? "Mock Test" : "Daily Mini Test"),
          actions: [
            Center(
              child: Padding(
                padding: const EdgeInsets.only(right: 14),
                child: Text(
                  "$minutes:$seconds",
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: _remainingSeconds < 60 ? Colors.red : null,
                  ),
                ),
              ),
            ),
          ],
        ),
        body: Column(
          children: [
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: widget.isMock ? widget.totalQuestions : questions.length,
                itemBuilder: (context, index) {
                  if (widget.isMock) {
                    return Card(
                      color: const Color(0xFF171717),
                      margin: const EdgeInsets.only(bottom: 12),
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Center(
                          child: Column(
                            children: [
                              const Icon(Icons.question_answer, size: 48, color: Colors.grey),
                              const SizedBox(height: 16),
                              Text(
                                "Question ${index + 1} will appear here",
                                style: const TextStyle(color: Colors.grey),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  }

                  final question = questions[index];
                  return Card(
                    color: const Color(0xFF171717),
                    margin: const EdgeInsets.only(bottom: 12),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            "Q${index + 1}. ${question.question}",
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 10),
                          ...question.options.asMap().entries.map(
                                (entry) => RadioListTile<int>(
                                  value: entry.key,
                                  groupValue: _answers[question.questionId],
                                  onChanged: (value) {
                                    setState(() {
                                      _answers[question.questionId] = value;
                                    });
                                  },
                                  title: Text(entry.value),
                                  contentPadding: EdgeInsets.zero,
                                  dense: true,
                                ),
                              ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _submitting ? null : _submit,
                  child: Text(_submitting ? "Submitting..." : "Submit Test"),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
