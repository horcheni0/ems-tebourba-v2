import express from 'express';
import {
  getAllFeeders,
  getFeederById,
  createFeeder,
  updateFeeder,
  deleteFeeder,
  getFeederStats
} from '../controllers/feederController';

const router = express.Router();

// Feeder routes
router.get('/', getAllFeeders);
router.get('/stats', getFeederStats);
router.get('/:id', getFeederById);
router.post('/', createFeeder);
router.put('/:id', updateFeeder);
router.delete('/:id', deleteFeeder);

export default router;
