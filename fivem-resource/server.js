const io = require('socket.io-client');
const socket = io('http://localhost:3001');

socket.on('connect', () => {
    console.log('^2[Web-Bridge] Connected to backend server^7');
    socket.emit('register', { type: 'fivem' });
});

socket.on('disconnect', () => {
    console.log('^1[Web-Bridge] Disconnected from backend server^7');
});

// Receive actions from backend
socket.on('execute_action', (data) => {
    console.log(`^3[Web-Bridge] Action received: ${data.action} for Player ID: ${data.playerId}^7`);

    // In a real FiveM environment, we would use emitNet or native calls
    // Since this is a bridge, we can trigger events that other Lua scripts listen to
    if (data.action === 'revive') {
        emitNet('web-bridge:revive', data.playerId);
    } else if (data.action === 'kill') {
        emitNet('web-bridge:kill', data.playerId);
    }
});

// Sync player list periodically
setInterval(() => {
    const players = [];
    // GetPlayers() is a FiveM native
    if (typeof GetPlayers === 'function') {
        const playerIds = GetPlayers();
        for (const id of playerIds) {
            players.push({
                id: parseInt(id),
                name: GetPlayerName(id),
                ping: GetPlayerPing(id)
            });
        }
    }
    socket.emit('update_players', players);
}, 5000);
