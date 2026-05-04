import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class Question {
  final String text;
  final List<String> options;
  final int correctAnswerIndex;
  int? selectedOptionIndex;
  bool isMarkedForReview;

  Question({
    required this.text,
    required this.options,
    required this.correctAnswerIndex,
    this.selectedOptionIndex,
    this.isMarkedForReview = false,
  });
}

class TestRunningPage extends StatefulWidget {
  final String testTitle;
  const TestRunningPage({super.key, required this.testTitle});

  @override
  State<TestRunningPage> createState() => _TestRunningPageState();
}

class _TestRunningPageState extends State<TestRunningPage> {
  int _currentIndex = 0;
  List<Question> _questions = [];
  late Timer _timer;
  int _secondsRemaining = 5400; // 1 hour 30 mins

  @override
  void initState() {
    super.initState();
    _questions = _generateMockQuestions();
    _startTimer();
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_secondsRemaining > 0) {
        setState(() => _secondsRemaining--);
      } else {
        _timer.cancel();
        // Handle test auto-submit
      }
    });
  }

  String _formatTime(int seconds) {
    int h = seconds ~/ 3600;
    int m = (seconds % 3600) ~/ 60;
    int s = seconds % 60;
    return '${h.toString().padLeft(2, '0')}:${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}';
  }

  List<Question> _generateMockQuestions() {
    return List.generate(
      100,
      (i) => Question(
        text: i == 11 
            ? 'Who was the first Governor General of independent India?' 
            : 'This is question number ${i + 1}. What is the correct answer for this topic?',
        options: ['C. Rajagopalachari', 'Lord Mountbatten', 'Jawaharlal Nehru', 'Sardar Vallabhbhai Patel'],
        correctAnswerIndex: 1,
      ),
    );
  }

  void _nextQuestion() {
    if (_currentIndex < _questions.length - 1) {
      setState(() => _currentIndex++);
    }
  }

  void _previousQuestion() {
    if (_currentIndex > 0) {
      setState(() => _currentIndex--);
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentQ = _questions[_currentIndex];

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Column(
          children: [
            // --- Header ---
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              child: Row(
                children: [
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.arrow_back, color: AppColors.textPrimary),
                  ),
                  Expanded(
                    child: Text(
                      widget.testTitle,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.montserrat(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    decoration: BoxDecoration(
                      color: AppColors.primary.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.access_time_filled_rounded, 
                          color: AppColors.primary, size: 18),
                        const SizedBox(width: 6),
                        Text(
                          _formatTime(_secondsRemaining),
                          style: GoogleFonts.montserrat(
                            color: AppColors.primary,
                            fontWeight: FontWeight.w700,
                            fontSize: 14,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SizedBox(height: 12),
                    // Question Number & Review
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        RichText(
                          text: TextSpan(
                            style: GoogleFonts.montserrat(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                            children: [
                              const TextSpan(text: 'Question '),
                              TextSpan(text: '${_currentIndex + 1} '),
                              TextSpan(
                                text: '/ ${_questions.length}',
                                style: TextStyle(
                                  color: AppColors.textSecondary.withOpacity(0.6),
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ],
                          ),
                        ),
                        GestureDetector(
                          onTap: () => setState(() => currentQ.isMarkedForReview = !currentQ.isMarkedForReview),
                          child: Row(
                            children: [
                              SizedBox(
                                height: 20,
                                width: 20,
                                child: Checkbox(
                                  value: currentQ.isMarkedForReview,
                                  onChanged: (v) => setState(() => currentQ.isMarkedForReview = v!),
                                  activeColor: Colors.orange,
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4)),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                'Mark for Review',
                                style: GoogleFonts.montserrat(
                                  fontSize: 13,
                                  color: AppColors.textSecondary,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    // Question Text
                    Text(
                      currentQ.text,
                      style: GoogleFonts.montserrat(
                        fontSize: 19,
                        fontWeight: FontWeight.w800,
                        color: AppColors.textPrimary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 28),
                    // Options
                    ...List.generate(currentQ.options.length, (index) {
                      return _buildOption(index, String.fromCharCode(65 + index), currentQ.options[index], currentQ);
                    }),
                    
                    const SizedBox(height: 24),
                    // Action Buttons
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton(
                            onPressed: _currentIndex > 0 ? _previousQuestion : null,
                            style: OutlinedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              side: BorderSide(color: Colors.grey.shade200),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                            child: Text(
                              'Previous',
                              style: GoogleFonts.montserrat(
                                color: _currentIndex > 0 ? AppColors.primary.withOpacity(0.8) : Colors.grey,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: ElevatedButton(
                            onPressed: _currentIndex < _questions.length - 1 ? _nextQuestion : null,
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.primary,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              elevation: 0,
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                            ),
                            child: Text(
                              _currentIndex < _questions.length - 1 ? 'Next' : 'Finish',
                              style: GoogleFonts.montserrat(
                                color: Colors.white,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),
                    // Question Grid
                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: 7, // More columns = smaller items
                        mainAxisSpacing: 8,
                        crossAxisSpacing: 8,
                      ),
                      itemCount: 15, // Showing more for demo
                      itemBuilder: (context, index) {
                        return _buildGridItem(index);
                      },
                    ),
                    const SizedBox(height: 24),
                    // Legend
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        _buildLegendItem(const Color(0xFF10B981), 'Answered'),
                        _buildLegendItem(Colors.orange, 'Review'),
                        _buildLegendItem(Colors.grey.shade200, 'Not Answered'),
                      ],
                    ),
                    const SizedBox(height: 32),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOption(int index, String letter, String text, Question q) {
    bool isSelected = q.selectedOptionIndex == index;
    return GestureDetector(
      onTap: () => setState(() => q.selectedOptionIndex = index),
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? AppColors.primary : Colors.grey.shade200,
            width: isSelected ? 1.5 : 1,
          ),
          boxShadow: isSelected ? [
            BoxShadow(
              color: AppColors.primary.withOpacity(0.05),
              blurRadius: 10,
              offset: const Offset(0, 4),
            )
          ] : null,
        ),
        child: Row(
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: isSelected ? AppColors.primary.withOpacity(0.1) : Colors.transparent,
              ),
              child: Center(
                child: isSelected 
                  ? const Icon(Icons.radio_button_checked_rounded, color: AppColors.primary, size: 20)
                  : Text(letter, style: GoogleFonts.montserrat(
                      fontWeight: FontWeight.w700, 
                      color: AppColors.textPrimary.withOpacity(0.8),
                      fontSize: 14,
                    )),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Text(
                text,
                style: GoogleFonts.montserrat(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: isSelected ? AppColors.primary : AppColors.textPrimary.withOpacity(0.9),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGridItem(int index) {
    final q = _questions[index];
    final isCurrent = index == _currentIndex;
    
    Color bgColor;
    Color textColor = Colors.black87;
    
    if (isCurrent) {
      bgColor = AppColors.primary.withOpacity(0.8);
      textColor = Colors.white;
    } else if (q.isMarkedForReview) {
      bgColor = Colors.orange.withOpacity(0.6);
      textColor = Colors.white;
    } else if (q.selectedOptionIndex != null) {
      bgColor = const Color(0xFF10B981).withOpacity(0.12);
      textColor = const Color(0xFF059669);
    } else {
      bgColor = const Color(0xFFF1F5F9);
    }

    return GestureDetector(
      onTap: () => setState(() => _currentIndex = index),
      child: Container(
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(6),
          border: isCurrent ? null : Border.all(color: Colors.transparent),
        ),
        child: Center(
          child: Text(
            '${index + 1}',
            style: GoogleFonts.montserrat(
              fontWeight: FontWeight.w700,
              fontSize: 12,
              color: textColor,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildLegendItem(Color color, String label) {
    return Row(
      children: [
        Container(
          width: 12,
          height: 12,
          decoration: BoxDecoration(
            color: color == Colors.grey.shade200 ? color : color.withOpacity(0.8),
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: GoogleFonts.montserrat(
            fontSize: 10,
            fontWeight: FontWeight.w600,
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}
