import { useState } from "react";

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const canSend = text.trim().length > 0 && !disabled;

  const submit = async () => {
    if (!canSend) return;
    const msg = text.trim();
    setText("");
    await onSend(msg);
  };

  return (
    <div className="chatInputBar">
      <textarea
        className="textarea"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your sentence…"
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />

      <button className="sendButton" onClick={submit} disabled={!canSend}>
        Send
      </button>
    </div>
  );
}