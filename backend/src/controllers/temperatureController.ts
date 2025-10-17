import { Request, Response } from 'express';
import prisma from '../config/database';

// Get all temperature controls with optional filtering
export const getTemperatureControls = async (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      controller,
      zone,
      page = '1',
      limit = '50'
    } = req.query;

    console.log('Temperature Controller - Query params:', { startDate, endDate, controller, zone, page, limit });

    // Debug: Check total records in database
    const totalRecords = await prisma.temperatureControl.count();
    console.log('Total temperature records in database:', totalRecords);

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter conditions
    const where: any = {};

    if (startDate || endDate) {
      where.measurementDate = {};
      if (startDate) {
        // Set start date to beginning of day (00:00:00)
        const start = new Date(startDate as string);
        start.setHours(0, 0, 0, 0);
        where.measurementDate.gte = start;
        console.log('Start date filter:', start);
      }
      if (endDate) {
        // Set end date to end of day (23:59:59.999)
        const end = new Date(endDate as string);
        end.setHours(23, 59, 59, 999);
        where.measurementDate.lte = end;
        console.log('End date filter:', end);
      }
    }
    if (controller) {
      where.controller = { contains: controller as string, mode: 'insensitive' };
    }
    if (zone) {
      where.zone = zone as string;
    }

    console.log('Temperature Controller - Where clause:', JSON.stringify(where, null, 2));

    const [temperatureControls, total] = await Promise.all([
      prisma.temperatureControl.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.temperatureControl.count({ where })
    ]);

    // Debug: Log some sample measurement dates
    if (temperatureControls.length > 0) {
      console.log('Sample measurement dates in database:');
      temperatureControls.slice(0, 3).forEach((record, index) => {
        console.log(`Record ${index + 1}:`, {
          id: record.id,
          measurementDate: record.measurementDate,
          controller: record.controller,
          zone: record.zone
        });
      });
    } else {
      console.log('No temperature controls found with current filters');
    }

    res.json({
      success: true,
      data: temperatureControls,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching temperature controls:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch temperature controls'
    });
  }
};

// Get a specific temperature control by ID
export const getTemperatureControlById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const temperatureControl = await prisma.temperatureControl.findUnique({
      where: { id }
    });

    if (!temperatureControl) {
      return res.status(404).json({
        success: false,
        error: 'Temperature control not found'
      });
    }

    res.json({
      success: true,
      data: temperatureControl
    });
  } catch (error) {
    console.error('Error fetching temperature control:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch temperature control'
    });
  }
};

// Create a new temperature control record
export const createTemperatureControl = async (req: Request, res: Response) => {
  try {
    const {
      controller,
      zone,
      measurementDate,
      hour,
      zone1Temp,
      zone2Temp,
      zone3Temp,
      zone4Temp,
      zone5Temp,
      temperatureObservations,
      zone1Humidity,
      zone2Humidity,
      zone3Humidity,
      zone4Humidity,
      zone5Humidity,
      humidityObservations
    } = req.body;

    // Validate required fields
    if (!controller || !zone || !measurementDate || !hour) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: controller, zone, measurementDate, and hour are required'
      });
    }

    // Validate temperature values (should be between 19-25°C if provided)
    const tempFields = [zone1Temp, zone2Temp, zone3Temp, zone4Temp, zone5Temp];
    for (const temp of tempFields) {
      if (temp !== null && temp !== undefined && temp !== '') {
        const tempValue = parseFloat(temp);
        if (isNaN(tempValue) || tempValue < 19 || tempValue > 25) {
          return res.status(400).json({
            success: false,
            error: 'Temperature values must be between 19°C and 25°C'
          });
        }
      }
    }

    // Validate humidity values (should be between 45-65% if provided)
    const humidityFields = [zone1Humidity, zone2Humidity, zone3Humidity, zone4Humidity, zone5Humidity];
    for (const humidity of humidityFields) {
      if (humidity !== null && humidity !== undefined && humidity !== '') {
        const humidityValue = parseFloat(humidity);
        if (isNaN(humidityValue) || humidityValue < 45 || humidityValue > 65) {
          return res.status(400).json({
            success: false,
            error: 'Humidity values must be between 45% and 65%'
          });
        }
      }
    }

    const temperatureControl = await prisma.temperatureControl.create({
      data: {
        controller,
        zone,
        measurementDate: new Date(measurementDate),
        hour,
        zone1Temp: zone1Temp ? parseFloat(zone1Temp) : null,
        zone2Temp: zone2Temp ? parseFloat(zone2Temp) : null,
        zone3Temp: zone3Temp ? parseFloat(zone3Temp) : null,
        zone4Temp: zone4Temp ? parseFloat(zone4Temp) : null,
        zone5Temp: zone5Temp ? parseFloat(zone5Temp) : null,
        temperatureObservations: temperatureObservations || null,
        zone1Humidity: zone1Humidity ? parseFloat(zone1Humidity) : null,
        zone2Humidity: zone2Humidity ? parseFloat(zone2Humidity) : null,
        zone3Humidity: zone3Humidity ? parseFloat(zone3Humidity) : null,
        zone4Humidity: zone4Humidity ? parseFloat(zone4Humidity) : null,
        zone5Humidity: zone5Humidity ? parseFloat(zone5Humidity) : null,
        humidityObservations: humidityObservations || null
      }
    });

    res.status(201).json({
      success: true,
      data: temperatureControl
    });
  } catch (error) {
    console.error('Error creating temperature control:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create temperature control'
    });
  }
};

