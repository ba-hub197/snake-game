const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app        = express();
const PORT       = process.env.PORT || 3000;
const SCORES_FILE = path.join(__dirname, 'scores.json');

app.use(express.json());
app.use(express.static(__dirname));

// ── Helpers ──────────────────────────────────────────────────────────────────

function readScores() {
  if (!fs.existsSync(SCORES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(SCORES_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeScores(scores) {
  fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2));
}

// ── Routes ───────────────────────────────────────────────────────────────────

// GET /api/leaderboard  →  top 10 scores
app.get('/api/leaderboard', (req, res) => {
  const scores = readScores();
  const top = scores
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  res.json(top);
});

// POST /api/score  →  { name, score }
app.post('/api/score', (req, res) => {
  const { name, score } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'name is required' });
  }
  if (typeof score !== 'number' || score < 0 || !Number.isFinite(score)) {
    return res.status(400).json({ error: 'score must be a non-negative number' });
  }

  const scores = readScores();
  scores.push({
    name:  name.trim().slice(0, 20),
    score: Math.floor(score),
    date:  new Date().toISOString(),
  });
  writeScores(scores);

  res.json({ ok: true });
});

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Snake server → http://localhost:${PORT}`);
});
