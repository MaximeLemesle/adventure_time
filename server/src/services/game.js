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

export function computeSessionOutcome({ session, zone, character, endedAt }) {
  const durationSeconds = Math.max(
    0,
    Math.round((endedAt.getTime() - new Date(session.startedAt).getTime()) / 1000),
  );
  const rewardedMinutes = Math.max(0, Math.round(durationSeconds / 60));
  const xpEarned =
    durationSeconds < MIN_SECONDS_FOR_REWARD ? 0 : Math.round(rewardedMinutes * zone.xpPerMinute);

  const report = buildExpeditionReport({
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

export function buildExpeditionReport({ zone, durationSeconds, xpEarned, characterName }) {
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
