import 'package:flutter/material.dart';
import 'package:ranko_mobile/src/core/session_store.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

/// Shown when an authenticated user has not yet selected a target exam.
/// Presents all available TN exams and persists the selection locally.
class ExamSelectionPage extends StatefulWidget {
  const ExamSelectionPage({
    super.key,
    required this.userEmail,
    required this.onExamSelected,
  });

  final String userEmail;
  final void Function(String examId) onExamSelected;

  @override
  State<ExamSelectionPage> createState() => _ExamSelectionPageState();
}

class _ExamSelectionPageState extends State<ExamSelectionPage> {
  String? _selected;
  bool _saving = false;

  // Static exam list — driven by the academic graph once API is integrated.
  static const _exams = [
    _Exam('tnpsc', 'TNPSC (Group 1 / 2 / 4)', 'Tamil Nadu Public Service Commission', true),
    _Exam('tnusrb', 'TNUSRB', 'Uniformed Services Recruitment Board', false),
    _Exam('trb', 'TN TRB', 'Teachers Recruitment Board', false),
    _Exam('tneb', 'TNEB', 'Tamil Nadu Electricity Board', false),
    _Exam('tnpcb', 'TNPCB', 'Pollution Control Board', false),
    _Exam('tnfusrc', 'TNFUSRC', 'Forest Uniformed Services', false),
    _Exam('tnstc', 'TNSTC', 'State Transport Corporation', false),
  ];

  Future<void> _confirm() async {
    final examCode = _selected;
    if (examCode == null) return;
    setState(() => _saving = true);
    await SessionStore.instance.setSelectedExamId(examCode);
    widget.onExamSelected(examCode);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 16),
              const Text(
                'Choose your\ntarget exam',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.w800,
                  height: 1.2,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Signed in as ${widget.userEmail}',
                style: const TextStyle(
                  fontSize: 13,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 32),
              Expanded(
                child: ListView.separated(
                  itemCount: _exams.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final exam = _exams[index];
                    final isSelected = _selected == exam.code;
                    return GestureDetector(
                      onTap: () => setState(() => _selected = exam.code),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 160),
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppColors.primary.withAlpha(38) // ~0.15 opacity
                              : const Color(0xFF1A1A1A),
                          border: Border.all(
                            color: isSelected ? AppColors.primary : Colors.transparent,
                            width: 1.5,
                          ),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Text(
                                        exam.name,
                                        style: TextStyle(
                                          fontWeight: FontWeight.w700,
                                          fontSize: 15,
                                          color: isSelected ? AppColors.primary : Colors.white,
                                        ),
                                      ),
                                      if (exam.popular) ...[
                                        const SizedBox(width: 8),
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                          decoration: BoxDecoration(
                                            color: AppColors.primary.withAlpha(51), // ~0.2 opacity
                                            borderRadius: BorderRadius.circular(6),
                                          ),
                                          child: const Text(
                                            'Popular',
                                            style: TextStyle(
                                              fontSize: 10,
                                              color: AppColors.primary,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    exam.subtitle,
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Icon(
                              isSelected
                                  ? Icons.radio_button_checked_rounded
                                  : Icons.radio_button_unchecked_rounded,
                              color: isSelected ? AppColors.primary : Colors.grey,
                              size: 22,
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _selected == null || _saving ? null : _confirm,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.black,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                    textStyle: const TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 16,
                    ),
                  ),
                  child: _saving
                      ? const SizedBox(
                          width: 22,
                          height: 22,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.5,
                            color: Colors.black,
                          ),
                        )
                      : const Text('Continue'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Exam {
  const _Exam(this.code, this.name, this.subtitle, this.popular);
  final String code;
  final String name;
  final String subtitle;
  final bool popular;
}
