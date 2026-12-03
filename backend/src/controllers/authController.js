const { registerUser, loginUser } = require('../services/authService');

const register = async (req, res) => {
  try {
    const { name, email, password, age } = req.body;
    const { token, user } = await registerUser({ name, email, password, age });

    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      preferredName: user.preferredName,
      role: user.role,
      goals: user.goals,
      onboardingCompleted: user.onboardingCompleted,
      questionnaireCompleted: user.questionnaireCompleted,
    };

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { token, user: safeUser },
    });
  } catch (error) {
    if (error.message === 'User already exists with this email') {
      return res.status(409).json({ success: false, message: 'User already exists with this email' });
    }
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { token, user } = await loginUser({ email, password });

    const safeUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      age: user.age,
      preferredName: user.preferredName,
      role: user.role,
      goals: user.goals,
      onboardingCompleted: user.onboardingCompleted,
      questionnaireCompleted: user.questionnaireCompleted,
    };

    res.json({
      success: true,
      message: 'Login successful',
      data: { token, user: safeUser },
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
};

const getMe = async (req, res) => {
  try {
    const safeUser = {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      age: req.user.age,
      preferredName: req.user.preferredName,
      role: req.user.role,
      goals: req.user.goals,
      initialCheckIn: req.user.initialCheckIn,
      createdAt: req.user.createdAt,
      onboardingCompleted: req.user.onboardingCompleted,
      questionnaireCompleted: req.user.questionnaireCompleted,
    };

    res.json({
      success: true,
      data: { user: safeUser },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { register, login, getMe };
