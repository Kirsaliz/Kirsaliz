const io = require('socket.io-client');
const socket = io('http://localhost:3001');

const players = [
  { id: 1, name: 'TrollPlayer', ping: 45 },
  { id: 2, name: 'LegitPlayer', ping: 20 },
  { id: 3, name: 'AdminJules', ping: 5 }
];

socket.on('connect', () => {
  console.log('Mock FiveM Server connected to backend');
  socket.emit('register', { type: 'fivem' });

  // Start sending updates
  setInterval(() => {
    socket.emit('update_players', players);
  }, 5000);
  socket.emit('update_players', players);
});

socket.on('execute_action', (data) => {
  console.log('Action received by mock FiveM:', data);
});

socket.on('disconnect', () => {
  console.log('Mock FiveM Server disconnected');
});
