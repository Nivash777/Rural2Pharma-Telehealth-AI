import mongoose from 'mongoose';

const symptomSubmissionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    symptomsText: {
      type: String,
      required: [true, 'Please describe your symptoms'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    duration: {
      type: String,
      trim: true,
      default: '',
    },
    severity: {
      type: String,
      enum: ['Mild', 'Moderate', 'Severe'],
      default: 'Mild',
    },
    aiStatus: {
      type: String,
      enum: ['Awaiting Gemini Integration', 'Reviewed by Doctor'],
      default: 'Awaiting Gemini Integration',
    },
  },
  {
    timestamps: true,
  }
);

symptomSubmissionSchema.index({ patient: 1, createdAt: -1 });

const SymptomSubmission = mongoose.model('SymptomSubmission', symptomSubmissionSchema);
export default SymptomSubmission;
