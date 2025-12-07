import type { Route } from "./+types/home";
import ChatPage from "./chat";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "AI Chatbot - LMStudio & Anthropic" },
    { name: "description", content: "AI Chatbot powered by LMStudio and Anthropic Claude" },
  ];
}

export default function Home() {
  return <ChatPage />;
}

