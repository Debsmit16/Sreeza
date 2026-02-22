import { generateAIResponse } from "@/lib/ai";
import { SYSTEM_PROMPTS } from "@/lib/ai-prompts";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, flashcardGenerateSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { topic, count } = validateBody(flashcardGenerateSchema, body);

        const response = await generateAIResponse(
            SYSTEM_PROMPTS.tutor.flashcards,
            `Generate ${count} flashcards for: ${topic}. Return as JSON array with "front" and "back" fields.`,
            { temperature: 0.5 }
        );

        // Parse JSON response
        let flashcards;
        try {
            const jsonMatch = response.match(/\[[\s\S]*\]/);
            flashcards = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(response);
        } catch {
            flashcards = [];
        }

        return Response.json({ flashcards });
    } catch (error) {
        return errorResponse(error);
    }
}
