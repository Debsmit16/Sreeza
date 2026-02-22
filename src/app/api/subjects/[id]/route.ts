import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subjects, chapters } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, subjectUpdateSchema } from "@/lib/validations";
import { errorResponse, NotFoundError } from "@/lib/errors";

type RouteContext = { params: Promise<{ id: string }> };

// GET — get a single subject with its chapters
export async function GET(_req: Request, context: RouteContext) {
    try {
        const session = await getRequiredSession();
        const { id } = await context.params;

        const [subject] = await db
            .select()
            .from(subjects)
            .where(
                and(eq(subjects.id, id), eq(subjects.userId, session.userId))
            );

        if (!subject) throw new NotFoundError("Subject not found");

        const subjectChapters = await db
            .select()
            .from(chapters)
            .where(eq(chapters.subjectId, id))
            .orderBy(asc(chapters.order));

        return NextResponse.json({ subject: { ...subject, chapters: subjectChapters } });
    } catch (error) {
        return errorResponse(error);
    }
}

// PATCH — update a subject
export async function PATCH(req: Request, context: RouteContext) {
    try {
        const session = await getRequiredSession();
        const { id } = await context.params;
        const body = await req.json();
        const data = validateBody(subjectUpdateSchema, body);

        const updates: Record<string, unknown> = {};
        if (data.name !== undefined) updates.name = data.name;
        if (data.color !== undefined) updates.color = data.color;
        if (data.icon !== undefined) updates.icon = data.icon;
        if (data.examDate !== undefined)
            updates.examDate = data.examDate ? new Date(data.examDate) : null;
        if (data.dailyHours !== undefined) updates.dailyHours = data.dailyHours;

        const [updated] = await db
            .update(subjects)
            .set(updates)
            .where(
                and(eq(subjects.id, id), eq(subjects.userId, session.userId))
            )
            .returning();

        if (!updated) throw new NotFoundError("Subject not found");

        return NextResponse.json({ subject: updated });
    } catch (error) {
        return errorResponse(error);
    }
}

// DELETE — delete a subject (cascades to chapters)
export async function DELETE(_req: Request, context: RouteContext) {
    try {
        const session = await getRequiredSession();
        const { id } = await context.params;

        const [deleted] = await db
            .delete(subjects)
            .where(
                and(eq(subjects.id, id), eq(subjects.userId, session.userId))
            )
            .returning({ id: subjects.id });

        if (!deleted) throw new NotFoundError("Subject not found");

        return NextResponse.json({ success: true });
    } catch (error) {
        return errorResponse(error);
    }
}
