import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { convertToModelMessages, isStepCount, streamText, type UIMessage } from "ai";

import { SYSTEM_PROMPTS } from "@/lib/agents/prompts";
import { AGENT_TOOLS, isImplementedAgent } from "@/lib/agents/tools";

export const maxDuration = 60; // Vercel: стриминг ответа до 60 с

// Бесплатные модели OpenRouter (с поддержкой инструментов). Если основная перегружена —
// OpenRouter сам переключается на следующую из списка (не более 3 моделей).
const DEFAULT_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";
const DEFAULT_FALLBACKS = ["baidu/ernie-5.5-flash-preview:free", "google/gemma-4-31b-it:free"];
const MAX_HISTORY = 40; // ограничиваем контекст, чтобы не жечь токены

export async function POST(req: Request, { params }: { params: Promise<{ agent: string }> }) {
  const { agent } = await params;
  if (!isImplementedAgent(agent)) {
    return Response.json({ error: "Этот агент ещё не подключён" }, { status: 404 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Не задан OPENROUTER_API_KEY в переменных окружения сервера" }, { status: 500 });
  }

  let messages: UIMessage[];
  try {
    const body = await req.json();
    messages = Array.isArray(body?.messages) ? body.messages.slice(-MAX_HISTORY) : [];
  } catch {
    return Response.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  if (messages.length === 0) return Response.json({ error: "Пустой диалог" }, { status: 400 });

  const openrouter = createOpenRouter({ apiKey });
  const tools = AGENT_TOOLS[agent];
  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
  const fallbacks = process.env.OPENROUTER_FALLBACK_MODELS
    ? process.env.OPENROUTER_FALLBACK_MODELS.split(",").map((m) => m.trim()).filter(Boolean)
    : DEFAULT_FALLBACKS;

  const result = streamText({
    model: openrouter(model),
    providerOptions: { openrouter: { models: [model, ...fallbacks.filter((m) => m !== model)].slice(0, 3) } },
    system: SYSTEM_PROMPTS[agent](),
    messages: await convertToModelMessages(messages, { tools, ignoreIncompleteToolCalls: true }),
    tools,
    stopWhen: isStepCount(8), // агент может сделать до 8 шагов (вызовы инструментов + ответ)
    temperature: 0.3,
    maxOutputTokens: 3000, // лимит длины одного ответа — контроль расходов (КП и чек-листы помещаются)
  });

  return result.toUIMessageStreamResponse({
    onError: (error) => {
      console.error(`[agent:${agent}]`, error);
      const msg = error instanceof Error ? error.message : String(error);
      if (/401|unauthor|invalid api key/i.test(msg)) return "OpenRouter отклонил ключ — проверьте OPENROUTER_API_KEY.";
      if (/402|credits|insufficient/i.test(msg)) return "Недостаточно средств на балансе OpenRouter — пополните его на openrouter.ai/settings/credits.";
      if (/429|rate/i.test(msg)) return "Слишком много запросов к модели, попробуйте через минуту.";
      return "Ошибка при обращении к модели. Попробуйте ещё раз.";
    },
  });
}
