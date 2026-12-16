// キー操作（矢印など）を無視すべき場面か。
// Alt+← はブラウザの「戻る」。名前の入力中も邪魔しない
export function ignoreKey(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return true;
  return e.target instanceof HTMLElement && !!e.target.closest("input, textarea, select, [contenteditable]");
}
