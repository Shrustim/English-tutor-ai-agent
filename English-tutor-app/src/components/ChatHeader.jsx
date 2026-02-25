import LevelPicker from "./LevelPicker";

export default function ChatHeader({
  baseUrl,
  setBaseUrl,
  activeSession,
  onNewChat,
  userLevel,
  setUserLevel,
  isMobileSessionsOpen,
  setIsMobileSessionsOpen,
}) {
  return (
    <header className="chatHeader">
      <div className="chatHeaderLeft">
        <button
          className="iconButton mobileOnly"
          onClick={() => setIsMobileSessionsOpen(!isMobileSessionsOpen)}
          aria-label="Toggle sessions"
          title="Sessions"
        >
          ☰
        </button>

        <div className="headerTitleBlock">
          <div className="appTitle">English Tutor Chat</div>
          <div className="sessionSubtitle">
            {activeSession?.title || "New Session"}
          </div>
        </div>
      </div>

      <div className="chatHeaderRight">
        <div className="baseUrlWrap desktopOnly">
          <label className="label">API</label>
          <input
            className="input"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="http://localhost:3000"
          />
        </div>

        <LevelPicker value={userLevel} onChange={setUserLevel} />

        <button className="primaryButton" onClick={onNewChat}>
          + New Chat
        </button>
      </div>
    </header>
  );
}