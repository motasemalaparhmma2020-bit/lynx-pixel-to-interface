import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Screen, BlueHeader } from "@/components/oyo";
import { loadAiThreadList, createDeviceThread } from "@/state/aiThreads";

export const Route = createFileRoute("/support")({
  head: () => ({ meta: [
    { title: "محادثات OYO AI | OYO Business OS" },
    { name: "description", content: "محادثات مساعد أويو المحفوظة على الجهاز." },
    { property: "og:title", content: "محادثات OYO AI | OYO Business OS" },
    { property: "og:description", content: "محادثات مساعد أويو المحفوظة على الجهاز." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Support,
});

function Support() {
  return <Screen activeTab="more" header={<BlueHeader title="OYO AI" />}><ClientOnly fallback={<p>جارٍ تحميل المحادثات...</p>}><Threads /></ClientOnly></Screen>;
}

function Threads() {
  const [threads, setThreads] = useState(loadAiThreadList);
  return <div className="space-y-3"><p className="text-sm text-muted-foreground">المحادثات محفوظة على هذا الجهاز. اتصال الردود الذكية لم يكتمل بعد.</p><button type="button" onClick={() => { const created = createDeviceThread(); setThreads((old) => [created, ...old]); }} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">محادثة جديدة</button>{threads.map((thread) => <Link key={thread.id} to="/support/$threadId" params={{ threadId: thread.id }} className="block rounded-xl bg-card p-4 font-bold shadow-card">{thread.title}</Link>)}</div>;
}