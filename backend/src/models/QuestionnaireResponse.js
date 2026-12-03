const mongoose = require('mongoose');

const questionnaireResponseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  instrument: {
    type: String,
    required: [true, 'Instrument name is required'],
  },
  version: {
    type: String,
    default: '1.0.0',
  },
  answers: {
    type: Array,
    required: [true, 'Answers are required'],
  },
  totalScore: {
    type: Number,
    required: true,
  },
  subscaleScores: {
    type: Object,
    default: {},
  },
  ageAtAssessment: {
    type: Number,
    required: [true, 'Age at assessment is required'],
  },
  roleAtAssessment: {
    type: String,
    required: [true, 'Role at assessment is required'],
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('QuestionnaireResponse', questionnaireResponseSchema);
