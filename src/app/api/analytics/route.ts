import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
    quizResults,
    flashcards,
    studySessions,
    chapters,
    revisionLogs,
    documents,
} from "@/lib/db/schema";
import { eq, desc, count, lte, and, sql } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { errorResponse } from "@/lib/errors";

export async function GET() {
    try {
        const session = await getRequiredSession();

        // Total study sessions + time
        const [sessionStats] = await db
            .select({
                totalSessions: count(),
                totalMinutes: sql<number>`COALESCE(SUM(${studySessions.durationMin}), 0)`,
            })
            .from(studySessions)
            .where(eq(studySessions.userId, session.userId));

        // Quiz stats
        const recentQuizzes = await db
            .select({
                id: quizResults.id,
                topic: quizResults.topic,
                score: quizResults.score,
                total: quizResults.total,
                quizType: quizResults.quizType,
                createdAt: quizResults.createdAt,
            })
            .from(quizResults)
            .where(eq(quizResults.userId, session.userId))
            .orderBy(desc(quizResults.createdAt))
            .limit(10);

        // Average quiz score
        const allQuizzes = await db
            .select({
                score: quizResults.score,
                total: quizResults.total,
            })
            .from(quizResults)
            .where(eq(quizResults.userId, session.userId));

        const avgQuizScore =
            allQuizzes.length > 0
                ? Math.round(
                    allQuizzes.reduce(
                        (sum, q) => sum + (q.score / q.total) * 100,
                        0
                    ) / allQuizzes.length
                )
                : 0;

        // Flashcards due
        const [flashcardStats] = await db
            .select({ dueCount: count() })
            .from(flashcards)
            .where(
                and(
                    eq(flashcards.userId, session.userId),
                    lte(flashcards.nextReview, new Date())
                )
            );

        // Total flashcards
        const [totalFlashcards] = await db
            .select({ total: count() })
            .from(flashcards)
            .where(eq(flashcards.userId, session.userId));

        // Weak chapters
        const weakChapters = await db
            .select({
                id: chapters.id,
                name: chapters.name,
                masteryScore: chapters.masteryScore,
                isWeak: chapters.isWeak,
            })
            .from(chapters)
            .where(eq(chapters.isWeak, true))
            .limit(10);

        // Document count
        const [docStats] = await db
            .select({ total: count() })
            .from(documents)
            .where(eq(documents.userId, session.userId));

        // Revision count
        const [revisionStats] = await db
            .select({ total: count() })
            .from(revisionLogs)
            .where(eq(revisionLogs.userId, session.userId));

        return NextResponse.json({
            overview: {
                studyTimeMinutes: sessionStats?.totalMinutes || 0,
                topicsCovered: allQuizzes.length,
                masteryScore: avgQuizScore,
                flashcardsDue: flashcardStats?.dueCount || 0,
                totalFlashcards: totalFlashcards?.total || 0,
                totalDocuments: docStats?.total || 0,
                totalRevisions: revisionStats?.total || 0,
            },
            weakChapters,
            recentQuizzes,
        });
    } catch (error) {
        return errorResponse(error);
    }
}
