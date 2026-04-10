import { getSkinVisual } from "../lib/gameWorld.js";

export function ExpeditionModal({ result, onClose }) {
  if (!result) {
    return null;
  }

  const skinVisual = getSkinVisual(result.character.level);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className={result.leveledUp ? "expedition-modal level-up" : "expedition-modal"}>
        {result.leveledUp ? (
          <>
            <div className="level-burst level-burst-a" />
            <div className="level-burst level-burst-b" />
            <div className="level-burst level-burst-c" />
          </>
        ) : null}

        {result.expedition.xpEarned > 0 && (
          <div className="xp-float" key={result.expedition.xpEarned}>
            +{result.expedition.xpEarned} XP
          </div>
        )}

        <div className="modal-copy">
          <p className="eyebrow">Rapport d'expedition</p>
          <h2>{result.expedition.summary}</h2>
          <div className="result-grid">
            <div className="result-stat">
              <span>XP gagnee</span>
              <strong>{result.expedition.xpEarned}</strong>
            </div>
            <div className="result-stat">
              <span>Niveau actuel</span>
              <strong>{result.character.level}</strong>
            </div>
            <div className="result-stat">
              <span>Apparence</span>
              <strong>{result.character.skin?.name ?? skinVisual.name}</strong>
            </div>
          </div>

          <ul className="report-list">
            {result.expedition.eventsLog.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          {result.leveledUp ? (
            <div className="level-banner">
              <img alt={skinVisual.name} src={skinVisual.image} />
              <div>
                <p className="eyebrow">Montee de niveau</p>
                <strong>Une nouvelle aura entoure l'aventurier.</strong>
                <p>
                  Le heros gagne en presence. Sa silhouette evolue et son prochain voyage
                  s'annonce plus grand.
                </p>
              </div>
            </div>
          ) : null}

          <button className="primary-button" type="button" onClick={onClose}>
            Revenir a la carte
          </button>
        </div>
      </div>
    </div>
  );
}
