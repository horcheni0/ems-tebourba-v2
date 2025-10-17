import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/thermal-profiles';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `thermal-profile-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

export const uploadMiddleware = upload.single('pdfFile');

// Get all thermal profiles
export const getAllThermalProfiles = async (req: Request, res: Response) => {
  try {
    const { 
      startDate, 
      endDate, 
      controller, 
      furnace,
      page = '1',
      limit = '50'
    } = req.query;

    const whereClause: any = {};

    // Date range filter
    if (startDate && endDate) {
      whereClause.measurementDate = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    } else if (startDate) {
      whereClause.measurementDate = {
        gte: new Date(startDate as string)
      };
    } else if (endDate) {
      whereClause.measurementDate = {
        lte: new Date(endDate as string)
      };
    }

    // Controller filter
    if (controller) {
      whereClause.controller = {
        contains: controller as string,
        mode: 'insensitive'
      };
    }

    // Furnace filter
    if (furnace) {
      whereClause.furnace = furnace as string;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      prisma.thermalProfile.findMany({
        where: whereClause,
        skip,
        take: limitNum,
        orderBy: {
          measurementDate: 'desc'
        }
      }),
      prisma.thermalProfile.count({
        where: whereClause
      })
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: records,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching thermal profiles:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des profils thermiques'
    });
  }
};

// Get thermal profile by ID
export const getThermalProfileById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const record = await prisma.thermalProfile.findUnique({
      where: { id }
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Profil thermique non trouvé'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Error fetching thermal profile:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération du profil thermique'
    });
  }
};

// Create thermal profile
export const createThermalProfile = async (req: Request, res: Response) => {
  try {
    const { controller, furnace, measurementDate } = req.body;
    const file = req.file;

    // Validate required fields
    if (!controller || !furnace || !measurementDate) {
      return res.status(400).json({
        success: false,
        error: 'Contrôleur, four et date de mesure sont requis'
      });
    }

    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'Fichier PDF requis'
      });
    }

    // Create file URL
    const fileUrl = `/uploads/thermal-profiles/${file.filename}`;
    console.log('File saved:', file.filename, 'URL:', fileUrl);

    const newRecord = await prisma.thermalProfile.create({
      data: {
        controller,
        furnace,
        measurementDate: new Date(measurementDate),
        pdfFileName: file.originalname,
        pdfFileUrl: fileUrl,
        pdfFileSize: file.size
      }
    });

    res.status(201).json({
      success: true,
      data: newRecord,
      message: 'Profil thermique créé avec succès'
    });
  } catch (error) {
    console.error('Error creating thermal profile:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la création du profil thermique'
    });
  }
};

// Update thermal profile
export const updateThermalProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { controller, furnace, measurementDate } = req.body;
    const file = req.file;

    // Check if record exists
    const existingRecord = await prisma.thermalProfile.findUnique({
      where: { id }
    });

    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Profil thermique non trouvé'
      });
    }

    const updateData: any = {
      controller: controller || existingRecord.controller,
      furnace: furnace || existingRecord.furnace,
      measurementDate: measurementDate ? new Date(measurementDate) : existingRecord.measurementDate
    };

    // If new file is uploaded
    if (file) {
      // Delete old file
      const oldFilePath = path.join(process.cwd(), 'uploads', 'thermal-profiles', path.basename(existingRecord.pdfFileUrl));
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }

      updateData.pdfFileName = file.originalname;
      updateData.pdfFileUrl = `/uploads/thermal-profiles/${file.filename}`;
      updateData.pdfFileSize = file.size;
    }

    const updatedRecord = await prisma.thermalProfile.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      data: updatedRecord,
      message: 'Profil thermique mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating thermal profile:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la mise à jour du profil thermique'
    });
  }
};

// Delete thermal profile
export const deleteThermalProfile = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Get record to delete file
    const record = await prisma.thermalProfile.findUnique({
      where: { id }
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Profil thermique non trouvé'
      });
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), 'uploads', 'thermal-profiles', path.basename(record.pdfFileUrl));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete record from database
    await prisma.thermalProfile.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Profil thermique supprimé avec succès'
    });
  } catch (error) {
    console.error('Error deleting thermal profile:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la suppression du profil thermique'
    });
  }
};

// Get thermal profile statistics
export const getThermalProfileStats = async (req: Request, res: Response) => {
  try {
    const totalProfiles = await prisma.thermalProfile.count();
    
    const profilesByFurnace = await prisma.thermalProfile.groupBy({
      by: ['furnace'],
      _count: {
        furnace: true
      },
      orderBy: {
        _count: {
          furnace: 'desc'
        }
      }
    });

    const recentProfiles = await prisma.thermalProfile.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        controller: true,
        furnace: true,
        measurementDate: true,
        pdfFileName: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      data: {
        totalProfiles,
        profilesByFurnace,
        recentProfiles
      }
    });
  } catch (error) {
    console.error('Error fetching thermal profile stats:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques'
    });
  }
};
