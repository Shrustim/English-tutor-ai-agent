function Bubble({ role, children }) {
  return (
    <div className={`bubbleRow ${role}`}>
      <div className={`bubble ${role}`}>{children}</div>
    </div>
  );
}

export default function ChatWindow({ messages, isLoading, error }) {
  return (
    <div className="chatWindow">
      {messages.length === 0 ? (
        <div className="emptyState">
          <div className="emptyTitle">Practice your English ✨</div>
          <div className="emptyText">
            Send a sentence. I’ll correct grammar, explain it, and ask a follow-up question.
          </div>
          <div className="emptyExample">
            Try: <span className="codeLike">I am go to market yesterday and buyed apple.</span>
          </div>
        </div>
      ) : (
        <div className="messages">
          {messages.map((m) => (
            <Bubble key={m.id} role={m.role}>
              {m.role === "user" ? (
                <div>
                  <div className="msgLabel">You</div>
                  <div className="msgText">{m.text}</div>
                </div>
              ) : (
                <div>
                  <div className="msgLabel">Tutor</div>

                  {m.corrected && (
                    <>
                      <div className="sectionTitle">Corrected</div>
                      <div className="msgText">{m.corrected}</div>
                    </>
                  )}

                  {m.explanation && (
                    <>
                      <div className="sectionTitle">Explanation</div>
                      <div className="msgText">{m.explanation}</div>
                    </>
                  )}

                  {(m.nextTopic || m.followUpQuestion) && (
                    <>
                      <div className="sectionTitle">Next</div>
                      {m.nextTopic && (
                        <div className="pillRow">
                          <span className="pill">Topic: {m.nextTopic}</span>
                        </div>
                      )}
                      {m.followUpQuestion && (
                        <div className="msgText">{m.followUpQuestion}</div>
                      )}
                    </>
                  )}

                  {m.finishReason && (
                    <div className="tinyMuted">finishReason: {m.finishReason}</div>
                  )}
                </div>
              )}
            </Bubble>
          ))}

          {isLoading && (
            <Bubble role="assistant">
              <div className="msgText">Thinking…</div>
            </Bubble>
          )}

          {error && (
            <Bubble role="assistant">
              <div className="errorBox">
                <div className="errorTitle">Error</div>
                <div className="errorText">{error}</div>
              </div>
            </Bubble>
          )}
        </div>
      )}
    </div>
  );
}