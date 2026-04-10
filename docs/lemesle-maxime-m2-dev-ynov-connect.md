# Document de Cadrage — Adventure Time

**Lien vers le repo :**
https://github.com/MaximeLemesle/adventure_time

---

## 1. Brief Projet

### 1.1 Présentation générale

**Nom du projet :** Adventure Time

**Description :**
Adventure Time est une application web gamifiée de suivi du temps de travail. L'utilisateur incarne un aventurier dans un univers médiéval-fantastique : lancer une session de travail revient à partir en expédition dans une zone du monde. À son retour (fin de session), il reçoit un rapport généré par une IA locale et des points d'expérience (XP) qui font progresser son personnage de niveau en niveau.

**Problème résolu :**
Les outils de suivi du temps (Toggl, Clockify, etc.) sont fonctionnels mais froids et démotivants. Adventure Time transforme chaque session de travail en événement, en exploitant la mécanique de progression RPG pour encourager la régularité et la durée des sessions.

**Public cible :**
Étudiants et freelance cherchant à rendre leur routine de travail plus engageante.

### 1.2 Arborescence

```bash
Adventure Time
│
├── /                                  (Onboarding)
│   └── Écran de connexion             → Se connecter / Créer un compte
│       └── Formulaire de connexion    → Email + Mot de passe
│       └── Formulaire d'inscription   → Email + Mot de passe (étape 1)
│           └── Création du personnage → Nom de l'aventurier (étape 2)
│           └── Écran Lore             → Narration d'introduction (étape 3)
│
├── /game                              (Accueil)
│   ├── Vue principale                 → Nom, niveau, barre XP
│   ├── Choix de la zone
│   │   └── Information sur la zone    → Nom, biome, XP/min, expéditions passées
│   └── Bouton "Partir en expédition"  → Démarre une session
│       └── [Session active]
│       └── Information sur la session → Durée, XP, bouton "terminer"
│
└── /stats                             (Statistiques)
    ├── Grille de statistiques         → Temps total, XP, nb de sessions
    ├── Graphique par zone             → Temps par zone
    └── Historique                     → Liste des sessions
```

### 1.3 Wireframes

**Page d’atterrissage**

![onboarding.png](attachment:55882680-1a8e-49e3-81ba-638608d5eb64:onboarding.png)

**Page d’accueil**

![accueil.png](attachment:76199af8-6e67-400a-81fd-9652f3ece8ac:accueil.png)

**Page d’accueil - Session active**

![accueil - session.png](attachment:6a8cbda4-9ab1-4858-bdb5-1c61ba371277:accueil_-_session.png)

**Page statistiques**

![statistiques.png](attachment:049ed334-b717-4c2b-b973-9e797196611a:statistiques.png)

### 1.4 Liste des fonctionnalités

| Priorité     | Fonctionnalité                             | Description courte                                                                                                                                     |
| ------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Must have    | Inscription / connexion                    | L'utilisateur peut créer un compte et se connecter.                                                                                                    |
| Must have    | Création d’un personnage                   | Choix du nom de l'aventurier lors de l'inscription.                                                                                                    |
| Must have    | Démarrer / terminer une session de travail | Un bouton permet de lancer une session avec un timer. Le même bouton permet de finir la session, de calculer la durée et d’attribuer l’xp en fonction. |
| Must have    | Système d’xp et de niveau                  | Chaque minute travaillée rapporte des XP. Plus les niveaux montent plus il est compliqué de progresser.                                                |
| Must have    | Rapport d'expédition généré par IA         | À la fin de chaque session, le narrateur (IA) génère un récit unique basé sur la zone, la durée et le personnage.                                      |
| Should have  | Onboarding avec explication du lore        | Flux multi-étapes post-inscription : création du compte → nom du personnage → écran narratif présentant l'univers médiéval                             |
| Should have  | Page de statistiques                       | Tableau de bord affichant le temps total, l’XP cumulé, la zone préférée, les sessions réussies, et le graphique de temps par zone.                     |
| Should have  | Timer en temps réel pendant la session     | Compteur mis à jour chaque seconde côté client, affichant la durée écoulée en cours d'expédition.                                                      |
| Nice to have | Compteur de sessions par zone              | Nombre d'expéditions déjà effectuées dans la zone sélectionnée.                                                                                        |
| Nice to have | Effets sonores                             | Mélodie ascendante au départ et descendante au retour, générée via Web Audio API.                                                                      |
| Nice to have | Zone suivante verrouillée affichée         | Indication du niveau requis pour débloquer la prochaine zone inaccessible, visible sous les informations de zone.                                      |
| Nice to have | Système de skins débloqués par niveau      | L'apparence du personnage évolue automatiquement à certains paliers de niveau.                                                                         |

