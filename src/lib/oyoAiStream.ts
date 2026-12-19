type StreamEvent = {
  type?: string;
  delta?: string;
  text?: string;
  error?: { message?: string };
};

function parseEvent(block: string): StreamEvent | null {
  const data = block.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");
  if (!data || data === "[DONE]") return null;
  try {
    return JSON.parse(data) as StreamEvent;
  } catch {
    return null;
  }
}

/** Adapts native Responses SSE events to one streamed text part. */
export async function readOyoAiStream(response: Response, onText: (text: string) => void): Promise<string> {
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? "تعذّر الاتصال بالوكيل الآن. حاول مرة أخرى.");
  }
  if (!response.body) throw new Error("لم يصل رد من الوكيل. حاول مرة أخرى.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let completed = false;

  const consume = (block: string) => {
    const event = parseEvent(block);
    if (!event) return;
    if (event.type === "response.output_text.delta" && event.delta) {
      text += event.delta;
      onText(text);
    } else if (event.type === "response.output_text.done" && !text && event.text) {
      text = event.text;
      onText(text);
    } else if (event.type === "response.completed") {
      completed = true;
    } else if (event.type === "response.failed" || event.type === "response.incomplete" || event.type === "error" || event.error) {
      throw new Error("لم يكتمل الرد. يمكنك الاحتفاظ بالنص الظاهر والمحاولة مرة أخرى.");
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = blocks.pop() ?? "";
    blocks.forEach(consume);
    if (done) break;
  }
  if (buffer.trim()) consume(buffer);
  if (!text.trim()) throw new Error(completed ? "لم يصل نص في الرد. حاول صياغة سؤالك مرة أخرى." : "انقطع الرد قبل اكتماله. حاول مرة أخرى.");
  return text;
}
