import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all feeders
export const getAllFeeders = async (req: Request, res: Response) => {
  try {
    const feeders = await prisma.feeder.findMany({
      orderBy: {
        date: 'desc',
      },
    });
    res.json(feeders);
  } catch (error) {
    console.error('Error fetching feeders:', error);
    res.status(500).json({ error: 'Failed to fetch feeders' });
  }
};

// Get feeder by ID
export const getFeederById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const feeder = await prisma.feeder.findUnique({
      where: { id },
    });

    if (!feeder) {
      return res.status(404).json({ error: 'Feeder not found' });
    }

    res.json(feeder);
  } catch (error) {
    console.error('Error fetching feeder:', error);
    res.status(500).json({ error: 'Failed to fetch feeder' });
  }
};

// Create new feeder
export const createFeeder = async (req: Request, res: Response) => {
  try {
    const {
      feederNumber,
      line,
      msrActive,
      msrNote,
      panaActive,
      panaNote,
      phyActive,
      phyNote,
      phy1Active,
      phy1Note,
      phy2Active,
      phy2Note,
      gsmActive,
      gsmNote,
      smgActive,
      smgNote,
      notes
    } = req.body;

    const feeder = await prisma.feeder.create({
      data: {
        feederNumber,
        line,
        msrActive,
        msrNote,
        panaActive,
        panaNote,
        phyActive,
        phyNote,
        phy1Active,
        phy1Note,
        phy2Active,
        phy2Note,
        gsmActive,
        gsmNote,
        smgActive,
        smgNote,
        notes
      },
    });

    res.status(201).json(feeder);
  } catch (error) {
    console.error('Error creating feeder:', error);
    res.status(500).json({ error: 'Failed to create feeder' });
  }
};

// Update feeder
export const updateFeeder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      feederNumber,
      line,
      msrActive,
      msrNote,
      panaActive,
      panaNote,
      phyActive,
      phyNote,
      phy1Active,
      phy1Note,
      phy2Active,
      phy2Note,
      gsmActive,
      gsmNote,
      smgActive,
      smgNote,
      notes
    } = req.body;

    const feeder = await prisma.feeder.update({
      where: { id },
      data: {
        feederNumber,
        line,
        msrActive,
        msrNote,
        panaActive,
        panaNote,
        phyActive,
        phyNote,
        phy1Active,
        phy1Note,
        phy2Active,
        phy2Note,
        gsmActive,
        gsmNote,
        smgActive,
        smgNote,
        notes
      },
    });

    res.json(feeder);
  } catch (error) {
    console.error('Error updating feeder:', error);
    res.status(500).json({ error: 'Failed to update feeder' });
  }
};

// Delete feeder
export const deleteFeeder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.feeder.delete({
      where: { id },
    });

    res.json({ message: 'Feeder deleted successfully' });
  } catch (error) {
    console.error('Error deleting feeder:', error);
    res.status(500).json({ error: 'Failed to delete feeder' });
  }
};

// Get feeder statistics
export const getFeederStats = async (req: Request, res: Response) => {
  try {
    // Get total count of feeders
    const totalFeeders = await prisma.feeder.count();

    // Get count by line
    const countByLine = await prisma.feeder.groupBy({
      by: ['line'],
      _count: {
        _all: true,
      },
    });

    // Get recent feeders
    const recentFeeders = await prisma.feeder.findMany({
      take: 5,
      orderBy: {
        date: 'desc',
      },
    });

    res.json({
      totalFeeders,
      countByLine,
      recentFeeders,
    });
  } catch (error) {
    console.error('Error fetching feeder stats:', error);
    res.status(500).json({ error: 'Failed to fetch feeder statistics' });
  }
};
