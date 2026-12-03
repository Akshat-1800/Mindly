const User = require('../models/User');
const QuestionnaireResponse = require('../models/QuestionnaireResponse');
const questionnaireRegistry = require('../config/questionnaireRegistry');

const submitGAD7 = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Answers array is required.' });
    }

    const instrumentConfig = questionnaireRegistry.GAD7;

    if (!instrumentConfig || instrumentConfig.implementationStatus !== 'IMPLEMENTED') {
      return res.status(500).json({ success: false, message: 'Instrument not available.' });
    }

    if (answers.length !== instrumentConfig.itemCount) {
      return res.status(400).json({
        success: false,
        message: `Expected ${instrumentConfig.itemCount} answers, received ${answers.length}.`,
      });
    }

    for (let i = 0; i < answers.length; i++) {
      const answer = answers[i];

      if (answer.questionId === undefined || answer.score === undefined) {
        return res.status(400).json({ success: false, message: 'Each answer must have questionId and score.' });
      }

      if (typeof answer.score !== 'number' || answer.score < 0 || answer.score > 3) {
        return res.status(400).json({ success: false, message: 'Each score must be a number between 0 and 3.' });
      }

      if (answer.questionId !== i + 1) {
        return res.status(400).json({ success: false, message: 'Answers must be in order with questionId 1 through 7.' });
      }
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const totalScore = answers.reduce((sum, answer) => sum + answer.score, 0);

    const severityRanges = instrumentConfig.severityRanges;
    let severity = 'Minimal';
    for (const range of severityRanges) {
      if (totalScore >= range.min && totalScore <= range.max) {
        severity = range.label;
        break;
      }
    }

    const fiveMinutes = 5 * 60 * 1000;
    const recentResponses = await QuestionnaireResponse.find({
      userId: req.user._id,
      instrument: 'GAD7',
      completedAt: { $gte: new Date(Date.now() - fiveMinutes) },
    }).limit(1);

    if (recentResponses.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'You have recently completed this questionnaire. Please wait before submitting again.',
      });
    }

    const questionnaireResponse = await QuestionnaireResponse.create({
      userId: req.user._id,
      instrument: 'GAD7',
      version: instrumentConfig.version,
      answers: answers.map((a) => ({ questionId: a.questionId, score: a.score })),
      totalScore,
      subscaleScores: {},
      ageAtAssessment: user.age,
      roleAtAssessment: user.role,
    });

    user.questionnaireCompleted = true;
    await user.save();

    const safeResponse = {
      id: questionnaireResponse._id,
      instrument: questionnaireResponse.instrument,
      version: questionnaireResponse.version,
      totalScore: questionnaireResponse.totalScore,
      severity,
      ageAtAssessment: questionnaireResponse.ageAtAssessment,
      roleAtAssessment: questionnaireResponse.roleAtAssessment,
      completedAt: questionnaireResponse.completedAt,
    };

    res.json({
      success: true,
      message: 'Questionnaire completed.',
      data: { questionnaireResponse: safeResponse },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during questionnaire submission.' });
  }
};

module.exports = { submitGAD7 };
