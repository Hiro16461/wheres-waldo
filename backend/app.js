require('dotenv/config');
const express = require('express');
const cors = require('cors');

const mapsRouter = require('./routes/maps');
const sessionsRouter = require('./routes/sessions');
const validateRouter = require('./routes/validate');
const scoresRouter = require('./routes/scores');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({origin: process.env.CLIENT_URL || "*"}));
app.use(express.json());

app.use('/api/maps', mapsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/validate', validateRouter);
app.use('/api/scores', scoresRouter);

app.use((req, res) => {
	res.status(404).json({error: "Not Found"})
})

app.use((err, req, res, next) => {
	console.error(err);
	res.status(500).json({error: "Internal Server Error"})
})

app.listen(PORT, () => {
	console.log(`Server listening on http://localhost:${PORT}`);
});
