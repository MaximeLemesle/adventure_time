import { useState } from "react";
import { getSkinVisual, zoneThemes } from "../lib/gameWorld.js";

const forestBg = zoneThemes[1].image;

export function AuthScreen({ onLogin, onRegister, loading, error, onClearError }) {
  const [step, setStep] = useState("choice");
  const [accountData, setAccountData] = useState({ email: "", password: "" });
  const [characterName, setCharacterName] = useState("");

  const peasant = getSkinVisual(1);

  function goTo(nextStep) {
    onClearError();
    setStep(nextStep);
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    onLogin({ email: data.get("email"), password: data.get("password") });
  }

  function handleAccountNext(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    setAccountData({ email: data.get("email"), password: data.get("password") });
    goTo("character");
  }

  function handleRegisterSubmit(event) {
    event.preventDefault();
    if (!characterName.trim()) return;
    onRegister({
      playerName: characterName.trim(),
      email: accountData.email,
      password: accountData.password,
    });
  }

  return (
    <div className="onb-shell">
      <div className="onb-bg" style={{ backgroundImage: `url(${forestBg})` }} />
      <div className="onb-overlay" />

      {step === "choice" && (
        <div className="onb-center">
          <p className="onb-eyebrow">Adventure Time</p>
          <h1 className="onb-title">Le royaume t'attend.</h1>
          <p className="onb-subtitle">
            Transforme chaque session de travail en expedition.
          </p>
          <div className="onb-choice-btns">
            <button className="onb-primary" type="button" onClick={() => goTo("account")}>
              Creer mon aventurier
            </button>
            <button className="onb-ghost" type="button" onClick={() => goTo("login")}>
              Se connecter
            </button>
          </div>
        </div>
      )}

      {step === "login" && (
        <div className="onb-card">
          <button className="onb-back" type="button" onClick={() => goTo("choice")}>
            ← Retour
          </button>
          <div>
            <p className="onb-eyebrow">Connexion</p>
            <h2 className="onb-card-title">Bon retour, aventurier.</h2>
          </div>
          <form className="onb-form" onSubmit={handleLoginSubmit}>
            <label>
              Email
              <input type="email" name="email" placeholder="toi@exemple.com" required />
            </label>
            <label>
              Mot de passe
              <input type="password" name="password" placeholder="••••••••" required />
            </label>
            {error && <p className="onb-error">{error}</p>}
            <button className="onb-primary" disabled={loading} type="submit">
              {loading ? "Connexion..." : "Entrer dans le royaume"}
            </button>
          </form>
          <p className="onb-switch">
            Pas encore inscrit ?{" "}
            <button className="onb-link" type="button" onClick={() => goTo("account")}>
              Creer un compte
            </button>
          </p>
        </div>
      )}

      {step === "account" && (
        <div className="onb-card">
          <button className="onb-back" type="button" onClick={() => goTo("choice")}>
            ← Retour
          </button>
          <div>
            <p className="onb-eyebrow">Etape 1 / 2</p>
            <h2 className="onb-card-title">Creer un compte</h2>
          </div>
          <form className="onb-form" onSubmit={handleAccountNext}>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={accountData.email}
                onChange={(e) => setAccountData((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="toi@exemple.com"
                required
              />
            </label>
            <label>
              Mot de passe
              <input
                type="password"
                name="password"
                value={accountData.password}
                onChange={(e) => setAccountData((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </label>
            <button className="onb-primary" type="submit">
              Continuer →
            </button>
          </form>
          <p className="onb-switch">
            Deja inscrit ?{" "}
            <button className="onb-link" type="button" onClick={() => goTo("login")}>
              Se connecter
            </button>
          </p>
        </div>
      )}

      {step === "character" && (
        <div className="onb-character-layout">
          <div className="onb-portrait-area">
            <img className="onb-portrait" alt="Vagabond" src={peasant.image} />
          </div>
          <div className="onb-character-card">
            <button className="onb-back" type="button" onClick={() => goTo("account")}>
              ← Retour
            </button>
            <div>
              <p className="onb-eyebrow">Etape 2 / 2</p>
              <h2 className="onb-card-title">Qui es-tu, voyageur ?</h2>
            </div>
            <p className="onb-lore-text">
              Dans les terres du royaume de Valdrun, tu n'es qu'un humble paysan.
              Mais dans tes yeux brûle une flamme que les autres serfs n'ont pas :
              le désir de la couronne.
            </p>
            <form className="onb-form" onSubmit={handleRegisterSubmit}>
              <label>
                Nom d'aventurier
                <input
                  type="text"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="Aldren"
                  required
                  autoFocus
                />
              </label>
              {error && <p className="onb-error">{error}</p>}
              <button
                className="onb-primary"
                disabled={loading || !characterName.trim()}
                type="submit"
              >
                {loading ? "Creation..." : "Forger mon destin →"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
