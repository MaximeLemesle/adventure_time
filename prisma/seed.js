import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { skins, zones } from "../server/src/data/content.js";
import { getSkinForLevel, xpToNextLevel } from "../server/src/services/game.js";

const prisma = new PrismaClient();

async function main() {
  for (const zone of zones) {
    await prisma.zone.upsert({
      where: { slug: zone.slug },
      update: {
        name: zone.name,
        description: zone.description,
        ambiance: zone.ambiance,
        accent: zone.accent,
        minLevel: zone.minLevel,
        xpPerMinute: zone.xpPerMinute,
        difficulty: zone.difficulty,
      },
      create: {
        name: zone.name,
        slug: zone.slug,
        description: zone.description,
        ambiance: zone.ambiance,
        accent: zone.accent,
        minLevel: zone.minLevel,
        xpPerMinute: zone.xpPerMinute,
        difficulty: zone.difficulty,
      },
    });
  }

  for (const skin of skins) {
    await prisma.skin.upsert({
      where: { id: skin.id },
      update: {
        name: skin.name,
        description: skin.description,
        levelRequired: skin.levelRequired,
      },
      create: {
        id: skin.id,
        name: skin.name,
        description: skin.description,
        levelRequired: skin.levelRequired,
      },
    });
  }

  await prisma.expedition.deleteMany();
  await prisma.session.deleteMany();
  await prisma.character.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const availableSkins = await prisma.skin.findMany({
    orderBy: { levelRequired: "asc" },
  });

  const accounts = [
    {
      username: "Alice",
      characterName: "Alice",
      email: "alice@adventure.com",
      level: 1,
    },
    {
      username: "Bob",
      characterName: "Bob",
      email: "bob@adventure.com",
      level: 5,
    },
  ];

  for (const account of accounts) {
    const matchingSkin = getSkinForLevel(account.level, availableSkins);

    await prisma.user.create({
      data: {
        username: account.username,
        email: account.email,
        passwordHash,
        character: {
          create: {
            name: account.characterName,
            level: account.level,
            xp: 0,
            xpToNextLevel: xpToNextLevel(account.level),
            skinId: matchingSkin?.id ?? null,
          },
        },
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
