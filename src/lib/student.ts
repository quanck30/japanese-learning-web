"use client";

// アカウントがないので、名前と「提出済み」は端末（localStorage）に保存する
const NAME_KEY = "nihongo:name";
const DONE_KEY = "nihongo:done";

function safeGet(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export const getName = () => safeGet(NAME_KEY) ?? "";
export const setName = (n: string) => {
  safeSet(NAME_KEY, n.trim());
  try {
    window.dispatchEvent(new Event("nihongo:name"));
  } catch {}
};

export function getDone(): Record<string, { score: number; total: number }> {
  try {
    return JSON.parse(safeGet(DONE_KEY) ?? "{}");
  } catch {
    return {};
  }
}
export function markDone(slug: string, score: number, total: number) {
  const d = getDone();
  d[slug] = { score, total };
  safeSet(DONE_KEY, JSON.stringify(d));
}
