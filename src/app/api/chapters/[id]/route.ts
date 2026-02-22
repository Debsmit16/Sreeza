import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { chapters, subjects } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, chapterUpdateSchema } from "@/lib/validations";
import { errorResponse, NotFoundError } from "@/lib/errors";

type RouteContext = { params: Promise<{ id: string }> };

// Helper: verify chapter belongs to a subject owned by the user
async function verifyChapterOwnership(chapterId: string, userId: string) {
    const [chapter] = await db
        .select({
            id: chapters.id,
            subjectId: chapters.subjectId,
        })
        .from(chapters)
        .where(eq(chapters.id, chapterId));

    if (!chapter) throw new NotFoundError("Chapter not found");

    const [subject] = await db
        .select({ id: subjects.id })
        .from(subjects)
        .where(
            and(eq(subjects.id, chapter.subjectId), eq(subjects.userId, userId))
        );

    if (!subject) throw new NotFoundError("Chapter not found");
    return chapter;
}

// PATCH — update a chapter
export async function PATCH(req: Request, context: RouteContext) {
    try {
        const session = await getRequiredSession();
        const { id } = await context.params;
        const body = await req.json();
        const data = validateBody(chapterUpdateSchema, body);

        await verifyChapterOwnership(id, session.userId);

        const updates: Record<string, unknown> = {};
        if (data.name !== undefined) updates.name = data.name;
        if (data.priority !== undefined) updates.priority = data.priority;
        if (data.order !== undefined) updates.order = data.order;
        if (data.status !== undefined) updates.status = data.status;

        const [updated] = await db
            .update(chapters)
            .set(updates)
            .where(eq(chapters.id, id))
            .returning();

        return NextResponse.json({ chapter: updated });
    } catch (error) {
        return errorResponse(error);
    }
}

// DELETE — delete a chapter
export async function DELETE(_req: Request, context: RouteContext) {
    try {
        const session = await getRequiredSession();
        const { id } = await context.params;

        await verifyChapterOwnership(id, session.userId);

        await db.delete(chapters).where(eq(chapters.id, id));

        return NextResponse.json({ success: true });
    } catch (error) {
        return errorResponse(error);
    }
}
