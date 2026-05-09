import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const state = {
  chat: [
    {
      id: 'seed_1',
      playerId: 'mobile_aurora',
      playerName: 'Aurora舰长',
      platform: 'mobile',
      homePlanetId: 'aurora-prime',
      homePlanetName: 'Aurora Prime',
      homePlanetType: 'gas',
      text: '联机频道已上线，手游端收到请回复。',
      time: Date.now() - 1000 * 60 * 5
    }
  ],
  players: {
    mobile_aurora: {
      playerId: 'mobile_aurora',
      playerName: 'Aurora舰长',
      platform: 'mobile',
      homePlanet: {
        id: 'aurora-prime',
        name: 'Aurora Prime',
        type: 'gas',
        publicBuildings: [
          { name: 'Galaxy Relay', level: 3 },
          { name: 'Trade Port', level: 2 }
        ],
        publicFleet: ['Mining Ship', 'Transport']
      },
      updatedAt: Date.now()
    }
  }
};

function broadcast(type, payload) {
  const data = JSON.stringify({ type, payload });
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(data);
  }
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, players: Object.keys(state.players).length, messages: state.chat.length });
});

app.get('/api/chat', (_req, res) => {
  res.json({ messages: state.chat.slice(-80) });
});

app.post('/api/chat', (req, res) => {
  const { playerId, playerName, platform, text, homePlanetId, homePlanetName, homePlanetType } = req.body || {};
  if (!playerId || !playerName || !text) {
    return res.status(400).json({ error: 'missing fields' });
  }

  const message = {
    id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    playerId,
    playerName,
    platform: platform || 'pc',
    homePlanetId: homePlanetId || 'unknown',
    homePlanetName: homePlanetName || 'Unknown Planet',
    homePlanetType: homePlanetType || 'residential',
    text: String(text).slice(0, 140),
    time: Date.now()
  };

  state.chat.push(message);
  state.chat = state.chat.slice(-200);
  broadcast('chat:new', message);
  res.json({ ok: true, message });
});

app.post('/api/player/sync', (req, res) => {
  const { playerId, playerName, platform, homePlanet, publicFleet } = req.body || {};
  if (!playerId || !playerName || !homePlanet) {
    return res.status(400).json({ error: 'missing fields' });
  }

  state.players[playerId] = {
    playerId,
    playerName,
    platform: platform || 'pc',
    homePlanet: {
      id: homePlanet.id,
      name: homePlanet.name,
      type: homePlanet.type || 'residential',
      publicBuildings: homePlanet.publicBuildings || [],
      publicFleet: publicFleet || []
    },
    updatedAt: Date.now()
  };

  broadcast('player:update', state.players[playerId]);
  res.json({ ok: true, player: state.players[playerId] });
});

app.get('/api/player/:playerId', (req, res) => {
  const player = state.players[req.params.playerId];
  if (!player) return res.status(404).json({ error: 'player not found' });
  res.json(player);
});

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({ type: 'bootstrap', payload: { chat: state.chat.slice(-80), players: state.players } }));
});

const PORT = process.env.PORT || 3010;
server.listen(PORT, () => {
  console.log(`Space Maze server listening on http://localhost:${PORT}`);
});
