import { Request, Response } from 'express';
import prisma from '../config/database';

// Get all export plans with optional filtering
export const getExportPlans = async (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      exportStartDate,
      exportEndDate,
      clientName,
      clientCode,
      productCode,
      lotNumber,
      page = '1',
      limit = '10'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (startDate) {
      where.date = { ...where.date, gte: new Date(startDate as string) };
    }
    if (endDate) {
      where.date = { ...where.date, lte: new Date(endDate as string) };
    }
    if (exportStartDate) {
      where.exportDate = { ...where.exportDate, gte: new Date(exportStartDate as string) };
    }
    if (exportEndDate) {
      where.exportDate = { ...where.exportDate, lte: new Date(exportEndDate as string) };
    }
    if (clientName) {
      where.clientName = { contains: clientName as string, mode: 'insensitive' };
    }
    if (clientCode) {
      where.clientCode = { contains: clientCode as string, mode: 'insensitive' };
    }
    if (productCode) {
      where.productCode = { contains: productCode as string, mode: 'insensitive' };
    }
    if (lotNumber) {
      where.lotNumber = { contains: lotNumber as string, mode: 'insensitive' };
    }

    const [exportPlans, total] = await Promise.all([
      prisma.exportPlan.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.exportPlan.count({ where })
    ]);

    res.json({
      success: true,
      data: exportPlans,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching export plans:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch export plans'
    });
  }
};

// Get a specific export plan by ID
export const getExportPlanById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const exportPlan = await prisma.exportPlan.findUnique({
      where: { id }
    });

    if (!exportPlan) {
      return res.status(404).json({
        success: false,
        error: 'Export plan not found'
      });
    }

    res.json({
      success: true,
      data: exportPlan
    });
  } catch (error) {
    console.error('Error fetching export plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch export plan'
    });
  }
};

// Create a new export plan
export const createExportPlan = async (req: Request, res: Response) => {
  try {
    const {
      date,
      exportDate,
      clientCode,
      clientName,
      productCode,
      lotNumber,
      lotQuantity,
      shippedQuantity,
      notes
    } = req.body;

    // Validate required fields
    if (!date || !exportDate || !clientCode || !clientName || !productCode || !lotNumber || !lotQuantity || !shippedQuantity) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Convert quantities to numbers for validation
    const lotQtyNum = parseInt(lotQuantity);
    const shippedQtyNum = parseInt(shippedQuantity);

    // Validate quantities
    if (lotQtyNum <= 0 || shippedQtyNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantities must be positive numbers'
      });
    }

    if (shippedQtyNum > lotQtyNum) {
      return res.status(400).json({
        success: false,
        error: 'Shipped quantity cannot exceed lot quantity'
      });
    }

    const exportPlan = await prisma.exportPlan.create({
      data: {
        date: new Date(date),
        exportDate: new Date(exportDate),
        clientCode,
        clientName,
        productCode,
        lotNumber,
        lotQuantity: lotQtyNum,
        shippedQuantity: shippedQtyNum,
        notes: notes || null
      }
    });

    res.status(201).json({
      success: true,
      data: exportPlan
    });
  } catch (error) {
    console.error('Error creating export plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create export plan'
    });
  }
};

// Update an export plan
export const updateExportPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      date,
      exportDate,
      clientCode,
      clientName,
      productCode,
      lotNumber,
      lotQuantity,
      shippedQuantity,
      notes
    } = req.body;

    // Check if export plan exists
    const existingPlan = await prisma.exportPlan.findUnique({
      where: { id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        error: 'Export plan not found'
      });
    }

    // Validate quantities if provided
    const lotQtyNum = lotQuantity ? parseInt(lotQuantity) : null;
    const shippedQtyNum = shippedQuantity ? parseInt(shippedQuantity) : null;

    if (lotQtyNum && lotQtyNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Lot quantity must be a positive number'
      });
    }

    if (shippedQtyNum && shippedQtyNum <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Shipped quantity must be a positive number'
      });
    }

    if (lotQtyNum && shippedQtyNum && shippedQtyNum > lotQtyNum) {
      return res.status(400).json({
        success: false,
        error: 'Shipped quantity cannot exceed lot quantity'
      });
    }

    const updateData: any = {};
    if (date) updateData.date = new Date(date);
    if (exportDate) updateData.exportDate = new Date(exportDate);
    if (clientCode) updateData.clientCode = clientCode;
    if (clientName) updateData.clientName = clientName;
    if (productCode) updateData.productCode = productCode;
    if (lotNumber) updateData.lotNumber = lotNumber;
    if (lotQtyNum) updateData.lotQuantity = lotQtyNum;
    if (shippedQtyNum) updateData.shippedQuantity = shippedQtyNum;
    if (notes !== undefined) updateData.notes = notes || null;

    const exportPlan = await prisma.exportPlan.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      data: exportPlan
    });
  } catch (error) {
    console.error('Error updating export plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update export plan'
    });
  }
};

// Delete an export plan
export const deleteExportPlan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if export plan exists
    const existingPlan = await prisma.exportPlan.findUnique({
      where: { id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        error: 'Export plan not found'
      });
    }

    await prisma.exportPlan.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Export plan deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting export plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete export plan'
    });
  }
};

// Get export statistics
export const getExportStats = async (req: Request, res: Response) => {
  try {
    const [
      totalPlans,
      totalQuantity,
      totalShipped,
      clientStats
    ] = await Promise.all([
      prisma.exportPlan.count(),
      prisma.exportPlan.aggregate({
        _sum: { lotQuantity: true }
      }),
      prisma.exportPlan.aggregate({
        _sum: { shippedQuantity: true }
      }),
      prisma.exportPlan.groupBy({
        by: ['clientName'],
        _count: { clientName: true },
        _sum: { shippedQuantity: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalPlans,
        totalQuantity: totalQuantity._sum.lotQuantity || 0,
        totalShipped: totalShipped._sum.shippedQuantity || 0,
        shippingRate: totalQuantity._sum.lotQuantity ? 
          ((totalShipped._sum.shippedQuantity || 0) / totalQuantity._sum.lotQuantity * 100).toFixed(2) : '0',
        clientStats: clientStats.map(stat => ({
          client: stat.clientName,
          plans: stat._count.clientName,
          totalShipped: stat._sum.shippedQuantity || 0
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching export stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch export statistics'
    });
  }
};
