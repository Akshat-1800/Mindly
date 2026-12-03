const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [1, 'Age must be a positive integer'],
  },
  role: {
    type: String,
    enum: ['student', 'working'],
  },
  goals: {
    type: [String],
    default: [],
  },
  onboardingCompleted: {
    type: Boolean,
    default: false,
  },
  questionnaireCompleted: {
    type: Boolean,
    default: false,
  },
  preferredName: {
    type: String,
    default: "",
  },
  initialCheckIn: {
    mood: { type: Number, min: 1, max: 5 },
    stress: { type: Number, min: 1, max: 5 },
    energy: { type: Number, min: 1, max: 5 },
  },
}, {
  timestamps: true,
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
