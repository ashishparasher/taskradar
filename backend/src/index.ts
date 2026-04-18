import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { initSockets } from './sockets';
import { initCrons } from './utils/cron';
import { connectRedis } from './config/redis';
import dotenv from 'dotenv';

dotenv.config();

const port = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

initSockets(io);
initCrons();

const startServer = async () => {
  try {
    await connectRedis();
    console.log('Redis connected successfully.');
    
    server.listen(port, () => {
      console.log('TaskRadar Backend listening on port ' + port);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
