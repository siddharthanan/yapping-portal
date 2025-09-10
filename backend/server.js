// Simple Express backend using lowdb for JSON storage
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors({ origin: true }));

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

async function init() {
  await db.read();
  db.data ||= { users: [], grievances: [] };
  await db.write();
}
init();

// Register
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing username or password' });
  await db.read();
  const exists = db.data.users.find(u => u.username === username);
  if (exists) return res.status(409).json({ error: 'Username taken' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: nanoid(), username, password: hash };
  db.data.users.push(user);
  await db.write();
  res.json({ ok: true });
});

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  await db.read();
  const user = db.data.users.find(u => u.username === username);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ ok: true, userId: user.id, username: user.username });
});

// Submit grievance
app.post('/api/grievance', async (req, res) => {
  const { userId, title, description, mood, severity } = req.body;
  if (!userId || !title) return res.status(400).json({ error: 'Missing fields' });
  await db.read();
  const user = db.data.users.find(u => u.id === userId);
  if (!user) return res.status(401).json({ error: 'Invalid user' });
  const g = {
    id: nanoid(),
    userId,
    username: user.username,
    title,
    description: description || '',
    mood: mood || 'neutral',
    severity: severity || 'low',
    createdAt: new Date().toISOString(),
    status: 'received'
  };
  db.data.grievances.push(g);
  await db.write();
  res.json({ ok: true, grievance: g });
});

// Get grievances for a user
app.get('/api/grievances/:userId', async (req, res) => {
  const { userId } = req.params;
  await db.read();
  const gs = db.data.grievances.filter(g => g.userId === userId);
  res.json({ ok: true, grievances: gs });
});

app.get('/api/ping', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Backend running on', PORT));
