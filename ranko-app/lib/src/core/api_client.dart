import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:ranko_mobile/src/models.dart';

/// HTTP client for Ranko backend API calls.
/// Auth is handled by Supabase — this client attaches the Supabase
/// access token as Bearer header on every authenticated request.
class ApiClient {
  ApiClient({String? baseUrl})
      : _baseUrl = baseUrl ??
            const String.fromEnvironment(
              'API_BASE_URL',
              defaultValue: 'http://10.0.2.2:3001',
            );

  final String _baseUrl;

  Map<String, String> _headers({bool includeAuth = true}) {
    final headers = <String, String>{'Content-Type': 'application/json'};
    if (includeAuth) {
      final token = Supabase.instance.client.auth.currentSession?.accessToken;
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  Future<Map<String, dynamic>> _request(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
    bool includeAuth = true,
  }) async {
    final uri = Uri.parse('$_baseUrl$path');
    final headers = _headers(includeAuth: includeAuth);
    late http.Response response;

    switch (method) {
      case 'POST':
        response = await http.post(uri, headers: headers, body: jsonEncode(body ?? {}));
      case 'PATCH':
        response = await http.patch(uri, headers: headers, body: jsonEncode(body ?? {}));
      default:
        response = await http.get(uri, headers: headers);
    }

    final payload = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400 || payload['ok'] != true) {
      final error = payload['error'] as Map<String, dynamic>?;
      throw Exception(error?['message']?.toString() ?? 'Request failed');
    }

    return payload['data'] as Map<String, dynamic>;
  }

  // ── API methods ────────────────────────────────────────────────────────────

  Future<DailySessionBundle> createDailySession({
    required String examId,
    String language = 'ta',
  }) async {
    final data = await _request(
      '/api/daily/session',
      method: 'POST',
      body: {'examId': examId, 'language': language},
    );
    return DailySessionBundle.fromJson(data);
  }

  Future<Map<String, dynamic>> submitTest({
    required String sessionId,
    required int elapsedSeconds,
    required Map<String, int?> answers,
  }) {
    return _request(
      '/api/tests/submit',
      method: 'POST',
      body: {
        'sessionId': sessionId,
        'elapsedSeconds': elapsedSeconds,
        'answers': answers,
      },
    );
  }

  Future<Map<String, dynamic>> getDashboard(String examId) {
    return _request('/api/dashboard?examId=$examId');
  }

  Future<Map<String, dynamic>> getMaterialAccess(String materialId) {
    return _request('/api/media/materials/$materialId/access');
  }
}
