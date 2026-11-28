import { AgentWorkspace } from "@/components/agents/agent-workspace";
import { dataMode } from "@/lib/agents/repo";

export const dynamic = "force-dynamic";

export default function AgentsPage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <AgentWorkspace demo={dataMode() === "demo"} />
    </main>
  );
}
