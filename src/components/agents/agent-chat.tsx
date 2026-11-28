"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Check, CircleAlert, Copy, Loader2, RotateCcw, Square, Wrench } from "lucide-react";

import { Markdown } from "@/components/agents/markdown";
import { Button } from "@/components/ui/button";
import type { AgentMeta } from "@/lib/agents/config";
import { cn } from "@/lib/utils";

const TOOL_LABELS: Record<string, string> = {
  list_units: "Смотрю помещения",
  list_leads: "Читаю заявки на аренду",
  update_lead: "Обновляю заявку",
  list_tickets: "Смотрю тикеты",
  create_ticket: "Создаю тикет",
  update_ticket: "Обновляю тикет",
  list_staff: "Смотрю сотрудников и смены",
};

type ToolPart = { type: string; state?: string; errorText?: string; input?: unknown };

function ToolChip({ part }: { part: ToolPart }) {
  const name = part.type.replace(/^tool-/, "");
  const done = part.state === "output-available";
  const failed = part.state === "output-error" || !!part.errorText;
  return (
    <span className="bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs">
      {failed ? <CircleAlert className="text-destructive size-3" /> : done ? <Check className="text-brand size-3" /> : <Loader2 className="size-3 animate-spin" />}
      {TOOL_LABELS[name] ?? name}
    </span>
  );
}

function messageText(m: UIMessage) {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("\n").trim();
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground h-7 px-2 text-xs"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check /> : <Copy />} {copied ? "Скопировано" : "Копировать"}
    </Button>
  );
}

export function AgentChat({ agent, hidden }: { agent: AgentMeta; hidden?: boolean }) {
  const transport = useMemo(() => new DefaultChatTransport({ api: `/api/agents/${agent.id}` }), [agent.id]);
  const { messages, sendMessage, status, stop, error, regenerate, setMessages } = useChat({ id: agent.id, transport });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    sendMessage({ text: t });
    setInput("");
    textareaRef.current?.focus();
  };

  return (
    <section className={cn("flex min-h-0 flex-1 flex-col", hidden && "hidden")} aria-label={`Чат: ${agent.role}`}>
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate font-semibold">{agent.name} · {agent.role}</h1>
          <p className="text-muted-foreground truncate text-xs">{agent.description}</p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={busy}>
            <RotateCcw /> Новый диалог
          </Button>
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
          {messages.length === 0 && (
            <div className="space-y-4 py-6">
              <p className="text-muted-foreground text-sm">Попробуйте:</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {agent.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="hover:bg-muted/60 rounded-xl border p-3 text-left text-sm transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="bg-brand text-brand-foreground ml-auto max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm whitespace-pre-wrap">
                {messageText(m)}
              </div>
            ) : (
              <div key={m.id} className="group flex max-w-full flex-col gap-2">
                {m.parts.map((p, i) => {
                  if (p.type === "text") return p.text ? <Markdown key={i}>{p.text}</Markdown> : null;
                  if (p.type.startsWith("tool-")) return <div key={i}><ToolChip part={p as ToolPart} /></div>;
                  return null;
                })}
                {messageText(m) && !(busy && m.id === messages.at(-1)?.id) && (
                  <div className="-ml-2 opacity-70 group-hover:opacity-100">
                    <CopyButton text={messageText(m)} />
                  </div>
                )}
              </div>
            )
          )}

          {status === "submitted" && (
            <span className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="size-4 animate-spin" /> {agent.name} думает…
            </span>
          )}

          {error && (
            <div className="border-destructive/30 bg-destructive/5 flex items-center justify-between gap-3 rounded-xl border p-3 text-sm">
              <span className="text-destructive flex items-center gap-2"><CircleAlert className="size-4" /> {error.message || "Ошибка"}</span>
              <Button size="sm" variant="outline" onClick={() => regenerate()}>Повторить</Button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <form
        className="border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <div className="focus-within:ring-ring/50 mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border p-2 focus-within:ring-[3px]">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder={`Сообщение для ${agent.name}… (Enter — отправить, Shift+Enter — новая строка)`}
            className="placeholder:text-muted-foreground max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-base outline-none md:text-sm"
            style={{ fieldSizing: "content" } as React.CSSProperties}
          />
          {busy ? (
            <Button type="button" size="icon" variant="outline" onClick={() => stop()} aria-label="Остановить">
              <Square />
            </Button>
          ) : (
            <Button type="submit" size="icon" className="bg-brand text-brand-foreground hover:bg-brand/90" disabled={!input.trim()} aria-label="Отправить">
              <ArrowUp />
            </Button>
          )}
        </div>
        <p className="text-muted-foreground mx-auto mt-1.5 flex max-w-3xl items-center gap-1 text-[11px]">
          <Wrench className="size-3" /> Агент работает с данными ТРЦ через инструменты. Проверяйте документы перед отправкой клиентам.
        </p>
      </form>
    </section>
  );
}
