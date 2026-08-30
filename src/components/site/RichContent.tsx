import { Fragment, type ReactNode } from "react";

/** Renders **bold** inline markers inside a line of text. */
function inline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>;
  });
}

type Block =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul"; items: string[] };

export function parseBlocks(content: string): Block[] {
  const blocks: Block[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      blocks.push({ type: "ul", items: list });
      list = [];
    }
  };
  for (const rawLine of content.replace(/\r/g, "").split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      continue;
    }
    flush();
    if (line.startsWith("### ")) blocks.push({ type: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.slice(3) });
    else blocks.push({ type: "p", text: line });
  }
  flush();
  return blocks;
}

export function RichContent({ content, translate }: { content: string; translate?: (v: string) => string }) {
  const tr = translate ?? ((v: string) => v);
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        if (block.type === "h2") {
          return (
            <h2 key={i} className="pt-3 font-display text-xl font-semibold text-foreground sm:text-2xl">
              {inline(tr(block.text), `h2-${i}`)}
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3 key={i} className="pt-2 font-display text-lg font-semibold text-foreground">
              {inline(tr(block.text), `h3-${i}`)}
            </h3>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={i} className="space-y-2.5">
              {block.items.map((item, j) => (
                <li key={j} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{inline(tr(item), `li-${i}-${j}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {inline(tr(block.text), `p-${i}`)}
          </p>
        );
      })}
    </div>
  );
}

/** Splits "### Question" + following body into FAQ pairs. */
export function parseFaq(content: string): { question: string; answer: string }[] {
  const out: { question: string; answer: string }[] = [];
  let current: { question: string; answer: string } | null = null;
  for (const rawLine of content.replace(/\r/g, "").split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("### ")) {
      if (current) out.push(current);
      current = { question: line.slice(4), answer: "" };
    } else if (current && line) {
      current.answer = current.answer ? `${current.answer}\n${line}` : line;
    }
  }
  if (current) out.push(current);
  return out;
}
