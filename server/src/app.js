const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const { errorHandler } = require('./utils/http');

function createApp() {
  const app = express();
  app.set('trust proxy', 1); // behind Render/Railway proxy

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://server.arcgisonline.com', 'https://*.tile.openstreetmap.org', 'https://tile.openstreetmap.org'],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", 'data:'],
        },
      },
      crossOriginEmbedderPolicy: false,
      // Map tile servers require a Referer; 'no-referrer' (helmet's default) gets tiles refused.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  const origins = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  app.use(cors({ origin: origins.length ? origins : true }));
  app.use(express.json({ limit: '100kb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/issues', require('./routes/issues'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api', require('./routes/meta'));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

  // In production the API also serves the built React app (single deployable service).
  const dist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
