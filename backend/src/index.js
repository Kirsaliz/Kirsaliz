const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// HTTP endpoint for FiveM server to send player updates
app.post('/api/update-players', (req, res) => {
  players = req.body;
  io.to('web_panels').emit('player_list', players);
  res.sendStatus(200);
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

let players = [];

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'gizlisifre123';

// Discord Integration Placeholder
// You should set these in your .env file
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI;

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Identify if connection is from FiveM or Web Panel
  socket.on('register', (data) => {
    if (data.type === 'web' && data.token !== ADMIN_TOKEN) {
      console.log('Unauthorized web panel connection attempt');
      socket.disconnect();
      return;
    }
    if (data.type === 'fivem') {
      socket.join('fivem_servers');
      console.log('FiveM Server registered');
    } else if (data.type === 'web') {
      socket.join('web_panels');
      console.log('Web Panel registered');
      // Send current player list to the new web panel
      socket.emit('player_list', players);
    }
  });

  // Receive player data from FiveM
  socket.on('update_players', (data) => {
    players = data;
    io.to('web_panels').emit('player_list', players);
  });

  // Receive actions from Web Panel and forward to FiveM
  socket.on('admin_action', (data) => {
    console.log('Admin action received:', data);
    io.to('fivem_servers').emit('execute_action', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});
