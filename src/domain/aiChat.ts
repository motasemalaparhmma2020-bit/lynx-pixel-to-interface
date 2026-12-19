import type { Product } from "./types";

export type AiRole = "user" | "assistant";
export type AiTextPart = { type: "text"; text: string };
export type AiMessage = { id: string; role: AiRole; parts: AiTextPart[] };
export type AiThread = {
  id: string;
  title: string;
  updatedAt: string;
  messages: AiMessage[];
};

export const NEW_THREAD_TITLE = "محادثة جديدة";

export function createAiThread(id: string, now: string): AiThread {
  return { id, title: NEW_THREAD_TITLE, updatedAt: now, messages: [] };
}

export function aiMessageText(message: AiMessage): string {
  return message.parts.filter((part) => part.type === "text").map((part) => part.text).join("\n");
}

/** Uses the first user message as a compact, recognizable conversation title. */
export function aiThreadTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return NEW_THREAD_TITLE;
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

export function appendAiMessage(thread: AiThread, message: AiMessage, now: string): AiThread {
  const firstUserMessage = !thread.messages.some((item) => item.role === "user") && message.role === "user";
  return {
    ...thread,
    title: firstUserMessage ? aiThreadTitle(aiMessageText(message)) : thread.title,
    updatedAt: now,
    messages: [...thread.messages, message],
  };
}

function parseMessage(value: unknown): AiMessage | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<AiMessage>;
  if (typeof candidate.id !== "string" || (candidate.role !== "user" && candidate.role !== "assistant")) return null;
  if (!Array.isArray(candidate.parts)) return null;
  const parts = candidate.parts.filter(
    (part): part is AiTextPart =>
      Boolean(part) && typeof part === "object" && part.type === "text" && typeof part.text === "string",
  );
  return { id: candidate.id, role: candidate.role, parts };
}

/** Safely restores only valid local conversations; corrupt data never blocks the assistant. */
export function parseAiThreads(raw: string | null): AiThread[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.flatMap((item): AiThread[] => {
      if (!item || typeof item !== "object") return [];
      const candidate = item as Partial<AiThread>;
      if (typeof candidate.id !== "string" || typeof candidate.updatedAt !== "string" || !Array.isArray(candidate.messages)) {
        return [];
      }
      return [{
        id: candidate.id,
        title: typeof candidate.title === "string" && candidate.title.trim() ? candidate.title : NEW_THREAD_TITLE,
        updatedAt: candidate.updatedAt,
        messages: candidate.messages.map(parseMessage).filter((message): message is AiMessage => message !== null),
      }];
    });
  } catch {
    return [];
  }
}

export type AiInsight = {
  id: "stock" | "sales" | "debt";
  title: string;
  body: string;
  prompt: string;
};

/** Proactive demo insights derived from the same values shown elsewhere in the app. */
export function buildAiInsights(products: Product[], salesChange: number, receivables: number): AiInsight[] {
  const reorder = products.filter((product) => product.stock <= 40);
  return [
    {
      id: "stock",
      title: `${reorder.length} أصناف تحتاج انتباهك`,
      body: reorder.length ? `راجع ${reorder.map((product) => product.name).join("، ")} قبل انخفاض الكمية أكثر.` : "لا توجد أصناف منخفضة حالياً.",
      prompt: "ما الأصناف التي تحتاج إعادة طلب؟ اقترح أولويات الشراء بناءً على الكميات المعروضة.",
    },
    {
      id: "sales",
      title: `المبيعات ${salesChange >= 0 ? "ترتفع" : "تتراجع"} ${Math.abs(salesChange)}%`,
      body: "قارن أداء اليوم بالأمس وراجع فرص تحسين المبيعات.",
      prompt: "حلّل مبيعات اليوم مقارنة بالأمس واقترح ثلاث خطوات عملية لزيادتها.",
    },
    {
      id: "debt",
      title: "متابعة الذمم",
      body: `الذمم المدينة المعروضة ${receivables.toLocaleString("en-US")} ريال.`,
      prompt: "لخص الذمم والمصروفات ونبهني للمخاطر واقترح خطة تحصيل بسيطة.",
    },
  ];
}
