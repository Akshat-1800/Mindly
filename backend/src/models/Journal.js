const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema({
  mood: { type: Number, min: 1, max: 5 },
  stress: { type: Number, min: 1, max: 5 },
  energy: { type: Number, min: 1, max: 5 },
});

const journalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  title: {
    type: String,
    trim: true,
    default: "",
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true,
  },
  checkIn: checkInSchema,
}, {
  timestamps: true,
});

module.exports = mongoose.model('Journal', journalSchema);
