const express = require('express');
const { prisma } = require('../lib/prisma')

const router = express.Router();

router.post('/', async (req, res) => {
    const { mapId } = req.body;
    if (!mapId) {
        return res.status(400).json({ error: "mapId is required" });
    }
    try {
        const map = await prisma.map.findUnique({ where: { id: mapId } })
        if (!map) {
            return res.status(404).json({error: "Map not found"})
        }

        const session = await prisma.gameSession.create({
            data: {
                mapId,
                foundIds: []
            }
        })

        res.status(201).json({
            sessionId: session.id,
            startedAt: session.startedAt
        })
    } catch (err) {
        console.error(err);
        res.status(500).json({error: "Failed to start session"})
    }
})

module.exports = router;