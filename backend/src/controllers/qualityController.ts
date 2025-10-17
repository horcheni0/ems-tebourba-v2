import { Request, Response } from 'express';
import { PrismaClient, ControlStatus } from '@prisma/client';

const prisma = new PrismaClient();

// Get all quality control SMD records
export const getAllQualityControlSMD = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, line, status } = req.query;
    
    // Build filter conditions
    const whereClause: any = {};
    
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    } else if (startDate) {
      whereClause.date = {
        gte: new Date(startDate as string)
      };
    } else if (endDate) {
      whereClause.date = {
        lte: new Date(endDate as string)
      };
    }
    
    if (line) {
      whereClause.line = parseInt(line as string);
    }
    
    if (status === 'approved') {
      whereClause.qualityApproval = true;
    } else if (status === 'pending') {
      whereClause.qualityApproval = false;
    }
    
    const records = await prisma.qualityControlSMD.findMany({
      where: whereClause,
      orderBy: {
        date: 'desc'
      }
    });

    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Error fetching quality control SMD records:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality control records'
    });
  }
};

// Get a specific quality control SMD record by ID
export const getQualityControlSMDById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const record = await prisma.qualityControlSMD.findUnique({
      where: { id }
    });
    
    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Quality control record not found'
      });
    }
    
    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Error fetching quality control SMD record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality control record'
    });
  }
};

// Create a new quality control SMD record
export const createQualityControlSMD = async (req: Request, res: Response) => {
  try {
    const {
      date,
      shift,
      line,
      cardCode,
      lot,
      operator,
      mpmStatus,
      msrStatus,
      panaStatus,
      phyStatus,
      gsmStatus,
      samsungStatus,
      fourStatus,
      aoiStatus,
      thermalProfile,
      chariotNumber,
      chariotPartsOk,
      notes,
      qualityApproval,
      approvedBy
    } = req.body;
    
    // Validate required fields
    if (!line) {
      return res.status(400).json({
        success: false,
        error: 'Line number is required'
      });
    }
    
    // Create the record
    const newRecord = await prisma.qualityControlSMD.create({
      data: {
        date: date ? new Date(date) : new Date(),
        shift: shift ? parseInt(shift) : null,
        line: parseInt(line),
        cardCode: cardCode || null,
        lot: lot || null,
        operator: operator || null,
        mpmStatus: mpmStatus ? mpmStatus as ControlStatus : null,
        msrStatus: msrStatus ? msrStatus as ControlStatus : null,
        panaStatus: panaStatus ? panaStatus as ControlStatus : null,
        phyStatus: phyStatus ? phyStatus as ControlStatus : null,
        gsmStatus: gsmStatus ? gsmStatus as ControlStatus : null,
        samsungStatus: samsungStatus ? samsungStatus as ControlStatus : null,
        fourStatus: fourStatus ? fourStatus as ControlStatus : null,
        aoiStatus: aoiStatus ? aoiStatus as ControlStatus : null,
        thermalProfile: thermalProfile === true,
        chariotNumber: chariotNumber || null,
        chariotPartsOk: chariotPartsOk === true,
        notes: notes || null,
        qualityApproval: qualityApproval === true,
        approvedBy: approvedBy || null
      }
    });
    
    res.status(201).json({
      success: true,
      data: newRecord
    });
  } catch (error) {
    console.error('Error creating quality control SMD record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create quality control record',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update a quality control SMD record
export const updateQualityControlSMD = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      date,
      shift,
      line,
      cardCode,
      lot,
      operator,
      mpmStatus,
      msrStatus,
      panaStatus,
      phyStatus,
      gsmStatus,
      samsungStatus,
      fourStatus,
      aoiStatus,
      thermalProfile,
      chariotNumber,
      chariotPartsOk,
      notes,
      qualityApproval,
      approvedBy
    } = req.body;
    
    // Check if record exists
    const existingRecord = await prisma.qualityControlSMD.findUnique({
      where: { id }
    });
    
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Quality control record not found'
      });
    }
    
    // Update the record
    const updatedRecord = await prisma.qualityControlSMD.update({
      where: { id },
      data: {
        date: date ? new Date(date) : undefined,
        shift: shift !== undefined ? parseInt(shift) : undefined,
        line: line ? parseInt(line) : undefined,
        cardCode: cardCode !== undefined ? cardCode : undefined,
        lot: lot !== undefined ? lot : undefined,
        operator: operator !== undefined ? operator : undefined,
        mpmStatus: mpmStatus !== undefined ? mpmStatus as ControlStatus : undefined,
        msrStatus: msrStatus !== undefined ? msrStatus as ControlStatus : undefined,
        panaStatus: panaStatus !== undefined ? panaStatus as ControlStatus : undefined,
        phyStatus: phyStatus !== undefined ? phyStatus as ControlStatus : undefined,
        gsmStatus: gsmStatus !== undefined ? gsmStatus as ControlStatus : undefined,
        samsungStatus: samsungStatus !== undefined ? samsungStatus as ControlStatus : undefined,
        fourStatus: fourStatus !== undefined ? fourStatus as ControlStatus : undefined,
        aoiStatus: aoiStatus !== undefined ? aoiStatus as ControlStatus : undefined,
        thermalProfile: thermalProfile !== undefined ? thermalProfile : undefined,
        chariotNumber: chariotNumber !== undefined ? chariotNumber : undefined,
        chariotPartsOk: chariotPartsOk !== undefined ? chariotPartsOk : undefined,
        notes: notes !== undefined ? notes : undefined,
        qualityApproval: qualityApproval !== undefined ? qualityApproval : undefined,
        approvedBy: approvedBy !== undefined ? approvedBy : undefined
      }
    });
    
    res.json({
      success: true,
      data: updatedRecord
    });
  } catch (error) {
    console.error('Error updating quality control SMD record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update quality control record'
    });
  }
};

// Delete a quality control SMD record
export const deleteQualityControlSMD = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Check if record exists
    const existingRecord = await prisma.qualityControlSMD.findUnique({
      where: { id }
    });
    
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Quality control record not found'
      });
    }
    
    // Delete the record
    await prisma.qualityControlSMD.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Quality control record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting quality control SMD record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete quality control record'
    });
  }
};

// Get quality control statistics
export const getQualityControlStats = async (req: Request, res: Response) => {
  try {
    // Get total count
    const totalCount = await prisma.qualityControlSMD.count();
    
    // Get approved count
    const approvedCount = await prisma.qualityControlSMD.count({
      where: { qualityApproval: true }
    });
    
    // Get counts by line
    const lineStats = await prisma.qualityControlSMD.groupBy({
      by: ['line'],
      _count: {
        _all: true,
      },
      orderBy: {
        line: 'asc',
      },
    });
    
    // Get recent records
    const recentRecords = await prisma.qualityControlSMD.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        date: true,
        line: true,
        cardCode: true,
        lot: true,
        qualityApproval: true
      }
    });
    
    res.json({
      success: true,
      data: {
        totalCount,
        approvedCount,
        pendingCount: totalCount - approvedCount,
        approvalRate: totalCount > 0 ? (approvedCount / totalCount) * 100 : 0,
        lineStats,
        recentRecords
      }
    });
  } catch (error) {
    console.error('Error fetching quality control statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality control statistics'
    });
  }
};
