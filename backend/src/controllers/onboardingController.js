const User = require('../models/User');

const completeOnboarding = async (req, res) => {
  try {
    const { preferredName, role, goals, initialCheckIn } = req.body;

    if (!preferredName || typeof preferredName !== 'string' || preferredName.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Preferred name is required.' });
    }

    if (!role || !['student', 'working'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be "student" or "working".' });
    }

    if (!goals || !Array.isArray(goals)) {
      return res.status(400).json({ success: false, message: 'Goals must be an array.' });
    }

    if (!initialCheckIn || typeof initialCheckIn !== 'object') {
      return res.status(400).json({ success: false, message: 'Initial check-in data is required.' });
    }

    const { mood, stress, energy } = initialCheckIn;

    if (mood === undefined || stress === undefined || energy === undefined) {
      return res.status(400).json({ success: false, message: 'Mood, stress, and energy are required in initial check-in.' });
    }

    if (typeof mood !== 'number' || typeof stress !== 'number' || typeof energy !== 'number') {
      return res.status(400).json({ success: false, message: 'Mood, stress, and energy must be numbers.' });
    }

    if (mood < 1 || mood > 5 || stress < 1 || stress > 5 || energy < 1 || energy > 5) {
      return res.status(400).json({ success: false, message: 'Mood, stress, and energy must be between 1 and 5.' });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.preferredName = preferredName.trim();
    user.role = role;
    user.goals = goals;
    user.initialCheckIn = { mood, stress, energy };
    user.onboardingCompleted = true;

    await user.save();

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
      message: 'Onboarding completed.',
      data: { user: safeUser },
    });
  } catch (error) {
    console.error('Onboarding error:', error);
    res.status(500).json({ success: false, message: 'Server error during onboarding.' });
  }
};

module.exports = { completeOnboarding };
