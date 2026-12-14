// Netlify Function: runs the whole Express API (server/src/app.js) per request.
// netlify.toml rewrites /api/* here, so the React site and API share one domain.
const serverless = require('serverless-http');
const { connectDB } = require('../src/config/db');
const { createApp } = require('../src/app');
const { escalateOverdue } = require('../src/services/escalation');

let ready = null; // one MongoDB connection per warm function instance
let lastSweep = 0;
const app = createApp();
const handle = serverless(app, { binary: ['image/*', 'multipart/form-data'] });

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  if (!process.env.MONGO_URI) {
    return { statusCode: 500, body: JSON.stringify({ error: 'MONGO_URI is not set in Netlify environment variables.' }) };
  }
  ready = ready || connectDB().catch((err) => { ready = null; throw err; });
  await ready;

  // The SLA escalation sweep runs at most once a minute (there is no long-running timer on Netlify).
  if (Date.now() - lastSweep > 60 * 1000) {
    lastSweep = Date.now();
    await escalateOverdue().catch(console.error);
  }

  // Requests may arrive as /.netlify/functions/api/...; Express expects /api/...
  if (event.path && event.path.startsWith('/.netlify/functions/api')) {
    event.path = '/api' + event.path.slice('/.netlify/functions/api'.length);
  }
  // Give the rate limiter the real client IP (Netlify sends it in x-nf-client-connection-ip).
  const h = (event.headers = event.headers || {});
  const ip = h['x-nf-client-connection-ip'] || String(h['x-forwarded-for'] || '').split(',')[0].trim() || '0.0.0.0';
  if (!h['x-forwarded-for']) h['x-forwarded-for'] = ip;
  event.requestContext = { ...(event.requestContext || {}), identity: { ...((event.requestContext || {}).identity || {}), sourceIp: ip } };
  return handle(event, context);
};
