const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

router.get('/', async (req, res) => {
	try {
		const maps = await prisma.map.findMany({
			orderBy: { createdAt: 'asc' },
			include: {
				characters: {
					select: {
						id: true,
						name: true,
					},
				},
			},
		});
		res.json(maps);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Failed to fetch maps' });
	}
});

router.get('/:id', async (req, res) => {
	try {
		const map = await prisma.map.findUnique({
			where: { id: req.params.id },
			include: {
				characters: {
					select: {
						id: true,
						name: true,
					},
				},
			},
		});

		if (!map) {
			return res.status(404).json({ error: 'Map not found' });
		}

		res.json(map);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Failed to fetch map' });
	}
});

module.exports = router;
