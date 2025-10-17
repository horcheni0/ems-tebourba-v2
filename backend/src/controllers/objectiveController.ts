import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all line objectives
export const getAllObjectives = async (req: Request, res: Response) => {
  try {
    const objectives = await prisma.lineObjective.findMany({
      orderBy: [
        { line: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.json({
      success: true,
      data: objectives
    });
  } catch (error) {
    console.error('Error fetching objectives:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch objectives'
    });
  }
};

// Get active objectives for all lines
export const getActiveObjectives = async (req: Request, res: Response) => {
  try {
    const objectives = await prisma.lineObjective.findMany({
      where: {
        isActive: true
      },
      orderBy: [
        { line: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.json({
      success: true,
      data: objectives
    });
  } catch (error) {
    console.error('Error fetching active objectives:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch active objectives'
    });
  }
};

// Get current line objectives (simplified)
export const getCurrentLineObjectives = async (req: Request, res: Response) => {
  try {
    const objectives = await prisma.lineObjective.findMany({
      where: {
        isActive: true
      },
      orderBy: [
        { line: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    // Return simplified version of the objectives
    const simplifiedObjectives = objectives.map(obj => ({
      line: obj.line,
      objective: obj.objective,
      cardCode: obj.cardCode,
      lot: obj.lot,
      isActive: obj.isActive,
      createdAt: obj.createdAt
    }));
    
    res.json({
      success: true,
      data: simplifiedObjectives
    });
  } catch (error) {
    console.error('Error fetching line objectives:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch line objectives'
    });
  }
};

// Create or update a line objective
export const createLineObjective = async (req: Request, res: Response) => {
  try {
    const { line, objective, cardCode, lot } = req.body;

    console.log('Request body:', { line, objective, cardCode, lot });

    // Validate required fields
    if (!line || !objective) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: line, objective'
      });
    }

    // Validate line number (1-6)
    if (line < 1 || line > 6) {
      return res.status(400).json({
        success: false,
        error: 'Line number must be between 1 and 6'
      });
    }

    // Validate objective value
    if (objective <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Objective must be greater than 0'
      });
    }

    // Parse values to ensure correct types
    const lineNumber = parseInt(line.toString());
    const objectiveValue = parseInt(objective.toString());
    const cardCodeValue = cardCode || null;
    const lotValue = lot || null;

    // Check if there's already an active objective for this line
    const existingObjective = await prisma.lineObjective.findFirst({
      where: {
        line: lineNumber,
        isActive: true
      }
    });

    let newObjective;

    if (existingObjective) {
      // Deactivate the existing objective
      await prisma.lineObjective.update({
        where: { id: existingObjective.id },
        data: { isActive: false }
      });

      // Create a modification record if values changed
      if (existingObjective.objective !== objectiveValue || 
          existingObjective.cardCode !== cardCodeValue || 
          existingObjective.lot !== lotValue) {
        
        await prisma.objectiveModification.create({
          data: {
            line: lineNumber,
            oldObjective: existingObjective.objective,
            newObjective: objectiveValue,
            oldCardCode: existingObjective.cardCode,
            newCardCode: cardCodeValue,
            oldLot: existingObjective.lot,
            newLot: lotValue,
            modifiedBy: 'System'
          }
        });
      }

      // Create new active objective
      newObjective = await prisma.lineObjective.create({
        data: {
          line: lineNumber,
          objective: objectiveValue,
          cardCode: cardCodeValue,
          lot: lotValue,
          isActive: true
        }
      });
    } else {
      // Create new objective if none exists
      newObjective = await prisma.lineObjective.create({
        data: {
          line: lineNumber,
          objective: objectiveValue,
          cardCode: cardCodeValue,
          lot: lotValue,
          isActive: true
        }
      });
    }

    res.status(201).json({
      success: true,
      data: newObjective
    });
  } catch (error) {
    console.error('Error creating/updating objective:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    res.status(500).json({
      success: false,
      error: 'Failed to create/update objective',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update an existing objective
export const updateObjective = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { line, objective, cardCode, lot } = req.body;

    // Validate required fields
    if (!line || !objective) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: line, objective'
      });
    }

    // Validate line number (1-6)
    if (line < 1 || line > 6) {
      return res.status(400).json({
        success: false,
        error: 'Line number must be between 1 and 6'
      });
    }

    // Validate objective value
    if (objective <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Objective must be greater than 0'
      });
    }

    // Check if objective exists
    const existingObjective = await prisma.lineObjective.findUnique({
      where: { id }
    });

    if (!existingObjective) {
      return res.status(404).json({
        success: false,
        error: 'Objective not found'
      });
    }

    // Create modification record
    await prisma.objectiveModification.create({
      data: {
        line: parseInt(line.toString()),
        oldObjective: existingObjective.objective,
        newObjective: parseInt(objective.toString()),
        oldCardCode: existingObjective.cardCode,
        newCardCode: cardCode || null,
        oldLot: existingObjective.lot,
        newLot: lot || null,
        modifiedBy: 'System'
      }
    });

    // Update the objective
    const updatedObjective = await prisma.lineObjective.update({
      where: { id },
      data: {
        line: parseInt(line.toString()),
        objective: parseInt(objective.toString()),
        cardCode: cardCode || null,
        lot: lot || null
      }
    });

    res.json({
      success: true,
      data: updatedObjective
    });
  } catch (error) {
    console.error('Error updating objective:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update objective'
    });
  }
};

// Delete an objective
export const deleteObjective = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if objective exists
    const existingObjective = await prisma.lineObjective.findUnique({
      where: { id }
    });

    if (!existingObjective) {
      return res.status(404).json({
        success: false,
        error: 'Objective not found'
      });
    }

    // Soft delete by setting isActive to false
    await prisma.lineObjective.update({
      where: { id },
      data: { isActive: false }
    });

    res.json({
      success: true,
      message: 'Objective deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting objective:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete objective'
    });
  }
};

// Get all objective modifications
export const getAllObjectiveModifications = async (req: Request, res: Response) => {
  try {
    const modifications = await prisma.objectiveModification.findMany({
      orderBy: {
        modifiedAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: modifications
    });
  } catch (error) {
    console.error('Error fetching objective modifications:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch objective modifications'
    });
  }
};

// Get modifications for a specific line
export const getObjectiveModifications = async (req: Request, res: Response) => {
  try {
    const { line } = req.params;
    const lineNumber = parseInt(line || '1');

    // Validate line number
    if (isNaN(lineNumber) || lineNumber < 1 || lineNumber > 6) {
      return res.status(400).json({
        success: false,
        error: 'Invalid line number'
      });
    }

    const modifications = await prisma.objectiveModification.findMany({
      where: {
        line: lineNumber
      },
      orderBy: {
        modifiedAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: modifications
    });
  } catch (error) {
    console.error('Error fetching modifications for line:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch modifications for line'
    });
  }
};
