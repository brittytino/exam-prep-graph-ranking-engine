import "dart:async";

import "package:flutter/material.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/models.dart";

class TestPage extends StatefulWidget {
  const TestPage({super.key, required this.miniTest});

  final MiniTestPack miniTest;

  @override
  State<TestPage> createState() => _TestPageState();
}

class _TestPageState extends State<TestPage> {
  late int _remainingSeconds;
  Timer? _timer;
  final Map<String, int?> _answers = {};
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _remainingSeconds = 10 * 60;
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        return;
      }
      if (_remainingSeconds <= 0) {
        timer.cancel();
        _submit();
        return;
      }
      setState(() => _remainingSeconds -= 1);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_submitting) {
      return;
    }

    setState(() => _submitting = true);
    final apiClient = context.read<ApiClient>();

    try {
      final elapsed = (10 * 60) - _remainingSeconds;
      final result = await apiClient.submitTest(
        sessionId: widget.miniTest.sessionId,
        elapsedSeconds: elapsed,
        answers: _answers
      );

      if (!mounted) {
        return;
      }

      await showDialog<void>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text("Test Completed"),
          content: Text(
            "Score: ${result["score"]}/${result["maxScore"]}\n"
            "Accuracy: ${result["accuracy"].toStringAsFixed(2)}%\n"
            "Percentile: ${result["percentile"].toStringAsFixed(2)}"
          ),
          actions: [
            TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text("OK"))
          ]
        )
      );

      if (mounted) {
        Navigator.of(context).pop();
      }
    } catch (error) {
      if (!mounted) {
        return;
      }
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.toString())));
      setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final minutes = (_remainingSeconds ~/ 60).toString().padLeft(2, "0");
    final seconds = (_remainingSeconds % 60).toString().padLeft(2, "0");

    return Scaffold(
      appBar: AppBar(
        title: const Text("Daily Mini Test"),
        actions: [
          Center(
            child: Padding(
              padding: const EdgeInsets.only(right: 14),
              child: Text("$minutes:$seconds", style: const TextStyle(fontWeight: FontWeight.w700))
            )
          )
        ]
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: widget.miniTest.questions.length,
              itemBuilder: (context, index) {
                final question = widget.miniTest.questions[index];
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
                          style: const TextStyle(fontWeight: FontWeight.w700)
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
                            dense: true
                          )
                        )
                      ]
                    )
                  )
                );
              }
            )
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _submitting ? null : _submit,
                child: Text(_submitting ? "Submitting..." : "Submit Test")
              )
            )
          )
        ]
      )
    );
  }
}
