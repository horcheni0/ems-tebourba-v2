import { Router } from 'express';
import {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getAllClientCards,
  getClientCardsByClientId,
  createClientCard,
  updateClientCard,
  deleteClientCard,
  getClientStats
} from '../controllers/clientController';

const router = Router();

// Client routes
router.get('/', getAllClients);
router.get('/stats', getClientStats);
router.get('/:id', getClientById);
router.post('/', createClient);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);

// Client card routes
router.get('/:clientId/cards', getClientCardsByClientId);
router.post('/cards', createClientCard);
router.put('/cards/:id', updateClientCard);
router.delete('/cards/:id', deleteClientCard);

// All cards route
router.get('/cards/all', getAllClientCards);

export default router;
