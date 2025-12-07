"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { CopyIcon, RefreshCcwIcon } from "lucide-react";
import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from "~/components/ai-elements/conversation";
import {
    Message,
    MessageContent,
    MessageResponse,
    MessageActions,
    MessageAction,
} from "~/components/ai-elements/message";
import {
    PromptInput,
    PromptInputBody,
    PromptInputFooter,
    PromptInputHeader,
    PromptInputTextarea,
    PromptInputSubmit,
    PromptInputTools,
    PromptInputAttachments,
    PromptInputAttachment,
    PromptInputActionMenu,
    PromptInputActionMenuTrigger,
    PromptInputActionMenuContent,
    PromptInputActionAddAttachments,
    PromptInputSelect,
    PromptInputSelectTrigger,
    PromptInputSelectValue,
    PromptInputSelectContent,
    PromptInputSelectItem,
    type PromptInputMessage,
} from "~/components/ai-elements/prompt-input";
import {
    Reasoning,
    ReasoningContent,
    ReasoningTrigger,
} from "~/components/ai-elements/reasoning";
import { Loader } from "~/components/ai-elements/loader";

const models = [
    { name: "LMStudio (Local)", value: "lmstudio-local" },
    { name: "Claude 3.5 Sonnet", value: "claude-3.5-sonnet" },
    { name: "Claude 3 Opus", value: "claude-3-opus" },
];

export default function ChatPage() {
    const [input, setInput] = useState("");
    const [model, setModel] = useState<string>(models[0].value);

    const { messages, sendMessage, status, regenerate } = useChat();

    const handleSubmit = (message: PromptInputMessage) => {
        const hasText = Boolean(message.text);
        const hasAttachments = Boolean(message.files?.length);

        if (!(hasText || hasAttachments)) {
            return;
        }

        sendMessage(
            { text: message.text || "Sent with attachments", files: message.files },
            {
                body: {
                    model: model,
                },
            }
        );
        setInput("");
    };

    return (
        <div className="max-w-4xl mx-auto p-6 relative size-full h-screen bg-gradient-to-b from-zinc-950 to-zinc-900">
            <div className="flex flex-col h-full">
                {/* Header */}
                <header className="pb-4 border-b border-zinc-800/50 mb-4">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        AI Chatbot
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Powered by LMStudio & Anthropic Claude
                    </p>
                </header>

                {/* Chat Area */}
                <Conversation className="h-full">
                    <ConversationContent>
                        {messages.length === 0 && (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center">
                                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="32"
                                            height="32"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="text-indigo-400"
                                        >
                                            <path d="M12 8V4H8" />
                                            <rect width="16" height="12" x="4" y="8" rx="2" />
                                            <path d="M2 14h2" />
                                            <path d="M20 14h2" />
                                            <path d="M15 13v2" />
                                            <path d="M9 13v2" />
                                        </svg>
                                    </div>
                                    <h2 className="text-lg font-medium text-zinc-300 mb-2">
                                        Start a conversation
                                    </h2>
                                    <p className="text-sm text-zinc-500 max-w-sm">
                                        Ask anything! Using{" "}
                                        <span className="text-indigo-400 font-medium">
                                            {models.find((m) => m.value === model)?.name || model}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        )}

                        {messages.map((message) => (
                            <div key={message.id}>
                                {message.parts.map((part, i) => {
                                    switch (part.type) {
                                        case "file":
                                            return (
                                                <Message
                                                    key={`${message.id}-${i}`}
                                                    from={message.role as "user" | "assistant"}
                                                >
                                                    <MessageContent>
                                                        {part.mediaType?.startsWith("image/") ? (
                                                            <img
                                                                src={part.url}
                                                                alt={part.filename || "Attachment"}
                                                                className="max-w-xs rounded-lg"
                                                            />
                                                        ) : (
                                                            <div className="flex items-center gap-2 text-zinc-300">
                                                                <span>📎 {part.filename || "Attachment"}</span>
                                                            </div>
                                                        )}
                                                    </MessageContent>
                                                </Message>
                                            );
                                        case "text":
                                            return (
                                                <Message
                                                    key={`${message.id}-${i}`}
                                                    from={message.role as "user" | "assistant"}
                                                >
                                                    <MessageContent>
                                                        <MessageResponse>{part.text}</MessageResponse>
                                                    </MessageContent>
                                                    {message.role === "assistant" &&
                                                        i === message.parts.length - 1 && (
                                                            <MessageActions>
                                                                <MessageAction
                                                                    onClick={() => regenerate()}
                                                                    label="Retry"
                                                                >
                                                                    <RefreshCcwIcon className="size-3" />
                                                                </MessageAction>
                                                                <MessageAction
                                                                    onClick={() =>
                                                                        navigator.clipboard.writeText(part.text)
                                                                    }
                                                                    label="Copy"
                                                                >
                                                                    <CopyIcon className="size-3" />
                                                                </MessageAction>
                                                            </MessageActions>
                                                        )}
                                                </Message>
                                            );
                                        case "reasoning":
                                            return (
                                                <Reasoning
                                                    key={`${message.id}-${i}`}
                                                    className="w-full"
                                                    isStreaming={
                                                        status === "streaming" &&
                                                        i === message.parts.length - 1 &&
                                                        message.id === messages.at(-1)?.id
                                                    }
                                                >
                                                    <ReasoningTrigger />
                                                    <ReasoningContent>{part.text}</ReasoningContent>
                                                </Reasoning>
                                            );
                                        default:
                                            return null;
                                    }
                                })}
                            </div>
                        ))}

                        {status === "submitted" && <Loader />}
                    </ConversationContent>
                    <ConversationScrollButton />
                </Conversation>

                {/* Input Area */}
                <PromptInput onSubmit={handleSubmit} className="mt-4" globalDrop multiple>
                    <PromptInputHeader>
                        <PromptInputAttachments>
                            {(attachment) => <PromptInputAttachment data={attachment} />}
                        </PromptInputAttachments>
                    </PromptInputHeader>
                    <PromptInputBody>
                        <PromptInputTextarea
                            className="text-white placeholder:text-zinc-400"
                            onChange={(e) => setInput(e.target.value)}
                            value={input}
                        />
                    </PromptInputBody>
                    <PromptInputFooter>
                        <PromptInputTools>
                            <PromptInputActionMenu>
                                <PromptInputActionMenuTrigger />
                                <PromptInputActionMenuContent>
                                    <PromptInputActionAddAttachments />
                                </PromptInputActionMenuContent>
                            </PromptInputActionMenu>
                            <PromptInputSelect
                                onValueChange={(value) => setModel(value)}
                                value={model}
                            >
                                <PromptInputSelectTrigger>
                                    <PromptInputSelectValue />
                                </PromptInputSelectTrigger>
                                <PromptInputSelectContent>
                                    {models.map((m) => (
                                        <PromptInputSelectItem key={m.value} value={m.value}>
                                            {m.name}
                                        </PromptInputSelectItem>
                                    ))}
                                </PromptInputSelectContent>
                            </PromptInputSelect>
                        </PromptInputTools>
                        <PromptInputSubmit disabled={!input && !status} status={status} />
                    </PromptInputFooter>
                </PromptInput>
            </div>
        </div>
    );
}
