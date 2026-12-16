import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

const tutorSchema = {
  type: "object",
  properties: {
    explanation: { type: "string" },
    steps: { type: "array", items: { type: "string" } },
    practiceQuestions: { type: "array", items: { type: "string" } },
  },
  required: ["explanation", "steps", "practiceQuestions"],
  additionalProperties: false,
} as const;

const predictedQuestionSchema = {
  type: "object",
  properties: {
    question: { type: "string" },
    highProbability: { type: "boolean" },
    reason: { type: "string" },
  },
  required: ["question", "highProbability", "reason"],
  additionalProperties: false,
} as const;

const predictorSchema = {
  type: "object",
  properties: {
    twoMark: { type: "array", items: predictedQuestionSchema },
    eightMark: { type: "array", items: predictedQuestionSchema },
    sixteenMark: { type: "array", items: predictedQuestionSchema },
  },
  required: ["twoMark", "eightMark", "sixteenMark"],
  additionalProperties: false,
} as const;

export interface TutorResult {
  explanation: string;
  steps: string[];
  practiceQuestions: string[];
}

export interface PredictedQuestion {
  question: string;
  highProbability: boolean;
  reason: string;
}

export interface PredictorResult {
  twoMark: PredictedQuestion[];
  eightMark: PredictedQuestion[];
  sixteenMark: PredictedQuestion[];
}

export type AiResult<T> = { ok: true; result: T } | { ok: false; error: string };

function friendlyGatewayError(error: GatewayError): string {
  if (error.code === "payment_required") return "AI credits are unavailable right now. Please ask the workspace owner to top up before trying again.";
  if (error.code === "rate_limited") return "The study assistant is busy. Please wait a moment before trying again.";
  if (error.code === "permission_denied" || error.code === "authentication_error" || error.code === "configuration_error") {
    return "The AI study service is not available in this workspace yet.";
  }
  return "The AI could not complete this request. Your text is still here; please try again shortly.";
}

async function collectJson<T>(prompt: string, instructions: string, schema: Record<string, unknown>, schemaName: string): Promise<AiResult<T>> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: [{ role: "user", content: prompt }],
      text: { format: { type: "json_schema", name: schemaName, schema, strict: true } },
    });

    let output = "";
    let refusal = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
      if (event.type === "response.refusal.delta") refusal += event.delta;
    }

    if (refusal) return { ok: false, error: "The AI could not answer this request. Try a specific academic question or syllabus topic." };
    if (!output.trim()) return { ok: false, error: "The AI returned an empty response. Please try again." };

    try {
      return { ok: true, result: JSON.parse(output) as T };
    } catch {
      return { ok: false, error: "The AI returned an unreadable response. Please try again." };
    }
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("AI study request failed", error.toJSON());
      return { ok: false, error: friendlyGatewayError(error) };
    }
    console.error("Unexpected AI study request failure", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, error: "The study assistant hit an unexpected problem. Please try again." };
  }
}

export function generateTutorHelp(input: { subject: string; unit: string; syllabus: string; question: string; practiceOnly: boolean }) {
  const task = input.practiceOnly
    ? "Generate exactly three practice questions in practiceQuestions. Keep explanation and steps as empty values. Make the questions distinct and relevant to the student's topic."
    : "Answer the student's question with a concise explanation and 3 to 5 numbered teaching steps. Leave practiceQuestions empty.";
  return collectJson<TutorResult>(
    `Subject: ${input.subject}\nUnit: ${input.unit}\nSyllabus context: ${input.syllabus}\nStudent question or topic: ${input.question}\nTask: ${task}`,
    "You are RTC Smart Library's careful undergraduate AI & ML tutor. Teach accurately with clear steps, define technical terms, and stay within the supplied academic context. Never invent examination guarantees.",
    tutorSchema,
    "tutor_help",
  );
}

export function generatePredictedQuestions(input: { subject: string; unit: string; syllabus: string }) {
  return collectJson<PredictorResult>(
    `Subject: ${input.subject}\nUnit: ${input.unit}\nSyllabus: ${input.syllabus}\nGenerate five 2-mark questions, four 8-mark questions, and two 16-mark questions. Mark foundational, syllabus-central questions highProbability=true and explain that syllabus-based reason briefly. Do not claim access to past papers.`,
    "You create syllabus-based university exam practice. Questions must match the requested mark weight: definitions and short explanations for 2 marks, comparisons and explained mechanisms for 8 marks, and multi-part analytical or design answers for 16 marks. Predictions are study guidance only.",
    predictorSchema,
    "predicted_exam_questions",
  );
}
