import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================
// AI RATE LIMITING
// ============================================

export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}

export function canMakeAICall(
  dailyCalls: number,
  lastResetDate: string | null
): boolean {
  const today = getTodayDateString();
  const limit = parseInt(process.env.AI_DAILY_LIMIT || "50");

  if (lastResetDate !== today) {
    return true; // Reset for new day
  }

  return dailyCalls < limit;
}

// ============================================
// TEXT PROCESSING
// ============================================

export function chunkText(
  text: string,
  chunkSize: number = 700,
  overlap: number = 100
): { text: string; index: number; tokenCount: number }[] {
  const words = text.split(/\s+/);
  const chunks: { text: string; index: number; tokenCount: number }[] = [];
  let i = 0;
  let chunkIndex = 0;

  while (i < words.length) {
    const chunkWords = words.slice(i, i + chunkSize);
    const chunkText = chunkWords.join(" ");
    chunks.push({
      text: chunkText,
      index: chunkIndex,
      tokenCount: Math.ceil(chunkWords.length * 1.3), // rough token estimate
    });
    i += chunkSize - overlap;
    chunkIndex++;
  }

  return chunks;
}

// ============================================
// OCR TEXT CLEANUP
// ============================================

export function cleanOcrText(rawText: string): string {
  let text = rawText;

  // Remove excessive whitespace
  text = text.replace(/\s+/g, " ");

  // Fix common OCR errors
  text = text.replace(/\|/g, "l");
  text = text.replace(/0(?=[a-zA-Z])/g, "O");

  // Reconstruct paragraphs
  text = text.replace(/\.\s+/g, ".\n\n");

  // Detect headings (ALL CAPS lines)
  text = text.replace(
    /^([A-Z][A-Z\s]{3,})$/gm,
    "\n## $1\n"
  );

  return text.trim();
}

// ============================================
// MASTERY SCORE CALCULATION
// ============================================

export function calculateMasteryScore(params: {
  avgQuizScore: number; // 0-100
  recentRevisionWeight: number; // 0-1 (how recently revised)
  repeatedMistakes: number; // count of repeated mistakes
}): number {
  const score =
    params.avgQuizScore * 0.6 +
    params.recentRevisionWeight * 100 * 0.2 -
    Math.min(params.repeatedMistakes * 5, 30) * 0.2;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function isChapterWeak(params: {
  avgScore: number;
  consecutiveLowScores: number;
  repeatedMistakes: number;
}): boolean {
  return (
    params.avgScore < 60 ||
    params.consecutiveLowScores >= 2 ||
    params.repeatedMistakes > 3
  );
}

// ============================================
// EXAM DETECTION
// ============================================

export function isExamSoon(examDate: Date | null): boolean {
  if (!examDate) return false;
  const now = new Date();
  const diff = examDate.getTime() - now.getTime();
  const hoursUntilExam = diff / (1000 * 60 * 60);
  return hoursUntilExam <= 24 && hoursUntilExam > 0;
}

// ============================================
// SPACED REPETITION (SM-2 Algorithm)
// ============================================

export function calculateNextReview(
  quality: number, // 0-5 rating
  repetitions: number,
  easeFactor: number,
  interval: number
): { nextInterval: number; newEaseFactor: number; newRepetitions: number } {
  let newEaseFactor = easeFactor;
  let newInterval: number;
  let newRepetitions: number;

  if (quality < 3) {
    newRepetitions = 0;
    newInterval = 1;
  } else {
    newRepetitions = repetitions + 1;
    if (repetitions === 0) {
      newInterval = 1;
    } else if (repetitions === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * easeFactor);
    }
  }

  newEaseFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEaseFactor < 1.3) newEaseFactor = 1.3;

  return {
    nextInterval: newInterval,
    newEaseFactor: newEaseFactor,
    newRepetitions: newRepetitions,
  };
}

// ============================================
// HASH FOR AI CACHING
// ============================================

export async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ============================================
// FORMAT HELPERS
// ============================================

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
