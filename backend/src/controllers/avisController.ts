import { Request, Response } from 'express';
import prisma from '../config/database';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/avis-files';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for PDF and images
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Type de fichier non supporté. Seuls les PDF et images sont autorisés.'), false);
  }
};

export const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Get all avis records with optional filtering
export const getAvisRecords = async (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      controller,
      userName,
      page = '1',
      limit = '10'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(startDate as string) };
    }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate as string) };
    }
    if (controller) {
      where.controller = { contains: controller as string, mode: 'insensitive' };
    }
    if (userName) {
      where.userName = { contains: userName as string, mode: 'insensitive' };
    }

    const [avisRecords, total] = await Promise.all([
      prisma.avis.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              nom: true,
              prenom: true,
              role: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.avis.count({ where })
    ]);

    res.json({
      success: true,
      data: avisRecords,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching avis records:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch avis records'
    });
  }
};

// Get a specific avis record by ID
export const getAvisById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const avisRecord = await prisma.avis.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            role: true
          }
        }
      }
    });

    if (!avisRecord) {
      return res.status(404).json({
        success: false,
        error: 'Avis record not found'
      });
    }

    res.json({
      success: true,
      data: avisRecord
    });
  } catch (error) {
    console.error('Error fetching avis record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch avis record'
    });
  }
};

// Create a new avis record
export const createAvis = async (req: Request, res: Response) => {
  try {
    const {
      controller,
      userId,
      userName,
      notes
    } = req.body;

    // Validate required fields
    if (!controller || !userName) {
      return res.status(400).json({
        success: false,
        error: 'Controller and userName are required fields'
      });
    }

    // Handle file upload
    let fileData = {};
    if (req.file) {
      fileData = {
        fileName: req.file.originalname,
        fileUrl: req.file.path,
        fileType: req.file.mimetype,
        fileSize: req.file.size
      };
    }

    const avisData: any = {
      controller,
      userName,
      notes: notes || null,
      ...fileData
    };

    // Add user relation if userId is provided
    if (userId) {
      avisData.userId = userId;
    }

    const avisRecord = await prisma.avis.create({
      data: avisData,
      include: {
        user: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            role: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: avisRecord
    });
  } catch (error) {
    console.error('Error creating avis record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create avis record'
    });
  }
};

// Update an avis record
export const updateAvis = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      controller,
      userId,
      userName,
      notes
    } = req.body;

    // Check if avis record exists
    const existingRecord = await prisma.avis.findUnique({
      where: { id }
    });

    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Avis record not found'
      });
    }

    const updateData: any = {};
    if (controller) updateData.controller = controller;
    if (userName) updateData.userName = userName;
    if (notes !== undefined) updateData.notes = notes || null;
    if (userId !== undefined) updateData.userId = userId || null;

    // Handle file upload
    if (req.file) {
      // Delete old file if exists
      if (existingRecord.fileUrl && fs.existsSync(existingRecord.fileUrl)) {
        fs.unlinkSync(existingRecord.fileUrl);
      }

      updateData.fileName = req.file.originalname;
      updateData.fileUrl = req.file.path;
      updateData.fileType = req.file.mimetype;
      updateData.fileSize = req.file.size;
    }

    const avisRecord = await prisma.avis.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            role: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: avisRecord
    });
  } catch (error) {
    console.error('Error updating avis record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update avis record'
    });
  }
};

// Delete an avis record
export const deleteAvis = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if avis record exists
    const existingRecord = await prisma.avis.findUnique({
      where: { id }
    });

    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Avis record not found'
      });
    }

    // Delete associated file if exists
    if (existingRecord.fileUrl && fs.existsSync(existingRecord.fileUrl)) {
      fs.unlinkSync(existingRecord.fileUrl);
    }

    await prisma.avis.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Avis record deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting avis record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete avis record'
    });
  }
};

// Get avis statistics
export const getAvisStats = async (req: Request, res: Response) => {
  try {
    const [
      totalRecords,
      recordsWithFiles,
      controllerStats,
      recentRecords
    ] = await Promise.all([
      prisma.avis.count(),
      prisma.avis.count({
        where: {
          fileUrl: { not: null }
        }
      }),
      prisma.avis.groupBy({
        by: ['controller'],
        _count: { controller: true },
        orderBy: { _count: { controller: 'desc' } },
        take: 10
      }),
      prisma.avis.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              nom: true,
              prenom: true
            }
          }
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalRecords,
        recordsWithFiles,
        filesUploadRate: totalRecords > 0 ? 
          ((recordsWithFiles / totalRecords) * 100).toFixed(2) : '0',
        controllerStats: controllerStats.map(stat => ({
          controller: stat.controller,
          count: stat._count.controller
        })),
        recentRecords
      }
    });
  } catch (error) {
    console.error('Error fetching avis stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch avis statistics'
    });
  }
};

// Download file
export const downloadFile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const avisRecord = await prisma.avis.findUnique({
      where: { id }
    });

    if (!avisRecord || !avisRecord.fileUrl) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    if (!fs.existsSync(avisRecord.fileUrl)) {
      return res.status(404).json({
        success: false,
        error: 'File not found on disk'
      });
    }

    res.download(avisRecord.fileUrl, avisRecord.fileName || 'download');
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to download file'
    });
  }
};


