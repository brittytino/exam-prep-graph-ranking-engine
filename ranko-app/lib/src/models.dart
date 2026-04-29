class SessionUser {
  SessionUser({required this.userId, required this.email, required this.role});

  final String userId;
  final String email;
  final String role;
}

class DailyQuestion {
  DailyQuestion({
    required this.questionId,
    required this.order,
    required this.question,
    required this.options,
    required this.marks,
    required this.negativeMarks
  });

  final String questionId;
  final int order;
  final String question;
  final List<String> options;
  final num marks;
  final num negativeMarks;

  factory DailyQuestion.fromJson(Map<String, dynamic> json) {
    return DailyQuestion(
      questionId: json["questionId"] as String,
      order: json["order"] as int,
      question: json["question"] as String,
      options: (json["options"] as List<dynamic>).map((e) => e.toString()).toList(),
      marks: json["marks"] as num,
      negativeMarks: json["negativeMarks"] as num
    );
  }
}

class MiniTestPack {
  MiniTestPack({required this.sessionId, required this.questions});

  final String sessionId;
  final List<DailyQuestion> questions;

  factory MiniTestPack.fromJson(Map<String, dynamic> json) {
    final session = json["session"] as Map<String, dynamic>;
    final questions = (json["questions"] as List<dynamic>)
        .map((item) => DailyQuestion.fromJson(item as Map<String, dynamic>))
        .toList();

    return MiniTestPack(sessionId: session["id"] as String, questions: questions);
  }
}

class DailySessionBundle {
  DailySessionBundle({required this.date, required this.currentStreak, required this.miniTest, this.concept});

  final String date;
  final int currentStreak;
  final MiniTestPack miniTest;
  final Map<String, dynamic>? concept;

  factory DailySessionBundle.fromJson(Map<String, dynamic> json) {
    final streak = json["streak"] as Map<String, dynamic>;
    return DailySessionBundle(
      date: json["date"] as String,
      currentStreak: streak["currentStreak"] as int,
      miniTest: MiniTestPack.fromJson(json["miniTest"] as Map<String, dynamic>),
      concept: json["concept"] as Map<String, dynamic>?
    );
  }
}
