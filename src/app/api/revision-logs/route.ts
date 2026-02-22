import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { revisionLogs } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, revisionLogSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

// POST — log a revision session
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { topic, revisionType, chapterId } = validateBody(revisionLogSchema, body);

        const [log] = await db
            .insert(revisionLogs)
            .values({
                userId: session.userId,
                chapterId: chapterId || null,
                topic: topic || null,
                revisionType,
            })
            .returning();

        return NextResponse.json({ log }, { status: 201 });
    } catch (error) {
        return errorResponse(error);
    }
}

// GET — fetch revision history
export async function GET() {
    try {
        const session = await getRequiredSession();

        const logs = await db
            .select()
            .from(revisionLogs)
            .where(eq(revisionLogs.userId, session.userId))
            .orderBy(desc(revisionLogs.createdAt))
            .limit(50);

        return NextResponse.json({ logs });
    } catch (error) {
        return errorResponse(error);
    }
}
