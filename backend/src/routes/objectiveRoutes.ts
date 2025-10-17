import express from 'express';
import {
  getAllObjectives,
  getActiveObjectives,
  getCurrentLineObjectives,
  createLineObjective,
  updateObjective,
  deleteObjective,
  getAllObjectiveModifications,
  getObjectiveModifications
} from '../controllers/objectiveController';

const router = express.Router();

// GET /api/objectives - Get all objectives
router.get('/', getAllObjectives);

// GET /api/objectives/active - Get active objectives for all lines
router.get('/active', getActiveObjectives);

// GET /api/objectives/current - Get current line objectives
router.get('/current', getCurrentLineObjectives);

// POST /api/objectives/line - Create or update a line objective
router.post('/line', createLineObjective);

// PUT /api/objectives/:id - Update an objective
router.put('/:id', updateObjective);

// DELETE /api/objectives/:id - Delete an objective
router.delete('/:id', deleteObjective);

// GET /api/objectives/modifications/all - Get all objective modifications
router.get('/modifications/all', getAllObjectiveModifications);

// GET /api/objectives/modifications/:line - Get modifications for a specific line
router.get('/modifications/:line', getObjectiveModifications);

export default router;
