import 'package:flutter/material.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class StudyMaterialsPage extends StatefulWidget {
  final String subjectName;
  final String materialCount;

  const StudyMaterialsPage({
    super.key,
    required this.subjectName,
    required this.materialCount,
  });

  @override
  State<StudyMaterialsPage> createState() => _StudyMaterialsPageState();
}

class _StudyMaterialsPageState extends State<StudyMaterialsPage> {
  int _selectedFilter = 0;
  final List<String> _filters = ['All', 'PDF', 'Video', 'Notes', 'Free', 'Premium'];
  final TextEditingController _searchCtrl = TextEditingController();
  List<Map<String, dynamic>> _filteredMaterials = [];

  @override
  void initState() {
    super.initState();
    _filteredMaterials = List.from(_dummyMaterials);
    _searchCtrl.addListener(_filterMaterials);
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _filterMaterials() {
    final query = _searchCtrl.text.toLowerCase();
    setState(() {
      _filteredMaterials = _dummyMaterials.where((m) {
        final title = (m['title'] ?? '').toLowerCase();
        final subtitle = (m['subtitle'] ?? '').toLowerCase();
        final matchesQuery = title.contains(query) || subtitle.contains(query);
        
        if (_selectedFilter == 0) return matchesQuery;
        final filter = _filters[_selectedFilter].toLowerCase();
        if (filter == 'premium') return matchesQuery && (m['isPremium'] == true);
        if (filter == 'free') return matchesQuery && (m['isPremium'] == false);
        return matchesQuery && (m['type'] ?? '').toLowerCase() == filter;
      }).toList();
    });
  }

  final List<Map<String, dynamic>> _dummyMaterials = [
    {
      'title': 'Indian Constitution',
      'subtitle': 'Complete Study Notes',
      'type': 'pdf',
      'isPremium': false,
      'info': 'PDF • 120 Pages',
    },
    {
      'title': 'Geography of India',
      'subtitle': 'Detailed Notes',
      'type': 'pdf',
      'isPremium': true,
      'info': 'PDF • 98 Pages',
    },
    {
      'title': 'Indian Economy',
      'subtitle': 'Quick Revision Notes',
      'type': 'pdf',
      'isPremium': false,
      'info': 'PDF • 75 Pages',
    },
    {
      'title': 'Science & Technology',
      'subtitle': 'Important Concepts',
      'type': 'video',
      'isPremium': true,
      'info': 'Video • 45 min',
    },
    {
      'title': 'Environment',
      'subtitle': 'Handwritten Notes',
      'type': 'pdf',
      'isPremium': false,
      'info': 'PDF • 60 Pages',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.scaffoldBackground,
      body: SafeArea(
        child: Column(
          children: [
            // --- Header ---
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
              child: Row(
                children: [
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.arrow_back_ios_new_rounded,
                        color: AppColors.textPrimary, size: 22),
                  ),
                  const SizedBox(width: 8),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.subjectName,
                        style: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w900,
                          color: AppColors.textPrimary,
                          letterSpacing: -0.5,
                        ),
                      ),
                      Text(
                        widget.materialCount,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  const Spacer(),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.more_vert_rounded,
                        color: AppColors.textPrimary),
                  ),
                ],
              ),
            ),

            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // --- Search ---
                    Container(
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
                        decoration: const InputDecoration(
                          hintText: 'Search within materials...',
                          hintStyle: TextStyle(
                              color: AppColors.textTertiary, fontSize: 14),
                          prefixIcon: Icon(Icons.search_rounded,
                              color: AppColors.textTertiary),
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.symmetric(vertical: 17),
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),

                    // --- Filter Chips ---
                    SizedBox(
                      height: 30,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: _filters.length,
                        separatorBuilder: (_, __) => const SizedBox(width: 4),
                        itemBuilder: (context, i) {
                          final isSelected = _selectedFilter == i;
                          return GestureDetector(
                            onTap: () {
                              setState(() => _selectedFilter = i);
                              _filterMaterials();
                            },
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 300),
                              curve: Curves.easeInOut,
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                              decoration: BoxDecoration(
                                color: isSelected 
                                    ? const Color(0xFF2D5CBD) 
                                    : Colors.white,
                                borderRadius: BorderRadius.circular(22),
                                border: Border.all(
                                  color: isSelected 
                                      ? const Color(0xFF2D5CBD) 
                                      : const Color(0xFFF1F5F9),
                                ),
                                boxShadow: isSelected ? [
                                 
                                ] : [],
                              ),
                              child: Center(
                                child: Text(
                                  _filters[i],
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                                    color: isSelected ? Colors.white : const Color(0xFF64748B),
                                    letterSpacing: -0.2,
                                  ),
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 14),

                    // --- Materials List ---
                    ListView.separated(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _filteredMaterials.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 16),
                      itemBuilder: (context, i) {
                        final material = _filteredMaterials[i];
                        return _buildMaterialCard(material);
                      },
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }



  Widget _buildMaterialCard(Map<String, dynamic> material) {
    IconData typeIcon;
    Color typeColor;

    switch (material['type']) {
      case 'pdf':
        typeIcon = Icons.picture_as_pdf_rounded;
        typeColor = const Color(0xFFEF4444);
        break;
      case 'video':
        typeIcon = Icons.play_circle_rounded;
        typeColor = const Color(0xFF8B5CF6);
        break;
      default:
        typeIcon = Icons.note_alt_rounded;
        typeColor = const Color(0xFFF97316);
    }

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: AppColors.cardBackground,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Container(
            width: 50,
            height: 50,
            decoration: BoxDecoration(
              color: typeColor.withOpacity(0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Icon(typeIcon, color: typeColor, size: 30),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            material['title'] ?? '',
                            style: const TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                              color: Color(0xFF1E293B),
                              letterSpacing: -0.4,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            material['subtitle'] ?? '',
                            style: const TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w500,
                              color: Color(0xFF64748B),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Icon(Icons.bookmark_outline_rounded,
                        color: Color(0xFF64748B), size: 24),
                  ],
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Text(
                      material['info'] ?? '',
                      style: const TextStyle(
                        fontSize: 12,
                        color: Color(0xFF94A3B8),
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const Spacer(),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: material['isPremium']
                            ? const Color(0xFFFFEDD5)
                            : const Color(0xFFDCFCE7),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        material['isPremium'] ? 'Premium' : 'Free',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w900,
                          color: material['isPremium']
                              ? const Color(0xFF9A3412)
                              : const Color(0xFF166534),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Icon(
                      material['type'] == 'video'
                          ? Icons.play_arrow_rounded
                          : Icons.file_download_outlined,
                      color: const Color(0xFF64748B),
                      size: 22,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
