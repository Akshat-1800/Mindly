const mongoose = require('mongoose');
const Journal = require('../models/Journal');

const createJournal = async (req, res) => {
  try {
    const { title, content, checkIn } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Journal content is required.' });
    }

    if (checkIn) {
      const { mood, stress, energy } = checkIn;

      if (mood !== undefined && (typeof mood !== 'number' || mood < 1 || mood > 5)) {
        return res.status(400).json({ success: false, message: 'Mood must be a number between 1 and 5.' });
      }

      if (stress !== undefined && (typeof stress !== 'number' || stress < 1 || stress > 5)) {
        return res.status(400).json({ success: false, message: 'Stress must be a number between 1 and 5.' });
      }

      if (energy !== undefined && (typeof energy !== 'number' || energy < 1 || energy > 5)) {
        return res.status(400).json({ success: false, message: 'Energy must be a number between 1 and 5.' });
      }
    }

    const journalData = {
      userId: req.user._id,
      title: title ? title.trim() : "",
      content: content.trim(),
    };

    if (checkIn && (checkIn.mood || checkIn.stress || checkIn.energy)) {
      journalData.checkIn = checkIn;
    }

    const journal = await Journal.create(journalData);

    const safeJournal = {
      _id: journal._id,
      userId: journal.userId,
      title: journal.title,
      content: journal.content,
      checkIn: journal.checkIn,
      createdAt: journal.createdAt,
      updatedAt: journal.updatedAt,
    };

    res.status(201).json({
      success: true,
      message: 'Journal entry saved.',
      journal: safeJournal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while saving journal.' });
  }
};

const getJournals = async (req, res) => {
  try {
    const journals = await Journal.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('-__v');

    const safeJournals = journals.map((journal) => ({
      _id: journal._id,
      userId: journal.userId,
      title: journal.title,
      content: journal.content,
      checkIn: journal.checkIn,
      createdAt: journal.createdAt,
      updatedAt: journal.updatedAt,
    }));

    res.json({
      success: true,
      journals: safeJournals,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching journals.' });
  }
};

const getJournalById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid journal ID.' });
    }

    const journal = await Journal.findOne({
      _id: id,
      userId: req.user._id,
    }).select('-__v');

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found.' });
    }

    const safeJournal = {
      _id: journal._id,
      userId: journal.userId,
      title: journal.title,
      content: journal.content,
      checkIn: journal.checkIn,
      createdAt: journal.createdAt,
      updatedAt: journal.updatedAt,
    };

    res.json({
      success: true,
      journal: safeJournal,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching journal.' });
  }
};

module.exports = { createJournal, getJournals, getJournalById };
