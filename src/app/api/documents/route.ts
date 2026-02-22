import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { documents, documentChunks } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { getRequiredSession } from "@/lib/session";
import { chunkText } from "@/lib/utils";
import { validateBody, documentCreateSchema } from "@/lib/validations";
import { errorResponse, NotFoundError, BadRequestError } from "@/lib/errors";

// GET — fetch all documents for user
export async function GET() {
    try {
        const session = await getRequiredSession();

        const userDocs = await db
            .select({
                id: documents.id,
                title: documents.title,
                content: documents.content,
                sourceType: documents.sourceType,
                chunkCount: documents.chunkCount,
                createdAt: documents.createdAt,
            })
            .from(documents)
            .where(eq(documents.userId, session.userId))
            .orderBy(desc(documents.createdAt));

        return NextResponse.json({ documents: userDocs });
    } catch (error) {
        return errorResponse(error);
    }
}

// POST — save a document + chunk it
export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        const body = await req.json();
        const { title, content, sourceType } = validateBody(documentCreateSchema, body);

        // Create document
        const [doc] = await db
            .insert(documents)
            .values({
                userId: session.userId,
                title,
                content,
                sourceType,
            })
            .returning();

        // Chunk and store
        const chunks = chunkText(content, 500, 50);
        if (chunks.length > 0) {
            await db.insert(documentChunks).values(
                chunks.map((c) => ({
                    documentId: doc.id,
                    chunkText: c.text,
                    chunkIndex: c.index,
                    tokenCount: c.tokenCount,
                }))
            );

            await db
                .update(documents)
                .set({ chunkCount: chunks.length })
                .where(eq(documents.id, doc.id));
        }

        return NextResponse.json(
            { document: { ...doc, chunkCount: chunks.length } },
            { status: 201 }
        );
    } catch (error) {
        return errorResponse(error);
    }
}

// DELETE — remove a document (with ownership check)
export async function DELETE(req: Request) {
    try {
        const session = await getRequiredSession();
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            throw new BadRequestError("Document ID is required");
        }

        // Verify ownership before deleting
        const [doc] = await db
            .select({ id: documents.id })
            .from(documents)
            .where(
                and(
                    eq(documents.id, id),
                    eq(documents.userId, session.userId)
                )
            )
            .limit(1);

        if (!doc) {
            throw new NotFoundError("Document");
        }

        await db.delete(documents).where(eq(documents.id, id));

        return NextResponse.json({ success: true });
    } catch (error) {
        return errorResponse(error);
    }
}
