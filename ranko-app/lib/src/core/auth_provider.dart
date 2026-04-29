import 'package:flutter/material.dart';
import 'package:ranko_mobile/src/core/session_store.dart';

enum AuthStatus { unknown, authenticated, unauthenticated }

class AuthProvider extends ChangeNotifier {
  AuthStatus _status = AuthStatus.unknown;
  String? _userEmail;

  AuthStatus get status => _status;
  String? get userEmail => _userEmail;

  AuthProvider() {
    checkAuth();
  }

  Future<void> checkAuth() async {
    final token = await SessionStore.instance.getAuthToken();
    if (token != null) {
      _status = AuthStatus.authenticated;
      _userEmail = await SessionStore.instance.getUserEmail();
    } else {
      _status = AuthStatus.unauthenticated;
    }
    notifyListeners();
  }

  Future<void> login(String token, String email) async {
    await SessionStore.instance.saveAuthToken(token);
    await SessionStore.instance.saveUserEmail(email);
    _status = AuthStatus.authenticated;
    _userEmail = email;
    notifyListeners();
  }

  Future<void> logout() async {
    await SessionStore.instance.clearAuthToken();
    await SessionStore.instance.clearUserEmail();
    _status = AuthStatus.unauthenticated;
    _userEmail = null;
    notifyListeners();
  }
}
