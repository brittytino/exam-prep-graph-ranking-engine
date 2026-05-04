import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/core/auth_provider.dart';
import 'package:ranko_mobile/src/core/session_store.dart';
import 'package:ranko_mobile/src/theme/app_colors.dart';
import 'package:ranko_mobile/src/features/settings/settings_page.dart';
import 'package:ranko_mobile/src/features/profile/help_support_page.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  Map<String, dynamic>? _profile;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    try {
      final api = context.read<ApiClient>();
      final response = await api.getProfile();
      if (mounted) {
        setState(() {
          _profile = response;
          _loading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _handleLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.backgroundSecondary,
        title: const Text('Logout', style: TextStyle(color: Colors.white)),
        content: const Text('Are you sure you want to logout?', style: TextStyle(color: AppColors.textSecondary)),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          ElevatedButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Logout')),
        ],
      ),
    );

    if (confirmed == true) {
      try {
        await context.read<ApiClient>().logout();
      } catch (_) {}
      await SessionStore.instance.clearAll();
      if (mounted) {
        context.read<AuthProvider>().logout();
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      backgroundColor: AppColors.scaffoldBackground,
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SafeArea(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 10, 20, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Header Row
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Profile',
                          style: TextStyle(
                            color: AppColors.textPrimary,
                            fontSize: 28,
                            fontWeight: FontWeight.w800,
                            letterSpacing: -0.5,
                          ),
                        ),
                        IconButton(
                          onPressed: () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(builder: (context) => const SettingsPage()),
                            );
                          },
                          icon: Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: AppColors.cardBackground,
                              borderRadius: BorderRadius.circular(12),
                          
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.2),
                               
                                ),
                              ],
                            ),
                            child: const Icon(Icons.settings_outlined, color: AppColors.textSecondary, size: 24),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 22),

                    // Profile Gradient Card
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFF4F46E5), Color(0xFF3B82F6)],
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                        ),
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: [
                          BoxShadow(
                            color: const Color(0xFF3B82F6).withOpacity(0.3),
                            blurRadius: 20,
                            offset: const Offset(0, 10),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(3),
                            decoration: const BoxDecoration(
                              color: Colors.white30,
                              shape: BoxShape.circle,
                            ),
                            child: CircleAvatar(
                              radius: 40,
                              backgroundColor: Colors.white,
                              backgroundImage: _profile?['avatarUrl'] != null
                                  ? NetworkImage(_profile!['avatarUrl'])
                                  : null,
                              child: _profile?['avatarUrl'] == null
                                  ? Text(
                                      (auth.userEmail ?? '?')[0].toUpperCase(),
                                      style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: Color(0xFF4F46E5)),
                                    )
                                  : null,
                            ),
                          ),
                          const SizedBox(width: 20),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  _profile?['fullName'] ?? 'Sathish Kumar',
                                  style: const TextStyle(
                                    fontSize: 22,
                                    fontWeight: FontWeight.w800,
                                    color: Colors.white,
                                    letterSpacing: -0.5,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  auth.userEmail ?? 'sathishkumar@email.com',
                                  style: TextStyle(
                                    fontSize: 14,
                                    color: Colors.white.withOpacity(0.9),
                                    fontWeight: FontWeight.w400,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                ElevatedButton(
                                  onPressed: () {},
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.white,
                                    foregroundColor: const Color(0xFF4F46E5),
                                    elevation: 0,
                                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                  ),
                                  child: const Text('Edit Profile', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 32),

                    // Stats Section
                    const Text(
                      'Your Stats',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 16),
                    GridView.count(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      crossAxisCount: 4,
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 0.85,
                      children: [
                        _buildStatCard(
                          context,
                          (_profile?['streak']?['currentStreak'] ?? '5').toString(),
                          'Day Streak',
                          Icons.local_fire_department_rounded,
                          const Color(0xFFF97316),
                        ),
                        _buildStatCard(
                          context,
                          (_profile?['stats']?['totalTests'] ?? '24').toString(),
                          'Tests',
                          Icons.assignment_outlined,
                          const Color(0xFF3B82F6),
                        ),
                        _buildStatCard(
                          context,
                          '${(_profile?['stats']?['accuracy'] ?? '78')}%',
                          'Accuracy',
                          Icons.remove_red_eye_outlined,
                          const Color(0xFF10B981),
                        ),
                        _buildStatCard(
                          context,
                          (_profile?['stats']?['rank'] ?? '142').toString(),
                          'Rank',
                          Icons.emoji_events_outlined,
                          const Color(0xFFF43F5E),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),

                    // Selected Exams
                    const Text(
                      'Selected Exams',
                      style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        if (_profile?['targetExams'] != null)
                          ...(_profile!['targetExams'] as List).map((e) => _buildExamChip(e['name_en'] ?? e['name_ta'] ?? e['code'] ?? '')),
                        if (_profile?['targetExams'] == null || (_profile!['targetExams'] as List).isEmpty) ...[
                          _buildExamChip('TNPSC Group 4'),
                          _buildExamChip('TNUSRB SI'),
                        ],
                        _buildAddExamButton(),
                      ],
                    ),
                    const SizedBox(height: 32),

                    // Menu Section
                    Container(
                      decoration: BoxDecoration(
                        color: AppColors.cardBackground,
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withOpacity(0.2),
                            blurRadius: 20,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Column(
                        children: [
                          _buildMenuItem(Icons.auto_stories_outlined, 'My Library', () {}),
                          _buildMenuItem(Icons.file_download_outlined, 'Downloaded Materials', () {}),
                          _buildMenuItem(Icons.bookmark_border_rounded, 'Bookmarks', () {}),
                          _buildMenuItem(Icons.settings_outlined, 'Settings', () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(builder: (context) => const SettingsPage()),
                            );
                          }),
                          _buildMenuItem(Icons.help_outline_rounded, 'Help & Support', () {
                            Navigator.push(
                              context,
                              MaterialPageRoute(builder: (context) => const HelpSupportPage()),
                            );
                          }),
                          _buildMenuItem(Icons.logout_rounded, 'Logout', _handleLogout, isLast: true, color: Colors.redAccent),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildStatCard(BuildContext context, String value, String label, IconData icon, Color color) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.cardBackground,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, color: color, size: 22),
          const SizedBox(height: 8),
          Text(
            value,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
          ),
          Text(
            label,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
          ),
        ],
      ),
    );
  }

  Widget _buildExamChip(String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.cardBackground,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.borderSubtle),
      ),
      child: Text(
        label,
        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.textSecondary),
      ),
    );
  }

  Widget _buildAddExamButton() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.primary.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.add, size: 16, color: Color(0xFF4F46E5)),
          SizedBox(width: 4),
          Text(
            'Add Exam',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF4F46E5)),
          ),
        ],
      ),
    );
  }

  Widget _buildMenuItem(IconData icon, String title, VoidCallback onTap, {bool isLast = false, Color? color}) {
    return Column(
      children: [
        ListTile(
          onTap: onTap,
          leading: Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: (color ?? AppColors.textPrimary).withOpacity(0.05),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: color ?? AppColors.textPrimary, size: 20),
          ),
          title: Text(
            title,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w600,
              color: color ?? AppColors.textPrimary,
            ),
          ),
          trailing: const Icon(Icons.chevron_right_rounded, color: Color(0xFF94A3B8), size: 20),
          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        ),
        if (!isLast)
          const Divider(height: 1, indent: 60, endIndent: 16, color: AppColors.divider),
      ],
    );
  }
}
