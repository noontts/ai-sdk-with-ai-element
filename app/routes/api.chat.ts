import { streamText, type UIMessage, convertToModelMessages } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { Route } from "./+types/api.chat";

// Provider configurations
const lmstudio = createOpenAICompatible({
    name: "lmstudio",
    baseURL: process.env.LMSTUDIO_BASE_URL || "http://localhost:1234/v1",
});

const anthropic = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

// Model mapping
const modelProviders: Record<string, () => ReturnType<typeof lmstudio | typeof anthropic>> = {
    "lmstudio-local": () => lmstudio("qwen/qwen3-vl-4b"),
    "claude-3.5-sonnet": () => anthropic("claude-3-5-sonnet-20241022"),
    "claude-3-opus": () => anthropic("claude-3-opus-20240229"),
};

export async function action({ request }: Route.ActionArgs) {
    console.log("API chat action called");

    const body = await request.json();
    console.log("Request body:", JSON.stringify(body, null, 2));

    const messages = body.messages as UIMessage[];
    const model = body.model || "lmstudio-local";

    console.log("Model:", model);
    console.log("Messages count:", messages?.length);

    // Get the model provider
    const getModel = modelProviders[model];
    if (!getModel) {
        console.error("Invalid model:", model);
        return new Response(JSON.stringify({ error: "Invalid model" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
        });
    }

    try {
        console.log("Calling streamText with model:", model);
        const result = streamText({
            model: getModel(),
            messages: convertToModelMessages(messages),
            system: "You are a helpful assistant that can answer questions and help with tasks. Be concise and helpful.",
        });

        return result.toUIMessageStreamResponse({
            sendReasoning: true,
        });
    } catch (error) {
        console.error("Chat API error:", error);
        return new Response(
            JSON.stringify({ error: "Failed to process chat request" }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
}