## **2. Modélisation de la base de données**

### **2.1** MCD — Modèle Conceptuel de Données

![image.png](attachment:e857d5ca-ac34-4cb8-8fb5-2b4ffcad8cbc:image.png)

### **2.2** MLD — Modèle Logique de Données

user(id_user, username, email, password_hash, created_at)

character(id_character, name, level, xp, xp_to_next_level, ~~strength~~, ~~agility~~, ~~intelligence~~, created_at, #skin_id, #user_id)

session(id_session, started_at, ended_at, duration_minutes, status, created_at, #user_id, #zone_id)

zone(id_zone, name, description, type, min_level, xp_base_per_min, difficulty)

expedition(id_expedition, xp_earned, events_log, completed_at, #session_id)

skin(id_skin, name, description, level_required, image_url)

### **2.3** MPD — Modèle Physique de Données

```sql
CREATE TYPE session_status AS ENUM ('active', 'completed', 'cancelled');
CREATE TYPE difficulty AS ENUM ('facile', 'moyen', 'difficile');

CREATE TABLE skin (
    id_skin        SERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    description    TEXT NOT NULL,
    level_required INTEGER NOT NULL DEFAULT 1,
    image_key      VARCHAR(255)
);

CREATE TABLE "user" (
    id_user       SERIAL PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE character (
    id_character    SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    level           INTEGER NOT NULL DEFAULT 1,
    xp              INTEGER NOT NULL DEFAULT 0,
    xp_total        INTEGER NOT NULL DEFAULT 0,
    xp_to_next_level INTEGER NOT NULL DEFAULT 100,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    user_id         INTEGER NOT NULL UNIQUE REFERENCES "user"(id_user),
    skin_id         INTEGER REFERENCES skin(id_skin)
);

CREATE TABLE zone (
    id_zone       SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    slug          VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT NOT NULL,
    ambiance      TEXT NOT NULL,
    accent        VARCHAR(20) NOT NULL,
    min_level     INTEGER NOT NULL DEFAULT 1,
    xp_per_minute INTEGER NOT NULL,
    difficulty    difficulty NOT NULL
);

CREATE TABLE session (
    id_session       SERIAL PRIMARY KEY,
    started_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    ended_at         TIMESTAMP,
    duration_seconds INTEGER,
    status           session_status NOT NULL DEFAULT 'active',
    created_at       TIMESTAMP NOT NULL DEFAULT NOW(),
    user_id          INTEGER NOT NULL REFERENCES "user"(id_user),
    zone_id          INTEGER NOT NULL REFERENCES zone(id_zone)
);

CREATE TABLE expedition (
    id_expedition SERIAL PRIMARY KEY,
    xp_earned     INTEGER NOT NULL DEFAULT 0,
    summary       TEXT NOT NULL,
    events_log    JSONB NOT NULL,
    completed_at  TIMESTAMP NOT NULL,
    session_id    INTEGER NOT NULL UNIQUE REFERENCES session(id_session)
);
```

## 3. Définition de la Stack Technique

### 3.1 Frontend

| Élément   | Choix                        | Justification                                                         |
| --------- | ---------------------------- | --------------------------------------------------------------------- |
| Framework | React                        | Interface réactive avec gestion d'état (timer, sessions).             |
| Langage   | JavaScript                   | Même langage que le backend, pas besoin de TypeScript pour ce projet. |
| UI / CSS  | CSS natif                    | Liberté totale pour les animations et le style.                       |
| Routage   | Aucun (logique dans App.jsx) | Seulement 3 vues, pas besoin de React Router.                         |
| Bundler   | Vite                         | Plus rapide que Create React App, rechargement instantané en dev.     |

### 3.2 Backend

| Élément             | Choix                            | Justification                                                               |
| ------------------- | -------------------------------- | --------------------------------------------------------------------------- |
| Runtime / Framework | Node.js 20 + Express 4           | Full-stack JavaScript, Express est cohérent pour la taille du projet.       |
| Langage             | JavaScript                       | Même syntaxe import/export que le front, cohérence du code.                 |
| Authentification    | JWT                              | Stateless, pas de session serveur à gérer. Token vérifié par un middleware. |
| ORM                 | Prisma 6                         | Schéma déclaratif, migrations automatiques, client typé généré.             |
| Architecture API    | REST (routes dans index.js)      | Projet simple, toutes les routes lisibles dans un seul fichier.             |
| Logique métier      | Service isolé (services/game.js) | Formules de jeu séparées du serveur HTTP, plus facile à tester.             |

### 3.3 Base de données

| Élément     | Choix            | Justification                                                                           |
| ----------- | ---------------- | --------------------------------------------------------------------------------------- |
| SGBD        | PostgreSQL 15    | Adapté pour les données relationnelles typées, support JSON pour les logs d'expédition. |
| ORM         | Prisma 6         | Migrations automatiques, schéma versionné, évite d'écrire du SQL brut.                  |
| Hébergement | PostgreSQL local | Instance isolée, ne pollue pas le système. Lancement via `npm run db:start`.            |

### 3.4 Outils & infrastructure

| Élément           | Choix        | Justification                                                     |
| ----------------- | ------------ | ----------------------------------------------------------------- |
| Versioning        | Git + GitHub | Standard, historique des modifications, intégration avec Vercel.  |
| Déploiement       | Vercel       | Déploiement automatique à chaque push, CDN mondial pour le front. |
| Gestion de projet | Notion       | Notion pour la doc et la liste de tâches.                         |

## 4. Fonctionnalité IA

### 4.1 Description de la fonctionnalité

**Quelle est la fonctionnalité ?**
Génération des rapports d'expédition par IA de façon narrative. Au lieu d'assembler des phrases prédéfinies, le jeu utilise un modèle de langage pour écrire un récit unique à chaque fin de session.

**Quel problème résout-elle ?**
Sans IA, les rapports sont répétitifs : les mêmes phrases reviennent après quelques sessions, ce qui casse l'immersion. Avec l'IA, chaque rapport est différent et adapté au contexte (personnage, zone, durée, XP).

**Quand intervient-elle ?**
À la fin de chaque session de travail, quand le joueur clique sur "Terminer l'expédition". Le rapport généré s'affiche sur l'écran de résultats.

### 4.2 Choix technique

**Modèle utilisé :** Mistral 7B via Ollama

**Pourquoi ce choix ?**

- Fonctionne en local, pas besoin de clé API ni d'abonnement
- Léger (~4 Go), tourne sur un ordinateur standard
- Bon en génération de texte en français
- Réponse en 2 à 4 secondes

**Intégration dans l'architecture :**
L'IA est appelée côté backend uniquement, dans la fonction `buildExpeditionReport()` du fichier `server/src/services/game.js`. Elle est déclenchée lors de la clôture d'une session.

**Flux :**

1. Le client appelle `PUT /api/sessions/:id/end`
2. Le serveur calcule la durée et l'XP gagnée
3. Le serveur envoie un prompt à Ollama (`POST http://localhost:11434/api/generate`)
4. Ollama retourne un JSON avec le récit
5. Le serveur sauvegarde le tout en base et renvoie la réponse au client

**Données envoyées en entrée** :

- Nom du personnage
- Nom et ambiance de la zone
- Durée de la session en minutes
- XP gagnée

**Données récupérées en sortie** :

- `summary` : une phrase de résumé (max 120 caractères)
- `events` : un tableau de 3 événements narratifs

**Gestion de l'échec :**
Si Ollama est indisponible (timeout, erreur réseau), le système bascule automatiquement sur le générateur de template existant. La session n'est jamais bloquée par l'IA.
