import { streamAIResponse } from "@/lib/ai";
import { SYSTEM_PROMPTS } from "@/lib/ai-prompts";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, revisionSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { topic, mode } = validateBody(revisionSchema, body);

        const isRapid = mode === "rapid";

        const result = await streamAIResponse(
            isRapid ? SYSTEM_PROMPTS.revision.rapidQuiz : SYSTEM_PROMPTS.revision.sheet,
            isRapid
                ? `Generate rapid-fire revision questions for: ${topic}`
                : `Generate last-minute revision sheet for: ${topic}`
        );

        return result.toTextStreamResponse();
    } catch (error) {
        return errorResponse(error);
    }
}
