const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 1000 },
});

const Counter = mongoose.model('Counter', counterSchema);

async function nextIssueCode() {
  const c = await Counter.findByIdAndUpdate(
    'issue',
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return `FP-${c.seq}`;
}

module.exports = { Counter, nextIssueCode };
