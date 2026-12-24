import { Fragment, type ReactNode } from "react";

// 共通の書き方を表示に変換する：
// {漢字|よみ} → ふりがな / __文字__ → 下線 / **文字** → 赤の太字 / [★] → 並べ替えの空欄
const TOKEN_SRC = /\{([^|{}]+)\|([^{}]+)\}|__(.+?)__|\*\*(.+?)\*\*|\[★\]/.source;

export function Rich({ text }: { text: string }) {
  return <>{renderInline(text)}</>;
}

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  // 入れ子で呼ぶので、呼び出しごとに新しい正規表現を使う
  const TOKEN = new RegExp(TOKEN_SRC, "g");
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    if (m[1]) {
      out.push(
        <ruby key={k++}>
          {m[1]}
          <rt className="text-[0.5em] text-ink-muted">{m[2]}</rt>
        </ruby>,
      );
    } else if (m[3]) {
      out.push(
        <u key={k++} className="decoration-1 underline-offset-4">
          {renderInline(m[3])}
        </u>,
      );
    } else if (m[4]) {
      out.push(
        <strong key={k++} className="font-bold text-red-700">
          {renderInline(m[4])}
        </strong>,
      );
    } else {
      out.push(
        <span key={k++} className="whitespace-nowrap">
          ＿＿　＿＿　＿<b>★</b>＿　＿＿
        </span>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return out;
}

// 表の列の区切り。ふりがな {漢字|よみ} の中の | では分けない
const CELL_SEP = /\|(?![^{}|]*\})/;

// 読解の本文：空行で段落、| a | b | で表
export function Passage({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/);
  return (
    <div className="font-serif text-[1.06rem] leading-[2.25]">
      {blocks.map((b, i) => {
        const lines = b.trim().split("\n");
        if (lines.every((l) => l.trim().startsWith("|"))) {
          const rows = lines
            .filter((l) => !/^\|\s*-/.test(l.trim()))
            .map((l) => l.trim().replace(/^\||\|$/g, "").split(CELL_SEP).map((c) => c.trim()));
          return (
            // 列が多い表は、スマホで表だけを横スクロールさせる
            <div key={i} className="my-3 overflow-x-auto">
              <table className="w-full border-collapse font-sans text-sm leading-relaxed">
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => {
                        const Cell = ri === 0 ? "th" : "td";
                        return (
                          <Cell key={ci} className={`min-w-24 border border-slate-400 px-2 py-1.5 ${ri === 0 ? "bg-slate-100" : ""}`}>
                            {/* スマホ：短い文は1行、長い文は 16rem で折り返す（行が縦に伸びすぎないように） */}
                            <div className="max-md:w-max max-md:max-w-64">
                              <Rich text={c} />
                            </div>
                          </Cell>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={i} className="mb-2 indent-[1em]">
            <Rich text={b.trim()} />
          </p>
        );
      })}
    </div>
  );
}
