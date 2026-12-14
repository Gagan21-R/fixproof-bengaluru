// Runs during the Netlify build: seeds demo data into MongoDB Atlas only if the database is empty.
// Seeding needs more time than a 10-second function allows, so it happens at build time instead.
require('dotenv').config();
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedDatabase } = require('../src/seed');
const User = require('../src/models/User');

(async () => {
  if (!process.env.MONGO_URI) {
    console.log('[seed] MONGO_URI not set: skipping seed.');
    return;
  }
  if (process.env.SEED_ON_EMPTY === 'false') {
    console.log('[seed] SEED_ON_EMPTY=false: skipping seed.');
    return;
  }
  await connectDB();
  const users = await User.estimatedDocumentCount();
  if (users === 0) await seedDatabase();
  else console.log(`[seed] database already has ${users} users: leaving it as it is.`);
  await disconnectDB();
})().catch((err) => {
  console.error('[seed] failed:', err.message);
  process.exit(1);
});
