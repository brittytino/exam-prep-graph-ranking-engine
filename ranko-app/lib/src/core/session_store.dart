import "dart:convert";

import "package:flutter_secure_storage/flutter_secure_storage.dart";
import "package:shared_preferences/shared_preferences.dart";

class SessionStore {
  SessionStore._();

  static final SessionStore instance = SessionStore._();
  static const _secureStorage = FlutterSecureStorage();

  static const _authTokenKey = "ranko_auth_token";
  static const _userEmailKey = "ranko_user_email";
  static const _selectedExamKey = "selected_exam_id";

  Future<void> saveAuthToken(String token) async {
    await _secureStorage.write(key: _authTokenKey, value: token);
  }

  Future<String?> getAuthToken() {
    return _secureStorage.read(key: _authTokenKey);
  }

  Future<void> clearAuthToken() {
    return _secureStorage.delete(key: _authTokenKey);
  }

  Future<void> saveUserEmail(String email) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userEmailKey, email);
  }

  Future<String?> getUserEmail() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_userEmailKey);
  }

  Future<void> clearUserEmail() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_userEmailKey);
  }

  Future<void> setSelectedExamId(String examId) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_selectedExamKey, examId);
  }

  Future<String?> getSelectedExamId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_selectedExamKey);
  }

  Future<void> saveCachedJson(String key, Map<String, dynamic> value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(key, jsonEncode(value));
  }

  Future<Map<String, dynamic>?> getCachedJson(String key) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(key);
    if (raw == null) {
      return null;
    }
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  Future<void> clearAll() async {
    await _secureStorage.deleteAll();
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }
}
