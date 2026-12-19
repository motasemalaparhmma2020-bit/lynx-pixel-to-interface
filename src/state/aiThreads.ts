import { createAiThread, parseAiThreads, type AiThread } from "@/domain/aiChat";

const STORAGE_KEY = "oyo-ai-threads-v1";

function readThreads(): AiThread[] {
  if (typeof window === "undefined") return [];
  try {
    return parseAiThreads(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeThreads(threads: AiThread[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch {
    // The current screen keeps working in memory when device storage is unavailable.
  }
}

function createOnDevice(id: string): AiThread {
  return createAiThread(id, new Date().toISOString());
}

/** Idempotent list bootstrap: creates one default thread only when storage is empty. */
export function loadAiThreadList(): AiThread[] {
  const threads = readThreads();
  if (threads.length) return threads;
  const initial = createOnDevice(crypto.randomUUID());
  writeThreads([initial]);
  return [initial];
}

/** Restores the exact route id, or initializes that same id on a first visit. */
export function ensureAiThread(threadId: string): AiThread {
  const threads = readThreads();
  const existing = threads.find((thread) => thread.id === threadId);
  if (existing) return existing;
  const created = createOnDevice(threadId);
  writeThreads([created, ...threads]);
  return created;
}

export function createDeviceThread(): AiThread {
  return ensureAiThread(crypto.randomUUID());
}

export function saveAiThread(thread: AiThread): void {
  const threads = readThreads();
  const exists = threads.some((item) => item.id === thread.id);
  const next = exists ? threads.map((item) => (item.id === thread.id ? thread : item)) : [thread, ...threads];
  next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  writeThreads(next);
}
