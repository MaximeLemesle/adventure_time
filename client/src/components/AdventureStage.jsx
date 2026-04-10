import { useState } from "react";
import { formatDuration, getSkinVisual, zoneThemes } from "../lib/gameWorld.js";

export function AdventureStage({
  character,
  zones,
  selectedZoneId,
  activeSession,
  elapsedSeconds,
  isMoving,
  loading,
  zoneSessionCount,
  onMoveToZone,
  onMoveRelative,
  onStartSession,
  onEndSession,
  onLogout,
  onShowStats,
}) {
  const [showConfirm, setShowConfirm] = useState(false);

  const currentZone =
    zones.find((z) => z.id === (activeSession?.zone?.id ?? selectedZoneId)) ?? zones[0];
  const currentTheme = zoneThemes[currentZone?.id] ?? zoneThemes[1];
  const currentSkin = getSkinVisual(character.level);

  const unlockedZones = zones.filter((z) => z.unlocked);
  const lockedZones = zones.filter((z) => !z.unlocked);
  const currentIndexInUnlocked = unlockedZones.findIndex((z) => z.id === currentZone?.id);
  const canGoPrev = !activeSession && currentIndexInUnlocked > 0;
  const canGoNext = !activeSession && currentIndexInUnlocked < unlockedZones.length - 1;

  const nextLockedZone = lockedZones.sort((a, b) => a.minLevel - b.minLevel)[0] ?? null;

  const projectedXp = activeSession
    ? Math.round(Math.max(0, elapsedSeconds / 60) * (currentZone?.xpPerMinute ?? 0))
    : (currentZone?.xpPerMinute ?? 0) * 20;

  const startTime = activeSession
    ? new Date(activeSession.startedAt).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const xpPercent = Math.min(100, (character.xp / character.xpToNextLevel) * 100);

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  return (
    <main
      className={activeSession ? "game-shell in-session" : "game-shell"}
      style={{
        "--zone-accent": currentTheme.accent,
        "--zone-fog": currentTheme.fog,
      }}
    >
      <div
        className="game-backdrop"
        style={{ backgroundImage: `url(${currentTheme.image})` }}
      />
      <div className="game-overlay" />

      <div className={`hud-portrait ${isMoving ? "moving" : ""}`}>
        <img alt={currentSkin.name} src={currentSkin.image} />
      </div>

      <div className="game-hud">
        <header className="hud-top">
          <div className="hud-char-info">
            <div className="hud-name-level">
              <span className="hud-name">{character.name}</span>
              <span className="hud-level">Niv. {character.level}</span>
            </div>
            <div className="hud-xp-track">
              <div className="hud-xp-fill" style={{ width: `${xpPercent}%` }} />
            </div>
            <span className="hud-xp-label">
              {character.xp} / {character.xpToNextLevel} XP
            </span>
          </div>

          <div className="hud-actions">
            <button className="hud-btn" type="button" onClick={onShowStats}>
              Chroniques
            </button>
            <button className="hud-btn" type="button" onClick={onLogout}>
              Quitter
            </button>
          </div>
        </header>

        <div className="hud-center">
          {activeSession ? (
            <>
              <p className="hud-eyebrow">Expedition en cours</p>
              <div className="hud-timer">{formatDuration(elapsedSeconds)}</div>
              <p className="hud-zone-sub">
                {currentZone?.name} &middot; départ {startTime} &middot; {projectedXp} XP projetés
              </p>
            </>
          ) : (
            <>
              <p className="hud-eyebrow">Destination</p>
              <h1 className="hud-zone-name">{currentZone?.name}</h1>
              <p className="hud-zone-sub">
                {currentTheme.label} &middot; {currentZone?.xpPerMinute} XP/min
              </p>
              {zoneSessionCount > 0 && (
                <p className="hud-zone-sessions">
                  {zoneSessionCount} expédition{zoneSessionCount > 1 ? "s" : ""} ici
                </p>
              )}
              {nextLockedZone && (
                <p className="hud-next-zone">
                  Prochaine zone : {nextLockedZone.name} — Niv. {nextLockedZone.minLevel}
                </p>
              )}
            </>
          )}
        </div>

        <footer className="hud-bottom">
          {!activeSession && (
            <div className="zone-nav">
              <button
                className="zone-nav-btn"
                disabled={!canGoPrev || loading}
                type="button"
                onClick={() => onMoveRelative(-1)}
              >
                ←
              </button>
              <div className="zone-dots">
                {unlockedZones.map((zone) => (
                  <button
                    key={zone.id}
                    className={zone.id === currentZone?.id ? "zone-dot active" : "zone-dot"}
                    type="button"
                    onClick={() => onMoveToZone(zone.id)}
                  />
                ))}
                {lockedZones.map((zone) => (
                  <span
                    key={zone.id}
                    className="zone-dot locked"
                    title={`Niveau ${zone.minLevel} requis`}
                  />
                ))}
              </div>
              <button
                className="zone-nav-btn"
                disabled={!canGoNext || loading}
                type="button"
                onClick={() => onMoveRelative(1)}
              >
                →
              </button>
            </div>
          )}

          {activeSession ? (
            <button
              className="action-btn end-btn"
              disabled={loading}
              type="button"
              onClick={() => setShowConfirm(true)}
            >
              {loading ? "Retour en cours..." : "Terminer l'expedition"}
            </button>
          ) : (
            <button
              className="action-btn start-btn"
              disabled={loading || isMoving || !currentZone?.unlocked}
              type="button"
              onClick={onStartSession}
            >
              {loading ? "Depart..." : "Partir en expedition"}
            </button>
          )}
        </footer>
      </div>

      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-card">
            <p className="confirm-question">
              Tu es sûr ? Tu as travaillé{" "}
              <strong>{elapsedMinutes} minute{elapsedMinutes !== 1 ? "s" : ""}</strong>.
            </p>
            <div className="confirm-actions">
              <button
                className="action-btn end-btn"
                disabled={loading}
                type="button"
                onClick={() => {
                  setShowConfirm(false);
                  onEndSession();
                }}
              >
                Oui, terminer
              </button>
              <button
                className="hud-btn"
                type="button"
                onClick={() => setShowConfirm(false)}
              >
                Continuer à travailler
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
