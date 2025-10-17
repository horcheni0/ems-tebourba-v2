import { Request, Response } from 'express';
import prisma from '../config/database';
import { Role } from '@prisma/client';

// Get all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
};

// Get user by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = id; // MongoDB uses string IDs

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        productionEntries: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user'
    });
  }
};

// Create new user
export const createUser = async (req: Request, res: Response) => {
  try {
    const { nom, prenom, role, note, remarques, line } = req.body;

    // Validation
    if (!nom || !prenom || !role) {
      return res.status(400).json({
        success: false,
        error: 'Nom, prenom, and role are required'
      });
    }

    if (!Object.values(Role).includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be CONDUCTEUR_MACHINE, AVANT_FOUR, or AOI'
      });
    }

    if (line && (line < 1 || line > 6)) {
      return res.status(400).json({
        success: false,
        error: 'Line must be between 1 and 6'
      });
    }

    if (note && (note < 0 || note > 10)) {
      return res.status(400).json({
        success: false,
        error: 'Note must be between 0 and 10'
      });
    }

    const user = await prisma.user.create({
      data: {
        nom,
        prenom,
        role,
        note: note || 0,
        remarques,
        line: line || null
      }
    });

    res.status(201).json({
      success: true,
      data: user,
      message: 'User created successfully'
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create user'
    });
  }
};

// Update user
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = id; // MongoDB uses string IDs
    const { nom, prenom, role, note, remarques, line } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID'
      });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Validation
    if (role && !Object.values(Role).includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be CONDUCTEUR_MACHINE, AVANT_FOUR, or AOI'
      });
    }

    if (line && (line < 1 || line > 6)) {
      return res.status(400).json({
        success: false,
        error: 'Line must be between 1 and 6'
      });
    }

    if (note && (note < 0 || note > 10)) {
      return res.status(400).json({
        success: false,
        error: 'Note must be between 0 and 10'
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        nom,
        prenom,
        role,
        note,
        remarques,
        line
      }
    });

    res.json({
      success: true,
      data: updatedUser,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user'
    });
  }
};

// Delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = id; // MongoDB uses string IDs

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID'
      });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete user'
    });
  }
};

// Get users by role
export const getUsersByRole = async (req: Request, res: Response) => {
  try {
    const { role } = req.params;

    if (!Object.values(Role).includes(role as Role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role'
      });
    }

    const users = await prisma.user.findMany({
      where: { role: role as Role },
      orderBy: { nom: 'asc' }
    });

    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users by role'
    });
  }
};
