import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final apiBaseUrlProvider = Provider<String>((ref) {
  // Replace with your actual production API URL
  return const String.fromEnvironment('API_BASE_URL', defaultValue: 'http://localhost:3001');
});

final storageProvider = Provider<FlutterSecureStorage>((ref) {
  return const FlutterSecureStorage();
});

final dioProvider = Provider<Dio>((ref) {
  final baseUrl = ref.watch(apiBaseUrlProvider);
  final storage = ref.watch(storageProvider);

  final dio = Dio(BaseOptions(
    baseUrl: baseUrl,
    connectTimeout: const Duration(seconds: 15),
    receiveTimeout: const Duration(seconds: 15),
    contentType: 'application/json',
  ));

  dio.interceptors.add(InterceptorsWrapper(
    onRequest: (options, handler) async {
      final token = await storage.read(key: 'ranko_token');
      if (token != null) {
        options.headers['Cookie'] = 'ranko_session=$token';
      }
      return handler.next(options);
    },
    onError: (e, handler) {
      if (e.response?.statusCode == 401) {
        // Handle token expiration / logout logic
      }
      return handler.next(e);
    },
  ));

  return dio;
});
