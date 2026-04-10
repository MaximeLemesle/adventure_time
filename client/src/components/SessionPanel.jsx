function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function SessionPanel({
  activeSession,
  zones,
  selectedZoneId,
  elapsedSeconds,
  onStart,
  onStop,
  loading,
}) {
  const zone = zones.find((entry) => entry.id === (activeSession?.zone?.id ?? selectedZoneId));

  return (
    <section className="card stack session-panel">
      <div className="section-heading">
        <p className="eyebrow">Session</p>
        <h2>Une expedition libre, coupee quand tu veux</h2>
      </div>

      <div className="session-ring">
        <span>{formatDuration(elapsedSeconds)}</span>
        <small>{activeSession ? "En cours" : "Au repos"}</small>
      </div>

      <div className="session-copy">
        <p>
          {zone
            ? `Zone cible : ${zone.name}. Base de gain : ${zone.xpPerMinute} XP/minute.`
            : "Choisis une zone pour preparer une expedition."}
        </p>
        <p className="muted">
          Les sessions de moins d'une minute sont comptabilisees mais ne donnent pas d'XP.
        </p>
      </div>

      <div className="actions">
        {activeSession ? (
          <button className="primary" onClick={onStop} disabled={loading} type="button">
            {loading ? "Cloture..." : "Terminer la session"}
          </button>
        ) : (
          <button
            className="primary"
            onClick={onStart}
            disabled={loading || !selectedZoneId}
            type="button"
          >
            {loading ? "Depart..." : "Lancer l'expedition"}
          </button>
        )}
      </div>
    </section>
  );
}
