import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUsersByRole
} from '../controllers/userController';

const router = Router();

// GET /api/users - Get all users
router.get('/', getAllUsers);

// GET /api/users/role/:role - Get users by role (must come before /:id)
router.get('/role/:role', getUsersByRole);

// GET /api/users/:id - Get user by ID
router.get('/:id', getUserById);

// POST /api/users - Create new user
router.post('/', createUser);

// PUT /api/users/:id - Update user
router.put('/:id', updateUser);

// DELETE /api/users/:id - Delete user
router.delete('/:id', deleteUser);

export default router;
