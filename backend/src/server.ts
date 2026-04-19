import express from 'express';
import http from 'http';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';
import { initSocket } from './socket';

const app = express();
const server = http.createServer(app);

// Security & Middleware
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS }));
app.use(compression());
app.use(express.json());
if (env.NODE_ENV === 'development') app.use(morgan('dev'));

// Rate Limiting
const generalLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 });
const authLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20 });
app.use('/api/', generalLimit);
app.use('/api/auth/', authLimit);

// Routes
app.use('/api', routes);

// Error Handling
app.use(errorHandler);

// Socket.io
initSocket(server);

// Start
const PORT = env.PORT;
server.listen(PORT, () => {
  console.log(`🚀 TaskRadar Backend running on port ${PORT} in ${env.NODE_ENV} mode`);
});

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
