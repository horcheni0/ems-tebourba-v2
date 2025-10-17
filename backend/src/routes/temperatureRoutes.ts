import { Router } from 'express';
import {
  getTemperatureControls,
  getTemperatureControlById,
  createTemperatureControl,
  updateTemperatureControl,
  deleteTemperatureControl,
  getTemperatureStats
} from '../controllers/temperatureController';

const router = Router();

// Temperature control routes
router.get('/', getTemperatureControls);
router.get('/stats', getTemperatureStats);
router.get('/:id', getTemperatureControlById);
router.post('/', createTemperatureControl);
router.put('/:id', updateTemperatureControl);
router.delete('/:id', deleteTemperatureControl);

export default router;
