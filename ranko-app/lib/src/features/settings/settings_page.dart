import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  String _selectedLanguage = 'Tamil';
  bool _notificationsEnabled = true;
  bool _darkMode = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
        backgroundColor: AppColors.backgroundPrimary,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          _buildSection('Appearance', [
            _toggleTile(Icons.dark_mode_outlined, 'Dark Mode', _darkMode, (v) => setState(() => _darkMode = v)),
          ]),
          const SizedBox(height: 24),
          _buildSection('Language', [
            _languageTile(),
          ]),
          const SizedBox(height: 24),
          _buildSection('Notifications', [
            _toggleTile(Icons.notifications_outlined, 'Push Notifications', _notificationsEnabled, (v) => setState(() => _notificationsEnabled = v)),
          ]),
          const SizedBox(height: 24),
          _buildSection('About', [
            _infoTile(Icons.info_outline, 'Version', '1.0.0'),
            _infoTile(Icons.description_outlined, 'Terms of Service', ''),
            _infoTile(Icons.privacy_tip_outlined, 'Privacy Policy', ''),
          ]),
          const SizedBox(height: 32),
          ElevatedButton(
            onPressed: () {
              Navigator.of(context).pop();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.backgroundSecondary,
              foregroundColor: AppColors.textPrimary,
            ),
            child: const Text('Back to Profile'),
          ),
        ],
      ),
    );
  }

  Widget _buildSection(String title, List<Widget> children) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
        const SizedBox(height: 8),
        Container(
          decoration: BoxDecoration(
            color: AppColors.backgroundSecondary,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.borderSubtle),
          ),
          child: Column(children: children),
        ),
      ],
    );
  }

  Widget _toggleTile(IconData icon, String title, bool value, ValueChanged<bool> onChanged) {
    return SwitchListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      secondary: Icon(icon, color: AppColors.textSecondary),
      title: Text(title, style: const TextStyle(color: Colors.white)),
      value: value,
      onChanged: onChanged,
      activeColor: AppColors.primary,
    );
  }

  Widget _languageTile() {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      leading: const Icon(Icons.language_outlined, color: AppColors.textSecondary),
      title: const Text('Language', style: TextStyle(color: Colors.white)),
      trailing: DropdownButton<String>(
        value: _selectedLanguage,
        underline: const SizedBox(),
        dropdownColor: AppColors.backgroundTertiary,
        items: ['Tamil', 'English', 'Bilingual'].map((lang) {
          return DropdownMenuItem(value: lang, child: Text(lang, style: const TextStyle(color: Colors.white)));
        }).toList(),
        onChanged: (v) {
          if (v != null) setState(() => _selectedLanguage = v);
        },
      ),
    );
  }

  Widget _infoTile(IconData icon, String title, String subtitle) {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      leading: Icon(icon, color: AppColors.textSecondary),
      title: Text(title, style: const TextStyle(color: Colors.white)),
      subtitle: subtitle.isNotEmpty ? Text(subtitle, style: TextStyle(color: AppColors.textSecondary)) : null,
      trailing: const Icon(Icons.chevron_right, color: AppColors.textTertiary),
      onTap: () {},
    );
  }
}
