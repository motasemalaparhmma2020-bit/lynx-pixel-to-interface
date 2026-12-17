export type NoticeKind = "stock" | "sales" | "sync" | "backup" | "expiry";

export type Notice = {
  id: string;
  kind: NoticeKind;
  title: string;
  body: string;
  minutesAgo: number;
  read: boolean;
};

export type NoticeFilter = "all" | "unread" | NoticeKind;

/** Marks as read every notice whose id the user has opened. */
export function applyRead(notices: Notice[], readIds: string[]): Notice[] {
  return notices.map((n) => (readIds.includes(n.id) ? { ...n, read: true } : n));
}

export function noticeCounts(notices: Notice[]) {
  const unread = notices.filter((n) => !n.read).length;
  return { total: notices.length, unread, read: notices.length - unread };
}

export function filterNotices(notices: Notice[], filter: NoticeFilter): Notice[] {
  if (filter === "all") return notices;
  if (filter === "unread") return notices.filter((n) => !n.read);
  return notices.filter((n) => n.kind === filter);
}

function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return n <= 10 ? `${n} ${few}` : `${n} ${many}`;
}

export function agoLabel(minutes: number): string {
  if (minutes < 1) return "الآن";
  if (minutes < 60) return `منذ ${arabicCount(minutes, "دقيقة", "دقيقتين", "دقائق", "دقيقة")}`;
  return `منذ ${arabicCount(Math.floor(minutes / 60), "ساعة", "ساعتين", "ساعات", "ساعة")}`;
}
