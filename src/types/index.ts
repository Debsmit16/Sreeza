import "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            name: string;
            email: string;
        };
    }
}

// ============================================
// APP TYPES
// ============================================

export interface Subject {
    id: string;
    userId: string;
    name: string;
    color: string;
    icon: string;
    examDate: Date | null;
    dailyHours: number;
    createdAt: Date;
    chapters?: Chapter[];
}

export interface Chapter {
    id: string;
    subjectId: string;
    name: string;
    priority: number;
    isWeak: boolean;
    masteryScore: number;
    status: "not_started" | "in_progress" | "completed" | "revision";
    order: number;
}

export interface StudySession {
    id: string;
    userId: string;
    chapterId: string;
    date: Date;
    durationMin: number;
    completed: boolean;
    score: number | null;
    sessionType: "study" | "revision" | "quiz";
}

export interface Document {
    id: string;
    userId: string;
    title: string;
    content: string | null;
    sourceType: "text" | "pdf" | "image";
    chunkCount: number;
    createdAt: Date;
}

export interface QuizResult {
    id: string;
    userId: string;
    chapterId: string;
    score: number;
    total: number;
    timeTaken: number | null;
    mistakesJson: MistakeEntry[] | null;
    quizType: "mcq" | "short_answer" | "viva";
    createdAt: Date;
}

export interface MistakeEntry {
    questionIndex: number;
    topic: string;
    userAnswer: string;
    correctAnswer: string;
}

export interface Flashcard {
    id: string;
    userId: string;
    chapterId: string | null;
    front: string;
    back: string;
    cardType: "qa" | "cloze" | "image";
    nextReview: Date;
    easeFactor: number;
    interval: number;
    repetitions: number;
}

export interface AIAction {
    type:
    | "explain_simple"
    | "explain_exam"
    | "summarize"
    | "flowchart"
    | "mnemonics"
    | "mcq"
    | "short_answer"
    | "long_answer"
    | "viva"
    | "revision_sheet"
    | "flashcards"
    | "diagram";
    label: string;
    icon: string;
    description: string;
}

export interface StudyPlanDay {
    date: string;
    sessions: {
        topic: string;
        chapterId?: string;
        duration: number;
        type: "study" | "revision" | "quiz";
        priority: "high" | "medium" | "low";
    }[];
}
