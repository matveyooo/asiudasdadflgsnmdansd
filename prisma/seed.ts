import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("ProloG!Admin2026", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@prolog.gg" },
    update: {},
    create: {
      email: "admin@prolog.gg",
      displayName: "ProloG Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const managerPassword = await bcrypt.hash("Manager!2026", 12);
  const manager = await prisma.user.upsert({
    where: { email: "manager@prolog.gg" },
    update: {},
    create: {
      email: "manager@prolog.gg",
      displayName: "Roman Orlov",
      passwordHash: managerPassword,
      role: "MANAGER",
    },
  });

  // Players (6)
  const playerSeed = [
    { nick: "s1niy",   name: "Алексей К.",  city: "Томск" },
    { nick: "zhora",   name: "Егор Ж.",     city: "Новосибирск" },
    { nick: "flash",   name: "Данил С.",    city: "Кемерово" },
    { nick: "moon",    name: "Илья Л.",     city: "Томск" },
    { nick: "kr0",     name: "Артём В.",    city: "Барнаул" },
    { nick: "prost0",  name: "Никита Н.",   city: "Новокузнецк" },
  ];
  const players = [];
  for (const p of playerSeed) {
    const user = await prisma.user.upsert({
      where: { email: `${p.nick}@prolog.gg` },
      update: {},
      create: {
        email: `${p.nick}@prolog.gg`,
        displayName: p.name,
        passwordHash: await bcrypt.hash("Player!2026", 12),
        role: "PLAYER",
        player: {
          create: {
            nickname: p.nick,
            realName: p.name,
            city: p.city,
            rating: 1000 + Math.floor(Math.random() * 400),
            wins: Math.floor(Math.random() * 30),
            losses: Math.floor(Math.random() * 20),
            kills: 1000 + Math.floor(Math.random() * 2000),
            deaths: 800 + Math.floor(Math.random() * 1200),
            headshots: 200 + Math.floor(Math.random() * 600),
          },
        },
      },
      include: { player: true },
    });
    if (user.player) players.push(user.player);
  }

  // Teams (4)
  const teamSeed = [
    { slug: "tsk-collective", name: "TSK Collective", tag: "TSK", city: "Томск" },
    { slug: "sib-esports",    name: "SIB Esports",    tag: "SIB", city: "Новосибирск" },
    { slug: "kemer-kings",    name: "Kemer Kings",    tag: "KK",  city: "Кемерово" },
    { slug: "altai-falcons",  name: "Altai Falcons",  tag: "ALT", city: "Барнаул" },
  ];
  const teams = [];
  for (let i = 0; i < teamSeed.length; i++) {
    const data = teamSeed[i]!;
    const team = await prisma.team.upsert({
      where: { slug: data.slug },
      update: {},
      create: {
        slug: data.slug,
        name: data.name,
        tag: data.tag,
        city: data.city,
        managerId: manager.id,
        rating: 1100 + i * 60,
        wins: 10 + i * 3,
        losses: 5 + i,
        description:
          "Профессиональная команда, выступающая на российской и сибирской сцене.",
      },
    });
    teams.push(team);
  }

  // Assign players to the first team
  if (teams[0]) {
    for (let i = 0; i < players.length; i++) {
      await prisma.teamMember.upsert({
        where: {
          teamId_playerId: { teamId: teams[0].id, playerId: players[i]!.id },
        },
        update: {},
        create: {
          teamId: teams[0].id,
          playerId: players[i]!.id,
          role: i === 0 ? "CAPTAIN" : i === 5 ? "COACH" : "PLAYER",
        },
      });
    }
  }

  // Tournament + participants
  const tournament = await prisma.tournament.upsert({
    where: { slug: "prolog-pro-league-s1" },
    update: {},
    create: {
      slug: "prolog-pro-league-s1",
      name: "ProloG Pro League · Season 1",
      status: "REGISTRATION",
      format: "SINGLE_ELIMINATION",
      prizePool: 500_000,
      currency: "RUB",
      teamSize: 5,
      maxTeams: 16,
      city: "Томск",
      description:
        "Главный турнир ассоциации ProloG. Четыре сибирских команды борются за титул и призовой фонд в 500 000 ₽.",
      startsAt: new Date(Date.now() + 14 * 864e5),
      endsAt: new Date(Date.now() + 28 * 864e5),
      registrationOpensAt: new Date(Date.now() - 864e5),
      registrationClosesAt: new Date(Date.now() + 10 * 864e5),
    },
  });

  for (let i = 0; i < teams.length; i++) {
    await prisma.tournamentTeam.upsert({
      where: { tournamentId_teamId: { tournamentId: tournament.id, teamId: teams[i]!.id } },
      update: {},
      create: {
        tournamentId: tournament.id,
        teamId: teams[i]!.id,
        seed: i + 1,
        checkedIn: true,
      },
    });
  }

  // News
  await prisma.news.upsert({
    where: { slug: "anons-pro-league-s1" },
    update: {},
    create: {
      slug: "anons-pro-league-s1",
      title: "Ассоциация ProloG открывает Pro League Season 1",
      excerpt:
        "Первый сезон Pro League стартует в Томске — 16 команд борются за 500 000 ₽ и право представлять Сибирь.",
      body:
        "Ассоциация ProloG объявляет о старте первого сезона Pro League.\n\nТурнир пройдёт в формате single elimination среди 16 команд. Призовой фонд — 500 000 ₽. Заявки принимаются в течение ближайших двух недель.\n\nФиналы запланированы на ЛАН-площадке в Томске.",
      status: "PUBLISHED",
      authorId: admin.id,
      publishedAt: new Date(),
    },
  });

  // Partners
  for (const name of ["Sibir Network", "Tomsk Arena", "CyberCloud", "HyperX", "Intel Russia", "Stream Lab"]) {
    await prisma.partner.upsert({
      where: { id: `partner-${name.toLowerCase().replace(/\s+/g, "-")}` },
      update: {},
      create: {
        id: `partner-${name.toLowerCase().replace(/\s+/g, "-")}`,
        name,
        tier: 1,
      },
    });
  }

  console.log("✓ Seed complete");
  console.log(`  Admin login:    admin@prolog.gg / ProloG!Admin2026`);
  console.log(`  Manager login:  manager@prolog.gg / Manager!2026`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
