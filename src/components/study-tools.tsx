import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  BadgeCheck,
  BrainCircuit,
  FileQuestion,
  GraduationCap,
  Lightbulb,
  ListChecks,
  LoaderCircle,
  Send,
  Sparkles,
} from "lucide-react";

import { academicSubjects } from "@/lib/academic-data";
import { askAiTeacher, predictExamQuestions } from "@/lib/ai.functions";

interface TutorResult {
  explanation: string;
  steps: string[];
  practiceQuestions: string[];
}

interface PredictedQuestion {
  question: string;
  highProbability: boolean;
  reason: string;
}

interface PredictorResult {
  twoMark: PredictedQuestion[];
  eightMark: PredictedQuestion[];
  sixteenMark: PredictedQuestion[];
}

const selectClassName =
  "mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-hidden transition-shadow focus:border-ring focus:ring-3 focus:ring-ring/20";

function ToolHeading({ icon: Icon, eyebrow, title, description }: { icon: typeof BrainCircuit; eyebrow: string; title: string; description: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-primary">{eyebrow}</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
      <span className="rounded-full border border-success/20 bg-success/5 px-3 py-1.5 text-xs font-semibold text-success">AI powered</span>
    </div>
  );
}

export function AiTeacher() {
  const [subjectId, setSubjectId] = useState(academicSubjects[0]!.id);
  const [unitId, setUnitId] = useState(academicSubjects[0]!.units[0]!.id);
  const [question, setQuestion] = useState("Why does overfitting happen, and how can I reduce it?");
  const [result, setResult] = useState<TutorResult | null>(null);
  const [practiceQuestions, setPracticeQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState<"answer" | "practice" | null>(null);
  const [error, setError] = useState("");
  const runTeacher = useServerFn(askAiTeacher);

  const subject = academicSubjects.find((item) => item.id === subjectId) ?? academicSubjects[0]!;
  const unit = subject.units.find((item) => item.id === unitId) ?? subject.units[0]!;

  function selectSubject(nextSubjectId: string) {
    const nextSubject = academicSubjects.find((item) => item.id === nextSubjectId) ?? academicSubjects[0]!;
    setSubjectId(nextSubject.id);
    setUnitId(nextSubject.units[0]!.id);
    setResult(null);
    setPracticeQuestions([]);
    setError("");
  }

  async function requestHelp(practiceOnly: boolean) {
    if (question.trim().length < 3) {
      setError("Enter a question or topic with at least 3 characters.");
      return;
    }
    setLoading(practiceOnly ? "practice" : "answer");
    setError("");
    const response = await runTeacher({
      data: { subject: subject.name, unit: unit.name, syllabus: unit.syllabus, question: question.trim(), practiceOnly },
    });
    if (!response.ok) {
      setError(response.error);
      setLoading(null);
      return;
    }
    if (practiceOnly) {
      setPracticeQuestions(response.result.practiceQuestions.slice(0, 3));
    } else {
      setResult(response.result);
      setPracticeQuestions([]);
    }
    setLoading(null);
  }

  return (
    <section id="panel-teacher" role="tabpanel" aria-labelledby="tab-teacher" tabIndex={0} className="space-y-5 pb-12">
      <ToolHeading
        icon={BrainCircuit}
        eyebrow="Personal study space"
        title="AI Teacher"
        description="Choose a syllabus unit, ask in your own words, and work through a structured explanation."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.72fr)_minmax(0,1.28fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Subject
              <select aria-label="Tutor subject" className={selectClassName} value={subjectId} onChange={(event) => selectSubject(event.currentTarget.value)}>
                {academicSubjects.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.code}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Syllabus unit
              <select aria-label="Tutor unit" className={selectClassName} value={unitId} onChange={(event) => { setUnitId(event.currentTarget.value); setResult(null); setPracticeQuestions([]); }}>
                {subject.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Unit coverage: </span>{unit.syllabus}
          </div>
          <label htmlFor="teacher-question" className="mt-5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Your question</label>
          <textarea
            id="teacher-question"
            className="mt-2 min-h-36 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed outline-hidden placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20"
            maxLength={1500}
            value={question}
            onChange={(event) => setQuestion(event.currentTarget.value)}
            placeholder="Ask about a concept, derivation, comparison, or example…"
          />
          <button
            type="button"
            disabled={loading !== null}
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60"
            onClick={() => requestHelp(false)}
          >
            {loading === "answer" ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Send aria-hidden="true" className="h-4 w-4" />}
            {loading === "answer" ? "Building your explanation…" : "Explain step by step"}
          </button>
          {error && <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive">{error}</p>}
          <p className="mt-3 text-[0.68rem] leading-relaxed text-muted-foreground">AI explanations can make mistakes. Verify important details with your textbook or faculty.</p>
        </div>

        <div className="min-h-[28rem] rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          {!result && loading !== "answer" ? (
            <div className="grid min-h-[24rem] place-items-center text-center">
              <div className="max-w-sm">
                <GraduationCap aria-hidden="true" className="mx-auto h-9 w-9 text-primary" />
                <h3 className="mt-4 text-base font-semibold">Your guided lesson appears here</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The sample question is ready—choose “Explain step by step” to begin.</p>
              </div>
            </div>
          ) : loading === "answer" ? (
            <div className="grid min-h-[24rem] place-items-center text-center" role="status">
              <div><LoaderCircle aria-hidden="true" className="mx-auto h-8 w-8 animate-spin text-primary" /><p className="mt-3 text-sm font-medium">Preparing a clear, step-by-step lesson…</p></div>
            </div>
          ) : result ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div><p className="text-xs font-semibold text-primary">{subject.code} · {unit.name}</p><h3 className="mt-1 text-lg font-semibold">Guided explanation</h3></div>
                <BadgeCheck aria-label="Structured AI response" className="h-6 w-6 text-success" />
              </div>
              <p className="mt-5 text-sm leading-7 text-foreground">{result.explanation}</p>
              <div className="mt-5 grid gap-3">
                {result.steps.map((step, index) => (
                  <div key={`${index}-${step}`} className="flex items-start gap-3 rounded-xl border border-border bg-background p-4">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-xs font-bold text-primary">{index + 1}</span>
                    <p className="text-sm leading-6 text-foreground">{step}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                disabled={loading !== null}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                onClick={() => requestHelp(true)}
              >
                {loading === "practice" ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <ListChecks aria-hidden="true" className="h-4 w-4" />}
                {loading === "practice" ? "Writing questions…" : "Generate 3 Practice Questions"}
              </button>
              {practiceQuestions.length > 0 && (
                <div className="mt-4 rounded-xl border border-highlight/50 bg-highlight/20 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-highlight-foreground"><Lightbulb aria-hidden="true" className="h-4 w-4" />Try these without looking back</p>
                  <ol className="mt-3 grid gap-2.5 pl-5 text-sm leading-6 marker:font-semibold marker:text-primary">
                    {practiceQuestions.map((item, index) => <li key={`${index}-${item}`} className="pl-1">{item}</li>)}
                  </ol>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function QuestionPredictor() {
  const [subjectId, setSubjectId] = useState(academicSubjects[0]!.id);
  const [unitId, setUnitId] = useState(academicSubjects[0]!.units[0]!.id);
  const [customSyllabus, setCustomSyllabus] = useState("");
  const [result, setResult] = useState<PredictorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const runPredictor = useServerFn(predictExamQuestions);

  const subject = academicSubjects.find((item) => item.id === subjectId) ?? academicSubjects[0]!;
  const unit = subject.units.find((item) => item.id === unitId) ?? subject.units[0]!;
  const sections = useMemo(() => result ? [
    { key: "twoMark", title: "2-Mark Questions", detail: "Definitions & short concepts", questions: result.twoMark },
    { key: "eightMark", title: "8-Mark Questions", detail: "Explanations & comparisons", questions: result.eightMark },
    { key: "sixteenMark", title: "16-Mark Questions", detail: "Analytical long answers", questions: result.sixteenMark },
  ] : [], [result]);

  async function generate() {
    const syllabus = customSyllabus.trim() || unit.syllabus;
    if (syllabus.length < 10) {
      setError("Add at least 10 characters of syllabus text.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    const response = await runPredictor({ data: { subject: subject.name, unit: customSyllabus.trim() ? "Pasted syllabus" : unit.name, syllabus } });
    if (response.ok) setResult(response.result);
    else setError(response.error);
    setLoading(false);
  }

  return (
    <section id="panel-predictor" role="tabpanel" aria-labelledby="tab-predictor" tabIndex={0} className="space-y-5 pb-12">
      <ToolHeading
        icon={FileQuestion}
        eyebrow="Syllabus-based revision"
        title="AI Important Question Predictor"
        description="Turn a unit or pasted syllabus into focused practice across 2, 8, and 16-mark sections."
      />
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Subject
            <select aria-label="Predictor subject" className={selectClassName} value={subjectId} onChange={(event) => {
              const next = academicSubjects.find((item) => item.id === event.currentTarget.value) ?? academicSubjects[0]!;
              setSubjectId(next.id); setUnitId(next.units[0]!.id); setResult(null);
            }}>
              {academicSubjects.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.code}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Syllabus unit
            <select aria-label="Predictor unit" className={selectClassName} value={unitId} onChange={(event) => { setUnitId(event.currentTarget.value); setResult(null); }}>
              {subject.units.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <label htmlFor="predictor-syllabus" className="mt-4 block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Optional: paste syllabus text to override the selected unit</label>
        <textarea id="predictor-syllabus" maxLength={8000} value={customSyllabus} onChange={(event) => setCustomSyllabus(event.currentTarget.value)} className="mt-2 min-h-32 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed outline-hidden placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20" placeholder="Paste unit outcomes, topics, or a complete syllabus excerpt…" />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">Predictions use syllabus coverage only—not leaked papers or past-exam data. Use them to prioritize revision, not as a guarantee.</p>
          <button type="button" disabled={loading} onClick={generate} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">
            {loading ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Sparkles aria-hidden="true" className="h-4 w-4" />}
            {loading ? "Predicting questions…" : "Predict Important Questions"}
          </button>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-3 py-2.5 text-xs text-destructive">{error}</p>}
      </div>

      {loading && <div role="status" className="rounded-2xl border border-border bg-card px-6 py-14 text-center"><LoaderCircle aria-hidden="true" className="mx-auto h-8 w-8 animate-spin text-primary" /><p className="mt-3 text-sm font-medium">Balancing short, descriptive, and long-answer questions…</p></div>}
      {!loading && sections.length > 0 && (
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {sections.map((section) => (
            <article key={section.key} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="border-b border-border pb-4"><h3 className="text-base font-semibold">{section.title}</h3><p className="mt-1 text-xs text-muted-foreground">{section.detail} · {section.questions.length} questions</p></div>
              <div className="mt-4 grid gap-3">
                {section.questions.map((item, index) => (
                  <div key={`${index}-${item.question}`} className="rounded-xl border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-3"><span className="text-xs font-bold text-primary">Q{index + 1}</span>{item.highProbability && <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.06em] text-warning-foreground">High Probability</span>}</div>
                    <p className="mt-2 text-sm font-medium leading-6">{item.question}</p>
                    <p className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">{item.reason}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
