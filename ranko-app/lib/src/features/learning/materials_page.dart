import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/features/material/material_page.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class MaterialsPage extends StatefulWidget {
  const MaterialsPage({super.key, this.examId});

  final String? examId;

  @override
  State<MaterialsPage> createState() => _MaterialsPageState();
}

class _MaterialsPageState extends State<MaterialsPage> {
  List<dynamic> _materials = [];
  bool _loading = true;
  int _page = 1;
  bool _hasMore = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadMaterials();
  }

  Future<void> _loadMaterials({bool refresh = false}) async {
    if (refresh) {
      setState(() {
        _page = 1;
        _materials = [];
        _hasMore = true;
        _error = null;
      });
    }
    if (!_hasMore) return;

    try {
      final api = context.read<ApiClient>();
      final result = await api.getMaterials(examId: widget.examId, page: _page);
      if (mounted) {
        setState(() {
          _materials.addAll(result['materials'] as List);
          _page++;
          _hasMore = _materials.length < (result['pagination']['total'] as int);
          _loading = false;
          _error = null;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString().replaceAll('Exception: ', '');
          _loading = false;
        });
      }
    }
  }

  Widget _buildErrorState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, color: AppColors.error, size: 48),
            const SizedBox(height: 16),
            const Text('Failed to load materials', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text(_error ?? 'Unknown error', textAlign: TextAlign.center, style: TextStyle(color: AppColors.textSecondary)),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => _loadMaterials(refresh: true),
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Retry'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.menu_book_outlined, color: AppColors.textTertiary, size: 48),
            const SizedBox(height: 16),
            const Text(
              'No materials available',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Text(
              widget.examId != null
                  ? 'No materials found for this exam'
                  : 'Materials will appear here when available',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.textSecondary),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Study Materials'),
        backgroundColor: AppColors.backgroundPrimary,
      ),
      body: _error != null && _materials.isEmpty
          ? _buildErrorState()
          : _loading && _materials.isEmpty
              ? const Center(child: CircularProgressIndicator())
              : _materials.isEmpty
                  ? _buildEmptyState()
                  : RefreshIndicator(
                  onRefresh: () => _loadMaterials(refresh: true),
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _materials.length + (_hasMore ? 1 : 0),
                    itemBuilder: (context, index) {
                      if (index == _materials.length) {
                        _loadMaterials();
                        return const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()));
                      }
                      final m = _materials[index];
                      return _MaterialCard(material: m);
                    },
                  ),
                ),
    );
  }
}

class _MaterialCard extends StatelessWidget {
  final Map<String, dynamic> material;

  const _MaterialCard({required this.material});

  @override
  Widget build(BuildContext context) {
    final title = material['title_en'] ?? material['title_ta'] ?? 'Untitled';
    final kind = material['kind'] ?? 'pdf';
    final isPremium = material['is_premium'] ?? false;
    final price = material['price_paise'] ?? 0;

    IconData kindIcon;
    switch (kind) {
      case 'pdf':
        kindIcon = Icons.picture_as_pdf;
        break;
      case 'note':
        kindIcon = Icons.note_alt;
        break;
      case 'video':
        kindIcon = Icons.play_circle;
        break;
      default:
        kindIcon = Icons.menu_book;
    }

    return GestureDetector(
      onTap: () {
        Navigator.of(context).push(MaterialPageRoute(builder: (_) => StudyMaterialPage(materialId: material['id'])));
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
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
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(kindIcon, color: AppColors.primary),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 15), maxLines: 2, overflow: TextOverflow.ellipsis),
                  const SizedBox(height: 4),
                  if (isPremium)
                    Text('Rs ${(price / 100).toStringAsFixed(0)}', style: const TextStyle(color: AppColors.warning, fontWeight: FontWeight.bold, fontSize: 13))
                  else
                    const Text('Free', style: TextStyle(color: AppColors.success, fontWeight: FontWeight.bold, fontSize: 13)),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: AppColors.textTertiary),
          ],
        ),
      ),
    );
  }
}
