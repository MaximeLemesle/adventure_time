import { useEffect, useRef, useState } from "react";
import { AdventureStage } from "./components/AdventureStage.jsx";
import { AuthScreen } from "./components/AuthScreen.jsx";
import { ExpeditionModal } from "./components/ExpeditionModal.jsx";
import { LoreScreen } from "./components/LoreScreen.jsx";
import { StatsPage } from "./components/StatsPage.jsx";
import { TutorialOverlay } from "./components/TutorialOverlay.jsx";
import { api, API_URL } from "./lib/api.js";
import { playSessionEnd, playSessionStart } from "./lib/sounds.js";

const TOKEN_KEY = "adventure-time-token";

function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export default function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [showLore, setShowLore] = useState(false);
  const [showTutorial, setShowTutorial] = useState(
    () => !window.localStorage.getItem("adventure-time-tutorial-seen"),
  );
  const [character, setCharacter] = useState(null);
  const [zones, setZones] = useState([]);
  const [skins, setSkins] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [expeditionResult, setExpeditionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [view, setView] = useState("game");
  const movementTimeoutRef = useRef(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    setBooting(true);

    Promise.all([api.getCharacter(token), api.getZones(token), api.getSkins(token), api.getSessions(token)])
      .then(([nextCharacter, nextZones, nextSkins, nextSessions]) => {
        if (!active) {
          return;
        }

        setCharacter(nextCharacter);
        setZones(nextZones);
        setSkins(nextSkins);
        setSessions(nextSessions);
        const currentSession = nextSessions.find((session) => session.status === "active") ?? null;
        setActiveSession(currentSession);
        setSelectedZoneId(currentSession?.zone?.id ?? nextZones.find((zone) => zone.unlocked)?.id ?? null);
      })
      .catch((requestError) => {
        if (!active) {
          return;
        }

        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setError(requestError.message);
      })
      .finally(() => {
        if (active) {
          setBooting(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!activeSession) {
      setElapsedSeconds(0);
      return;
    }

    const update = () => {
      const startedAt = new Date(activeSession.startedAt).getTime();
      const now = Date.now();
      setElapsedSeconds(Math.max(0, Math.round((now - startedAt) / 1000)));
    };

    update();
    const intervalId = window.setInterval(update, 1000);

    return () => window.clearInterval(intervalId);
  }, [activeSession]);

  useEffect(() => {
    if (!token || !activeSession) {
      return;
    }

    const handlePageHide = () => {
      fetch(`${API_URL}/sessions/${activeSession.id}/cancel`, {
        method: "PUT",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => {});
    };

    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [activeSession, token]);

  useEffect(() => {
    if (!character || activeSession) {
      return;
    }

    const unlockedZoneIds = zones.filter((zone) => zone.unlocked).map((zone) => zone.id);

    if (unlockedZoneIds.length === 0) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      if (isTyping) {
        return;
      }

      event.preventDefault();
      handleMoveRelative(event.key === "ArrowRight" ? 1 : -1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zones, selectedZoneId, character, activeSession]);

  useEffect(() => {
    return () => {
      if (movementTimeoutRef.current) {
        window.clearTimeout(movementTimeoutRef.current);
      }
    };
  }, []);

  async function handleLogin(payload) {
    setLoading(true);
    setError("");
    try {
      const result = await api.login(payload);
      window.localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(payload) {
    setLoading(true);
    setError("");
    try {
      const result = await api.register(payload);
      window.localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
      setShowLore(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function animateMove(nextZoneId) {
    if (selectedZoneId === nextZoneId) {
      return;
    }

    setIsMoving(true);
    setSelectedZoneId(nextZoneId);

    if (movementTimeoutRef.current) {
      window.clearTimeout(movementTimeoutRef.current);
    }

    movementTimeoutRef.current = window.setTimeout(() => {
      setIsMoving(false);
    }, 850);
  }

  function handleMoveToZone(nextZoneId) {
    const targetZone = zones.find((zone) => zone.id === nextZoneId);

    if (!targetZone?.unlocked || activeSession) {
      return;
    }

    animateMove(nextZoneId);
  }

  function handleMoveRelative(direction) {
    const unlockedZones = zones.filter((zone) => zone.unlocked);

    if (unlockedZones.length === 0) {
      return;
    }

    const currentIndex = unlockedZones.findIndex((zone) => zone.id === selectedZoneId);
    const safeIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = Math.max(0, Math.min(unlockedZones.length - 1, safeIndex + direction));
    animateMove(unlockedZones[nextIndex].id);
  }

  async function handleStartSession() {
    if (!selectedZoneId) {
      setError("Choisis d'abord une zone.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const session = await api.startSession(token, { zoneId: selectedZoneId });
      playSessionStart();
      setActiveSession(session);
      setSessions((current) => [session, ...current.filter((entry) => entry.id !== session.id)]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEndSession() {
    if (!activeSession) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await api.endSession(token, activeSession.id);
      playSessionEnd();
      setCharacter(result.character);
      setExpeditionResult(result);
      setActiveSession(null);
      const updatedSessions = await api.getSessions(token);
      const updatedSkins = await api.getSkins(token);
      const updatedZones = await api.getZones(token);
      setSessions(updatedSessions);
      setSkins(updatedSkins);
      setZones(updatedZones);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setCharacter(null);
    setZones([]);
    setSkins([]);
    setSessions([]);
    setActiveSession(null);
    setSelectedZoneId(null);
    setExpeditionResult(null);
    setError("");
    setView("game");
    setShowTutorial(!window.localStorage.getItem("adventure-time-tutorial-seen"));
  }

  function handleTutorialDismiss() {
    window.localStorage.setItem("adventure-time-tutorial-seen", "1");
    setShowTutorial(false);
  }

  if (!token) {
    return (
      <AuthScreen
        onLogin={handleLogin}
        onRegister={handleRegister}
        loading={loading}
        error={error}
        onClearError={() => setError("")}
      />
    );
  }

  if (booting || !character) {
    return (
      <main className="loading-shell">
        <div className="loading-card">
          <p className="eyebrow">Chargement</p>
          <h1>Preparation du royaume...</h1>
        </div>
      </main>
    );
  }

  if (showLore) {
    return <LoreScreen character={character} onComplete={() => setShowLore(false)} />;
  }

  if (view === "stats") {
    return (
      <StatsPage
        sessions={sessions}
        character={character}
        token={token}
        onBack={() => setView("game")}
      />
    );
  }

  const currentZoneId = activeSession?.zone?.id ?? selectedZoneId;
  const zoneSessionCount = sessions.filter(
    (s) => s.zoneId === currentZoneId && s.status === "completed",
  ).length;

  return (
    <>
      <AdventureStage
        character={character}
        zones={zones}
        selectedZoneId={selectedZoneId}
        activeSession={activeSession}
        elapsedSeconds={elapsedSeconds}
        isMoving={isMoving}
        loading={loading}
        zoneSessionCount={zoneSessionCount}
        onMoveToZone={handleMoveToZone}
        onMoveRelative={handleMoveRelative}
        onStartSession={handleStartSession}
        onEndSession={handleEndSession}
        onLogout={handleLogout}
        onShowStats={() => setView("stats")}
      />

      {error ? <div className="floating-error">{error}</div> : null}

      <ExpeditionModal result={expeditionResult} onClose={() => setExpeditionResult(null)} />

      {showTutorial && <TutorialOverlay onDismiss={handleTutorialDismiss} />}
    </>
  );
}
