export function ZoneList({ zones, selectedZoneId, onSelect, disabled }) {
  return (
    <section className="card stack">
      <div className="section-heading">
        <p className="eyebrow">Zones</p>
        <h2>Choisis ton ambiance d'expedition</h2>
      </div>
      <div className="zone-grid">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            disabled={!zone.unlocked || disabled}
            className={selectedZoneId === zone.id ? "zone-card selected" : "zone-card"}
            onClick={() => onSelect(zone.id)}
            style={{ "--zone-accent": zone.accent }}
          >
            <div className="zone-card-top">
              <p>{zone.name}</p>
              <span>{zone.unlocked ? `Niv. ${zone.minLevel}+` : "Verrouillee"}</span>
            </div>
            <strong>{zone.xpPerMinute} XP/min</strong>
            <p>{zone.description}</p>
            <small>{zone.ambiance}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
