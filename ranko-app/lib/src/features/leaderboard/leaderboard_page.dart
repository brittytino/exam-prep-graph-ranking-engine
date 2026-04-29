import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class LeaderboardPage extends StatefulWidget {
  const LeaderboardPage({super.key, required this.examId});

  final String examId;

  @override
  State<LeaderboardPage> createState() => _LeaderboardPageState();
}

class _LeaderboardPageState extends State<LeaderboardPage> {
  List<dynamic> _leaderboard = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadLeaderboard();
  }

  Future<void> _loadLeaderboard() async {
    try {
      final api = context.read<ApiClient>();
      final data = await api.getLeaderboard(widget.examId);
      if (mounted) {
        setState(() {
          _leaderboard = data;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Leaderboard'),
        backgroundColor: AppColors.backgroundPrimary,
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadLeaderboard,
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: _leaderboard.length,
                itemBuilder: (context, index) {
                  final entry = _leaderboard[index];
                  final rank = index + 1;
                  final name = entry['full_name'] ?? 'Anonymous';
                  final accuracy = (entry['avg_accuracy'] as num?)?.toStringAsFixed(1) ?? '0';
                  final testsCompleted = entry['tests_completed'] ?? 0;

                  return Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: rank <= 3 ? AppColors.primary.withOpacity(0.1) : AppColors.backgroundSecondary,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: rank <= 3 ? AppColors.primary : AppColors.borderSubtle),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: rank <= 3 ? AppColors.warning : AppColors.backgroundTertiary,
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: Text(
                              rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : '#$rank',
                              style: const TextStyle(fontSize: 16),
                            ),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(name, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
                              Text('$testsCompleted tests', style: TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppColors.primary.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text('$accuracy%', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.bold, fontSize: 13)),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
    );
  }
}
