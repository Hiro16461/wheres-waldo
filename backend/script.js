const { prisma } = require('./lib/prisma');

async function main() {
	await prisma.score.deleteMany();
	await prisma.gameSession.deleteMany();
	await prisma.character.deleteMany();
	await prisma.map.deleteMany();

	const map1 = await prisma.map.create({
		data: {
			title: 'Beach Crowd',
			imageUrl: '/maps/beach.jpg',
			characters: {
				create: [
					{ name: 'Waldo', x: 0.52, y: 0.34, tolerance: 0.04 },
					{ name: 'Wilma', x: 0.21, y: 0.68, tolerance: 0.04 },
					{ name: 'Wizard', x: 0.78, y: 0.45, tolerance: 0.04 },
				],
			},
		},
		include: {
			characters: true,
		},
	});

	const map2 = await prisma.map.create({
		data: {
			title: 'Ski Slope',
			imageUrl: '/maps/ski.jpg',
			characters: {
				create: [
					{ name: 'Waldo', x: 0.35, y: 0.62, tolerance: 0.04 },
					{ name: 'Odlaw', x: 0.84, y: 0.29, tolerance: 0.04 },
				],
			},
		},
		include: {
			characters: true,
		},
	});

	const session = await prisma.gameSession.create({
		data: {
			mapId: map1.id,
			startedAt: new Date('2026-12-02T23:59:50.000Z'),
			completedAt: new Date('2026-12-03T00:00:00.000Z'),
			foundIds: map1.characters.map((c) => c.id),
			score: {
				create: {
					playerName: 'Daniel',
					durationMs: 10000,
					mapId: map1.id,
				},
			},
		},
	});

	console.log('Seeded maps:', {
		map1Id: map1.id,
		map2Id: map2.id,
		sessionId: session.id,
	});

	const allMaps = await prisma.map.findMany({
		include: {
			characters: true,
			sessions: true,
			scores: true,
		},
	});
	console.log('All maps:', JSON.stringify(allMaps, null, 2));
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (e) => {
		console.error(e);
		await prisma.$disconnect();
		process.exit(1);
	});
