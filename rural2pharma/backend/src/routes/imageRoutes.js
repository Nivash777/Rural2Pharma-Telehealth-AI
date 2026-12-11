import express from 'express';
import {
  uploadImage,
  getMyImages,
  serveAuthorizedImage,
  predictSkinImage,
} from '../controllers/imageController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { uploadMedicalImage } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('Patient'), uploadMedicalImage.single('image'), uploadImage);
router.post('/predict/skin', protect, authorizeRoles('Patient'), uploadMedicalImage.single('image'), predictSkinImage);
router.get('/', protect, authorizeRoles('Patient'), getMyImages);
router.get('/file/:filename', protect, serveAuthorizedImage);

export default router;
