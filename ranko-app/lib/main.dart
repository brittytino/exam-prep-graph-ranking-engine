import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:ranko_mobile/src/app.dart';
import 'package:ranko_mobile/src/core/api_client.dart';

/// Supabase project URL — replace with your project URL or inject via --dart-define.
const _supabaseUrl = String.fromEnvironment(
  'SUPABASE_URL',
  defaultValue: 'https://mwiragzhmlyjzvgtipja.supabase.co',
);

/// Supabase anon/public key — replace via --dart-define in CI/production.
const _supabaseAnonKey = String.fromEnvironment(
  'SUPABASE_ANON_KEY',
  defaultValue:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13aXJhZ3pobWx5anp2Z3RpcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5NTYxOTMsImV4cCI6MjA5MjUzMjE5M30.YibT8Sjtija_Sjr6U82XINLCBA--BtXZOmxwJsKH2y8',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Supabase.initialize(
    url: _supabaseUrl,
    anonKey: _supabaseAnonKey,
    authOptions: const FlutterAuthClientOptions(
      authFlowType: AuthFlowType.pkce, // Required for magic link deep-link
    ),
  );

  runApp(
    MultiProvider(
      providers: [
        // ApiClient is stateless — create once, share across widget tree.
        Provider<ApiClient>(create: (_) => ApiClient()),
      ],
      child: const RankoApp(),
    ),
  );
}

/// Convenience accessor used throughout the app
SupabaseClient get supabase => Supabase.instance.client;
