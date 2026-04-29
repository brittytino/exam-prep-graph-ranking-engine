import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:ranko_mobile/src/app.dart';
import 'package:ranko_mobile/src/core/api_client.dart';
import 'package:ranko_mobile/src/core/auth_provider.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        Provider<ApiClient>(create: (_) => ApiClient()),
      ],
      child: const RankoApp(),
    ),
  );
}
