import { useState } from "react";

const initialRegister = {
  playerName: "",
  email: "",
  password: "",
};

const initialLogin = {
  email: "",
  password: "",
};

export function AuthPanel({ mode, onModeChange, onSubmit, loading, error }) {
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [loginForm, setLoginForm] = useState(initialLogin);

  const isRegister = mode === "register";

  function handleRegister(event) {
    event.preventDefault();
    onSubmit(registerForm);
  }

  function handleLogin(event) {
    event.preventDefault();
    onSubmit(loginForm);
  }

  return (
    <section className="auth-panel">
      <div className="auth-copy">
        <p className="eyebrow">Adventure Time</p>
        <h1>Transforme ton temps de travail en expedition.</h1>
        <p className="lead">
          Un RPG de productivite sobre : tu choisis une zone, tu travailles, ton aventurier
          progresse.
        </p>
        <div className="auth-toggle">
          <button
            className={!isRegister ? "ghost selected" : "ghost"}
            type="button"
            onClick={() => onModeChange("login")}
          >
            Connexion
          </button>
          <button
            className={isRegister ? "ghost selected" : "ghost"}
            type="button"
            onClick={() => onModeChange("register")}
          >
            Inscription
          </button>
        </div>
      </div>

      <div className="card auth-card">
        {isRegister ? (
          <form className="form" onSubmit={handleRegister}>
            <label>
              Nom d'aventurier
              <input
                value={registerForm.playerName}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, playerName: event.target.value }))
                }
                placeholder="Aldren"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="toi@exemple.com"
              />
            </label>
            <label>
              Mot de passe
              <input
                type="password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="********"
              />
            </label>
            <button className="primary" disabled={loading} type="submit">
              {loading ? "Creation..." : "Creer mon aventurier"}
            </button>
          </form>
        ) : (
          <form className="form" onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, email: event.target.value }))
                }
                placeholder="toi@exemple.com"
              />
            </label>
            <label>
              Mot de passe
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, password: event.target.value }))
                }
                placeholder="********"
              />
            </label>
            <button className="primary" disabled={loading} type="submit">
              {loading ? "Connexion..." : "Entrer dans le royaume"}
            </button>
          </form>
        )}

        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </section>
  );
}
