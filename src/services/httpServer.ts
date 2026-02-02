import http from 'node:http';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const startHttpServer = () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  server.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'HTTP server listening');
  });
};
