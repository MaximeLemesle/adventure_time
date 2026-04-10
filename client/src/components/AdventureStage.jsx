import { formatDuration, getSkinVisual, zoneThemes } from "../lib/gameWorld.js";

function formatMinutes(totalSeconds) {
  return Math.round(totalSeconds / 60);
}

export function AdventureStage({
  character,
  zones,
  selectedZoneId,
  activeSession,
  elapsedSeconds,
  isMoving,
  loading,
  sessions,
  skins,
  onMoveToZone,
  onMoveRelative,
  onStartSession,
  onEndSession,
  onLogout,
}) {
  const currentZone =
    zones.find((zone) => zone.id === (activeSession?.zone?.id ?? selectedZoneId)) ?? zones[0];
  const currentTheme = zoneThemes[currentZone?.id] ?? zoneThemes[1];
  const currentSkin = getSkinVisual(character.level);
  const completedSessions = sessions.filter((session) => session.status === "completed");
  const totalCompletedSeconds = completedSessions.reduce(
    (sum, session) => sum + (session.durationSeconds ?? 0),
    0,
  );
  const totalMinutes = formatMinutes(totalCompletedSeconds);
  const averageMinutes = completedSessions.length
    ? Math.round(totalCompletedSeconds / completedSessions.length / 60)
    : 0;
  const longestMinutes = completedSessions.length
    ? Math.max(...completedSessions.map((session) => formatMinutes(session.durationSeconds ?? 0)))
    : 0;
  const unlockedZones = zones.filter((zone) => zone.unlocked);
  const nextZone = zones
    .filter((zone) => !zone.unlocked)
    .sort((left, right) => left.minLevel - right.minLevel)[0];
  const projectedXp = activeSession
    ? Math.round(Math.max(0, elapsedSeconds / 60) * currentZone.xpPerMinute)
    : currentZone.xpPerMinute * 20;

  return (
    <main
      className={activeSession ? "game-shell in-session" : "game-shell"}
      style={{
        "--zone-accent": currentTheme.accent,
        "--zone-fog": currentTheme.fog,
      }}
    >
      <section className="playfield-grid">
        <article className="tile tile-profile compact-tile">
          <div className="tile-header">
            <p className="eyebrow">Hero</p>
            <button className="ghost-button" type="button" onClick={onLogout}>
              Quitter
            </button>
          </div>

          <div className="profile-layout">
            <div className="profile-copy">
              <h1>{character.name}</h1>
              <p className="subtle">
                Niveau {character.level} • {character.skin?.name ?? currentSkin.name}
              </p>
            </div>

            <div className="profile-portrait">
              <img alt={currentSkin.name} src={currentSkin.image} />
            </div>
          </div>

          <div className="xp-cluster">
            <div className="xp-meta">
              <span>{character.xp} XP</span>
              <span>{character.xpToNextLevel} pour le prochain niveau</span>
            </div>
            <div className="xp-bar">
              <div
                className="xp-fill"
                style={{
                  width: `${Math.min(100, (character.xp / character.xpToNextLevel) * 100)}%`,
                }}
              />
            </div>
          </div>
        </article>

        <article className="tile tile-live compact-tile">
          <div className="tile-header">
            <div>
              <p className="eyebrow">Run</p>
              <h3>{activeSession ? "Expedition active" : "Pret a partir"}</h3>
            </div>
            <span className="tile-chip">{activeSession ? "LIVE" : "IDLE"}</span>
          </div>

          <div className="live-timer">{formatDuration(elapsedSeconds)}</div>

          <div className="mini-stats-grid">
            <div className="mini-stat">
              <span>Total</span>
              <strong>{totalMinutes} min</strong>
            </div>
            <div className="mini-stat">
              <span>Moy.</span>
              <strong>{averageMinutes} min</strong>
            </div>
            <div className="mini-stat">
              <span>Max</span>
              <strong>{longestMinutes} min</strong>
            </div>
            <div className="mini-stat">
              <span>XP cible</span>
              <strong>{projectedXp}</strong>
            </div>
          </div>
        </article>

        <article className="tile tile-scene">
          <div
            className="scene-backdrop"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(10, 12, 20, 0.12), rgba(10, 12, 20, 0.72)), url(${currentTheme.image})`,
            }}
          />
          <div className="scene-glow" />

          <div className="scene-hud">
            <div>
              <p className="eyebrow">Monde</p>
              <h2>{currentZone.name}</h2>
              <p className="scene-description">{currentTheme.label}</p>
            </div>

            <div className="zone-badge">
              <strong>{currentZone.xpPerMinute} XP/min</strong>
              <span>{activeSession ? "Session en cours" : "Zone selectionnee"}</span>
            </div>
          </div>

          <div className="world-lane">
            <div className="world-path" />
            {zones.map((zone) => {
              const theme = zoneThemes[zone.id] ?? zoneThemes[1];
              const isSelected = zone.id === currentZone.id;

              return (
                <button
                  key={zone.id}
                  className={isSelected ? "zone-node selected" : "zone-node"}
                  style={{ left: theme.position, "--node-accent": theme.accent }}
                  disabled={!zone.unlocked || Boolean(activeSession)}
                  type="button"
                  onClick={() => onMoveToZone(zone.id)}
                >
                  <span className="zone-node-pulse" />
                  <strong>{theme.shortLabel}</strong>
                  <small>{zone.unlocked ? `${zone.xpPerMinute} XP` : `Niv. ${zone.minLevel}`}</small>
                </button>
              );
            })}

            <div
              className={isMoving ? "hero-avatar moving" : "hero-avatar"}
              style={{ left: currentTheme.position }}
            >
              <div className="hero-shadow" />
              <img alt={currentSkin.name} src={currentSkin.image} />
            </div>
          </div>

          <div className="scene-controls">
            <div className="movement-controls">
              <button
                className="ghost-button"
                disabled={Boolean(activeSession) || loading}
                type="button"
                onClick={() => onMoveRelative(-1)}
              >
                Gauche
              </button>
              <button
                className="ghost-button"
                disabled={Boolean(activeSession) || loading}
                type="button"
                onClick={() => onMoveRelative(1)}
              >
                Droite
              </button>
            </div>

            <div className="scene-actions">
              {activeSession ? (
                <button className="primary-button" disabled={loading} type="button" onClick={onEndSession}>
                  {loading ? "Retour..." : "Fin d'expedition"}
                </button>
              ) : (
                <button
                  className="primary-button"
                  disabled={loading || isMoving || !currentZone?.unlocked}
                  type="button"
                  onClick={onStartSession}
                >
                  {loading ? "Depart..." : `Jouer ${currentTheme.shortLabel}`}
                </button>
              )}
            </div>
          </div>
        </article>

        <article className="tile tile-focus compact-tile">
          <div className="tile-header">
            <div>
              <p className="eyebrow">Zone</p>
              <h3>{currentZone.name}</h3>
            </div>
            <span className="tile-chip">{unlockedZones.length}/{zones.length}</span>
          </div>

          <div className="zone-portrait small-portrait">
            <img alt={currentZone.name} src={currentTheme.image} />
          </div>

          <div className="focus-metrics">
            <div>
              <span>Ambiance</span>
              <strong>{currentTheme.shortLabel}</strong>
            </div>
            <div>
              <span>Projection</span>
              <strong>{projectedXp} XP</strong>
            </div>
          </div>
        </article>

        <article className="tile tile-evolution compact-tile">
          <div className="tile-header">
            <div>
              <p className="eyebrow">Skins</p>
              <h3>Evolution</h3>
            </div>
            <span className="tile-chip">{skins.filter((skin) => skin.unlocked).length}</span>
          </div>

          <div className="skin-track compact-skins">
            {skins.map((skin) => {
              const visual = getSkinVisual(skin.levelRequired);
              return (
                <article key={skin.id} className={skin.unlocked ? "skin-card unlocked" : "skin-card"}>
                  <img alt={skin.name} src={visual.image} />
                  <strong>{skin.name}</strong>
                </article>
              );
            })}
          </div>
        </article>

        <article className="tile tile-zones compact-tile">
          <div className="tile-header">
            <div>
              <p className="eyebrow">Carte</p>
              <h3>Zones jouables</h3>
            </div>
            <span className="tile-chip">{nextZone ? `Prochaine: Niv. ${nextZone.minLevel}` : "Monde ouvert"}</span>
          </div>

          <div className="zone-card-grid compact-zones">
            {zones.map((zone) => {
              const theme = zoneThemes[zone.id] ?? zoneThemes[1];
              const isCurrent = zone.id === currentZone.id;

              return (
                <button
                  key={zone.id}
                  className={isCurrent ? "zone-case current" : "zone-case"}
                  disabled={!zone.unlocked || Boolean(activeSession)}
                  type="button"
                  onClick={() => onMoveToZone(zone.id)}
                >
                  <img alt={zone.name} src={theme.image} />
                  <div className="zone-case-copy">
                    <strong>{theme.shortLabel}</strong>
                    <small>{zone.unlocked ? `${zone.xpPerMinute} XP/min` : `Niv. ${zone.minLevel}`}</small>
                  </div>
                </button>
              );
            })}
          </div>
        </article>

        <article className="tile tile-journal compact-tile">
          <div className="tile-header">
            <div>
              <p className="eyebrow">Journal</p>
              <h3>Dernieres runs</h3>
            </div>
            <span className="tile-chip">← →</span>
          </div>

          <div className="history-stack">
            {sessions.slice(0, 4).map((session) => (
              <article key={session.id} className="history-row">
                <div>
                  <strong>{session.zone?.name ?? "Zone inconnue"}</strong>
                  <small>
                    {session.durationSeconds != null
                      ? `${formatMinutes(session.durationSeconds)} min`
                      : "En cours"}
                  </small>
                </div>
                <span>{session.status}</span>
              </article>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
