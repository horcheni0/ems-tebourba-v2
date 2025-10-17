import express from 'express';
import {
  getAvisRecords,
  getAvisById,
  createAvis,
  updateAvis,
  deleteAvis,
  getAvisStats,
  downloadFile,
  upload
} from '../controllers/avisController';

const router = express.Router();

// Get all avis records with optional filtering
router.get('/', getAvisRecords);

// Get statistics
router.get('/stats', getAvisStats);

// Get specific avis record by ID
router.get('/:id', getAvisById);

// Download file
router.get('/:id/download', downloadFile);

// Create new avis record (with file upload)
router.post('/', upload.single('file'), createAvis);

// Update avis record (with file upload)
router.put('/:id', upload.single('file'), updateAvis);

// Delete avis record
router.delete('/:id', deleteAvis);

export default router;


