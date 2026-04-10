export function TutorialOverlay({ onDismiss }) {
  return (
    <div className="tutorial-overlay" role="dialog" aria-modal="true">
      <div className="tutorial-bubble">
        <p className="tutorial-title">Bienvenue dans le royaume</p>
        <ul className="tutorial-hints">
          <li>Choisis une zone avec les flèches ← → ou les touches du clavier</li>
          <li>Lance une expédition et travaille — le temps passe, l'XP s'accumule</li>
          <li>Arrête quand tu as fini pour récupérer tes récompenses</li>
          <li>Consulte tes <strong>Chroniques</strong> pour suivre ta progression</li>
        </ul>
        <button className="onb-primary" type="button" onClick={onDismiss}>
          C'est compris, on part !
        </button>
      </div>
    </div>
  );
}
