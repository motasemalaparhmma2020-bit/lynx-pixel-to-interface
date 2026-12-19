import { Link, useNavigate } from "@tanstack/react-router";
import type { ChatStatus } from "ai";
import {
  ArrowRight, ChartNoAxesColumn, Copy, HardDrive, Mic, Package, Plus, RefreshCw, ShieldCheck, Wallet,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageAction, MessageActions, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput, PromptInputButton, PromptInputFooter, PromptInputSubmit, PromptInputTextarea, PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { BRANCHES, DASHBOARD, PRODUCTS, STORE_NAME } from "@/data/demo";
import {
  aiMessageText, appendAiMessage, buildAiInsights, type AiMessage, type AiThread,
} from "@/domain/aiChat";
import { readOyoAiStream } from "@/lib/oyoAiStream";
import { cn } from "@/lib/utils";
import { createDeviceThread, ensureAiThread, saveAiThread } from "@/state/aiThreads";
import { useAppState } from "@/state/store";

import { AiMark } from "./AiMark";
import { comingSoon } from "./comingSoon";
import { Panel, Screen } from "./index";

const QUICK_PROMPTS = [
  "حلّل مبيعات اليوم واقترح ثلاث خطوات عملية لزيادتها",
  "ما الأصناف التي تحتاج إعادة طلب حسب الكميات الحالية؟",
  "لخص وضع الذمم والمصروفات ونبهني لأي مخاطر",
];

const INSIGHT_ICONS = { stock: Package, sales: ChartNoAxesColumn, debt: Wallet } as const;

function AssistantLabel() {
  return (
    <div className="flex items-center gap-2 text-xs font-bold text-primary-deep">
      <AiMark className="size-7 rounded-lg" />
      OYO AI
    </div>
  );
}

export function AiChatScreen({ threadId }: { threadId: string }) {
  const navigate = useNavigate();
  const business = useAppState((state) => state.business);
  const branchId = useAppState((state) => state.branchId);
  const lastInvoice = useAppState((state) => state.lastInvoice);
  const branch = BRANCHES.find((item) => item.id === branchId) ?? BRANCHES[0];
  const [thread, setThread] = useState<AiThread>(() => ensureAiThread(threadId));
  const threadRef = useRef(thread);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [draft, setDraft] = useState("");
  const draftRef = useRef("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const busy = status === "submitted" || status === "streaming";
  const insights = buildAiInsights(PRODUCTS, DASHBOARD.changeVsYesterday, DASHBOARD.receivables);

  const commitThread = useCallback((next: AiThread) => {
    threadRef.current = next;
    setThread(() => {
      saveAiThread(next);
      return next;
    });
  }, []);

  const runAgent = useCallback(async (messages: AiMessage[]) => {
    if (busyRef.current || messages.length === 0) return;
    busyRef.current = true;
    setStatus("submitted");
    setError(null);
    setDraft("");
    draftRef.current = "";
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/oyo-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          threadId,
          messages,
          context: {
            businessName: business?.name ?? STORE_NAME,
            businessType: business?.type ?? "بقالة",
            branchName: branch?.name ?? "الفرع الرئيسي",
            lastInvoice: lastInvoice
              ? `${lastInvoice.number}: الصافي ${lastInvoice.net} ريال، العميل ${lastInvoice.customerName}`
              : null,
          },
        }),
      });
      const text = await readOyoAiStream(response, (partial) => {
        draftRef.current = partial;
        setDraft(partial);
        setStatus("streaming");
      });
      const assistant: AiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [{ type: "text", text }],
      };
      commitThread(appendAiMessage(threadRef.current, assistant, new Date().toISOString()));
      setDraft("");
      draftRef.current = "";
      setStatus("ready");
    } catch (caught) {
      const aborted = caught instanceof Error && caught.name === "AbortError";
      const partial = draftRef.current.trim();
      if (aborted) {
        if (partial) {
          const assistant: AiMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            parts: [{ type: "text", text: draftRef.current }],
          };
          commitThread(appendAiMessage(threadRef.current, assistant, new Date().toISOString()));
        }
        setDraft("");
        draftRef.current = "";
        setStatus("ready");
      } else {
        setError(caught instanceof Error ? caught.message : "حدث خطأ غير متوقع. حاول مرة أخرى.");
        setStatus("error");
      }
    } finally {
      busyRef.current = false;
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }, [branch?.name, business?.name, business?.type, commitThread, lastInvoice, threadId]);

  const sendText = useCallback((raw: string) => {
    const text = raw.trim();
    if (!text || busyRef.current) return;
    const user: AiMessage = { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] };
    const next = appendAiMessage(threadRef.current, user, new Date().toISOString());
    commitThread(next);
    setInput("");
    inputRef.current?.focus();
    void runAgent(next.messages);
  }, [commitThread, runAgent]);

  useEffect(() => {
    if (status === "ready") inputRef.current?.focus();
  }, [status]);

  const submit = (message: PromptInputMessage) => sendText(message.text);
  const newConversation = () => {
    const created = createDeviceThread();
    void navigate({ to: "/support/$threadId", params: { threadId: created.id } });
  };
  const hasMessages = thread.messages.length > 0 || Boolean(draft) || status === "submitted";

  return (
    <Screen
      activeTab="more"
      header={
        <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
          <Link to="/support" aria-label="كل المحادثات" className="shrink-0 rounded-lg p-1 active:bg-muted">
            <ArrowRight className="size-6" />
          </Link>
          <AiMark />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold" dir="ltr">OYO AI</h1>
            <p className="truncate text-xs text-muted-foreground">وكيلك الذكي لإدارة أعمالك وماليتك</p>
          </div>
          <button
            type="button"
            aria-label="محادثة جديدة"
            onClick={newConversation}
            disabled={busy}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary disabled:opacity-50"
          >
            <Plus className="size-5" />
          </button>
        </header>
      }
      footer={
        <div>
          <PromptInput onSubmit={submit} className="rounded-2xl border-border bg-card shadow-card">
            <PromptInputTextarea
              ref={inputRef}
              autoFocus
              aria-label="رسالتك إلى OYO AI"
              value={input}
              onChange={(event) => setInput(event.currentTarget.value)}
              placeholder="اسأل عن مبيعاتك، مخزونك، ديونك أو اطلب خطة..."
              className="min-h-14 text-sm leading-6"
            />
            <PromptInputFooter className="items-center px-2 pb-2">
              <PromptInputTools>
                <PromptInputButton
                  aria-label="التحدث الصوتي مع OYO AI"
                  tooltip="المحادثة الصوتية ضمن مرحلة قادمة"
                  onClick={() => comingSoon("المحادثة الصوتية")}
                  className="rounded-xl"
                >
                  <Mic className="size-4" />
                </PromptInputButton>
                <span className="hidden items-center gap-1 text-[11px] text-muted-foreground min-[400px]:flex">
                  <HardDrive className="size-3.5" />
                  محفوظ على هذا الجهاز
                </span>
              </PromptInputTools>
              <PromptInputSubmit
                aria-label={busy ? "إيقاف الرد" : "إرسال الرسالة"}
                status={status}
                disabled={busy ? false : !input.trim()}
                onStop={() => abortRef.current?.abort()}
                className="size-9 rounded-xl"
              />
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
            الردود الذكية تحتاج اتصالاً · راجع الأرقام قبل اتخاذ قرار مالي
          </p>
        </div>
      }
    >
      {!hasMessages ? (
        <section className="mb-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold">ملاحظات مبادرة لك</h2>
            <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-semibold text-foreground">بيانات تجريبية</span>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {insights.map((insight) => {
              const Icon = INSIGHT_ICONS[insight.id];
              return (
                <button
                  type="button"
                  key={insight.id}
                  onClick={() => sendText(insight.prompt)}
                  className="min-w-56 flex-1 rounded-2xl bg-card p-3 text-start shadow-card active:scale-[0.99]"
                >
                  <Icon className="size-5 text-primary" />
                  <div className="mt-1.5 text-sm font-bold">{insight.title}</div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{insight.body}</p>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <Conversation className={cn("rounded-3xl bg-card shadow-card", hasMessages ? "h-[52dvh] min-h-80" : "min-h-[350px]")}>
        <ConversationContent className="gap-5 p-4">
          {!hasMessages ? (
            <ConversationEmptyState className="gap-4 p-3">
              <div className="flex flex-col items-center text-center">
                <AiMark className="size-20 rounded-3xl shadow-fab" />
                <h2 className="mt-3 text-xl font-bold">أهلاً بك في OYO AI</h2>
                <p className="mt-1 max-w-72 text-sm leading-6 text-muted-foreground">
                  أساعدك على فهم {business?.name ?? STORE_NAME}، واكتشاف الفرص والمخاطر، واتخاذ خطوات أوضح.
                </p>
                <span className="mt-2 flex items-center gap-1 text-xs text-success">
                  <ShieldCheck className="size-4" />
                  محادثاتك محفوظة على جهازك فقط
                </span>
              </div>
              <div className="w-full space-y-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    type="button"
                    key={prompt}
                    onClick={() => sendText(prompt)}
                    className="w-full rounded-2xl border border-border bg-background px-3 py-2.5 text-start text-sm font-semibold leading-6 active:border-primary"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </ConversationEmptyState>
          ) : null}

          {thread.messages.map((message) => (
            <Message key={message.id} from={message.role} className={message.role === "assistant" ? "max-w-full" : "max-w-[88%]"}>
              {message.role === "assistant" ? <AssistantLabel /> : null}
              <MessageContent
                className={message.role === "user"
                  ? "group-[.is-user]:rounded-2xl group-[.is-user]:rounded-ts-md group-[.is-user]:bg-primary group-[.is-user]:px-4 group-[.is-user]:py-3 group-[.is-user]:text-primary-foreground"
                  : "w-full"}
              >
                {message.parts.map((part, index) => (
                  <MessageResponse key={`${message.id}-${index}`}>{part.text}</MessageResponse>
                ))}
              </MessageContent>
              {message.role === "assistant" ? (
                <MessageActions>
                  <MessageAction
                    label="نسخ الرد"
                    tooltip="نسخ الرد"
                    onClick={() => {
                      void navigator.clipboard.writeText(aiMessageText(message));
                      toast.success("تم نسخ الرد");
                    }}
                  >
                    <Copy className="size-3.5" />
                  </MessageAction>
                </MessageActions>
              ) : null}
            </Message>
          ))}

          {draft || status === "submitted" ? (
            <Message from="assistant" className="max-w-full">
              <AssistantLabel />
              <MessageContent className="w-full">
                {draft ? (
                  <MessageResponse isAnimating={status === "streaming"}>{draft}</MessageResponse>
                ) : (
                  <Shimmer className="text-sm">أقرأ بياناتك وأجهّز إجابة مخصصة...</Shimmer>
                )}
              </MessageContent>
            </Message>
          ) : null}
        </ConversationContent>
        <ConversationScrollButton aria-label="الانتقال إلى آخر الرسائل" />
      </Conversation>

      {error ? (
        <Panel className="mt-3 border border-destructive/30 p-3" role="alert">
          <p className="text-sm leading-6">{error}</p>
          <button
            type="button"
            onClick={() => void runAgent(threadRef.current.messages)}
            className="mt-2 flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"
          >
            <RefreshCw className="size-4" />
            إعادة المحاولة
          </button>
        </Panel>
      ) : null}
    </Screen>
  );
}
