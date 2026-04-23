import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:ranko_mobile/src/app.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Supabase.initialize(
    url: 'https://mwiragzhmlyjzvgtipja.supabase.co',
    anonKey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13aXJhZ3pobWx5anp2Z3RpcGphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5NTYxOTMsImV4cCI6MjA5MjUzMjE5M30.YibT8Sjtija_Sjr6U82XINLCBA--BtXZOmxwJsKH2y8',
    authOptions: const FlutterAuthClientOptions(
      authFlowType: AuthFlowType.pkce, // Required for magic link
    ),
  );

  runApp(const RankoApp());
}

/// Convenience accessor used throughout the app
SupabaseClient get supabase => Supabase.instance.client;
