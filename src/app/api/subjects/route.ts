import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subjects, chapters } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, subjectCreateSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

// GET — list all subjects for the current user (with chapters)
export async function GET() {
    try {
        const session = await getRequiredSession();

        const rows = await db
            .select()
            .from(subjects)
            .where(eq(subjects.userId, session.userId))
            .orderBy(asc(subjects.createdAt));

        // Fetch chapters per subject
        const subjectIds = rows.map((s) => s.id);
        const allChapters =
            subjectIds.length > 0
                ? await db
                      .select()
                      .from(chapters)
                      .where(
                          subjectIds.length === 1
                              ? eq(chapters.subjectId, subjectIds[0])
                              : eq(chapters.subjectId, subjectIds[0]) // fallback — fetch all and filter below
                      )
                : [];

        // For >1 subject, fetch all chapters belonging to this user's subjects
        let chaptersMap: Record<string, typeof allChapters> = {};
        if (subjectIds.length > 1) {
            const all = await db
                .select()
                .from(chapters)
                .orderBy(asc(chapters.order));
            for (const ch of all) {
                if (subjectIds.includes(ch.subjectId)) {
                    if (!chaptersMap[ch.subjectId]) chaptersMap[ch.subjectId] = [];
                    chaptersMap[ch.subjectId].push(ch);
                }
            }
        } else if (subjectIds.length === 1) {
            chaptersMap[subjectIds[0]] = allChapters;
        }

        const result = rows.map((s) => ({
            ...s,
            chapters: chaptersMap[s.id] || [],
        }));

        return NextResponse.json({ subjects: result });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — create a new subject
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const data = validateBody(subjectCreateSchema, body);

        const [subject] = await db
            .insert(subjects)
            .values({
                userId: session.userId,
                name: data.name,
                color: data.color,
                icon: data.icon,
                examDate: data.examDate ? new Date(data.examDate) : null,
                dailyHours: data.dailyHours,
            })
            .returning();

        return NextResponse.json({ subject }, { status: 201 });
    } catch (error) {
        return errorResponse(error);
    }
}
