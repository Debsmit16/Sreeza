import { streamAIResponse } from "@/lib/ai";
import { SYSTEM_PROMPTS } from "@/lib/ai-prompts";
import { getRequiredSession } from "@/lib/session";
import { checkAndIncrementAiLimit } from "@/lib/rate-limit";
import { validateBody, explainSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/errors";

export async function POST(req: Request) {
    try {
        const session = await getRequiredSession();
        await checkAndIncrementAiLimit(session.userId);

        const body = await req.json();
        const { topic, action } = validateBody(explainSchema, body);

        let systemPrompt: string;
        let userMessage: string;

        switch (action) {
            case "explain_simple":
                systemPrompt = SYSTEM_PROMPTS.tutor.simpleExplain;
                userMessage = `Explain: ${topic}`;
                break;
            case "explain_exam":
                systemPrompt = SYSTEM_PROMPTS.tutor.examExplain;
                userMessage = `Explain for exam: ${topic}`;
                break;
            case "summarize":
                systemPrompt = SYSTEM_PROMPTS.tutor.summarize;
                userMessage = `Summarize: ${topic}`;
                break;
            case "flowchart":
                systemPrompt = SYSTEM_PROMPTS.tutor.flowchart;
                userMessage = `Create flowchart for: ${topic}`;
                break;
            case "mnemonics":
                systemPrompt = SYSTEM_PROMPTS.tutor.mnemonics;
                userMessage = `Create mnemonics for: ${topic}`;
                break;
            case "mcq":
                systemPrompt = SYSTEM_PROMPTS.tutor.quiz;
                userMessage = `Generate 10 MCQs on: ${topic}`;
                break;
            case "short_answer":
                systemPrompt = SYSTEM_PROMPTS.tutor.quiz;
                userMessage = `Generate 5 short answer questions on: ${topic}`;
                break;
            case "long_answer":
                systemPrompt = SYSTEM_PROMPTS.tutor.quiz;
                userMessage = `Generate 2 long answer/essay questions on: ${topic}`;
                break;
            case "viva":
                systemPrompt = SYSTEM_PROMPTS.tutor.quiz;
                userMessage = `Generate viva voce questions on: ${topic}`;
                break;
            case "revision_sheet":
                systemPrompt = SYSTEM_PROMPTS.revision.sheet;
                userMessage = `Generate last-minute revision sheet for: ${topic}`;
                break;
            default:
                systemPrompt = SYSTEM_PROMPTS.tutor.simpleExplain;
                userMessage = `Explain: ${topic}`;
        }

        const result = await streamAIResponse(systemPrompt, userMessage);
        return result.toTextStreamResponse();
    } catch (error) {
        return errorResponse(error);
    }
}
