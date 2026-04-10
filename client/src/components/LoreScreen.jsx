import { getSkinVisual, zoneThemes } from "../lib/gameWorld.js";

export function LoreScreen({ character, onComplete }) {
  const skin = getSkinVisual(character.level);
  const forestTheme = zoneThemes[1];

  return (
    <div
      className="lore-shell"
      style={{ "--zone-accent": forestTheme.accent, "--zone-fog": forestTheme.fog }}
    >
      <div className="lore-bg" style={{ backgroundImage: `url(${forestTheme.image})` }} />
      <div className="lore-overlay" />

      <div className="lore-content">
        <div className="lore-portrait-area">
          <img className="lore-portrait" alt={character.name} src={skin.image} />
        </div>

        <div className="lore-text-area">
          <p className="onb-eyebrow">L'histoire commence</p>
          <h2 className="lore-title">
            {character.name},<br />
            fils de paysan.
          </h2>

          <div className="lore-paragraphs">
            <p>
              Le royaume de Valdrun est vaste. Des forêts enchantées aux donjons les plus
              sombres, chaque territoire renferme des mystères et des épreuves.
            </p>
            <p>
              Tu n'as ni or ni épée. Mais tu as quelque chose de plus précieux :
              du <em>temps</em>. Chaque heure de labeur te forge, t'endurci,
              te rapproche du trône.
            </p>
            <p>
              Lance une <strong>expédition</strong>. Choisis ta zone. Travaille.
              Quand tu t'arrêtes, ton aventurier rentre avec de l'expérience.
              Monte en niveau. Débloque de nouvelles terres.
            </p>
            <p className="lore-cta-text">
              Le chemin du paysan au roi est long.<br />
              Il commence ici.
            </p>
          </div>

          <button className="onb-primary lore-btn" type="button" onClick={onComplete}>
            Partir à l'aventure →
          </button>
        </div>
      </div>
    </div>
  );
}
