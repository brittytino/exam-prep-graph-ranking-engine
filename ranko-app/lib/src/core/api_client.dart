import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:ranko_mobile/src/models.dart';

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
      receiveTimeout: const Duration(seconds: 15),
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
      onError: (DioException e, handler) {
        if (e.response?.statusCode == 401) {
          _storage.delete(key: 'auth_token');
        }
        return handler.next(e);
      },
    ));
  }

  dynamic _handleResponse(Response response) {
    final data = response.data;
    if (data is Map<String, dynamic>) {
      if (data['ok'] == true || data['success'] == true) {
        return data['data'] ?? data;
      }
      final error = data['error'];
      if (error is Map) {
        throw Exception(error['message'] ?? 'Request failed');
      }
      throw Exception(error ?? 'Request failed');
    }
    return data;
  }

  // Auth
  Future<void> requestOtp(String email) async {
    await _dio.post('/api/auth/request-otp', data: {'email': email});
  }

  Future<Map<String, dynamic>> verifyOtp(String email, String otp) async {
    final response = await _dio.post('/api/auth/verify-otp', data: {'email': email, 'otp': otp});
    final data = _handleResponse(response);
    if (data['token'] != null) {
      await _storage.write(key: 'auth_token', value: data['token'] as String);
    }
    return data;
  }

  Future<void> logout() async {
    try {
      await _dio.post('/api/auth/logout');
    } catch (_) {}
    await _storage.delete(key: 'auth_token');
  }

  Future<Map<String, dynamic>> loginWithGoogle(String idToken) async {
    final response = await _dio.post('/api/auth/google', data: {'idToken': idToken});
    final data = _handleResponse(response);
    if (data['token'] != null) {
      await _storage.write(key: 'auth_token', value: data['token'] as String);
    }
    return data;
  }

  Future<Map<String, dynamic>> getProfile() async {
    final response = await _dio.get('/api/auth/me');
    return _handleResponse(response);
  }

  // Exams
  Future<List<dynamic>> getExams() async {
    final response = await _dio.get('/api/exams');
    final data = _handleResponse(response);
    return data is List ? data : data['exams'] ?? data['data'] ?? [];
  }

  Future<void> setTargetExams(List<String> examIds) async {
    await _dio.post('/api/onboarding', data: {'examIds': examIds});
  }

  // Dashboard
  Future<Map<String, dynamic>> getDashboard(String examId) async {
    final response = await _dio.get('/api/dashboard', queryParameters: {'examId': examId});
    return _handleResponse(response);
  }

  // Daily Session
  Future<DailySessionBundle> createDailySession({required String examId, String language = 'ta'}) async {
    final response = await _dio.post('/api/daily/session', queryParameters: {'examId': examId});
    final data = _handleResponse(response);
    final session = data['session'] ?? data;
    return DailySessionBundle.fromJson(session);
  }

  // Tests
  Future<String> generateTest({
    required String mode,
    required String examId,
    required int count,
    String language = 'ta',
    List<String>? topicIds,
  }) async {
    final response = await _dio.post('/api/tests/generate', data: {
      'mode': mode,
      'examId': examId,
      'language': language,
      'count': count,
      if (topicIds != null) 'topicIds': topicIds,
    });
    final data = _handleResponse(response);
    return data['sessionId'] ?? data['id'];
  }

  Future<Map<String, dynamic>> submitTest({
    required String sessionId,
    required int elapsedSeconds,
    required Map<String, int?> answers,
  }) async {
    final answersList = answers.entries.map((e) => {'questionId': e.key, 'selectedIndex': e.value}).toList();
    final response = await _dio.post('/api/tests/submit', data: {
      'sessionId': sessionId,
      'elapsedSeconds': elapsedSeconds,
      'answers': answersList,
    });
    return _handleResponse(response);
  }

  Future<void> sendHeartbeat(String sessionId) async {
    await _dio.post('/api/tests/$sessionId/heartbeat');
  }

  // Materials
  Future<Map<String, dynamic>> getMaterials({String? examId, int page = 1}) async {
    final response = await _dio.get('/api/materials', queryParameters: {
      if (examId != null) 'examId': examId,
      'page': page,
      'limit': 20,
    });
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> getMaterialAccess(String materialId) async {
    final response = await _dio.get('/api/media/materials/$materialId/access');
    return _handleResponse(response);
  }

  // Analytics
  Future<Map<String, dynamic>> getAnalytics(String examId) async {
    final response = await _dio.get('/api/analytics', queryParameters: {'examId': examId});
    return _handleResponse(response);
  }

  // Leaderboard
  Future<List<dynamic>> getLeaderboard(String examId, {int limit = 50}) async {
    final response = await _dio.get('/api/leaderboard', queryParameters: {'examId': examId, 'limit': limit});
    final data = _handleResponse(response);
    return data is List ? data : data['data'] ?? [];
  }

  // Integrity
  Future<void> logViolation(String type, {String? sessionId}) async {
    await _dio.post('/api/integrity/violation', data: {
      'type': type,
      if (sessionId != null) 'sessionId': sessionId,
    });
  }

  // Payments
  Future<Map<String, dynamic>> createOrder({required String itemType, required String itemId}) async {
    final response = await _dio.post('/api/payments/order', data: {'itemType': itemType, 'itemId': itemId});
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> verifyPayment({
    required String orderId,
    required String paymentId,
    required String signature,
  }) async {
    final response = await _dio.post('/api/payments/verify', data: {
      'razorpayOrderId': orderId,
      'razorpayPaymentId': paymentId,
      'razorpaySignature': signature,
    });
    return _handleResponse(response);
  }

  // Search
  Future<Map<String, dynamic>> search(String query, {String? examId, int page = 1}) async {
    final response = await _dio.get('/api/search', queryParameters: {'q': query, 'examId': examId, 'page': page});
    return _handleResponse(response);
  }

  // Streak
  Future<Map<String, dynamic>> getStreak() async {
    final response = await _dio.get('/api/streak');
    return _handleResponse(response);
  }

  // Marketplace
  Future<Map<String, dynamic>> getMarketplace({int page = 1}) async {
    final response = await _dio.get('/api/marketplace', queryParameters: {'page': page, 'limit': 20});
    return _handleResponse(response);
  }

  // Creator
  Future<void> applyAsCreator() async {
    await _dio.post('/api/creator/apply');
  }

  Future<Map<String, dynamic>> getCreatorEarnings() async {
    final response = await _dio.get('/api/creator/earnings');
    return _handleResponse(response);
  }

  Future<void> requestWithdrawal(int amountPaise) async {
    await _dio.post('/api/creator/withdrawals', data: {'amountPaise': amountPaise});
  }
}
