import "package:flutter/material.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:url_launcher/url_launcher.dart";

class StudyMaterialPage extends StatefulWidget {
  const StudyMaterialPage({super.key, required this.materialId});

  final String materialId;

  @override
  State<StudyMaterialPage> createState() => _StudyMaterialPageState();
}

class _StudyMaterialPageState extends State<StudyMaterialPage> {
  bool _loading = true;
  String _status = "Generating secure link...";
  String? _watermarkText;
  String? _signedUrl;

  @override
  void initState() {
    super.initState();
    _loadMaterial();
  }

  Future<void> _loadMaterial() async {
    final apiClient = context.read<ApiClient>();

    try {
      final data = await apiClient.getMaterialAccess(widget.materialId);
      if (!mounted) {
        return;
      }
      setState(() {
        _signedUrl = data["signedUrl"] as String?;
        _watermarkText = data["watermarkText"] as String?;
        _status = "Secure material link ready";
        _loading = false;
      });
    } catch (error) {
      if (!mounted) {
        return;
      }
      setState(() {
        _status = error.toString();
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Protected Material")),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (_loading)
              const Padding(
                padding: EdgeInsets.only(bottom: 12),
                child: LinearProgressIndicator(minHeight: 3)
              ),
            Text(_status),
            const SizedBox(height: 12),
            if (_watermarkText != null)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFF171717),
                  borderRadius: BorderRadius.circular(12)
                ),
                child: Text("Watermark: $_watermarkText", style: const TextStyle(color: Color(0xFFD5D0C5)))
              ),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: _loading || _signedUrl == null
                  ? null
                  : () async {
                      final uri = Uri.parse(_signedUrl!);
                      final messenger = ScaffoldMessenger.of(context);
                      final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
                      if (!opened && mounted) {
                        messenger.showSnackBar(
                          const SnackBar(content: Text("Unable to open document"))
                        );
                      }
                    },
              child: const Text("Open Material")
            ),
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: _loading
                  ? null
                  : () {
                      setState(() {
                        _loading = true;
                        _status = "Retrying secure link...";
                      });
                      _loadMaterial();
                    },
              child: const Text("Retry")
            )
          ]
        )
      )
    );
  }
}
