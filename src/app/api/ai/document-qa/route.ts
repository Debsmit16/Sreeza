import { streamAIResponse } from "@/lib/ai";
import { SYSTEM_PROMPTS } from "@/lib/ai-prompts";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, documentQASchema } from "@/lib/validations";
import { errorResponse, BadRequestError } from "@/lib/errors";
import { db } from "@/lib/db";
import { documentChunks, documents } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getTopChunks } from "@/lib/chunk-search";

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { question, documentId, context } = validateBody(documentQASchema, body);

        let finalContext: string;

        if (documentId) {
            // Server-side chunk retrieval and scoring
            const [doc] = await db
                .select({ id: documents.id })
                .from(documents)
                .where(
                    and(
                        eq(documents.id, documentId),
                        eq(documents.userId, session.userId)
                    )
                )
                .limit(1);

            if (!doc) {
                throw new BadRequestError("Document not found or not owned by you");
            }

            const chunks = await db
                .select({
                    chunkText: documentChunks.chunkText,
                    chunkIndex: documentChunks.chunkIndex,
                })
                .from(documentChunks)
                .where(eq(documentChunks.documentId, documentId));

            const searchableChunks = chunks.map((c) => ({
                text: c.chunkText,
                index: c.chunkIndex,
            }));

            const topChunks = getTopChunks(searchableChunks, question, 5);

            if (topChunks.length === 0) {
                finalContext = chunks.map((c) => c.chunkText).slice(0, 3).join("\n\n---\n\n");
            } else {
                finalContext = topChunks.map((c) => c.text).join("\n\n---\n\n");
            }
        } else if (context) {
            finalContext = context;
        } else {
            throw new BadRequestError("Either documentId or context is required");
        }

        const result = await streamAIResponse(
            SYSTEM_PROMPTS.documentQA.answer,
            `Context from document:\n${finalContext}\n\nQuestion: ${question}`
        );

        return result.toTextStreamResponse();
    } catch (error) {
        return errorResponse(error);
    }
}
