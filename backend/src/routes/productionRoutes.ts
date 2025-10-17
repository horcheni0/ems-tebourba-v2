import { Router } from 'express';
import {
  getProductionEntries,
  getProductionEntryById,
  createProductionEntry,
  updateProductionEntry,
  deleteProductionEntry
} from '../controllers/productionController';

const router = Router();

// GET /api/production - Get all production entries with filtering
router.get('/', getProductionEntries);

// GET /api/production/:id - Get production entry by ID
router.get('/:id', getProductionEntryById);

// POST /api/production - Create new production entry
router.post('/', createProductionEntry);

// PUT /api/production/:id - Update production entry
router.put('/:id', updateProductionEntry);

// DELETE /api/production/:id - Delete production entry
router.delete('/:id', deleteProductionEntry);

export default router;
