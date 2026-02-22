import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { flashcards } from "@/lib/db/schema";
import { eq, lte, and, desc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { calculateNextReview } from "@/lib/utils";
import { validateBody, flashcardSaveSchema, flashcardReviewSchema } from "@/lib/validations";
import { errorResponse, NotFoundError } from "@/lib/errors";

// GET — fetch due flashcards for review
export async function GET(req: Request) {
    try {
        const session = await getRequiredSession();
        const { searchParams } = new URL(req.url);
        const mode = searchParams.get("mode") || "due";

        let cards;
        if (mode === "due") {
            cards = await db
                .select()
                .from(flashcards)
                .where(
                    and(
                        eq(flashcards.userId, session.userId),
                        lte(flashcards.nextReview, new Date())
                    )
                )
                .orderBy(flashcards.nextReview)
                .limit(50);
        } else {
            cards = await db
                .select()
                .from(flashcards)
                .where(eq(flashcards.userId, session.userId))
                .orderBy(desc(flashcards.createdAt))
                .limit(100);
        }

        return NextResponse.json({ flashcards: cards });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — bulk insert generated flashcards
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { cards, topic } = validateBody(flashcardSaveSchema, body);

        const inserted = await db
            .insert(flashcards)
            .values(
                cards.map((c) => ({
                    userId: session.userId,
                    front: c.front,
                    back: c.back,
                    topic: topic || null,
                    cardType: "qa" as const,
                    nextReview: new Date(),
                    easeFactor: 2.5,
                    interval: 1,
                    repetitions: 0,
                }))
            )
            .returning();

        return NextResponse.json(
            { flashcards: inserted, count: inserted.length },
            { status: 201 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}

// PATCH — SM-2 review update
export async function PATCH(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { cardId, quality } = validateBody(flashcardReviewSchema, body);

        // Get current card (with ownership check)
        const [card] = await db
            .select()
            .from(flashcards)
            .where(
                and(
                    eq(flashcards.id, cardId),
                    eq(flashcards.userId, session.userId)
                )
            )
            .limit(1);

        if (!card) {
            throw new NotFoundError("Flashcard");
        }

        // Calculate SM-2
        const result = calculateNextReview(
            quality,
            card.repetitions || 0,
            card.easeFactor || 2.5,
            card.interval || 1
        );

        // Calculate next review date
        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + result.nextInterval);

        // Update card
        await db
            .update(flashcards)
            .set({
                easeFactor: result.newEaseFactor,
                interval: result.nextInterval,
                repetitions: result.newRepetitions,
                nextReview,
            })
            .where(eq(flashcards.id, cardId));

        return NextResponse.json({
            success: true,
            nextReview,
            interval: result.nextInterval,
        });
    } catch (error) {
        return errorResponse(error);
    }
}
