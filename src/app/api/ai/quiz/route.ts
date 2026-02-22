import { streamAIResponse } from "@/lib/ai";
import { SYSTEM_PROMPTS } from "@/lib/ai-prompts";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, quizSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { topic, type, count } = validateBody(quizSchema, body);

        const result = await streamAIResponse(
            SYSTEM_PROMPTS.tutor.quiz,
            `Generate ${count} ${type} questions on: ${topic}. Include answers and explanations.`
        );

        return result.toTextStreamResponse();
    } catch (error) {
        return errorResponse(error);
    }
}
