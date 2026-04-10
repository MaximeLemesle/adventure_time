import { useEffect, useRef, useState } from "react";
import { AdventureStage } from "./components/AdventureStage.jsx";
import { AuthPanel } from "./components/AuthPanel.jsx";
import { ExpeditionModal } from "./components/ExpeditionModal.jsx";
import { api, API_URL } from "./lib/api.js";

const TOKEN_KEY = "adventure-time-token";

function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export default function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [authMode, setAuthMode] = useState("register");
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

  async function handleAuthSubmit(payload) {
    setLoading(true);
    setError("");

    try {
      const result =
        authMode === "register" ? await api.register(payload) : await api.login(payload);
      window.localStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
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
  }

  if (!token) {
    return (
      <main className="auth-shell">
        <AuthPanel
          mode={authMode}
          onModeChange={setAuthMode}
          onSubmit={handleAuthSubmit}
          loading={loading}
          error={error}
        />
      </main>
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
        sessions={sessions}
        skins={skins}
        onMoveToZone={handleMoveToZone}
        onMoveRelative={handleMoveRelative}
        onStartSession={handleStartSession}
        onEndSession={handleEndSession}
        onLogout={handleLogout}
      />

      {error ? <div className="floating-error">{error}</div> : null}

      <ExpeditionModal result={expeditionResult} onClose={() => setExpeditionResult(null)} />
    </>
  );
}