// Update a temperature control record
export const updateTemperatureControl = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if temperature control exists
    const existingControl = await prisma.temperatureControl.findUnique({
      where: { id }
    });

    if (!existingControl) {
      return res.status(404).json({
        success: false,
        error: 'Temperature control not found'
      });
    }

    // Validate temperature values if provided
    const tempFields = ['zone1Temp', 'zone2Temp', 'zone3Temp', 'zone4Temp', 'zone5Temp'];
    for (const field of tempFields) {
      const temp = updateData[field];
      if (temp !== null && temp !== undefined && temp !== '') {
        const tempValue = parseFloat(temp);
        if (isNaN(tempValue) || tempValue < 19 || tempValue > 25) {
          return res.status(400).json({
            success: false,
            error: 'Temperature values must be between 19°C and 25°C'
          });
        }
        updateData[field] = tempValue;
      } else if (temp === '') {
        updateData[field] = null;
      }
    }

    // Validate humidity values if provided
    const humidityFields = ['zone1Humidity', 'zone2Humidity', 'zone3Humidity', 'zone4Humidity', 'zone5Humidity'];
    for (const field of humidityFields) {
      const humidity = updateData[field];
      if (humidity !== null && humidity !== undefined && humidity !== '') {
        const humidityValue = parseFloat(humidity);
        if (isNaN(humidityValue) || humidityValue < 45 || humidityValue > 65) {
          return res.status(400).json({
            success: false,
            error: 'Humidity values must be between 45% and 65%'
          });
        }
        updateData[field] = humidityValue;
      } else if (humidity === '') {
        updateData[field] = null;
      }
    }

    // Convert date if provided
    if (updateData.measurementDate) {
      updateData.measurementDate = new Date(updateData.measurementDate);
    }

    const temperatureControl = await prisma.temperatureControl.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      data: temperatureControl
    });
  } catch (error) {
    console.error('Error updating temperature control:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update temperature control'
    });
  }
};

// Delete a temperature control record
export const deleteTemperatureControl = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check if temperature control exists
    const existingControl = await prisma.temperatureControl.findUnique({
      where: { id }
    });

    if (!existingControl) {
      return res.status(404).json({
        success: false,
        error: 'Temperature control not found'
      });
    }

    await prisma.temperatureControl.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Temperature control deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting temperature control:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete temperature control'
    });
  }
};

// Get temperature control statistics
export const getTemperatureStats = async (req: Request, res: Response) => {
  try {
    const [
      totalRecords,
      zoneStats,
      recentRecords
    ] = await Promise.all([
      prisma.temperatureControl.count(),
      prisma.temperatureControl.groupBy({
        by: ['zone'],
        _count: { zone: true }
      }),
      prisma.temperatureControl.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          controller: true,
          zone: true,
          measurementDate: true,
          createdAt: true
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalRecords,
        zoneStats: zoneStats.map(stat => ({
          zone: stat.zone,
          count: stat._count.zone
        })),
        recentRecords
      }
    });
  } catch (error) {
    console.error('Error fetching temperature stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch temperature statistics'
    });
  }
};