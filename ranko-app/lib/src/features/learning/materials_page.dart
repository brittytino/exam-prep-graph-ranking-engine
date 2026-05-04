import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/features/material/material_page.dart';
import 'package:ranko_mobile/src/features/learning/study_materials_page.dart';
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
  int _selectedCategory = 0;
  final TextEditingController _searchCtrl = TextEditingController();
  List<dynamic> _filteredMaterials = [];
  int _bannerDot = 0;

  final List<Map<String, dynamic>> _categories = [
    {
      'label': 'All',
      'icon': Icons.assignment_rounded,
      'color': Color(0xFF2563EB)
    },
    {
      'label': 'TNPSC',
      'icon': Icons.account_balance_rounded,
      'color': Color(0xFFF97316)
    },
    {
      'label': 'TNUSRB',
      'icon': Icons.security_rounded,
      'color': Color(0xFF4F46E5)
    },
    {
      'label': 'TRB',
      'icon': Icons.emoji_events_rounded,
      'color': Color(0xFFEF4444)
    },
    {
      'label': 'Others',
      'icon': Icons.domain_rounded,
      'color': Color(0xFF22C55E)
    },
  ];

  final List<Map<String, dynamic>> _subjects = [
    {
      'name': 'General Studies',
      'count': '1250+ Materials',
      'pct': 78,
      'icon': Icons.public_rounded,
      'color': Color(0xFF2563EB)
    },
    {
      'name': 'Aptitude',
      'count': '850+ Materials',
      'pct': 64,
      'icon': Icons.calculate_rounded,
      'color': Color(0xFFF97316)
    },
    {
      'name': 'Indian Polity',
      'count': '620+ Materials',
      'pct': 82,
      'icon': Icons.account_balance_rounded,
      'color': Color(0xFF22C55E)
    },
    {
      'name': 'History',
      'count': '540+ Materials',
      'pct': 70,
      'icon': Icons.history_edu_rounded,
      'color': Color(0xFF8B5CF6)
    },
  ];

  @override
  void initState() {
    super.initState();
    _searchCtrl.addListener(_filterMaterials);
    _loadMaterials();
  }

  void _filterMaterials() {
    final query = _searchCtrl.text.toLowerCase();
    setState(() {
      if (query.isEmpty) {
        _filteredMaterials = List.from(_materials);
      } else {
        _filteredMaterials = _materials.where((m) {
          final titleEn = (m['title_en'] ?? '').toString().toLowerCase();
          final titleTa = (m['title_ta'] ?? '').toString().toLowerCase();
          final kind = (m['kind'] ?? '').toString().toLowerCase();
          return titleEn.contains(query) ||
              titleTa.contains(query) ||
              kind.contains(query);
        }).toList();
      }
    });
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadMaterials({bool refresh = false}) async {
    if (refresh) {
      setState(() {
        _page = 1;
        _materials = [];
        _hasMore = true;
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
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loading = false);
    }
    _filterMaterials();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.scaffoldBackground,
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () async {
            setState(() => _loading = true);
            await _loadMaterials(refresh: true);
          },
          child: CustomScrollView(
            slivers: [
              SliverPadding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                sliver: SliverToBoxAdapter(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // --- Header ---
                      Text(
                        'Materials',
                        style: TextStyle(
                          fontSize: 28,
                          fontWeight: FontWeight.w900,
                          color: AppColors.textPrimary,
                          letterSpacing: -0.5,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Government Exam Materials',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w900,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 14),

                      // --- Search Bar ---
                      Row(
                        children: [
                          Expanded(
                            child: Container(
                              height: 54,
                              decoration: BoxDecoration(
                                color: AppColors.cardBackground,
                                borderRadius: BorderRadius.circular(16),
                                boxShadow: [
                                  BoxShadow(
                                    color: Colors.black.withOpacity(0.04),
                                    blurRadius: 10,
                                    offset: const Offset(0, 4),
                                  ),
                                ],
                              ),
                              child: TextField(
                                controller: _searchCtrl,
                                onChanged: (_) => _filterMaterials(),
                                decoration: InputDecoration(
                                  hintText: 'Search for materials, topics...',
                                  hintStyle: TextStyle(
                                      color: AppColors.textTertiary,
                                      fontSize: 14),
                                  prefixIcon: Icon(Icons.search_rounded,
                                      color: AppColors.textTertiary),
                                  border: InputBorder.none,
                                  contentPadding:
                                      const EdgeInsets.symmetric(vertical: 17),
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Container(
                            width: 54,
                            height: 54,
                            decoration: BoxDecoration(
                              color: AppColors.cardBackground,
                              borderRadius: BorderRadius.circular(16),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.04),
                                  blurRadius: 10,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: Icon(Icons.tune_rounded,
                                color: AppColors.textPrimary, size: 22),
                          ),
                        ],
                      ),
                      const SizedBox(height: 24),

                      // --- Promo Banner ---
                      Container(
                        width: double.infinity,
                        height: 140,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            colors: [Color(0xFF2D5CBD), Color(0xFF4F46E5)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          borderRadius: BorderRadius.circular(24),
                          boxShadow: [
                            BoxShadow(
                              color: const Color(0xFF2D5CBD).withOpacity(0.2),
                              blurRadius: 20,
                              offset: const Offset(0, 8),
                            ),
                          ],
                        ),
                        child: Stack(
                          children: [
                            Padding(
                              padding: const EdgeInsets.all(20),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  const SizedBox(
                                    width: 180,
                                    child: Text(
                                      'Complete Syllabus Coverage',
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 18,
                                        fontWeight: FontWeight.w800,
                                        height: 1.2,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  const Text(
                                    'TNPSC, TNUSRB, TRB & More',
                                    style: TextStyle(
                                      color: Colors.white70,
                                      fontSize: 12,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                  const Spacer(),
                                  Row(
                                    children: List.generate(5, (i) {
                                      return Container(
                                        margin: const EdgeInsets.only(right: 6),
                                        width: i == 0 ? 18 : 6,
                                        height: 6,
                                        decoration: BoxDecoration(
                                          color: i == 0
                                              ? Colors.white
                                              : Colors.white.withOpacity(0.3),
                                          borderRadius:
                                              BorderRadius.circular(3),
                                        ),
                                      );
                                    }),
                                  ),
                                ],
                              ),
                            ),
                            Positioned(
                              right: 0,
                              bottom: -10,
                              child: Image.asset(
                                'assets/materials.png',
                                width: 140,
                                height: 140,
                                fit: BoxFit.contain,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 28),

                      // --- Horizontal Categories ---
                      SizedBox(
                        height: 100,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: _categories.length,
                          separatorBuilder: (_, __) =>
                              const SizedBox(width: 20),
                          itemBuilder: (context, i) {
                            final cat = _categories[i];
                            final selected = _selectedCategory == i;
                            final color = cat['color'] as Color;
                            return GestureDetector(
                              onTap: () =>
                                  setState(() => _selectedCategory = i),
                              child: Column(
                                children: [
                                  AnimatedContainer(
                                    duration: const Duration(milliseconds: 200),
                                    width: 58,
                                    height: 58,
                                    decoration: BoxDecoration(
                                      color: selected
                                          ? color.withOpacity(0.2)
                                          : color.withOpacity(0.06),
                                      shape: BoxShape.circle,
                                    ),
                                    child: Center(
                                      child: Icon(
                                        cat['icon'] as IconData,
                                        color: color,
                                        size: 28,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 10),
                                  Text(
                                    cat['label'] as String,
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w800,
                                      color: selected
                                          ? color
                                          : const Color(0xFF475569),
                                      letterSpacing: -0.2,
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
                      ),
                      const SizedBox(height: 16),

                      // --- Subjects Header ---
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Subjects',
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w900,
                              color: AppColors.textPrimary,
                              letterSpacing: -0.5,
                            ),
                          ),
                          TextButton(
                            onPressed: () {},
                            child: const Text(
                              'View All',
                              style: TextStyle(
                                color: Color(0xFF2D5CBD),
                                fontWeight: FontWeight.w700,
                                fontSize: 14,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),

                      // --- Subjects List ---
                      ..._subjects.map((s) => _SubjectTile(subject: s)),
                      const SizedBox(height: 32),
                    ],
                  ),
                ),
              ),

              // --- All Materials Section ---
              if (_loading && _materials.isEmpty)
                const SliverFillRemaining(
                  child: Center(child: CircularProgressIndicator()),
                )
              else if (_materials.isNotEmpty)
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 32),
                  sliver: SliverList(
                    delegate: SliverChildListDelegate([
                      const Text(
                        'All Materials',
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                          color: AppColors.textPrimary,
                          letterSpacing: -0.5,
                        ),
                      ),
                      const SizedBox(height: 16),
                      ..._filteredMaterials.map((m) =>
                          _MaterialCard(material: m as Map<String, dynamic>)),
                      if (_hasMore)
                        Center(
                          child: Padding(
                            padding: const EdgeInsets.only(top: 16),
                            child: ElevatedButton(
                              onPressed: _loadMaterials,
                              style: ElevatedButton.styleFrom(
                                backgroundColor: AppColors.cardBackground,
                                foregroundColor: AppColors.primary,
                                elevation: 0,
                                shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12)),
                              ),
                              child: const Text('Load More'),
                            ),
                          ),
                        ),
                      const SizedBox(height: 30),
                    ]),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

// ─── Subject Tile ──────────────────────────────────────────────────────────
class _SubjectTile extends StatelessWidget {
  const _SubjectTile({required this.subject});
  final Map<String, dynamic> subject;

  @override
  Widget build(BuildContext context) {
    final color = subject['color'] as Color;
    final pct = subject['pct'] as int;

    return GestureDetector(
      onTap: () {
        Navigator.of(context).push(MaterialPageRoute(
          builder: (_) => StudyMaterialsPage(
            subjectName: subject['name'] as String,
            materialCount: subject['count'] as String,
          ),
        ));
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.cardBackground,
          borderRadius: BorderRadius.circular(24),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 54,
              height: 54,
              decoration: BoxDecoration(
                color: color,
                shape: BoxShape.circle,
              ),
              child: Icon(subject['icon'] as IconData,
                  color: Colors.white, size: 26),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    subject['name'] as String,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF1E293B),
                      letterSpacing: -0.3,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subject['count'] as String,
                    style: const TextStyle(
                      fontSize: 13,
                      color: Color(0xFF94A3B8),
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
            Row(
              children: [
                Text(
                  '$pct%',
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFF1E293B),
                  ),
                ),
                const SizedBox(width: 8),
                const Icon(Icons.chevron_right_rounded,
                    color: Color(0xFFCBD5E1), size: 24),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

// ─── Material Card (API data) ─────────────────────────────────────────────
class _MaterialCard extends StatelessWidget {
  const _MaterialCard({required this.material});
  final Map<String, dynamic> material;

  @override
  Widget build(BuildContext context) {
    final title =
        material['title_en'] ?? material['title_ta'] ?? 'Untitled Material';
    final kind = material['kind'] ?? 'pdf';
    final isPremium = material['is_premium'] ?? false;
    final price = material['price_paise'] ?? 0;

    IconData kindIcon;
    Color kindColor;
    switch (kind) {
      case 'pdf':
        kindIcon = Icons.picture_as_pdf_rounded;
        kindColor = const Color(0xFFEF4444);
        break;
      case 'note':
        kindIcon = Icons.note_alt_rounded;
        kindColor = const Color(0xFF8B5CF6);
        break;
      case 'video':
        kindIcon = Icons.play_circle_rounded;
        kindColor = const Color(0xFF2563EB);
        break;
      default:
        kindIcon = Icons.menu_book_rounded;
        kindColor = const Color(0xFF22C55E);
    }

    return GestureDetector(
      onTap: () {
        Navigator.of(context).push(MaterialPageRoute(
            builder: (_) => StudyMaterialPage(
                materialId: material['id']?.toString() ?? '')));
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: AppColors.cardBackground,
          borderRadius: BorderRadius.circular(20),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: kindColor.withOpacity(0.1),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(kindIcon, color: kindColor, size: 22),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textPrimary,
                      letterSpacing: -0.3,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: isPremium
                              ? AppColors.warning.withOpacity(0.1)
                              : AppColors.success.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          isPremium ? 'PREMIUM' : 'FREE',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w900,
                            color: isPremium
                                ? AppColors.warning
                                : AppColors.success,
                          ),
                        ),
                      ),
                      if (isPremium) ...[
                        const SizedBox(width: 8),
                        Text(
                          'Rs ${(price / 100).toStringAsFixed(0)}',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            Icon(Icons.chevron_right_rounded,
                color: AppColors.textTertiary, size: 22),
          ],
        ),
      ),
    );
  }
}
