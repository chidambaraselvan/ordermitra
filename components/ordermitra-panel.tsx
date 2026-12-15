"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ConfidenceBadge, type ConfidenceLevel } from "./confidence-badge";

/**
 * Session 5's streaming chat panel.
 *
 * Everything above the "--- recovery controls ---" comment is the happy path:
 * type a question, watch a reply stream in. Everything below it is what happens
 * when the user changes their mind or the request fails.
 */
export function OrderMitraPanel() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, stop, regenerate, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const isStreaming = status === "submitted" || status === "streaming";

  function confidenceFor(content: string): ConfidenceLevel {
    if (content.includes("not sure") || content.includes("could not")) return "low";
    if (content.includes("might")) return "medium";
    return "high";
  }

  function getMessageText(message: UIMessage): string {
    const parts = message.parts;

    if (!Array.isArray(parts)) {
      return "";
    }

    return parts
      .filter((part) => part.type === "text")
      .map((part) => ("text" in part ? part.text : ""))
      .join("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();

    if (text && !isStreaming) {
      sendMessage({ text });
      setInput("");
    }
  }

  return (
    <section className="panel">
      <h1>OrderMitra</h1>

      <ul className="messages">
        {(!Array.isArray(messages) || messages.length === 0) && (
          <li className="empty">Ask about an order to get started.</li>
        )}

        {Array.isArray(messages) &&
          messages.map((message) => {
            const content = getMessageText(message);

            return (
              <li key={message.id} className={`message message-${message.role}`}>
                <span className="role">
                  {message.role === "user" ? "You" : "OrderMitra"}
                </span>
                <p>{content}</p>
                {message.role === "assistant" && !isStreaming && content && (
                  <ConfidenceBadge level={confidenceFor(content)} />
                )}
              </li>
            );
          })}
      </ul>

      {isStreaming && <p role="status">OrderMitra is typing…</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="question">Ask a question</label>
        <input
          id="question"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="find Mr. Iyer's orders"
          disabled={isStreaming}
        />
        <button type="submit" disabled={isStreaming || input.trim() === ""}>
          Send
        </button>
      </form>

      {/* --- recovery controls -------------------------------------------- */}

      {isStreaming && (
        <button type="button" onClick={() => stop()}>
          Stop generating
        </button>
      )}

      {error && (
        <div role="alert" className="error">
          <p>Something went wrong: {error.message}</p>
          <button type="button" onClick={() => regenerate()}>
            Retry
          </button>
        </div>
      )}
    </section>
  );
}
