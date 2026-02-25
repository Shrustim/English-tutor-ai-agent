import { useEffect, useMemo, useState } from "react";
import "./styles/app.css";
import { sendChatMessage } from "./api/chatApi";
import { createSessionId } from "./utils/session";
import { loadAppState, saveAppState } from "./utils/storage";

import ChatHeader from "./components/ChatHeader";
import SessionList from "./components/SessionList";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";

function shortTitleFromText(text) {
  const t = text.trim();
  if (!t) return "New Chat";
  return t.length > 28 ? t.slice(0, 28) + "…" : t;
}

function newSession(userLevel) {
  const id = createSessionId();
  return {
    id,
    title: "New Chat",
    createdAt: Date.now(),
    userLevel,
    messages: [],
  };
}

export default function App() {
  const [baseUrl, setBaseUrl] = useState("http://localhost:3000");

  // default user level (per session) - current picker sets for the active session
  const [userLevel, setUserLevel] = useState("beginner");

  const [state, setState] = useState(() => {
    const loaded = loadAppState();
    if (loaded?.activeSessionId && loaded?.sessions) return loaded;

    const s = newSession("beginner");
    return { activeSessionId: s.id, sessions: { [s.id]: s } };
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isMobileSessionsOpen, setIsMobileSessionsOpen] = useState(false);

  const activeSession = useMemo(() => {
    return state.sessions[state.activeSessionId];
  }, [state]);

  // keep userLevel picker in sync with active session
  useEffect(() => {
    if (activeSession?.userLevel) setUserLevel(activeSession.userLevel);
  }, [activeSession?.id]); // when switching sessions

  // persist temporarily in sessionStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const onNewChat = () => {
    setError("");
    const s = newSession(userLevel);
    setState((prev) => ({
      activeSessionId: s.id,
      sessions: { ...prev.sessions, [s.id]: s },
    }));
    setIsMobileSessionsOpen(false);
  };

  const onSelectSession = (id) => {
    setError("");
    setState((prev) => ({ ...prev, activeSessionId: id }));
    setIsMobileSessionsOpen(false);
  };

  const onDeleteSession = (id) => {
    setError("");
    setState((prev) => {
      const nextSessions = { ...prev.sessions };
      delete nextSessions[id];

      const remainingIds = Object.keys(nextSessions);
      if (remainingIds.length === 0) {
        const s = newSession(userLevel);
        return { activeSessionId: s.id, sessions: { [s.id]: s } };
      }

      const nextActive =
        prev.activeSessionId === id ? remainingIds[0] : prev.activeSessionId;

      return { activeSessionId: nextActive, sessions: nextSessions };
    });
  };

  const updateActiveSession = (patchFn) => {
    setState((prev) => {
      const s = prev.sessions[prev.activeSessionId];
      if (!s) return prev;
      const next = patchFn(s);
      return {
        ...prev,
        sessions: { ...prev.sessions, [s.id]: next },
      };
    });
  };

  const onChangeLevel = (lvl) => {
    setUserLevel(lvl);
    updateActiveSession((s) => ({ ...s, userLevel: lvl }));
  };

  const onSend = async (messageText) => {
    setError("");
    setIsLoading(true);

    const userMsg = {
      id: `m-${Date.now()}-u`,
      role: "user",
      text: messageText,
      at: Date.now(),
    };

    // add user message immediately
    updateActiveSession((s) => {
      const title = s.messages.length === 0 ? shortTitleFromText(messageText) : s.title;
      return { ...s, title, messages: [...s.messages, userMsg] };
    });

    try {
      const payload = {
        baseUrl,
        sessionId: activeSession.id,
        message: messageText,
        userLevel: activeSession.userLevel || userLevel,
      };

      const ai = await sendChatMessage(payload);

      const assistantMsg = {
        id: `m-${Date.now()}-a`,
        role: "assistant",
        at: Date.now(),
        corrected: ai.corrected ?? "",
        explanation: ai.explanation ?? "",
        nextTopic: ai.nextTopic ?? "",
        followUpQuestion: ai.followUpQuestion ?? "",
        finishReason: ai?.meta?.finishReason ?? "",
      };

      updateActiveSession((s) => ({
        ...s,
        messages: [...s.messages, assistantMsg],
      }));
    } catch (e) {
      setError(e?.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="appShell">
      <ChatHeader
        baseUrl={baseUrl}
        setBaseUrl={setBaseUrl}
        activeSession={activeSession}
        onNewChat={onNewChat}
        userLevel={userLevel}
        setUserLevel={onChangeLevel}
        isMobileSessionsOpen={isMobileSessionsOpen}
        setIsMobileSessionsOpen={setIsMobileSessionsOpen}
      />

      <div className="mainArea">
        <SessionList
          sessions={state.sessions}
          activeSessionId={state.activeSessionId}
          onSelect={onSelectSession}
          onDelete={onDeleteSession}
          isMobileOpen={isMobileSessionsOpen}
          onCloseMobile={() => setIsMobileSessionsOpen(false)}
        />

        <section className="chatPane">
          <div className="topBar mobileOnly">
            <div className="baseUrlWrap">
              <label className="label">API</label>
              <input
                className="input"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://localhost:3000"
              />
            </div>
          </div>

          <ChatWindow
            messages={activeSession?.messages || []}
            isLoading={isLoading}
            error={error}
          />

          <ChatInput onSend={onSend} disabled={isLoading} />
        </section>
      </div>
    </div>
  );
}