import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tutorInputSchema = z.object({
  subject: z.string().trim().min(2).max(100),
  unit: z.string().trim().min(2).max(120),
  syllabus: z.string().trim().min(10).max(5000),
  question: z.string().trim().min(3).max(1500),
  practiceOnly: z.boolean(),
});

const predictorInputSchema = z.object({
  subject: z.string().trim().min(2).max(100),
  unit: z.string().trim().min(2).max(120),
  syllabus: z.string().trim().min(10).max(8000),
});

export const askAiTeacher = createServerFn({ method: "POST" })
  .inputValidator(tutorInputSchema)
  .handler(async ({ data }) => {
    const { generateTutorHelp } = await import("./ai.server");
    return generateTutorHelp(data);
  });

export const predictExamQuestions = createServerFn({ method: "POST" })
  .inputValidator(predictorInputSchema)
  .handler(async ({ data }) => {
    const { generatePredictedQuestions } = await import("./ai.server");
    return generatePredictedQuestions(data);
  });
