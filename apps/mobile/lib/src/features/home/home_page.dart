import "package:flutter/material.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/core/session_store.dart";
import "package:ranko_mobile/src/features/material/material_page.dart";
import "package:ranko_mobile/src/features/test/test_page.dart";
import "package:ranko_mobile/src/models.dart";

class HomePage extends StatefulWidget {
  const HomePage({super.key, required this.currentUserEmail, required this.examId});

  final String currentUserEmail;
  final String examId;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  DailySessionBundle? _dailySession;
  Map<String, dynamic>? _dashboard;
  String _status = "Loading your adaptive session...";
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    final apiClient = context.read<ApiClient>();
    try {
      final daily = await apiClient.createDailySession(examId: widget.examId.isEmpty ? _fallbackExamId() : widget.examId);
      final dashboard = await apiClient.getDashboard(widget.examId.isEmpty ? _fallbackExamId() : widget.examId);

      if (!mounted) {
        return;
      }

      setState(() {
        _dailySession = daily;
        _dashboard = dashboard;
        _status = "Daily session ready";
        _loading = false;
      });

      await SessionStore.instance.saveCachedJson("dashboard_cache", dashboard);
    } catch (_) {
      final cached = await SessionStore.instance.getCachedJson("dashboard_cache");
      if (!mounted) {
        return;
      }

      setState(() {
        _dashboard = cached;
        _status = cached == null
            ? "Unable to load. Check exam UUID and network."
            : "Offline mode: showing cached dashboard";
        _loading = false;
      });
    }
  }

  String _fallbackExamId() {
    return widget.examId;
  }

  @override
  Widget build(BuildContext context) {
    final streak = _dailySession?.currentStreak ?? (_dashboard?["streak"]?["current_streak"] ?? 0);
    final weakTopics = (_dashboard?["weakTopics"] as List<dynamic>?) ?? [];

    return Scaffold(
      appBar: AppBar(
        title: const Text("Ranko Daily"),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loading
                ? null
                : () {
                    setState(() {
                      _loading = true;
                      _status = "Refreshing...";
                    });
                    _loadDashboard();
                  }
          )
        ]
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(widget.currentUserEmail, style: const TextStyle(color: Color(0xFFD5D0C5))),
              const SizedBox(height: 10),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF171717),
                  borderRadius: BorderRadius.circular(14)
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text("Streak: $streak days", style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 8),
                    if (_loading)
                      const Padding(
                        padding: EdgeInsets.only(bottom: 8),
                        child: LinearProgressIndicator(minHeight: 3)
                      ),
                    Text(_status, style: const TextStyle(color: Color(0xFFD5D0C5))),
                    if (!_loading && _dailySession == null)
                      Padding(
                        padding: const EdgeInsets.only(top: 10),
                        child: OutlinedButton(
                          onPressed: () {
                            setState(() {
                              _loading = true;
                              _status = "Retrying...";
                            });
                            _loadDashboard();
                          },
                          child: const Text("Retry Loading")
                        )
                      )
                  ]
                )
              ),
              const SizedBox(height: 14),
              if (_dailySession?.concept != null)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFF171717),
                    borderRadius: BorderRadius.circular(14)
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text("Today\'s High-Value Concept", style: TextStyle(fontWeight: FontWeight.w700)),
                      const SizedBox(height: 6),
                      Text((_dailySession!.concept!["title"] ?? "Concept") as String),
                      const SizedBox(height: 6),
                      Text(
                        (_dailySession!.concept!["summary"] ?? "") as String,
                        maxLines: 3,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(color: Color(0xFFD5D0C5))
                      ),
                      const SizedBox(height: 10),
                      OutlinedButton(
                        onPressed: () {
                          final materialId = _dailySession!.concept!["id"] as String;
                          Navigator.of(context)
                              .push(MaterialPageRoute(builder: (_) => MaterialPage(materialId: materialId)));
                        },
                        child: const Text("Open Concept")
                      )
                    ]
                  )
                ),
              const SizedBox(height: 14),
              ElevatedButton.icon(
                onPressed: _dailySession == null
                    ? null
                    : () {
                        Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) => TestPage(miniTest: _dailySession!.miniTest)
                          )
                        );
                      },
                icon: const Icon(Icons.play_arrow),
                label: const Text("Start Daily 5-Question Test")
              ),
              const SizedBox(height: 18),
              const Text("Weak Topics", style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              Expanded(
                child: weakTopics.isEmpty
                    ? const Text("No weak topic data yet. Attempt tests to build insights.")
                    : ListView.builder(
                        itemCount: weakTopics.length,
                        itemBuilder: (context, index) {
                          final item = weakTopics[index] as Map<String, dynamic>;
                          final name = item["nameTa"] ?? item["nameEn"] ?? item["topicId"];
                          final accuracy = (item["accuracy"] as num?)?.toStringAsFixed(2) ?? "0.00";
                          return ListTile(
                            contentPadding: EdgeInsets.zero,
                            title: Text(name.toString()),
                            subtitle: Text("Accuracy: $accuracy%")
                          );
                        }
                      )
              )
            ]
          )
        )
      )
    );
  }
}
