import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  boolean,
  real,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================
// USERS
// ============================================
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  dailyAiCalls: integer("daily_ai_calls").default(0),
  lastAiResetDate: text("last_ai_reset_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================
// SUBJECTS
// ============================================
export const subjects = pgTable("subjects", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  color: text("color").default("#0EA5E9"),
  icon: text("icon").default("book"),
  examDate: timestamp("exam_date"),
  dailyHours: real("daily_hours").default(2),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================
// CHAPTERS
// ============================================
export const chapters = pgTable(
  "chapters",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subjectId: uuid("subject_id")
      .references(() => subjects.id, { onDelete: "cascade" })
      .notNull(),
    name: text("name").notNull(),
    priority: integer("priority").default(1),
    isWeak: boolean("is_weak").default(false),
    masteryScore: real("mastery_score").default(0),
    status: text("status").default("not_started"),
    order: integer("order").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("chapters_subject_idx").on(table.subjectId)]
);

// ============================================
// STUDY SESSIONS
// ============================================
export const studySessions = pgTable(
  "study_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    chapterId: uuid("chapter_id")
      .references(() => chapters.id, { onDelete: "cascade" })
      .notNull(),
    date: timestamp("date").notNull(),
    durationMin: integer("duration_min").default(30),
    completed: boolean("completed").default(false),
    score: real("score"),
    sessionType: text("session_type").default("study"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("sessions_user_idx").on(table.userId),
    index("sessions_date_idx").on(table.date),
  ]
);

// ============================================
// DOCUMENTS
// ============================================
export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    title: text("title").notNull(),
    content: text("content"),
    sourceType: text("source_type").default("text"),
    chunkCount: integer("chunk_count").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("documents_user_idx").on(table.userId)]
);

// ============================================
// DOCUMENT CHUNKS (for keyword search)
// ============================================
export const documentChunks = pgTable(
  "document_chunks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .references(() => documents.id, { onDelete: "cascade" })
      .notNull(),
    chunkText: text("chunk_text").notNull(),
    chunkIndex: integer("chunk_index").notNull(),
    tokenCount: integer("token_count").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("chunks_document_idx").on(table.documentId)]
);

// ============================================
// QUIZ RESULTS
// ============================================
export const quizResults = pgTable(
  "quiz_results",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    chapterId: uuid("chapter_id").references(() => chapters.id, {
      onDelete: "set null",
    }),
    topic: text("topic"),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    timeTaken: integer("time_taken"),
    mistakesJson: jsonb("mistakes_json"),
    quizType: text("quiz_type").default("mcq"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("quiz_user_idx").on(table.userId),
    index("quiz_chapter_idx").on(table.chapterId),
  ]
);

// ============================================
// FLASHCARDS
// ============================================
export const flashcards = pgTable(
  "flashcards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    chapterId: uuid("chapter_id").references(() => chapters.id, {
      onDelete: "set null",
    }),
    topic: text("topic"),
    front: text("front").notNull(),
    back: text("back").notNull(),
    cardType: text("card_type").default("qa"),
    nextReview: timestamp("next_review").defaultNow(),
    easeFactor: real("ease_factor").default(2.5),
    interval: integer("interval").default(1),
    repetitions: integer("repetitions").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("flashcards_user_idx").on(table.userId),
    index("flashcards_review_idx").on(table.nextReview),
  ]
);

// ============================================
// REVISION LOGS
// ============================================
export const revisionLogs = pgTable(
  "revision_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    chapterId: uuid("chapter_id").references(() => chapters.id, {
      onDelete: "set null",
    }),
    topic: text("topic"),
    revisionType: text("revision_type").default("normal"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("revision_user_idx").on(table.userId)]
);

// ============================================
// AI INTERACTIONS (lightweight tracking)
// ============================================
export const aiInteractions = pgTable(
  "ai_interactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    actionType: text("action_type").notNull(),
    topic: text("topic"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("ai_user_idx").on(table.userId)]
);

// ============================================
// STUDY PLANS
// ============================================
export const studyPlans = pgTable(
  "study_plans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    subjects: text("subjects"),
    examDate: text("exam_date"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("plans_user_idx").on(table.userId)]
);

// ============================================
// RELATIONS
// ============================================
export const usersRelations = relations(users, ({ many }) => ({
  subjects: many(subjects),
  studySessions: many(studySessions),
  documents: many(documents),
  quizResults: many(quizResults),
  flashcards: many(flashcards),
  revisionLogs: many(revisionLogs),
  aiInteractions: many(aiInteractions),
  studyPlans: many(studyPlans),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  user: one(users, { fields: [subjects.userId], references: [users.id] }),
  chapters: many(chapters),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [chapters.subjectId],
    references: [subjects.id],
  }),
  studySessions: many(studySessions),
  quizResults: many(quizResults),
  flashcards: many(flashcards),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  user: one(users, { fields: [documents.userId], references: [users.id] }),
  chunks: many(documentChunks),
}));

export const documentChunksRelations = relations(
  documentChunks,
  ({ one }) => ({
    document: one(documents, {
      fields: [documentChunks.documentId],
      references: [documents.id],
    }),
  })
);

export const studyPlansRelations = relations(studyPlans, ({ one }) => ({
  user: one(users, { fields: [studyPlans.userId], references: [users.id] }),
}));
