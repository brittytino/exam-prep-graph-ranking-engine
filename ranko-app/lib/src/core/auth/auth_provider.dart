import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:ranko_mobile/src/core/api/api_client.dart';

class UserProfile {
  final String id;
  final String email;
  final String? fullName;
  final String role;
  final String? profilePictureUrl;

  UserProfile({
    required this.id,
    required this.email,
    this.fullName,
    required this.role,
    this.profilePictureUrl,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'],
      email: json['email'],
      fullName: json['full_name'],
      role: json['role'],
      profilePictureUrl: json['profile_picture_url'],
    );
  }
}

class AuthState {
  final UserProfile? user;
  final bool isLoading;
  final String? error;

  AuthState({this.user, this.isLoading = false, this.error});

  AuthState copyWith({UserProfile? user, bool? isLoading, String? error}) {
    return AuthState(
      user: user ?? this.user,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final Dio dio;
  final Ref ref;

  AuthNotifier(this.dio, this.ref) : super(AuthState(isLoading: true)) {
    checkSession();
  }

  Future<void> checkSession() async {
    try {
      final response = await dio.get('/api/auth/me');
      if (response.data['success']) {
        state = AuthState(user: UserProfile.fromJson(response.data['user']));
      } else {
        state = AuthState(user: null);
      }
    } catch (e) {
      state = AuthState(user: null);
    }
  }

  Future<bool> loginWithOtp(String email, String otp) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final response = await dio.post('/api/auth/verify-otp', data: {
        'email': email,
        'otp': otp,
      });

      if (response.data['success']) {
        final user = UserProfile.fromJson(response.data['user']);
        
        // Extract token from Set-Cookie header if using manual cookie management, 
        // or rely on Dio's automatic cookie handling if persistent.
        // In this architecture, the API returns the user and sets a cookie.
        
        state = AuthState(user: user);
        return true;
      }
      state = state.copyWith(isLoading: false, error: response.data['error']);
      return false;
    } catch (e) {
      state = state.copyWith(isLoading: false, error: 'Login failed');
      return false;
    }
  }

  Future<void> logout() async {
    try {
      await dio.post('/api/auth/logout');
    } finally {
      state = AuthState(user: null);
    }
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  final dio = ref.watch(dioProvider);
  return AuthNotifier(dio, ref);
});
