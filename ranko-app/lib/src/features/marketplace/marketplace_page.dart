import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/features/material/material_page.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class MarketplacePage extends StatefulWidget {
  const MarketplacePage({super.key});

  @override
  State<MarketplacePage> createState() => _MarketplacePageState();
}

class _MarketplacePageState extends State<MarketplacePage> {
  List<dynamic> _items = [];
  bool _loading = true;
  int _page = 1;
  bool _hasMore = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadItems();
  }

  Future<void> _loadItems({bool refresh = false}) async {
    if (refresh) {
      setState(() {
        _page = 1;
        _items = [];
        _hasMore = true;
        _error = null;
      });
    }
    if (!_hasMore) return;

    try {
      final api = context.read<ApiClient>();
      final result = await api.getMarketplace(page: _page);
      if (mounted) {
        setState(() {
          _items.addAll(result['materials'] as List<dynamic>? ?? []);
          _page++;
          final pagination = result['pagination'] as Map<String, dynamic>?;
          _hasMore = _items.length < (pagination?['total'] ?? 0);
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

  Future<void> _search(String query) async {
    setState(() {
      _loading = true;
      _items = [];
      _error = null;
    });

    try {
      final api = context.read<ApiClient>();
      final result = await api.search(query);
      if (mounted) {
        setState(() {
          _items = result['items'] as List<dynamic>? ?? [];
          _loading = false;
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
            const Text('Failed to load marketplace', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text(_error ?? 'Unknown error', textAlign: TextAlign.center, style: TextStyle(color: AppColors.textSecondary)),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => _loadItems(refresh: true),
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
            const Icon(Icons.search_off, color: AppColors.textTertiary, size: 48),
            const SizedBox(height: 16),
            const Text(
              'No materials found',
              style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Text(
              'Try a different search term or browse all materials',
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
        title: const Text('Marketplace'),
        backgroundColor: AppColors.backgroundPrimary,
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search materials...',
                prefixIcon: const Icon(Icons.search, color: AppColors.textSecondary),
                filled: true,
                fillColor: AppColors.backgroundSecondary,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: BorderSide.none),
              ),
              onSubmitted: _search,
              style: const TextStyle(color: Colors.white),
            ),
          ),
        ),
      ),
      body: _error != null && _items.isEmpty
          ? _buildErrorState()
          : _loading && _items.isEmpty
              ? const Center(child: CircularProgressIndicator())
              : _items.isEmpty
                  ? _buildEmptyState()
                  : RefreshIndicator(
                  onRefresh: () => _loadItems(refresh: true),
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _items.length + (_hasMore ? 1 : 0),
                    itemBuilder: (context, index) {
                      if (index == _items.length) {
                        _loadItems();
                        return const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()));
                      }
                      final item = _items[index];
                      return _MarketplaceItemCard(item: item);
                    },
                  ),
                ),
    );
  }
}

class _MarketplaceItemCard extends StatelessWidget {
  final Map<String, dynamic> item;

  const _MarketplaceItemCard({required this.item});

  @override
  Widget build(BuildContext context) {
    final title = item['title_en'] ?? item['title_ta'] ?? 'Untitled';
    final kind = item['kind'] ?? 'pdf';
    final isPremium = item['is_premium'] ?? false;
    final price = item['price_paise'] ?? 0;
    final examName = item['exam_name'] ?? '';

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
        Navigator.of(context).push(MaterialPageRoute(builder: (_) => StudyMaterialPage(materialId: item['id'])));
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
                color: isPremium ? AppColors.warning.withValues(alpha: 0.15) : AppColors.primary.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(kindIcon, color: isPremium ? AppColors.warning : AppColors.primary),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 15), maxLines: 2, overflow: TextOverflow.ellipsis),
                  if (examName.isNotEmpty)
                    Text(examName, style: TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                  const SizedBox(height: 4),
                  if (isPremium)
                    Text('Rs ${(price / 100).toStringAsFixed(0)}', style: const TextStyle(color: AppColors.warning, fontWeight: FontWeight.bold))
                  else
                    const Text('Free', style: TextStyle(color: AppColors.success, fontWeight: FontWeight.bold)),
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
