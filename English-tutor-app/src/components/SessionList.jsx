export default function SessionList({
  sessions,
  activeSessionId,
  onSelect,
  onDelete,
  isMobileOpen,
  onCloseMobile,
}) {
  const sorted = Object.values(sessions || {}).sort(
    (a, b) => b.createdAt - a.createdAt
  );

  return (
    <aside className={`sessionPane ${isMobileOpen ? "open" : ""}`}>
      <div className="sessionPaneHeader">
        <div className="paneTitle">Sessions</div>
        <button className="iconButton mobileOnly" onClick={onCloseMobile} aria-label="Close sessions">
          ✕
        </button>
      </div>

      <div className="sessionList">
        {sorted.length === 0 ? (
          <div className="emptyHint">No sessions yet. Start a new chat.</div>
        ) : (
          sorted.map((s) => (
            <div
              key={s.id}
              className={`sessionItem ${
                s.id === activeSessionId ? "active" : ""
              }`}
              onClick={() => onSelect(s.id)}
              role="button"
              tabIndex={0}
            >
              <div className="sessionItemTop">
                <div className="sessionTitle">{s.title}</div>
                <button
                  className="dangerLink"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(s.id);
                  }}
                  title="Delete session"
                >
                  Delete
                </button>
              </div>
              <div className="sessionMeta">
                <span className="pill">{s.userLevel}</span>
                <span className="muted">
                  {new Date(s.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="sessionPaneFooter mobileOnly">
        <div className="tinyMuted">Tip: sessions are stored temporarily.</div>
      </div>
    </aside>
  );
}