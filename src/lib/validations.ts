/**
 * Centralized Zod validation schemas for all API endpoints.
 * Ensures every request body is validated before processing.
 */

import { z } from "zod/v4";

// ============================================
// AUTH SCHEMAS
// ============================================

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ============================================
// AI SCHEMAS
// ============================================

export const explainSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(1000),
  action: z.enum([
    "explain_simple",
    "explain_exam",
    "summarize",
    "flowchart",
    "mnemonics",
    "mcq",
    "short_answer",
    "long_answer",
    "viva",
    "revision_sheet",
  ]),
});

export const summarizeSchema = z.object({
  content: z.string().min(1, "Content is required").max(50000),
});

export const quizSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(1000),
  type: z.enum(["mcq", "short_answer", "long_answer", "viva"]).default("mcq"),
  count: z.number().int().min(1).max(50).default(10),
});

export const flashcardGenerateSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(1000),
  count: z.number().int().min(1).max(30).default(10),
});

export const revisionSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(1000),
  mode: z.enum(["sheet", "rapid"]).default("sheet"),
});

export const diagramSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(1000),
  style: z.enum(["simplified", "detailed", "flowchart"]).default("flowchart"),
});

export const documentQASchema = z.object({
  question: z.string().min(1, "Question is required").max(2000),
  documentId: z.string().uuid().optional(),
  context: z.string().max(50000).optional(),
  chunks: z
    .array(z.object({ text: z.string() }))
    .optional(),
});

// ============================================
// DOCUMENT SCHEMAS
// ============================================

export const documentCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  content: z.string().min(1, "Content is required").max(500000),
  sourceType: z.enum(["text", "pdf", "image"]).default("text"),
});

export const documentDeleteSchema = z.object({
  id: z.string().uuid("Invalid document ID"),
});

// ============================================
// FLASHCARD SCHEMAS
// ============================================

export const flashcardSaveSchema = z.object({
  cards: z
    .array(
      z.object({
        front: z.string().min(1).max(2000),
        back: z.string().min(1).max(5000),
      })
    )
    .min(1, "At least one card is required")
    .max(50),
  topic: z.string().max(500).optional(),
});

export const flashcardReviewSchema = z.object({
  cardId: z.string().uuid("Invalid card ID"),
  quality: z.number().int().min(0).max(5),
});

// ============================================
// QUIZ RESULT SCHEMAS
// ============================================

export const quizResultSchema = z.object({
  topic: z.string().max(500).optional(),
  score: z.number().int().min(0),
  total: z.number().int().min(1),
  timeTaken: z.number().int().min(0).optional(),
  mistakesJson: z
    .array(
      z.object({
        questionIndex: z.number().int(),
        topic: z.string(),
        userAnswer: z.string(),
        correctAnswer: z.string(),
      })
    )
    .optional(),
  quizType: z.enum(["mcq", "short_answer", "viva"]).default("mcq"),
  chapterId: z.string().uuid().optional(),
});

// ============================================
// STUDY PLAN SCHEMAS
// ============================================

export const studyPlanCreateSchema = z.object({
  title: z.string().min(1).max(500).default("Study Plan"),
  content: z.string().min(1, "Plan content is required").max(100000),
  subjects: z.string().max(1000).optional(),
  examDate: z.string().max(100).optional(),
});

// ============================================
// REVISION LOG SCHEMAS
// ============================================

export const revisionLogSchema = z.object({
  topic: z.string().max(500).optional(),
  revisionType: z.enum(["normal", "rapid", "exam_night"]).default("normal"),
  chapterId: z.string().uuid().optional(),
});

// ============================================
// SUBJECT / CHAPTER SCHEMAS
// ============================================

export const subjectCreateSchema = z.object({
  name: z.string().min(1, "Subject name is required").max(200),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color")
    .default("#0EA5E9"),
  icon: z.string().max(50).default("book"),
  examDate: z.string().optional(),
  dailyHours: z.number().min(0.5).max(24).default(2),
});

export const subjectUpdateSchema = subjectCreateSchema.partial();

export const chapterCreateSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
  name: z.string().min(1, "Chapter name is required").max(500),
  priority: z.number().int().min(1).max(5).default(1),
  order: z.number().int().min(0).default(0),
});

export const chapterUpdateSchema = z.object({
  name: z.string().min(1).max(500).optional(),
  priority: z.number().int().min(1).max(5).optional(),
  isWeak: z.boolean().optional(),
  status: z
    .enum(["not_started", "in_progress", "completed", "revision"])
    .optional(),
  order: z.number().int().min(0).optional(),
});

// ============================================
// HELPER: parse and validate
// ============================================

import { BadRequestError } from "./errors";

/**
 * Validates request body against a Zod schema.
 * Throws BadRequestError with formatted message on failure.
 */
export function validateBody<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const messages = result.error.issues.map(
      (i) => `${i.path.join(".")}: ${i.message}`
    );
    throw new BadRequestError(messages.join("; "));
  }
  return result.data;
}
