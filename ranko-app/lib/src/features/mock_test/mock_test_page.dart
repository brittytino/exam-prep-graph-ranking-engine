import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/features/test/test_page.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class MockTestPage extends StatefulWidget {
  const MockTestPage({super.key, required this.examId});

  final String examId;

  @override
  State<MockTestPage> createState() => _MockTestPageState();
}

class _MockTestPageState extends State<MockTestPage> {
  bool _loading = false;

  Future<void> _startMockTest(int count) async {
    setState(() => _loading = true);
    try {
      final api = context.read<ApiClient>();
      final sessionId = await api.generateTest(
        mode: 'mock',
        examId: widget.examId,
        count: count,
        language: 'ta',
      );

      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => TestPage(miniTest: null, sessionId: sessionId, isMock: true, totalQuestions: count)),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed to start test: $e')));
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mock Tests'),
        backgroundColor: AppColors.backgroundPrimary,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const Text('Select Test Length', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.white)),
          const SizedBox(height: 8),
          Text('Choose how many questions you want in your mock test', style: TextStyle(color: AppColors.textSecondary)),
          const SizedBox(height: 24),
          _testOption(30, '30 Questions', '~30 minutes'),
          _testOption(50, '50 Questions', '~50 minutes'),
          _testOption(100, '100 Questions', '~100 minutes'),
          _testOption(200, '200 Questions', 'Full-length mock'),
        ],
      ),
    );
  }

  Widget _testOption(int count, String title, String subtitle) {
    return GestureDetector(
      onTap: _loading ? null : () => _startMockTest(count),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.backgroundSecondary,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.borderSubtle),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.15),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.quiz_rounded, color: AppColors.primary),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 16)),
                  Text(subtitle, style: TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                ],
              ),
            ),
            if (_loading)
              const SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            else
              const Icon(Icons.chevron_right, color: AppColors.textTertiary),
          ],
        ),
      ),
    );
  }
}
