const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

router.get('/', async (req, res) => {
	const { mapId } = req.query;
	try {
		const scores = await prisma.score.findMany({
			where: mapId ? { mapId: String(mapId) } : undefined,
			orderBy: { durationMs: 'asc' },
			take: 20,
			select: {
				id: true,
				playerName: true,
				durationMs: true,
				mapId: true,
				createdAt: true,
			},
		});
		res.json(scores);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Failed to load scores' });
	}
});

router.post('/', async (req, res) => {
	const { sessionId, playerName } = req.body;
	const trimmedName = typeof playerName === 'string' ? playerName.trim() : '';
	if (!sessionId || !trimmedName) {
		return res
			.status(400)
			.json({ error: 'sessionId and playerName are required' });
	}

	try {
		const session = await prisma.gameSession.findUnique({
			where: { id: sessionId },
			include: { score: true },
		});

		if (!session) {
			return res.status(404).json({ error: 'Session not found' });
		}
		if (!session.completedAt) {
			return res
				.status(400)
				.json({ error: 'Game session is not completed yet' });
		}
		if (session.score) {
			return res
				.status(409)
				.json({ error: 'Score already submitted for this session' });
		}

		const durationMs =
			new Date(session.completedAt).getTime() -
			new Date(session.startedAt).getTime();

		const score = await prisma.score.create({
			data: {
				playerName: trimmedName,
				durationMs,
				mapId: session.mapId,
				sessionId: session.id,
			},
        });
        
        res.status(201).json(score);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Failed to save score' });
	}
});

module.exports = router;
