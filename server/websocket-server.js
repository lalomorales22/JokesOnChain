const WebSocket = require('ws');
const http = require('http');

const PORT = process.env.WS_PORT || 8080;

const server = http.createServer();
const wss = new WebSocket.Server({ server });

const clients = new Set();

wss.on('connection', (ws) => {
  console.log('New client connected. Total clients:', wss.clients.size);
  clients.add(ws);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('Received message:', data);

      if (data.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
      } else if (data.type === 'NEW_BLOCK') {
        broadcast({
          type: 'BLOCK_MINED',
          block: data.block,
          timestamp: Date.now()
        });
      } else if (data.type === 'REQUEST_STATS') {
        ws.send(JSON.stringify({
          type: 'STATS_UPDATE',
          connectedClients: wss.clients.size,
          timestamp: Date.now()
        }));
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected. Remaining clients:', wss.clients.size - 1);
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });

  ws.send(JSON.stringify({
    type: 'CONNECTED',
    message: 'Connected to JokeChain WebSocket Server',
    timestamp: Date.now()
  }));
});

function broadcast(data) {
  const message = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

setInterval(() => {
  broadcast({
    type: 'HEARTBEAT',
    connectedClients: wss.clients.size,
    timestamp: Date.now()
  });
}, 30000);

server.listen(PORT, () => {
  console.log(`🚀 JokeChain WebSocket Server running on port ${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing WebSocket server...');
  wss.clients.forEach((client) => {
    client.close();
  });
  server.close(() => {
    console.log('WebSocket server closed');
    process.exit(0);
  });
});
