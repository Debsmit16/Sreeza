import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { RateLimitError, NotFoundError } from "@/lib/errors";

const AI_DAILY_LIMIT = parseInt(process.env.AI_DAILY_LIMIT || "100");

function getTodayStr() {
    return new Date().toISOString().split("T")[0];
}

/**
 * Atomic rate limit check-and-increment.
 * Uses a single UPDATE with a conditional SET to avoid race conditions.
 */
export async function checkAndIncrementAiLimit(userId: string): Promise<void> {
    const today = getTodayStr();

    // Atomic: reset if new day, otherwise increment — only if under limit
    const result = await db
        .update(users)
        .set({
            dailyAiCalls: sql`
                CASE
                    WHEN ${users.lastAiResetDate} IS DISTINCT FROM ${today}
                        THEN 1
                    WHEN COALESCE(${users.dailyAiCalls}, 0) < ${AI_DAILY_LIMIT}
                        THEN COALESCE(${users.dailyAiCalls}, 0) + 1
                    ELSE ${users.dailyAiCalls}
                END
            `,
            lastAiResetDate: today,
        })
        .where(eq(users.id, userId))
        .returning({
            dailyAiCalls: users.dailyAiCalls,
            lastAiResetDate: users.lastAiResetDate,
        });

    if (result.length === 0) {
        throw new NotFoundError("User");
    }

    const updated = result[0];

    // If calls didn't increment and it's the same day, limit was already hit
    if (
        updated.lastAiResetDate === today &&
        (updated.dailyAiCalls || 0) >= AI_DAILY_LIMIT
    ) {
        throw new RateLimitError(
            `Daily AI limit reached (${AI_DAILY_LIMIT} calls/day). Try again tomorrow.`
        );
    }
}
