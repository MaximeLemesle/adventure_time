import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import { prisma } from "./lib/prisma.js";
import { authMiddleware, signToken } from "./middleware/auth.js";
import {
  applyXp,
  computeSessionOutcome,
  getUnlockedSkins,
  getUnlockedZones,
  xpToNextLevel,
} from "./services/game.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/register", async (req, res) => {
  const { playerName, email, password } = req.body ?? {};

  if (!playerName || !email || !password) {
    return res.status(400).json({ message: "playerName, email et password sont requis." });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedPlayerName = String(playerName).trim();

  if (!normalizedPlayerName) {
    return res.status(400).json({ message: "Le nom d'aventurier est requis." });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    return res.status(400).json({ message: "Cet email est deja utilise." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const defaultSkin = await prisma.skin.findFirst({
    where: { levelRequired: 1 },
    orderBy: { levelRequired: "asc" },
  });

  const user = await prisma.user.create({
    data: {
      username: normalizedPlayerName,
      email: normalizedEmail,
      passwordHash,
      character: {
        create: {
          name: normalizedPlayerName,
          level: 1,
          xp: 0,
          xpToNextLevel: xpToNextLevel(1),
          skinId: defaultSkin?.id ?? null,
        },
      },
    },
    include: {
      character: {
        include: { skin: true },
      },
    },
  });

  const token = signToken(user);

  return res.status(201).json({
    token,
    user: serializeUser(user),
    character: user.character,
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: "email et password sont requis." });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      character: {
        include: { skin: true },
      },
    },
  });

  if (!user) {
    return res.status(401).json({ message: "Identifiants invalides." });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return res.status(401).json({ message: "Identifiants invalides." });
  }

  const token = signToken(user);

  return res.json({
    token,
    user: serializeUser(user),
    character: user.character,
  });
});

app.use("/api", authMiddleware);

app.get("/api/character", async (req, res) => {
  const character = await prisma.character.findUnique({
    where: { userId: req.auth.sub },
    include: { skin: true },
  });

  if (!character) {
    return res.status(404).json({ message: "Personnage introuvable." });
  }

  return res.json(character);
});

app.put("/api/character", async (req, res) => {
  const character = await prisma.character.findUnique({
    where: { userId: req.auth.sub },
  });

  if (!character) {
    return res.status(404).json({ message: "Personnage introuvable." });
  }

  const { skinId } = req.body ?? {};

  if (typeof skinId !== "number") {
    return res.status(400).json({ message: "skinId est requis." });
  }

  const skin = await prisma.skin.findUnique({
    where: { id: skinId },
  });

  if (!skin) {
    return res.status(404).json({ message: "Skin introuvable." });
  }

  if (character.level < skin.levelRequired) {
    return res.status(400).json({ message: "Skin non debloque." });
  }

  const updatedCharacter = await prisma.character.update({
    where: { id: character.id },
    data: { skinId: skin.id },
    include: { skin: true },
  });

  return res.json(updatedCharacter);
});

app.get("/api/zones", async (req, res) => {
  const [character, zones] = await Promise.all([
    prisma.character.findUnique({ where: { userId: req.auth.sub } }),
    prisma.zone.findMany({ orderBy: { minLevel: "asc" } }),
  ]);

  if (!character) {
    return res.status(404).json({ message: "Personnage introuvable." });
  }

  return res.json(getUnlockedZones(character.level, zones));
});

app.get("/api/zones/:id", async (req, res) => {
  const zone = await prisma.zone.findUnique({
    where: { id: Number(req.params.id) },
  });

  if (!zone) {
    return res.status(404).json({ message: "Zone introuvable." });
  }

  return res.json(zone);
});

app.get("/api/skins", async (req, res) => {
  const [character, skins] = await Promise.all([
    prisma.character.findUnique({ where: { userId: req.auth.sub } }),
    prisma.skin.findMany({ orderBy: { levelRequired: "asc" } }),
  ]);

  if (!character) {
    return res.status(404).json({ message: "Personnage introuvable." });
  }

  return res.json(getUnlockedSkins(character.level, skins));
});

app.post("/api/sessions/start", async (req, res) => {
  const userId = req.auth.sub;
  const activeSession = await prisma.session.findFirst({
    where: {
      userId,
      status: "active",
    },
  });

  if (activeSession) {
    return res.status(400).json({ message: "Une session est deja active." });
  }

  const zoneId = Number(req.body?.zoneId);
  const [zone, character] = await Promise.all([
    prisma.zone.findUnique({ where: { id: zoneId } }),
    prisma.character.findUnique({ where: { userId } }),
  ]);

  if (!zone || !character) {
    return res.status(404).json({ message: "Zone ou personnage introuvable." });
  }

  if (character.level < zone.minLevel) {
    return res.status(400).json({ message: "Zone non debloquee pour ce niveau." });
  }

  const session = await prisma.session.create({
    data: {
      userId,
      zoneId: zone.id,
    },
    include: { zone: true },
  });

  return res.status(201).json(session);
});

