import { Router } from 'express';
import {
  getExportPlans,
  getExportPlanById,
  createExportPlan,
  updateExportPlan,
  deleteExportPlan,
  getExportStats
} from '../controllers/exportController';

const router = Router();

// Export plan routes
router.get('/', getExportPlans);
router.get('/stats', getExportStats);
router.get('/:id', getExportPlanById);
router.post('/', createExportPlan);
router.put('/:id', updateExportPlan);
router.delete('/:id', deleteExportPlan);

export default router;
