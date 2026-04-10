const MIN_SECONDS_FOR_REWARD = 60;

export function xpToNextLevel(level) {
  return Math.round(100 * Math.pow(1.35, level - 1));
}

export function getUnlockedZones(level, zones) {
  return zones.map((zone) => ({
    ...zone,
    unlocked: level >= zone.minLevel,
  }));
}

export function getUnlockedSkins(level, skins) {
  return skins.map((skin) => ({
    ...skin,
    unlocked: level >= skin.levelRequired,
  }));
}

export function getSkinForLevel(level, skins) {
  return skins
    .filter((skin) => skin.levelRequired <= level)
    .sort((left, right) => right.levelRequired - left.levelRequired)[0];
}

export function applyXp(character, earnedXp, skins) {
  character.xp += earnedXp;
  let leveledUp = false;

  while (character.xp >= character.xpToNextLevel) {
    character.xp -= character.xpToNextLevel;
    character.level += 1;
    character.xpToNextLevel = xpToNextLevel(character.level);
    leveledUp = true;
  }

  const bestSkin = getSkinForLevel(character.level, skins);

  if (bestSkin) {
    character.skinId = bestSkin.id;
  }

  return { character, leveledUp, equippedSkin: bestSkin ?? null };
}

export async function computeSessionOutcome({ session, zone, character, endedAt }) {
  const durationSeconds = Math.max(
    0,
    Math.round((endedAt.getTime() - new Date(session.startedAt).getTime()) / 1000),
  );
  const rewardedMinutes = Math.max(0, Math.round(durationSeconds / 60));
  const xpEarned =
    durationSeconds < MIN_SECONDS_FOR_REWARD ? 0 : Math.round(rewardedMinutes * zone.xpPerMinute);

  const report = await buildExpeditionReport({
    zone,
    durationSeconds,
    xpEarned,
    characterName: character.name,
  });

  return {
    durationSeconds,
    xpEarned,
    report,
  };
}

export async function buildExpeditionReport({ zone, durationSeconds, xpEarned, characterName }) {
  try {
    const report = await buildExpeditionReportWithAI({ zone, durationSeconds, xpEarned, characterName });
    console.log("[Ollama] Rapport généré par IA pour", characterName, "dans", zone.name);
    return { ...report, generatedByAI: true };
  } catch (err) {
    console.warn("[Ollama] Indisponible, utilisation du template de fallback :", err.message);
    return { ...buildExpeditionReportTemplate({ zone, durationSeconds, xpEarned, characterName }), generatedByAI: false };
  }
}

async function buildExpeditionReportWithAI({ zone, durationSeconds, xpEarned, characterName }) {
  const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL || "mistral";
  const minutes = Math.max(1, Math.round(durationSeconds / 60));

  const prompt = `Tu es le narrateur d'un jeu de rôle médiéval-fantastique.
Un aventurier nommé ${characterName} vient de rentrer d'une expédition dans la zone "${zone.name}" (${zone.ambiance}).
La session a duré ${minutes} minute${minutes > 1 ? "s" : ""}. Il a gagné ${xpEarned} XP.

Génère un rapport d'expédition immersif en JSON avec ce format exact :
{
  "summary": "Une phrase résumant le retour du héros (max 120 caractères)",
  "events": [
    "Événement 1 : entrée dans la zone",
    "Événement 2 : déroulement de l'expédition",
    "Événement 3 : bilan au retour"
  ]
}

Réponds uniquement avec le JSON, sans texte supplémentaire.`;

  const response = await fetch(`${ollamaUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, stream: false }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Ollama a répondu avec le statut ${response.status}`);
  }

  const data = await response.json();
  const raw = data.response?.trim();

  if (!raw) {
    throw new Error("Réponse vide reçue d'Ollama");
  }

  // Extraction robuste du JSON même si le modèle ajoute du texte autour
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Aucun JSON valide trouvé dans la réponse d'Ollama");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!parsed.summary || !Array.isArray(parsed.events) || parsed.events.length === 0) {
    throw new Error("Structure JSON invalide reçue d'Ollama");
  }

  return { summary: parsed.summary, events: parsed.events };
}

function buildExpeditionReportTemplate({ zone, durationSeconds, xpEarned, characterName }) {
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  const pacing =
    minutes < 15
      ? "courte mais concentree"
      : minutes < 45
        ? "stable et reguliere"
        : "longue, profonde et tenace";

  const summary =
    xpEarned > 0
      ? `${characterName} revient de ${zone.name} avec ${xpEarned} XP apres une expedition ${pacing}.`
      : `${characterName} rentre trop tot de ${zone.name} pour en tirer une veritable experience.`;

  const events = [
    `${characterName} entre dans ${zone.name}, ou regnent ${zone.ambiance}.`,
    `L'expedition dure environ ${minutes} minute${minutes > 1 ? "s" : ""}, sur un rythme ${pacing}.`,
    xpEarned > 0
      ? `Au retour, l'aventurier transforme cette constance en ${xpEarned} points d'experience.`
      : "La sortie etait trop breve : aucun gain d'experience n'est accorde.",
  ];

  return { summary, events };
}
