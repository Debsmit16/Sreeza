import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { studyPlans } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { validateBody, studyPlanCreateSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

// GET — fetch most recent study plans
export async function GET() {
    try {
        const session = await getRequiredSession();

        const plans = await db
            .select()
            .from(studyPlans)
            .where(eq(studyPlans.userId, session.userId))
            .orderBy(desc(studyPlans.createdAt))
            .limit(5);

        return NextResponse.json({ plans });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — save generated study plan
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { title, content, subjects, examDate } = validateBody(studyPlanCreateSchema, body);

        const [plan] = await db
            .insert(studyPlans)
            .values({
                userId: session.userId,
                title,
                content,
                subjects: subjects || null,
                examDate: examDate || null,
            })
            .returning();

        return NextResponse.json({ plan }, { status: 201 });
    } catch (error) {
        return errorResponse(error);
    }
}
