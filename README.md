# Adventure Time

Un outil de productivité déguisé en idle RPG médiéval-fantastique.

Lance un timer au début de ta session de travail et ton aventurier part explorer une zone. Quand tu arrêtes le timer, il revient avec de l'XP et des récompenses proportionnelles au temps travaillé.

---

## Stack

- `client`: React + Vite
- `server`: Node.js + Express
- `database`: PostgreSQL + Prisma

---

## Prérequis

- Node.js 18+
- PostgreSQL (base de données locale)

---

## Lancer le projet

1. Installer les dependances :

```bash
npm install
npm --workspace client install
npm --workspace server install
```

2. Demarrer PostgreSQL local :

```bash
npm run db:start
```

3. Creer le schema et injecter les donnees de base :

```bash
npm run prisma:push
npm run prisma:seed
```

4. Demarrer le back :

```bash
npm run dev:server
```

5. Dans un autre terminal, demarrer le front :

```bash
npm run dev:client
```

---

## Fonctionnalité IA — Ollama

Les rapports d'expédition sont générés par un modèle de langage local (Mistral via Ollama). **C'est optionnel** : si Ollama n'est pas démarré, le jeu fonctionne normalement avec un template de fallback.

### Installation (macOS)

```bash
brew install ollama
```

### Démarrage et téléchargement du modèle

```bash
ollama serve          # démarre le serveur sur localhost:11434
ollama pull mistral   # télécharge le modèle (~4 Go, une seule fois)
```

### Vérifier qu'Ollama est actif

```bash
# Le serveur doit répondre
curl http://localhost:11434

# Test de génération (doit retourner du texte)
curl http://localhost:11434/api/generate \
  -d '{"model":"mistral","prompt":"Dis bonjour","stream":false}'
```

### Vérifier qu'Ollama est utilisé par le jeu

Après avoir terminé une session, regarde la console du serveur (`npm run dev:server`) :

```
# IA utilisée ✅
[Ollama] Rapport généré par IA pour Aldric dans Les Hautes Terres

# IA indisponible, fallback template ⚠️
[Ollama] Indisponible, utilisation du template de fallback : fetch failed
```

La réponse de `PUT /api/sessions/:id/end` contient aussi `expedition.generatedByAI: true/false`.

### Variables d'environnement

| Variable | Valeur par défaut | Description |
|---|---|---|
| `OLLAMA_URL` | `http://localhost:11434` | URL du serveur Ollama |
| `OLLAMA_MODEL` | `mistral` | Modèle à utiliser |

---

## Prisma Studio

Depuis la racine du projet :

```bash
npx prisma studio
```

---

## Donnees seed

Le seed cree :

- les 4 zones du MVP
- les skins du MVP

### Comptes de test

| Email                 | Mot de passe  | Niveau |
| --------------------- | ------------- | ------ |
| `alice@adventure.com` | `password123` | 1      |
| `bob@adventure.com`   | `password123` | 5      |

---

## API MVP

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/character`
- `PUT /api/character`
- `GET /api/zones`
- `GET /api/zones/:id`
- `GET /api/skins`
- `POST /api/sessions/start`
- `PUT /api/sessions/:id/end`
- `PUT /api/sessions/:id/cancel`
- `GET /api/sessions`
- `GET /api/sessions/:id`
- `GET /api/expeditions/:sessionId`
- `PUT /api/sessions/:id/cancel`

---

## Regles de gameplay retenues

- 1 seule session active par joueur
- aucune duree predefinie
- la session se termine manuellement
- fermeture de l'onglet : tentative d'annulation cote client
- recompenses MVP : XP uniquement
- progression : niveau + skins debloques par niveau
- zones debloquees uniquement par niveau
- rapport d'expedition semi narratif
