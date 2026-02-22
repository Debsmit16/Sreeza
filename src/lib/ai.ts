import { createOpenAI } from "@ai-sdk/openai";
import { streamText, generateText } from "ai";

// ============================================
// AI PROVIDER CONFIGURATION
// ============================================
const AI_PROVIDER = process.env.AI_PROVIDER || "groq";

function getModel() {
    switch (AI_PROVIDER) {
        case "groq":
            return createOpenAI({
                apiKey: process.env.GROQ_API_KEY || "",
                baseURL: "https://api.groq.com/openai/v1",
            })("llama-3.3-70b-versatile");

        case "openrouter":
            return createOpenAI({
                apiKey: process.env.OPENROUTER_API_KEY || "",
                baseURL: "https://openrouter.ai/api/v1",
            })("meta-llama/llama-3.3-70b-instruct");

        case "openai":
            return createOpenAI({
                apiKey: process.env.OPENAI_API_KEY || "",
            })("gpt-4o-mini");

        default:
            return createOpenAI({
                apiKey: process.env.GROQ_API_KEY || "",
                baseURL: "https://api.groq.com/openai/v1",
            })("llama-3.3-70b-versatile");
    }
}

// ============================================
// STREAMING AI FUNCTIONS
// ============================================

export async function streamAIResponse(
    systemPrompt: string,
    userMessage: string,
    options?: { maxTokens?: number; temperature?: number }
) {
    const model = getModel();
    return streamText({
        model,
        system: systemPrompt,
        prompt: userMessage,
        maxOutputTokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
    });
}

export async function generateAIResponse(
    systemPrompt: string,
    userMessage: string,
    options?: { maxTokens?: number; temperature?: number }
) {
    const model = getModel();
    const result = await generateText({
        model,
        system: systemPrompt,
        prompt: userMessage,
        maxOutputTokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
    });
    return result.text;
}
