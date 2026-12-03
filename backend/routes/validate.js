const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

router.post('/', async (req, res) => {
	const { sessionId, characterId, x, y } = req.body;

	if (
		!sessionId ||
		!characterId ||
		typeof x !== 'number' ||
		typeof y !== 'number'
	) {
		return res.status(400).json({ error: 'Invalid payload' });
	}

	try {
		const session = await prisma.gameSession.findUnique({
			where: { id: sessionId },
			include: {
				map: {
					include: {
						characters: true,
					},
				},
			},
        });
        
        if (!session) {
            return res.status(404).json({ error: "Session not found" }); 
        }

        const character = session.map.characters.find(c => c.id === characterId);
        if (!character) {
            return res.status(404).json({error: "Character not found in this map"})
        }

        const dx = x - character.x;
        const dy = y - character.y;
        const distance = Math.hypot(dx, dy);
        const isCorrect = distance <= character.tolerance;

        if (!isCorrect) {
            return res.json({
                correct: false,
                message: `${character.name} is not there!`
            })
        }

        const updatedFoundIds = Array.from(new Set([...session.foundIds, character.id]));
        const totalCharacters = session.map.characters.length;
        const isCompleted = updatedFoundIds.length >= totalCharacters;

        let completedAt = session.completedAt;
        let durationMs = null;

        if (isCompleted && !completedAt) {
            completedAt = new Date();
            durationMs = completedAt.getTime() - new Date(session.startedAt).getTime()
        }

        await prisma.gameSession.update({
            where: { id: session.id },
            data: {
                foundIds: updatedFoundIds,
                completedAt
            }
        })

        res.json({
            correct: true,
            character: {
                id: character.id,
                name: character.name,
                x: character.x,
                y: character.y
            },
            foundIds: updatedFoundIds,
            completed: isCompleted,
            durationMs
        })

	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Validation failed' });
	}
});

module.exports = router;
