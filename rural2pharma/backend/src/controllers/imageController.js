import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import MedicalImage from '../models/MedicalImage.js';
import Appointment from '../models/Appointment.js';
import { explainSkinPrediction } from './aiController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');

export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a valid JPG, JPEG, or PNG image' });
    }

    const image = await MedicalImage.create({
      patient: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: `/api/images/file/${req.file.filename}`,
      description: req.body.description || '',
      analysisStatus: 'Awaiting ML Integration',
    });

    res.status(201).json({ image });
  } catch (error) {
    next(error);
  }
};

export const getMyImages = async (req, res, next) => {
  try {
    const images = await MedicalImage.find({ patient: req.user._id }).sort({ createdAt: -1 });
    res.json({ images });
  } catch (error) {
    next(error);
  }
};

export const serveAuthorizedImage = async (req, res, next) => {
  try {
    const { filename } = req.params;
    const imageRecord = await MedicalImage.findOne({ fileName: filename });

    if (!imageRecord) {
      return res.status(404).json({ message: 'Image not found' });
    }

    const isOwner = imageRecord.patient.toString() === req.user._id.toString();
    let isAuthorizedDoctor = false;

    if (!isOwner && req.user.role === 'Doctor') {
      const hasAppointment = await Appointment.exists({
        doctor: req.user._id,
        patient: imageRecord.patient,
      });
      isAuthorizedDoctor = Boolean(hasAppointment);
    }

    if (!isOwner && !isAuthorizedDoctor) {
      return res.status(403).json({ message: 'Access denied to this medical image' });
    }

    const fullPath = path.join(uploadsDir, filename);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ message: 'Image file missing on server' });
    }

    res.sendFile(fullPath);
  } catch (error) {
    next(error);
  }
};

export const predictSkinImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a valid JPG, JPEG, or PNG image' });
    }

    const mlServiceUrl = process.env.SKIN_ML_SERVICE_URL || 'http://127.0.0.1:8001';
    const fullPath = path.join(uploadsDir, req.file.filename);
    const fileBuffer = fs.readFileSync(fullPath);

    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: req.file.mimetype });
    formData.append('file', blob, req.file.originalname);

    let mlResponse;
    try {
      mlResponse = await fetch(`${mlServiceUrl}/predict/skin`, {
        method: 'POST',
        body: formData,
      });
    } catch {
      return res.status(503).json({
        message: 'Skin disease detection service is currently unavailable. Please try again later.',
      });
    }

    if (!mlResponse.ok) {
      const errBody = await mlResponse.json().catch(() => ({}));
      return res.status(mlResponse.status >= 400 && mlResponse.status < 500 ? 400 : 502).json({
        message: errBody.detail || 'Unable to analyze the uploaded skin image.',
      });
    }

    const mlData = await mlResponse.json();
    const predictions = Array.isArray(mlData.predictions) ? mlData.predictions : [];
    const topCategory = predictions[0]?.category || '';

    const image = await MedicalImage.create({
      patient: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: `/api/images/file/${req.file.filename}`,
      description: req.body.description || '',
      analysisStatus: topCategory ? `Skin Analysis: ${topCategory}` : 'Skin Analysis Completed',
    });

    const explanation = await explainSkinPrediction(topCategory, predictions);

    res.status(200).json({
      image,
      model: mlData.model || 'EfficientNet-B0',
      predictions,
      warning:
        mlData.warning ||
        'Research prototype only. Not a medical diagnostic tool. Professional evaluation is required.',
      explanation,
    });
  } catch (error) {
    next(error);
  }
};
