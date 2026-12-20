import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { AiChatScreen } from "@/components/oyo/AiChatScreen";

export const Route = createFileRoute("/support/$threadId")({
  head: () => ({ meta: [
    { title: "OYO AI | OYO Business OS" },
    { name: "description", content: "واجهة محادثة مساعد أويو للأعمال." },
    { property: "og:title", content: "OYO AI | OYO Business OS" },
    { property: "og:description", content: "واجهة محادثة مساعد أويو للأعمال." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Chat,
});

function Chat() {
  const { threadId } = Route.useParams();
  return <ClientOnly fallback={<p className="p-4">جارٍ تحميل المحادثة...</p>}><AiChatScreen key={threadId} threadId={threadId} /></ClientOnly>;
}