app.put("/api/sessions/:id/end", async (req, res) => {
  const session = await prisma.session.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      zone: true,
      user: {
        include: {
          character: true,
        },
      },
    },
  });

  if (!session || session.userId !== req.auth.sub) {
    return res.status(404).json({ message: "Session introuvable." });
  }

  if (session.status !== "active") {
    return res.status(400).json({ message: "Cette session ne peut plus etre terminee." });
  }

  const character = session.user.character;
  const endedAt = new Date();

  if (!session.zone || !character) {
    return res.status(404).json({ message: "Donnees de session invalides." });
  }

  const skins = await prisma.skin.findMany({
    orderBy: { levelRequired: "asc" },
  });

  const outcome = await computeSessionOutcome({
    session,
    zone: session.zone,
    character,
    endedAt,
  });

  const progression = applyXp(
    {
      level: character.level,
      xp: character.xp,
      xpToNextLevel: character.xpToNextLevel,
      skinId: character.skinId,
    },
    outcome.xpEarned,
    skins,
  );

  const result = await prisma.$transaction(async (tx) => {
    const updatedSession = await tx.session.update({
      where: { id: session.id },
      data: {
        status: "completed",
        endedAt,
        durationSeconds: outcome.durationSeconds,
      },
      include: { zone: true },
    });

    const updatedCharacter = await tx.character.update({
      where: { id: character.id },
      data: {
        level: progression.character.level,
        xp: progression.character.xp,
        xpToNextLevel: progression.character.xpToNextLevel,
        skinId: progression.character.skinId,
        xpTotal: { increment: outcome.xpEarned },
      },
      include: { skin: true },
    });

    const expedition = await tx.expedition.create({
      data: {
        xpEarned: outcome.xpEarned,
        summary: outcome.report.summary,
        eventsLog: outcome.report.events,
        completedAt: endedAt,
        sessionId: session.id,
      },
    });

    return {
      session: updatedSession,
      character: updatedCharacter,
      expedition,
    };
  });

  return res.json({
    session: result.session,
    expedition: result.expedition,
    character: result.character,
    leveledUp: progression.leveledUp,
  });
});

app.put("/api/sessions/:id/cancel", async (req, res) => {
  const session = await prisma.session.findUnique({
    where: { id: Number(req.params.id) },
    include: { zone: true },
  });

  if (!session || session.userId !== req.auth.sub) {
    return res.status(404).json({ message: "Session introuvable." });
  }

  if (session.status !== "active") {
    return res.status(400).json({ message: "Cette session ne peut plus etre annulee." });
  }

  const endedAt = new Date();
  const durationSeconds = Math.max(
    0,
    Math.round((endedAt.getTime() - new Date(session.startedAt).getTime()) / 1000),
  );

  const updatedSession = await prisma.session.update({
    where: { id: session.id },
    data: {
      status: "cancelled",
      endedAt,
      durationSeconds,
    },
    include: { zone: true },
  });

  return res.json({
    session: updatedSession,
  });
});

app.get("/api/sessions", async (req, res) => {
  const sessions = await prisma.session.findMany({
    where: { userId: req.auth.sub },
    include: { zone: true },
    orderBy: { createdAt: "desc" },
  });

  return res.json(sessions);
});

app.get("/api/sessions/:id", async (req, res) => {
  const session = await prisma.session.findUnique({
    where: { id: Number(req.params.id) },
    include: { zone: true },
  });

  if (!session || session.userId !== req.auth.sub) {
    return res.status(404).json({ message: "Session introuvable." });
  }

  return res.json(session);
});

app.get("/api/expeditions/:sessionId", async (req, res) => {
  const sessionId = Number(req.params.sessionId);
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!session || session.userId !== req.auth.sub) {
    return res.status(404).json({ message: "Session introuvable." });
  }

  const expedition = await prisma.expedition.findUnique({
    where: { sessionId },
  });

  if (!expedition) {
    return res.status(404).json({ message: "Expedition introuvable." });
  }

  return res.json(expedition);
});

app.get("/api/stats", async (req, res) => {
  const userId = req.auth.sub;

  const [character, sessions] = await Promise.all([
    prisma.character.findUnique({ where: { userId } }),
    prisma.session.findMany({
      where: { userId },
      include: { zone: true },
    }),
  ]);

  if (!character) {
    return res.status(404).json({ message: "Personnage introuvable." });
  }

  const completed = sessions.filter((s) => s.status === "completed");
  const totalSeconds = completed.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0);

  const zoneCountMap = {};
  completed.forEach((s) => {
    if (!s.zone) return;
    if (!zoneCountMap[s.zoneId]) zoneCountMap[s.zoneId] = { zone: s.zone, count: 0 };
    zoneCountMap[s.zoneId].count += 1;
  });

  const favoriteEntry =
    Object.values(zoneCountMap).sort((a, b) => b.count - a.count)[0] ?? null;

  return res.json({
    totalSessions: sessions.length,
    completedSessions: completed.length,
    totalSeconds,
    xpTotal: character.xpTotal,
    favoriteZone: favoriteEntry
      ? { ...favoriteEntry.zone, count: favoriteEntry.count }
      : null,
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  return res.status(500).json({ message: "Erreur serveur." });
});

app.listen(PORT, () => {
  console.log(`Adventure Time API listening on http://localhost:${PORT}`);
});

function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  };
}
