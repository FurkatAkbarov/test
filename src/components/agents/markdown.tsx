import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Markdown-ответ агента: таблицы, списки, чек-листы */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-agent text-sm leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
