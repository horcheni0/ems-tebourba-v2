import { Request, Response } from 'express';
import prisma from '../config/database';

// Get all quality documents with filtering
export const getAllQualityDocuments = async (req: Request, res: Response) => {
  try {
    const { 
      startDate, 
      endDate, 
      controller, 
      line, 
      cardCode, 
      lot, 
      conducteur, 
      fourName, 
      aoiName, 
      hasProblems 
    } = req.query;
    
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
    
    if (controller) {
      whereClause.controller = {
        contains: controller as string,
        mode: 'insensitive'
      };
    }
    
    if (line) {
      whereClause.line = line as string;
    }
    
    if (cardCode) {
      whereClause.cardCode = {
        contains: cardCode as string,
        mode: 'insensitive'
      };
    }
    
    if (lot) {
      whereClause.lot = {
        contains: lot as string,
        mode: 'insensitive'
      };
    }
    
    if (conducteur) {
      whereClause.conducteur = {
        contains: conducteur as string,
        mode: 'insensitive'
      };
    }
    
    if (fourName) {
      whereClause.fourName = {
        contains: fourName as string,
        mode: 'insensitive'
      };
    }
    
    if (aoiName) {
      whereClause.aoiName = {
        contains: aoiName as string,
        mode: 'insensitive'
      };
    }
    
    if (hasProblems !== undefined) {
      whereClause.hasProblems = hasProblems === 'true';
    }
    
    const documents = await prisma.qualityDocument.findMany({
      where: whereClause,
      orderBy: {
        date: 'desc'
      }
    });

    res.json({
      success: true,
      data: documents
    });
  } catch (error) {
    console.error('Error fetching quality documents:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality documents'
    });
  }
};

// Get a specific quality document by ID
export const getQualityDocumentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const document = await prisma.qualityDocument.findUnique({
      where: { id }
    });
    
    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Quality document not found'
      });
    }
    
    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Error fetching quality document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality document'
    });
  }
};

