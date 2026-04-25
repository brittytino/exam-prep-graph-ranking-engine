"use client";

import { useEffect, useMemo, useState } from "react";

type ApiResult<T> = { ok: boolean; data?: T; error?: { message?: string } };

type GraphExam = {
  id: string;
  code: string;
  name_ta: string;
  name_en: string;
  subjects?: Array<{
    id: string;
    code: string;
    name_ta: string;
    name_en: string;
    topics?: Array<{
      id: string;
      code: string;
      name_ta: string;
      name_en: string;
    }>;
  }>;
};

type CreatorSubmission = {
  id: string;
  title_ta: string;
  title_en?: string;
  creator_id: string;
  topic_id: string;
  created_at: string;
};

type CreatorRow = {
  id: string;
  user_id: string;
  status: string;
  users?: { email?: string; full_name?: string } | Array<{ email?: string; full_name?: string }>;
};

type PricingPlan = {
  id: string;
  code: string;
  title_ta: string;
  title_en: string;
  amount_paise: number;
  duration_days: number;
  is_active: boolean;
};

const DEFAULT_API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export function AdminConsole() {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [status, setStatus] = useState("Ready");
  const [graph, setGraph] = useState<GraphExam[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<CreatorSubmission[]>([]);
  const [creators, setCreators] = useState<CreatorRow[]>([]);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);

  const [examForm, setExamForm] = useState({ code: "", nameTa: "", nameEn: "" });
  const [subjectForm, setSubjectForm] = useState({ examId: "", code: "", nameTa: "", nameEn: "" });
  const [topicForm, setTopicForm] = useState({ subjectId: "", code: "", nameTa: "", nameEn: "" });
  const [materialForm, setMaterialForm] = useState({
    topicId: "",
    titleTa: "",
    titleEn: "",
    kind: "pdf",
    languageMode: "ta",
    cloudinaryPublicId: "",
    pricePaise: "0",
    isPremium: false
  });
  const [questionForm, setQuestionForm] = useState({
    topicId: "",
    examId: "",
    difficulty: "medium",
    languageMode: "ta",
    questionTa: "",
    questionEn: "",
    optionsTa: "",
    answerIndex: "0",
    marks: "1",
    negativeMarks: "0"
  });
  const [pricingForm, setPricingForm] = useState({
    examId: "",
    code: "",
    titleTa: "",
    titleEn: "",
    amountPaise: "9900",
    durationDays: "30"
  });

  const allSubjects = useMemo(
    () => graph.flatMap((exam) => (exam.subjects ?? []).map((subject) => ({ ...subject, examId: exam.id }))),
    [graph]
  );

  const allTopics = useMemo(
    () => allSubjects.flatMap((subject) => (subject.topics ?? []).map((topic) => ({ ...topic, subjectId: subject.id }))),
    [allSubjects]
  );

  async function api<T>(path: string, method: "GET" | "POST" | "PATCH", body?: unknown) {
    const response = await fetch(`${apiBase}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined
    });

    const payload = (await response.json()) as ApiResult<T>;
    if (!response.ok || !payload.ok) {
      const message = payload.error?.message ?? `Request failed (${response.status})`;
      throw new Error(message);
    }

    return payload.data as T;
  }

  async function reloadAll() {
    try {
      const [graphRes, submissionsRes, creatorsRes, pricingRes] = await Promise.all([
        api<GraphExam[]>("/api/admin/exams", "GET"),
        api<CreatorSubmission[]>("/api/admin/creator/submissions", "GET"),
        api<CreatorRow[]>("/api/admin/creators", "GET"),
        api<PricingPlan[]>("/api/admin/pricing-plans", "GET")
      ]);

      setGraph(graphRes ?? []);
      setPendingSubmissions(submissionsRes ?? []);
      setCreators(creatorsRes ?? []);
      setPricingPlans(pricingRes ?? []);
      setStatus("Loaded live admin data");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to load admin data");
    }
  }

  useEffect(() => {
    reloadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitAction(action: () => Promise<void>, successMessage: string) {
    try {
      await action();
      setStatus(successMessage);
      await reloadAll();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Action failed");
    }
  }

  return (
    <div className="admin-grid">
      <section className="panel stack">
        <h2>Connection</h2>
        <label className="label">API Base URL</label>
        <input className="input" value={apiBase} onChange={(e) => setApiBase(e.target.value)} />
        <button className="btn secondary" onClick={reloadAll}>
          Refresh Data
        </button>
        <p className="status">{status}</p>
      </section>

      <section className="panel stack">
        <h2>Create Exam</h2>
        <input
          className="input"
          placeholder="Code (e.g., TNPSC-G2)"
          value={examForm.code}
          onChange={(e) => setExamForm({ ...examForm, code: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name Tamil"
          value={examForm.nameTa}
          onChange={(e) => setExamForm({ ...examForm, nameTa: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name English"
          value={examForm.nameEn}
          onChange={(e) => setExamForm({ ...examForm, nameEn: e.target.value })}
        />
        <button
          className="btn"
          onClick={() =>
            submitAction(
              async () => {
                await api("/api/admin/exams", "POST", examForm);
                setExamForm({ code: "", nameTa: "", nameEn: "" });
              },
              "Exam created"
            )
          }
        >
          Save Exam
        </button>
      </section>

      <section className="panel stack">
        <h2>Create Subject</h2>
        <select
          className="select"
          value={subjectForm.examId}
          onChange={(e) => setSubjectForm({ ...subjectForm, examId: e.target.value })}
        >
          <option value="">Select Exam</option>
          {graph.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.code} - {exam.name_en}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="Subject Code"
          value={subjectForm.code}
          onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name Tamil"
          value={subjectForm.nameTa}
          onChange={(e) => setSubjectForm({ ...subjectForm, nameTa: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name English"
          value={subjectForm.nameEn}
          onChange={(e) => setSubjectForm({ ...subjectForm, nameEn: e.target.value })}
        />
        <button
          className="btn"
          onClick={() => submitAction(() => api("/api/admin/subjects", "POST", subjectForm), "Subject created")}
        >
          Save Subject
        </button>
      </section>

      <section className="panel stack">
        <h2>Create Topic</h2>
        <select
          className="select"
          value={topicForm.subjectId}
          onChange={(e) => setTopicForm({ ...topicForm, subjectId: e.target.value })}
        >
          <option value="">Select Subject</option>
          {allSubjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.code} - {subject.name_en}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="Topic Code"
          value={topicForm.code}
          onChange={(e) => setTopicForm({ ...topicForm, code: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name Tamil"
          value={topicForm.nameTa}
          onChange={(e) => setTopicForm({ ...topicForm, nameTa: e.target.value })}
        />
        <input
          className="input"
          placeholder="Name English"
          value={topicForm.nameEn}
          onChange={(e) => setTopicForm({ ...topicForm, nameEn: e.target.value })}
        />
        <button className="btn" onClick={() => submitAction(() => api("/api/admin/topics", "POST", topicForm), "Topic created")}>
          Save Topic
        </button>
      </section>

      <section className="panel stack">
        <h2>Publish Material</h2>
        <select
          className="select"
          value={materialForm.topicId}
          onChange={(e) => setMaterialForm({ ...materialForm, topicId: e.target.value })}
        >
          <option value="">Select Topic</option>
          {allTopics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.code} - {topic.name_en}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="Title Tamil"
          value={materialForm.titleTa}
          onChange={(e) => setMaterialForm({ ...materialForm, titleTa: e.target.value })}
        />
        <input
          className="input"
          placeholder="Title English"
          value={materialForm.titleEn}
          onChange={(e) => setMaterialForm({ ...materialForm, titleEn: e.target.value })}
        />
        <div className="row">
          <select
            className="select"
            value={materialForm.kind}
            onChange={(e) => setMaterialForm({ ...materialForm, kind: e.target.value })}
          >
            <option value="pdf">PDF</option>
            <option value="note">Note</option>
            <option value="video">Video</option>
            <option value="concept">Concept</option>
          </select>
          <select
            className="select"
            value={materialForm.languageMode}
            onChange={(e) => setMaterialForm({ ...materialForm, languageMode: e.target.value })}
          >
            <option value="ta">Tamil</option>
            <option value="en">English</option>
            <option value="bilingual">Bilingual</option>
          </select>
        </div>
        <input
          className="input"
          placeholder="Cloudinary Public ID"
          value={materialForm.cloudinaryPublicId}
          onChange={(e) => setMaterialForm({ ...materialForm, cloudinaryPublicId: e.target.value })}
        />
        <div className="row">
          <input
            className="input"
            placeholder="Price (paise)"
            value={materialForm.pricePaise}
            onChange={(e) => setMaterialForm({ ...materialForm, pricePaise: e.target.value })}
          />
          <select
            className="select"
            value={materialForm.isPremium ? "yes" : "no"}
            onChange={(e) => setMaterialForm({ ...materialForm, isPremium: e.target.value === "yes" })}
          >
            <option value="no">Free</option>
            <option value="yes">Premium</option>
          </select>
        </div>
        <button
          className="btn"
          onClick={() =>
            submitAction(
              () =>
                api("/api/admin/materials", "POST", {
                  ...materialForm,
                  pricePaise: Number(materialForm.pricePaise),
                  status: "published"
                }),
              "Material published"
            )
          }
        >
          Publish Material
        </button>
      </section>

      <section className="panel stack">
        <h2>Create Question</h2>
        <select
          className="select"
          value={questionForm.examId}
          onChange={(e) => setQuestionForm({ ...questionForm, examId: e.target.value })}
        >
          <option value="">Select Exam</option>
          {graph.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.code} - {exam.name_en}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={questionForm.topicId}
          onChange={(e) => setQuestionForm({ ...questionForm, topicId: e.target.value })}
        >
          <option value="">Select Topic</option>
          {allTopics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.code} - {topic.name_en}
            </option>
          ))}
        </select>
        <textarea
          className="textarea"
          placeholder="Question Tamil"
          value={questionForm.questionTa}
          onChange={(e) => setQuestionForm({ ...questionForm, questionTa: e.target.value })}
        />
        <textarea
          className="textarea"
          placeholder="Question English (optional)"
          value={questionForm.questionEn}
          onChange={(e) => setQuestionForm({ ...questionForm, questionEn: e.target.value })}
        />
        <textarea
          className="textarea"
          placeholder="Tamil options, one per line"
          value={questionForm.optionsTa}
          onChange={(e) => setQuestionForm({ ...questionForm, optionsTa: e.target.value })}
        />
        <div className="row">
          <input
            className="input"
            placeholder="Answer index (0-based)"
            value={questionForm.answerIndex}
            onChange={(e) => setQuestionForm({ ...questionForm, answerIndex: e.target.value })}
          />
          <select
            className="select"
            value={questionForm.difficulty}
            onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <div className="row">
          <input
            className="input"
            placeholder="Marks"
            value={questionForm.marks}
            onChange={(e) => setQuestionForm({ ...questionForm, marks: e.target.value })}
          />
          <input
            className="input"
            placeholder="Negative Marks"
            value={questionForm.negativeMarks}
            onChange={(e) => setQuestionForm({ ...questionForm, negativeMarks: e.target.value })}
          />
        </div>
        <button
          className="btn"
          onClick={() =>
            submitAction(
              () =>
                api("/api/admin/questions", "POST", {
                  topicId: questionForm.topicId,
                  examId: questionForm.examId,
                  difficulty: questionForm.difficulty,
                  languageMode: questionForm.languageMode,
                  questionTa: questionForm.questionTa,
                  questionEn: questionForm.questionEn || undefined,
                  optionTa: questionForm.optionsTa
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean),
                  answerIndex: Number(questionForm.answerIndex),
                  marks: Number(questionForm.marks),
                  negativeMarks: Number(questionForm.negativeMarks)
                }),
              "Question created"
            )
          }
        >
          Save Question
        </button>
      </section>

      <section className="panel stack">
        <h2>Pricing Plans</h2>
        <select
          className="select"
          value={pricingForm.examId}
          onChange={(e) => setPricingForm({ ...pricingForm, examId: e.target.value })}
        >
          <option value="">Global Plan (all exams)</option>
          {graph.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.code} - {exam.name_en}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="Plan Code"
          value={pricingForm.code}
          onChange={(e) => setPricingForm({ ...pricingForm, code: e.target.value })}
        />
        <div className="row">
          <input
            className="input"
            placeholder="Title Tamil"
            value={pricingForm.titleTa}
            onChange={(e) => setPricingForm({ ...pricingForm, titleTa: e.target.value })}
          />
          <input
            className="input"
            placeholder="Title English"
            value={pricingForm.titleEn}
            onChange={(e) => setPricingForm({ ...pricingForm, titleEn: e.target.value })}
          />
        </div>
        <div className="row">
          <input
            className="input"
            placeholder="Amount (paise)"
            value={pricingForm.amountPaise}
            onChange={(e) => setPricingForm({ ...pricingForm, amountPaise: e.target.value })}
          />
          <input
            className="input"
            placeholder="Duration (days)"
            value={pricingForm.durationDays}
            onChange={(e) => setPricingForm({ ...pricingForm, durationDays: e.target.value })}
          />
        </div>
        <button
          className="btn"
          onClick={() =>
            submitAction(
              () =>
                api("/api/admin/pricing-plans", "POST", {
                  examId: pricingForm.examId || undefined,
                  code: pricingForm.code,
                  titleTa: pricingForm.titleTa,
                  titleEn: pricingForm.titleEn,
                  amountPaise: Number(pricingForm.amountPaise),
                  durationDays: Number(pricingForm.durationDays)
                }),
              "Pricing plan created"
            )
          }
        >
          Save Pricing Plan
        </button>
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Amount</th>
              <th>Days</th>
            </tr>
          </thead>
          <tbody>
            {pricingPlans.map((plan) => (
              <tr key={plan.id}>
                <td>{plan.code}</td>
                <td>{(plan.amount_paise / 100).toFixed(2)} INR</td>
                <td>{plan.duration_days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel stack">
        <h2>Creator Verification</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Creator</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {creators.map((creator) => {
              const user = Array.isArray(creator.users) ? creator.users[0] : creator.users;
              return (
                <tr key={creator.id}>
                  <td>{user?.full_name || user?.email || creator.user_id}</td>
                  <td>{creator.status}</td>
                  <td>
                    <div className="row" style={{ gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                      <button
                        className="btn secondary"
                        onClick={() =>
                          submitAction(
                            () => api("/api/admin/creators", "PATCH", { creatorId: creator.id, status: "verified" }),
                            "Creator verified"
                          )
                        }
                      >
                        Verify
                      </button>
                      <button
                        className="btn secondary"
                        onClick={() =>
                          submitAction(
                            () => api("/api/admin/creators", "PATCH", { creatorId: creator.id, status: "rejected" }),
                            "Creator rejected"
                          )
                        }
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="panel stack">
        <h2>Submission Moderation</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Topic</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingSubmissions.map((submission) => (
              <tr key={submission.id}>
                <td>{submission.title_en || submission.title_ta}</td>
                <td>{submission.topic_id}</td>
                <td>
                  <button
                    className="btn secondary"
                    onClick={() =>
                      submitAction(
                        () => api(`/api/admin/creator/submissions/${submission.id}/approve`, "POST", {}),
                        "Submission approved"
                      )
                    }
                  >
                    Approve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel stack" style={{ gridColumn: "1 / -1" }}>
        <h2>Academic Graph Snapshot</h2>
        <p className="muted">This view confirms your entire syllabus tree is managed through data only.</p>
        <table className="table">
          <thead>
            <tr>
              <th>Exam</th>
              <th>Subjects</th>
              <th>Topics</th>
            </tr>
          </thead>
          <tbody>
            {graph.map((exam) => {
              const subjectCount = exam.subjects?.length ?? 0;
              const topicCount = (exam.subjects ?? []).reduce(
                (sum, subject) => sum + (subject.topics?.length ?? 0),
                0
              );
              return (
                <tr key={exam.id}>
                  <td>
                    {exam.code} - {exam.name_en}
                  </td>
                  <td>{subjectCount}</td>
                  <td>{topicCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
