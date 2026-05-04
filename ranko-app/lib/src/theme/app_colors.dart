import 'package:flutter/material.dart';

class AppColors {
  // Brand Colors
  static const Color primary = Color(0xFF2563EB); // Royal Blue from Image
  static const Color primaryLight = Color(0xFF3B82F6);
  static const Color primaryDark = Color(0xFF1E40AF);
  static const Color secondary = Color(0xFF8B5CF6); // Premium Purple
  static const Color accent = primary;

  // Background Colors (Light Theme based on Image)
  static const Color background = Color(0xFFF8FAFC);
  static const Color cardBackground = Color(0xFFFFFFFF);
  static const Color scaffoldBackground = Color(0xFFF1F5F9);

  // Text Colors (Light Theme)
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textSecondary = Color(0xFF64748B);
  static const Color textTertiary = Color(0xFF94A3B8);

  // Semantic Colors
  static const Color success = Color(0xFF10B981);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);

  // Borders & Accents
  static const Color border = Color(0xFFE2E8F0);
  static const Color divider = Color(0xFFF1F5F9);

  // --- COMPATIBILITY ALIASES (to fix compilation errors) ---
  static const Color backgroundPrimary = scaffoldBackground;
  static const Color backgroundSecondary = cardBackground;
  static const Color backgroundTertiary = background;
  static const Color borderSubtle = border;

  // Dark Theme (Keeping for compatibility)
  static const Color backgroundPrimaryDark = Color(0xFF0A0A0B);
  static const Color backgroundSecondaryDark = Color(0xFF131316);
  static const Color textPrimaryDark = Color(0xFFFFFFFF);
}
