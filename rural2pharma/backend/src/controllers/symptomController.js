import SymptomSubmission from '../models/SymptomSubmission.js';

export const submitSymptoms = async (req, res, next) => {
  try {
    const { symptomsText, duration, severity } = req.body;
    if (!symptomsText || !symptomsText.trim()) {
      return res.status(400).json({ message: 'Please describe your symptoms' });
    }

    const submission = await SymptomSubmission.create({
      patient: req.user._id,
      symptomsText: symptomsText.trim(),
      duration: duration || '',
      severity: severity || 'Mild',
      aiStatus: 'Awaiting Gemini Integration',
    });

    res.status(201).json({ submission });
  } catch (error) {
    next(error);
  }
};

export const getMySymptoms = async (req, res, next) => {
  try {
    const submissions = await SymptomSubmission.find({ patient: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ submissions });
  } catch (error) {
    next(error);
  }
};

export const aiAssistantPlaceholder = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const isGeminiConfigured = Boolean(process.env.GEMINI_API_KEY);

    if (!isGeminiConfigured) {
      return res.json({
        configured: false,
        status: 'AI Integration Coming Soon',
        reply:
          'Google Gemini AI health assistant integration is not yet configured in this environment. Your message has not been analyzed by an AI model. You can save your symptoms for a doctor to review, or book an appointment with an available doctor.',
      });
    }

    // Future Gemini API integration hook
    return res.json({
      configured: true,
      status: 'Awaiting Gemini Service Implementation',
      reply:
        'Gemini API key detected, but live inference is pending service implementation. Please submit your symptoms for doctor review.',
    });
  } catch (error) {
    next(error);
  }
};
