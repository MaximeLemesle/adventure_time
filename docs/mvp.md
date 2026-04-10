# MVP retenu

## Positionnement

Adventure Time est un jeu web de productivite a l'esthetique fantasy minimaliste. Le joueur ne "joue" pas pendant sa session de travail : il lance une expedition, se concentre, puis coupe la session quand il a fini.

## Boucle coeur

1. Le joueur cree son compte avec `playerName`, `email`, `password`.
2. Il consulte les zones disponibles selon son niveau.
3. Il lance une session sur une zone.
4. Le temps reel s'ecoule.
5. Il coupe la session.
6. Le serveur calcule l'XP et genere un rapport semi narratif.
7. Le personnage progresse, debloque des zones et des skins.

## Regles MVP

- 1 session active maximum par joueur
- pas d'objets
- pas de stats secondaires
- pas de duree predefinie
- gain d'XP base sur la duree reelle et la zone
- zones debloquees uniquement par niveau
- skins debloques uniquement par niveau
- fermeture de l'onglet : la session est annulee si le client arrive a notifier le serveur

## Rationnel API

La nouvelle logique de session impose une route d'annulation :

- `PUT /api/sessions/:id/cancel`

Sans cette route, le serveur ne peut pas differencier une session encore active d'une session abandonnee parce que l'onglet a ete ferme.

## Persistance retenue

- PostgreSQL local pour le developpement
- Prisma comme couche d'acces aux donnees
- `prisma/schema.prisma` a la racine pour que `npx prisma studio` fonctionne directement

## Regles de calcul

- XP par minute selon la zone
- duree calculee cote serveur
- duree de reference en minutes avec un minimum de `1` minute logique
- formule MVP :

```txt
xp = round(minutes * zone.xpPerMinute)
```

- progression :

```txt
xpToNextLevel(level) = round(100 * 1.35^(level - 1))
```

## Zones MVP

| Zone | Niveau min | XP/min | Ambiance |
| --- | --- | --- | --- |
| Foret Enchantee | 1 | 8 | verte, apaisante, mystique |
| Grotte de Cristal | 2 | 11 | froide, minerale, lumineuse |
| Ruines Anciennes | 4 | 15 | sacree, poussiereuse, melancolique |
| Donjon des Ombres | 6 | 20 | severe, obscure, tendue |

## Skins MVP

| Skin | Niveau requis |
| --- | --- |
| Vagabond | 1 |
| Garde forestier | 3 |
| Veilleur runique | 6 |
| Chevalier dore | 10 |
