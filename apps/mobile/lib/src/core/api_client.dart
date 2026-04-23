import "dart:convert";

import "package:http/http.dart" as http;
import "package:ranko_mobile/src/core/session_store.dart";
import "package:ranko_mobile/src/models.dart";

class ApiClient {
  ApiClient({String? baseUrl}) : _baseUrl = baseUrl ?? "http://10.0.2.2:3001";

  final String _baseUrl;

  Future<Map<String, String>> _headers({bool includeAuth = true}) async {
    final headers = <String, String>{"Content-Type": "application/json"};
    if (includeAuth) {
      final cookie = await SessionStore.instance.getSessionCookie();
      if (cookie != null && cookie.isNotEmpty) {
        headers["Cookie"] = cookie;
      }
    }
    return headers;
  }

  Future<Map<String, dynamic>> _request(
    String path, {
    String method = "GET",
    Map<String, dynamic>? body,
    bool includeAuth = true
  }) async {
    final uri = Uri.parse("$_baseUrl$path");
    final headers = await _headers(includeAuth: includeAuth);
    late http.Response response;

    if (method == "POST") {
      response = await http.post(uri, headers: headers, body: jsonEncode(body ?? {}));
    } else if (method == "PATCH") {
      response = await http.patch(uri, headers: headers, body: jsonEncode(body ?? {}));
    } else {
      response = await http.get(uri, headers: headers);
    }

    final payload = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400 || payload["ok"] != true) {
      final error = payload["error"] as Map<String, dynamic>?;
      throw Exception(error?["message"]?.toString() ?? "Request failed");
    }

    return payload["data"] as Map<String, dynamic>;
  }

  Future<void> requestOtp(String email) async {
    await _request(
      "/api/auth/request-otp",
      method: "POST",
      includeAuth: false,
      body: {"email": email}
    );
  }

  Future<SessionUser> verifyOtp({required String email, required String otp, required List<String> targetExamIds}) async {
    final uri = Uri.parse("$_baseUrl/api/auth/verify-otp");
    final response = await http.post(
      uri,
      headers: await _headers(includeAuth: false),
      body: jsonEncode({
        "email": email,
        "otp": otp,
        "targetExamIds": targetExamIds
      })
    );

    final payload = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400 || payload["ok"] != true) {
      final error = payload["error"] as Map<String, dynamic>?;
      throw Exception(error?["message"]?.toString() ?? "OTP verification failed");
    }

    final setCookie = response.headers["set-cookie"];
    if (setCookie != null && setCookie.isNotEmpty) {
      await SessionStore.instance.saveSessionCookie(setCookie.split(";").first);
    }

    final user = payload["data"]["user"] as Map<String, dynamic>;
    return SessionUser(
      userId: user["id"] as String,
      email: user["email"] as String,
      role: user["role"] as String
    );
  }

  Future<DailySessionBundle> createDailySession({required String examId, String language = "ta"}) async {
    final data = await _request(
      "/api/daily/session",
      method: "POST",
      body: {"examId": examId, "language": language}
    );

    return DailySessionBundle.fromJson(data);
  }

  Future<Map<String, dynamic>> submitTest({
    required String sessionId,
    required int elapsedSeconds,
    required Map<String, int?> answers
  }) {
    return _request(
      "/api/tests/submit",
      method: "POST",
      body: {
        "sessionId": sessionId,
        "elapsedSeconds": elapsedSeconds,
        "answers": answers
      }
    );
  }

  Future<Map<String, dynamic>> getDashboard(String examId) {
    return _request("/api/dashboard?examId=$examId");
  }

  Future<Map<String, dynamic>> getMaterialAccess(String materialId) {
    return _request("/api/media/materials/$materialId/access");
  }

  Future<void> logIntegrityViolation(String type, {String? materialId, Map<String, dynamic>? metadata}) async {
    await _request(
      "/api/integrity/violations",
      method: "POST",
      body: {
        "type": type,
        if (materialId != null) "materialId": materialId,
        if (metadata != null) "metadata": metadata
      }
    );
  }
}
