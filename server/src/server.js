require('dotenv').config();
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { escalateOverdue } = require('./services/escalation');
const { seedDatabase } = require('./seed');
const User = require('./models/User');

const PORT = Number(process.env.PORT || 5000);

(async () => {
  const { usingMemory } = await connectDB();
  console.log(usingMemory ? '[db] MONGO_URI not set: using in-memory MongoDB (data resets on restart)' : '[db] connected to MongoDB');

  // Seed demo data automatically on an empty database (disable with SEED_ON_EMPTY=false).
  if (process.env.SEED_ON_EMPTY !== 'false' && (await User.estimatedDocumentCount()) === 0) {
    await seedDatabase();
  }

  // SLA escalation sweep every minute.
  const sweep = () => escalateOverdue().then((n) => n && console.log(`[sla] escalated ${n} overdue issue(s)`)).catch(console.error);
  sweep();
  setInterval(sweep, 60 * 1000).unref();

  createApp().listen(PORT, () => console.log(`[api] FIXPROOF listening on http://localhost:${PORT}`));
})().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