// Create a new quality document
export const createQualityDocument = async (req: Request, res: Response) => {
  try {
    const {
      date,
      controller,
      line,
      cardCode,
      lot,
      shift,
      approligne,
      approligneStatus,
      for30r,
      for094,
      conducteur,
      conducteurStatus,
      fourName,
      fourStatus,
      thermalProfile,
      aoiName,
      aoiStatus,
      for252,
      chariotNumber,
      chariotPartsIdentified,
      trier,
      nettoyer,
      standardiser,
      ranger,
      suivre,
      hasProblems,
      lineProblems,
      problemMachines,
      notes
    } = req.body;
    
    // Validate required fields
    if (!controller || !line) {
      return res.status(400).json({
        success: false,
        error: 'Controller and line are required'
      });
    }
    
    // Create the document
    const newDocument = await prisma.qualityDocument.create({
      data: {
        date: date ? new Date(date) : new Date(),
        controller,
        line,
        cardCode: cardCode || null,
        lot: lot || null,
        shift: shift || null,
        approligne: approligne || null,
        approligneStatus: approligneStatus || null,
        for30r: for30r === true,
        for094: for094 === true,
        conducteur: conducteur || null,
        conducteurStatus: conducteurStatus || null,
        fourName: fourName || null,
        fourStatus: fourStatus || null,
        thermalProfile: thermalProfile === true,
        aoiName: aoiName || null,
        aoiStatus: aoiStatus || null,
        for252: for252 === true,
        chariotNumber: chariotNumber === true,
        chariotPartsIdentified: chariotPartsIdentified === true,
        trier: trier === true,
        nettoyer: nettoyer === true,
        standardiser: standardiser === true,
        ranger: ranger === true,
        suivre: suivre === true,
        hasProblems: hasProblems === true,
        lineProblems: lineProblems || null,
        problemMachines: problemMachines || null,
        notes: notes || null
      }
    });
    
    res.status(201).json({
      success: true,
      data: newDocument
    });
  } catch (error) {
    console.error('Error creating quality document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create quality document',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update a quality document
export const updateQualityDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      date,
      controller,
      line,
      cardCode,
      lot,
      shift,
      approligne,
      approligneStatus,
      for30r,
      for094,
      conducteur,
      conducteurStatus,
      fourName,
      fourStatus,
      thermalProfile,
      aoiName,
      aoiStatus,
      for252,
      chariotNumber,
      chariotPartsIdentified,
      trier,
      nettoyer,
      standardiser,
      ranger,
      suivre,
      hasProblems,
      lineProblems,
      problemMachines,
      notes
    } = req.body;
    
    // Check if document exists
    const existingDocument = await prisma.qualityDocument.findUnique({
      where: { id }
    });
    
    if (!existingDocument) {
      return res.status(404).json({
        success: false,
        error: 'Quality document not found'
      });
    }
    
    // Update the document
    const updatedDocument = await prisma.qualityDocument.update({
      where: { id },
      data: {
        date: date ? new Date(date) : undefined,
        controller: controller !== undefined ? controller : undefined,
        line: line !== undefined ? line : undefined,
        cardCode: cardCode !== undefined ? cardCode : undefined,
        lot: lot !== undefined ? lot : undefined,
        shift: shift !== undefined ? shift : undefined,
        approligne: approligne !== undefined ? approligne : undefined,
        approligneStatus: approligneStatus !== undefined ? approligneStatus : undefined,
        for30r: for30r !== undefined ? for30r : undefined,
        for094: for094 !== undefined ? for094 : undefined,
        conducteur: conducteur !== undefined ? conducteur : undefined,
        conducteurStatus: conducteurStatus !== undefined ? conducteurStatus : undefined,
        fourName: fourName !== undefined ? fourName : undefined,
        fourStatus: fourStatus !== undefined ? fourStatus : undefined,
        thermalProfile: thermalProfile !== undefined ? thermalProfile : undefined,
        aoiName: aoiName !== undefined ? aoiName : undefined,
        aoiStatus: aoiStatus !== undefined ? aoiStatus : undefined,
        for252: for252 !== undefined ? for252 : undefined,
        chariotNumber: chariotNumber !== undefined ? chariotNumber : undefined,
        chariotPartsIdentified: chariotPartsIdentified !== undefined ? chariotPartsIdentified : undefined,
        trier: trier !== undefined ? trier : undefined,
        nettoyer: nettoyer !== undefined ? nettoyer : undefined,
        standardiser: standardiser !== undefined ? standardiser : undefined,
        ranger: ranger !== undefined ? ranger : undefined,
        suivre: suivre !== undefined ? suivre : undefined,
        hasProblems: hasProblems !== undefined ? hasProblems : undefined,
        lineProblems: lineProblems !== undefined ? lineProblems : undefined,
        problemMachines: problemMachines !== undefined ? problemMachines : undefined,
        notes: notes !== undefined ? notes : undefined
      }
    });
    
    res.json({
      success: true,
      data: updatedDocument
    });
  } catch (error) {
    console.error('Error updating quality document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update quality document'
    });
  }
};

// Delete a quality document
export const deleteQualityDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Check if document exists
    const existingDocument = await prisma.qualityDocument.findUnique({
      where: { id }
    });
    
    if (!existingDocument) {
      return res.status(404).json({
        success: false,
        error: 'Quality document not found'
      });
    }
    
    // Delete the document
    await prisma.qualityDocument.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Quality document deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting quality document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete quality document'
    });
  }
};

// Get quality document statistics
export const getQualityDocumentStats = async (req: Request, res: Response) => {
  try {
    // Get total count
    const totalCount = await prisma.qualityDocument.count();
    
    // Get counts by line
    const lineStats = await prisma.qualityDocument.groupBy({
      by: ['line'],
      _count: {
        _all: true
      },
      orderBy: {
        line: 'asc'
      }
    });
    
    // Get counts by problem status
    const problemStats = await prisma.qualityDocument.groupBy({
      by: ['hasProblems'],
      _count: {
        _all: true
      }
    });
    
    // Get recent documents
    const recentDocuments = await prisma.qualityDocument.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        date: true,
        controller: true,
        line: true,
        cardCode: true,
        lot: true,
        hasProblems: true
      }
    });
    
    res.json({
      success: true,
      data: {
        totalCount,
        lineStats,
        problemStats,
        recentDocuments
      }
    });
  } catch (error) {
    console.error('Error fetching quality document statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch quality document statistics'
    });
  }
};
