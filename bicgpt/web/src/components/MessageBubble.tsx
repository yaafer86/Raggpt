import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";

export function MessageBubble({
  role,
  text,
}: {
  role: "user" | "assistant";
  text: string;
}) {
  const isUser = role === "user";
  return (
    <div
      style={{
        alignSelf: isUser ? "flex-end" : "stretch",
        background: isUser ? "var(--user)" : "var(--assistant)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "10px 14px",
        maxWidth: isUser ? "70%" : "100%",
        margin: "6px 0",
      }}
    >
      {isUser ? (
        <div style={{ whiteSpace: "pre-wrap" }}>{text}</div>
      ) : (
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{text}</ReactMarkdown>
      )}
    </div>
  );
}
