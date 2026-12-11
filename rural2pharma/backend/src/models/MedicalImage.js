import mongoose from 'mongoose';

const medicalImageSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    analysisStatus: {
      type: String,
      default: 'Awaiting ML Integration',
    },
  },
  {
    timestamps: true,
  }
);

medicalImageSchema.index({ patient: 1, createdAt: -1 });

const MedicalImage = mongoose.model('MedicalImage', medicalImageSchema);
export default MedicalImage;
