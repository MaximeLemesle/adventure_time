import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { zoneThemes } from "../lib/gameWorld.js";

function formatTime(totalSeconds) {
  if (!totalSeconds) return "—";
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${mins}min`;
  return `${mins} min`;
}

export function StatsPage({ sessions, character, token, onBack }) {
  const [serverStats, setServerStats] = useState(null);

  useEffect(() => {
    api.getStats(token).then(setServerStats).catch(() => {});
  }, [token]);

  const completed = sessions.filter((s) => s.status === "completed");
  const totalSeconds = completed.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0);
  const avgSeconds = completed.length ? Math.round(totalSeconds / completed.length) : 0;
  const longestSeconds = completed.length
    ? Math.max(...completed.map((s) => s.durationSeconds ?? 0))
    : 0;

  const xpTotal = serverStats?.xpTotal ?? character?.xpTotal ?? 0;

  // Zone chart data
  const zoneStatsMap = {};
  completed.forEach((s) => {
    if (!s.zone) return;
    if (!zoneStatsMap[s.zoneId]) {
      zoneStatsMap[s.zoneId] = { zone: s.zone, totalSeconds: 0, count: 0 };
    }
    zoneStatsMap[s.zoneId].totalSeconds += s.durationSeconds ?? 0;
    zoneStatsMap[s.zoneId].count += 1;
  });
  const zoneStatsList = Object.values(zoneStatsMap).sort(
    (a, b) => b.totalSeconds - a.totalSeconds,
  );
  const maxZoneSeconds = Math.max(...zoneStatsList.map((z) => z.totalSeconds), 1);
  const favoriteZone = serverStats?.favoriteZone ?? zoneStatsList[0]?.zone ?? null;

  return (
    <main className="stats-shell">
      <div className="stats-inner">
        <header className="stats-header">
          <button className="hud-btn" type="button" onClick={onBack}>
            ← Retour
          </button>
          <h2>Chroniques</h2>
          <span className="hud-level">
            {character.name} · Niv. {character.level}
          </span>
        </header>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Temps total exploré</span>
            <strong className="stat-value">{formatTime(totalSeconds)}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">XP total gagné</span>
            <strong className="stat-value">{xpTotal.toLocaleString("fr-FR")}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Zone préférée</span>
            <strong className="stat-value stat-value-sm">
              {favoriteZone ? favoriteZone.name : "—"}
            </strong>
            {favoriteZone && zoneStatsList[0] && (
              <span className="stat-sub">{zoneStatsList[0].count} expédition{zoneStatsList[0].count > 1 ? "s" : ""}</span>
            )}
          </div>
          <div className="stat-card">
            <span className="stat-label">Expeditions réussies</span>
            <strong className="stat-value">{completed.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Durée moyenne</span>
            <strong className="stat-value">{formatTime(avgSeconds)}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">La plus longue</span>
            <strong className="stat-value">{formatTime(longestSeconds)}</strong>
          </div>
        </div>

        {zoneStatsList.length > 0 && (
          <section>
            <p className="stats-section-label">Temps par zone</p>
            <div className="zone-chart">
              {zoneStatsList.map(({ zone, totalSeconds: zs }) => {
                const theme = zoneThemes[zone.id] ?? zoneThemes[1];
                const pct = Math.round((zs / maxZoneSeconds) * 100);
                return (
                  <div key={zone.id} className="zone-bar-row">
                    <span className="zone-bar-label">{zone.name}</span>
                    <div className="zone-bar-track">
                      <div
                        className="zone-bar-fill"
                        style={{ width: `${pct}%`, background: theme.accent }}
                      />
                    </div>
                    <span className="zone-bar-value">{formatTime(zs)}</span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <p className="stats-section-label">Historique</p>
          <div className="history-list">
            {sessions.length === 0 ? (
              <p className="stats-empty">Aucune expedition pour l'instant. Pars explorer !</p>
            ) : (
              sessions.map((session) => {
                const theme = zoneThemes[session.zone?.id] ?? zoneThemes[1];
                return (
                  <div key={session.id} className={`history-entry status-${session.status}`}>
                    <div className="history-zone-bar" style={{ background: theme.accent }} />
                    <div className="history-info">
                      <strong>{session.zone?.name ?? "Zone inconnue"}</strong>
                      <span>
                        {session.durationSeconds != null
                          ? formatTime(session.durationSeconds)
                          : "En cours"}
                      </span>
                    </div>
                    <span className="history-status">{session.status}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
