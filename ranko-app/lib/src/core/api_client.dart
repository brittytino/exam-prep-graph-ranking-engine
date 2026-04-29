import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:ranko_mobile/src/models.dart';

/// HTTP client for Ranko backend API calls.
class ApiClient {
  late final Dio _dio;
  final _storage = const FlutterSecureStorage();

  ApiClient({String? baseUrl}) {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl ??
          const String.fromEnvironment(
            'API_BASE_URL',
            defaultValue: 'http://10.0.2.2:3001',
          ),
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
      headers: {'Content-Type': 'application/json'},
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onResponse: (response, handler) {
        // Handle global response logic if needed
        return handler.next(response);
      },
      onError: (DioException e, handler) {
        // Handle global error logic
        return handler.next(e);
      },
    ));
  }

  Future<dynamic> _handleResponse(Response response) {
    final data = response.data;
    if (data is Map<String, dynamic>) {
      if (data['success'] == true) {
        return data['data'] ?? data;
      } else {
        throw Exception(data['error'] ?? 'Request failed');
      }
    }
    return data;
  }

  // ── Auth Methods ───────────────────────────────────────────────────────────

  Future<void> requestOtp(String email) async {
    await _dio.post('/api/auth/request-otp', data: {'email': email});
  }

  Future<Map<String, dynamic>> verifyOtp(String email, String otp) async {
    final response = await _dio.post('/api/auth/verify-otp', data: {
      'email': email,
      'otp': otp,
    });
    final data = _handleResponse(response);
    
    if (data['token'] != null) {
      await _storage.write(key: 'auth_token', value: data['token'] as String);
    }
    
    return data;
  }

  Future<void> logout() async {
    await _storage.delete(key: 'auth_token');
  }

  Future<List<dynamic>> getExams() async {
    final response = await _dio.get('/api/exams');
    return _handleResponse(response) as List<dynamic>;
  }

  // ── API methods ────────────────────────────────────────────────────────────

  Future<DailySessionBundle> createDailySession({
    required String examId,
    String language = 'ta',
  }) async {
    final response = await _dio.post(
      '/api/daily/session',
      data: {'examId': examId, 'language': language},
    );
    return DailySessionBundle.fromJson(_handleResponse(response));
  }

  Future<Map<String, dynamic>> submitTest({
    required String sessionId,
    required int elapsedSeconds,
    required Map<String, int?> answers,
  }) async {
    final response = await _dio.post(
      '/api/tests/submit',
      data: {
        'sessionId': sessionId,
        'elapsedSeconds': elapsedSeconds,
        'answers': answers,
      },
    );
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> getDashboard(String examId) async {
    final response = await _dio.get('/api/dashboard', queryParameters: {'examId': examId});
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> getMaterialAccess(String materialId) async {
    final response = await _dio.get('/api/media/materials/$materialId/access');
    return _handleResponse(response);
  }

  Future<void> logViolation(String type) async {
    await _dio.post('/api/integrity/violation', data: {'type': type});
  }
}
