import "package:flutter/material.dart";
import "package:google_fonts/google_fonts.dart";
import "package:provider/provider.dart";
import "package:ranko_mobile/src/core/api_client.dart";
import "package:ranko_mobile/src/core/security_guard.dart";
import "package:ranko_mobile/src/features/auth/auth_page.dart";

class RankoApp extends StatelessWidget {
  const RankoApp({super.key});

  @override
  Widget build(BuildContext context) {
    final apiClient = ApiClient();

    final baseTheme = ThemeData(
      brightness: Brightness.dark,
      scaffoldBackgroundColor: const Color(0xFF090909),
      colorScheme: const ColorScheme.dark(
        primary: Color(0xFFF0AB2D),
        secondary: Color(0xFFFFCE6F),
        surface: Color(0xFF161616)
      )
    );

    return Provider.value(
      value: apiClient,
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        title: "Ranko",
        theme: baseTheme.copyWith(
          textTheme: GoogleFonts.soraTextTheme(baseTheme.textTheme),
          inputDecorationTheme: const InputDecorationTheme(
            filled: true,
            fillColor: Color(0xFF131313),
            border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(12)))
          )
        ),
        home: SecurityGuard(apiClient: apiClient, child: const AuthPage())
      )
    );
  }
}
