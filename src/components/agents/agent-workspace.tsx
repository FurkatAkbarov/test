"use client";

import { useState } from "react";
import { Lock } from "lucide-react";

import { AgentChat } from "@/components/agents/agent-chat";
import { AGENTS, type AgentMeta } from "@/lib/agents/config";
import { cn } from "@/lib/utils";

const initials = (a: AgentMeta) => a.name.slice(0, 1);

export function AgentWorkspace({ demo }: { demo: boolean }) {
  const enabled = AGENTS.filter((a) => a.enabled);
  const [active, setActive] = useState(enabled[0].id);

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <aside className="shrink-0 border-b md:w-72 md:border-r md:border-b-0">
        <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible">
          <p className="text-muted-foreground hidden px-2 pt-2 pb-1 text-xs font-medium md:block">Штат ИИ-агентов</p>
          {AGENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              disabled={!a.enabled}
              onClick={() => setActive(a.id)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors md:w-full",
                a.id === active ? "bg-brand-soft" : "hover:bg-muted/60",
                !a.enabled && "cursor-not-allowed opacity-50 hover:bg-transparent"
              )}
            >
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold", a.id === active ? "bg-brand text-brand-foreground" : "bg-muted")}>
                {initials(a)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{a.role}</span>
                <span className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                  {a.enabled ? a.name : <><Lock className="size-3" /> скоро</>}
                </span>
              </span>
            </button>
          ))}
        </nav>
        {demo && (
          <p className="text-muted-foreground hidden px-4 pb-4 text-xs md:block">
            Демо-режим: агенты работают с тестовыми данными в памяти сервера. Изменения сбросятся при перезапуске.
          </p>
        )}
      </aside>
      {enabled.map((a) => (
        <AgentChat key={a.id} agent={a} hidden={a.id !== active} />
      ))}
    </div>
  );
}
