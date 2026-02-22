import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { chapters, subjects } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, chapterCreateSchema } from "@/lib/validations";
import { errorResponse, NotFoundError, ForbiddenError } from "@/lib/errors";

// GET — list chapters for a subject (pass ?subjectId=...)
export async function GET(req: Request) {
    try {
        const session = await getRequiredSession();
        const { searchParams } = new URL(req.url);
        const subjectId = searchParams.get("subjectId");

        if (!subjectId) {
            // Return all chapters for user's subjects
            const userSubjects = await db
                .select({ id: subjects.id })
                .from(subjects)
                .where(eq(subjects.userId, session.userId));

            const subjectIds = userSubjects.map((s) => s.id);
            if (subjectIds.length === 0)
                return NextResponse.json({ chapters: [] });

            const all = await db
                .select()
                .from(chapters)
                .orderBy(asc(chapters.order));

            const filtered = all.filter((ch) =>
                subjectIds.includes(ch.subjectId)
            );
            return NextResponse.json({ chapters: filtered });
        }

        // Verify that the subject belongs to the user
        const [subject] = await db
            .select()
            .from(subjects)
            .where(
                and(
                    eq(subjects.id, subjectId),
                    eq(subjects.userId, session.userId)
                )
            );
        if (!subject) throw new NotFoundError("Subject not found");

        const rows = await db
            .select()
            .from(chapters)
            .where(eq(chapters.subjectId, subjectId))
            .orderBy(asc(chapters.order));

        return NextResponse.json({ chapters: rows });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — create a new chapter
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const data = validateBody(chapterCreateSchema, body);

        // Verify subject ownership
        const [subject] = await db
            .select()
            .from(subjects)
            .where(
                and(
                    eq(subjects.id, data.subjectId),
                    eq(subjects.userId, session.userId)
                )
            );
        if (!subject) throw new ForbiddenError("Subject not owned by user");

        const [chapter] = await db
            .insert(chapters)
            .values({
                subjectId: data.subjectId,
                name: data.name,
                priority: data.priority,
                order: data.order,
            })
            .returning();

        return NextResponse.json({ chapter }, { status: 201 });
    } catch (error) {
        return errorResponse(error);
    }
}
