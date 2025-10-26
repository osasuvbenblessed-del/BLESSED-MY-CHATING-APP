const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');


const app = express();
const server = http.createServer(app);
const io = new Server(server);


app.use(express.static(path.join(__dirname, 'public')));


// In-memory "rooms" and last messages (demo only)
const messages = []; // store last N messages


io.on('connection', (socket) => {
console.log('a user connected', socket.id);


// Send recent messages to the newly connected client
socket.emit('init', messages);


// Set & broadcast username
socket.on('set_username', (username) => {
socket.data.username = username || 'Anonymous';
io.emit('user_list', Array.from(io.sockets.sockets.values()).map(s => ({id: s.id, username: s.data.username || 'Anonymous'})));
});


socket.on('chat_message', (msg) => {
const message = {
id: Date.now() + '-' + Math.floor(Math.random()*1000),
userId: socket.id,
username: socket.data.username || 'Anonymous',
text: msg,
ts: new Date().toISOString(),
};


// push and trim
messages.push(message);
if (messages.length > 200) messages.shift();


// Broadcast to everyone
io.emit('chat_message', message);
});


socket.on('disconnect', () => {
console.log('user disconnected', socket.id);
io.emit('user_list', Array.from(io.sockets.sockets.values()).map(s => ({id: s.id, username: s.data.username || 'Anonymous'})));
});
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server listening on', PORT));