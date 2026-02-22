import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { quizResults, chapters } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { calculateMasteryScore, isChapterWeak } from "@/lib/utils";
import { validateBody, quizResultSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

// GET — fetch recent quiz results
export async function GET() {
    try {
        const session = await getRequiredSession();

        const results = await db
            .select()
            .from(quizResults)
            .where(eq(quizResults.userId, session.userId))
            .orderBy(desc(quizResults.createdAt))
            .limit(20);

        return NextResponse.json({ results });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — save quiz result + recalculate mastery
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { topic, score, total, timeTaken, mistakesJson, quizType, chapterId } =
            validateBody(quizResultSchema, body);

        // Save quiz result
        const [result] = await db
            .insert(quizResults)
            .values({
                userId: session.userId,
                chapterId: chapterId || null,
                topic: topic || null,
                score,
                total,
                timeTaken: timeTaken || null,
                mistakesJson: mistakesJson || null,
                quizType,
            })
            .returning();

        // If linked to a chapter, recalculate mastery
        if (chapterId) {
            await recalculateChapterMastery(chapterId);
        }

        return NextResponse.json({ result }, { status: 201 });
    } catch (error) {
        return errorResponse(error);
    }
}

// Recalculate mastery and weakness for a chapter
async function recalculateChapterMastery(chapterId: string) {
    try {
        // Get all quiz results for this chapter
        const results = await db
            .select({
                score: quizResults.score,
                total: quizResults.total,
            })
            .from(quizResults)
            .where(eq(quizResults.chapterId, chapterId))
            .orderBy(desc(quizResults.createdAt))
            .limit(20);

        if (results.length === 0) return;

        // Calculate average score percentage
        const avgScore =
            results.reduce((sum, r) => sum + (r.score / r.total) * 100, 0) /
            results.length;

        // Count consecutive low scores (< 60%)
        let consecutiveLow = 0;
        for (const r of results) {
            if ((r.score / r.total) * 100 < 60) {
                consecutiveLow++;
            } else {
                break;
            }
        }

        // Count repeated mistakes (scores below 50%)
        const repeatedMistakes = results.filter(
            (r) => (r.score / r.total) * 100 < 50
        ).length;

        // Calculate mastery
        const masteryScore = calculateMasteryScore({
            avgQuizScore: avgScore,
            recentRevisionWeight: Math.min(results.length / 10, 1),
            repeatedMistakes,
        });

        // Determine weakness
        const weak = isChapterWeak({
            avgScore,
            consecutiveLowScores: consecutiveLow,
            repeatedMistakes,
        });

        // Update chapter
        await db
            .update(chapters)
            .set({
                masteryScore,
                isWeak: weak,
                status: masteryScore >= 80 ? "completed" : masteryScore > 0 ? "in_progress" : "not_started",
            })
            .where(eq(chapters.id, chapterId));
    } catch (error) {
        console.error("Mastery recalculation error:", error);
    }
}
