import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Global variables to store reset timestamps (in production, use Redis or database)
let globalResetTimestamp: Date | null = null;
let lineResetTimestamps: { [key: number]: Date | null } = {};

// Helper function to get the latest reset timestamp
const getLatestResetTimestamp = async () => {
  return globalResetTimestamp;
};

// Helper function to get the reset timestamp for a specific line
const getLineResetTimestamp = async (lineNumber: number) => {
  return lineResetTimestamps[lineNumber] || null;
};

// Reset statistics by setting a new reset timestamp
export const resetProductionData = async (req: Request, res: Response) => {
  try {
    const resetTimestamp = new Date();
    
    // Store the reset timestamp in global variable
    globalResetTimestamp = resetTimestamp;

    res.json({
      success: true,
      message: 'Statistics have been reset successfully',
      resetTimestamp: resetTimestamp.toISOString()
    });
  } catch (error) {
    console.error('Error resetting statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to reset statistics'
    });
  }
};

// Reset statistics for a specific line
export const resetProductionLine = async (req: Request, res: Response) => {
  try {
    const { lineNumber } = req.params;
    
    if (!lineNumber) {
      return res.status(400).json({
        success: false,
        error: 'Line number is required'
      });
    }
    
    const lineNum = parseInt(lineNumber);
    
    // Validate line number
    if (isNaN(lineNum) || lineNum < 1 || lineNum > 6) {
      return res.status(400).json({
        success: false,
        error: 'Invalid line number. Must be between 1 and 6'
      });
    }

    const resetTimestamp = new Date();
    
    // Set line-specific reset timestamp
    lineResetTimestamps[lineNum] = resetTimestamp;

    return res.json({
      success: true,
      message: `Statistics for line ${lineNum} have been reset successfully`,
      resetTimestamp: resetTimestamp.toISOString(),
      line: lineNum
    });
  } catch (error) {
    console.error('Error resetting line statistics:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to reset line statistics'
    });
  }
};

// Get dashboard statistics - FROM LAST RESET
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // Get the latest reset timestamp
    const resetTimestamp = await getLatestResetTimestamp();
    
    // Build the where clause based on reset timestamp
    const whereClause: any = {
      user: {
        role: 'AOI'
      }
    };
    
    if (resetTimestamp) {
      whereClause.OR = [
        {
          productionDate: {
            gte: resetTimestamp
          }
        },
        {
          productionDate: null,
          createdAt: {
            gte: resetTimestamp
          }
        }
      ];
    }

    // Get production and failed cards from last reset - ONLY from AOI (final stage)
    const [totalProduction, totalFailed] = await Promise.all([
      prisma.productionEntry.aggregate({
        where: whereClause,
        _sum: { quantity: true }
      }),
      prisma.productionEntry.aggregate({
        where: whereClause,
        _sum: { failedCards: true }
      })
    ]);

    // Get active users count
    const activeUsers = await prisma.user.count();

    // Calculate values
    const totalProduced = totalProduction._sum?.quantity || 0;
    const totalFailedCards = totalFailed._sum?.failedCards || 0;

    // Calculate failure rate
    const failureRate = totalProduced > 0 ? (totalFailedCards / totalProduced) * 100 : 0;

    // Get average user rating (all users)
    const avgRating = await prisma.user.aggregate({
      _avg: { note: true }
    });

    res.json({
      success: true,
      data: {
        totalProduction: totalProduced,
        totalFailed: totalFailedCards,
        failureRate: parseFloat(failureRate.toFixed(2)),
        activeUsers,
        linesActive: 6, // Fixed for now
        avgUserRating: parseFloat((avgRating._avg.note || 0).toFixed(1)),
        // Remove today-specific fields since we're showing all-time data
        productionChange: 0, // No change calculation for all-time data
        failureRateChange: 0, // No change calculation for all-time data
        userChange: 0, // No change in user count for now
        linesChange: 0 // No change in lines for now
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics'
    });
  }
};

// Get production by lines with separate components - FROM LAST RESET
export const getProductionByLines = async (req: Request, res: Response) => {
  try {
    // Get production entries with user information
    // Filter by line-specific reset timestamps or today's date
    const entries = await prisma.productionEntry.findMany({
      include: {
        user: true
      },
      orderBy: [
        {
          productionDate: 'desc'
        },
        {
          createdAt: 'desc'
        }
      ]
    });

    // Group entries by line and user role
    const result: any[] = [];
    const processedEntries = new Map<string, any>();

    // Process each entry
    for (const entry of entries) {
      const lineResetTimestamp = lineResetTimestamps[entry.line];
      
      // Skip entries that are older than the line-specific reset timestamp
      if (lineResetTimestamp) {
        const entryDate = entry.productionDate || entry.createdAt;
        if (entryDate < lineResetTimestamp) {
          continue;
        }
      }
      
      const key = `${entry.line}-${entry.user.role}`;
      
      if (!processedEntries.has(key)) {
        // Calculate failure rate
        const failureRate = entry.quantity > 0 ? (entry.failedCards / entry.quantity) * 100 : 0;
        
        processedEntries.set(key, {
          line: entry.line,
          component: entry.user.role,
          produced: entry.quantity,
          failed: entry.failedCards,
          timeSpent: entry.timeSpent,
          failureRate: parseFloat(failureRate.toFixed(2)),
          cardCode: entry.cardCode,
          lot: entry.lot || `LOT-${entry.line}${entry.user.role.charAt(0)}`,
          trend: Math.random() > 0.5 ? 'up' : 'down', // Keep random trend for now
          userName: `${entry.user.prenom} ${entry.user.nom}`,
          userNote: entry.user.note
        });
      } else {
        // Aggregate data if multiple entries exist for same line/role
        const existing = processedEntries.get(key);
        const totalQuantity = existing.produced + entry.quantity;
        const totalFailed = existing.failed + entry.failedCards;
        const totalTime = existing.timeSpent + entry.timeSpent;
        const newFailureRate = totalQuantity > 0 ? (totalFailed / totalQuantity) * 100 : 0;
        
        processedEntries.set(key, {
          ...existing,
          produced: totalQuantity,
          failed: totalFailed,
          timeSpent: parseFloat(totalTime.toFixed(1)),
          failureRate: parseFloat(newFailureRate.toFixed(2))
        });
      }
    }

    // Convert map to array
    const rawResult = Array.from(processedEntries.values());

    // Unify card codes and lots by line - all components on same line should have same card code and lot
    const lineInfo: { [key: number]: { cardCode: string, lot: string } } = {};
    
    // First pass: collect the most recent card code and lot for each line from the original entries
    const lineLatestEntry: { [key: number]: any } = {};
    
    for (const entry of entries) {
      const lineResetTimestamp = lineResetTimestamps[entry.line];
      
      // Skip entries that are older than the line-specific reset timestamp
      if (lineResetTimestamp && entry.createdAt < lineResetTimestamp) {
        continue;
      }
      
      if (!lineLatestEntry[entry.line] || entry.createdAt > lineLatestEntry[entry.line].createdAt) {
        lineLatestEntry[entry.line] = entry;
      }
    }
    
    // Extract card codes and lots from latest entries
    for (const [lineNum, latestEntry] of Object.entries(lineLatestEntry)) {
      lineInfo[parseInt(lineNum)] = {
        cardCode: latestEntry.cardCode,
        lot: latestEntry.lot || `LOT-${lineNum}-${latestEntry.cardCode}`
      };
    }

    // Second pass: apply unified card code and lot to all components of each line
    const unifiedResult = rawResult.map(entry => ({
      ...entry,
      cardCode: lineInfo[entry.line]?.cardCode || entry.cardCode,
      lot: lineInfo[entry.line]?.lot || entry.lot
    }));

    result.push(...unifiedResult);

    // Return only real data - no fallback fake data

    // Return success with the real data
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching production by lines data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch production by lines data'
    });
  }
};

// Get component performance - FROM TODAY ONLY
export const getComponentPerformance = async (req: Request, res: Response) => {
  try {
    // Get today's date range
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    // Build the where clause for today only
    const whereClause: any = {
      createdAt: {
        gte: startOfDay,
        lt: endOfDay
      }
    };

    // Get production entries with user details from last reset
    const productionEntries = await prisma.productionEntry.findMany({
      where: whereClause,
      include: {
        user: true
      }
    })
    .then(entries => entries.filter(entry => entry.user !== null)); // Filter out entries with null users

    // Group by component type (role), line, cardCode, lot, and date for coordination
    const componentGroups = productionEntries.reduce((acc, entry) => {
      const role = entry.user.role;
      const line = entry.line;
      const cardCode = entry.cardCode || 'N/A';
      const lot = entry.lot || 'N/A';
      const entryDate = new Date(entry.createdAt).toISOString().split('T')[0]; // Get date part only
      const entryTime = new Date(entry.createdAt).toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      // Create a unique key for each combination including creation time to separate same-day different entries
      const groupKey = `${role}-${line}-${cardCode}-${lot}-${entry.id}`;
      
      if (!acc[groupKey]) {
        acc[groupKey] = {
          id: entry.id,
          component: role,
          line: line,
          cardCode: cardCode,
          lot: lot,
          produced: entry.quantity,
          failed: entry.failedCards,
          totalTime: entry.timeSpent,
          count: 1,
          createdAt: entry.createdAt,
          entryDate: entryDate,
          entryTime: entryTime,
          userId: entry.userId,
          userName: `${entry.user.prenom} ${entry.user.nom}`,
          problemDetails: entry.problemDetails
        };
      } else {
        // This shouldn't happen with unique IDs, but just in case
        acc[groupKey].produced += entry.quantity;
        acc[groupKey].failed += entry.failedCards;
        acc[groupKey].totalTime += entry.timeSpent;
        acc[groupKey].count += 1;
      }
      return acc;
    }, {} as any);

    const result = Object.values(componentGroups).map((group: any) => {
      const failureRate = group.produced > 0 ? (group.failed / group.produced) * 100 : 0;
      const avgTime = group.count > 0 ? group.totalTime / group.count : 0;
      const efficiency = group.produced > 0 ? ((group.produced - group.failed) / group.produced) * 100 : 0;

      return {
        id: group.id,
        component: group.component,
        line: group.line,
        cardCode: group.cardCode,
        lot: group.lot,
        produced: group.produced,
        failed: group.failed,
        failureRate: parseFloat(failureRate.toFixed(2)),
        avgTime: parseFloat(avgTime.toFixed(1)),
        efficiency: parseFloat(efficiency.toFixed(1)),
        createdAt: group.createdAt,
        entryDate: group.entryDate,
        entryTime: group.entryTime,
        userId: group.userId,
        userName: group.userName,
        problemDetails: group.problemDetails
      };
    });

    // Sort by component (machine) first, then by line, then by creation time
    result.sort((a, b) => {
      if (a.component !== b.component) return a.component.localeCompare(b.component);
      if (a.line !== b.line) return a.line - b.line;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching component performance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch component performance'
    });
  }
};

// Get user performance - FROM LAST RESET
export const getUserPerformance = async (req: Request, res: Response) => {
  try {
    // Get the latest reset timestamp
    const resetTimestamp = await getLatestResetTimestamp();
    
    // Build the where clause based on reset timestamp
    const whereClause: any = {};
    
    if (resetTimestamp) {
      whereClause.createdAt = {
        gte: resetTimestamp
      };
    }

    // Get all users with their production data from last reset
    const users = await prisma.user.findMany({
      include: {
        productionEntries: {
          where: whereClause,
          select: {
            quantity: true,
            failedCards: true,
            timeSpent: true
          }
        }
      }
    });

    const userPerformance = users.map(user => {
      const totalProduced = user.productionEntries.reduce((sum, entry) => sum + entry.quantity, 0);
      const totalFailed = user.productionEntries.reduce((sum, entry) => sum + entry.failedCards, 0);
      const totalTime = user.productionEntries.reduce((sum, entry) => sum + entry.timeSpent, 0);
      const failureRate = totalProduced > 0 ? (totalFailed / totalProduced) * 100 : 0;

      return {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        note: user.note,
        produced: totalProduced,
        failed: totalFailed,
        timeSpent: totalTime,
        failureRate: parseFloat(failureRate.toFixed(2))
      };
    });

    res.json({
      success: true,
      data: userPerformance
    });
  } catch (error) {
    console.error('Error fetching user performance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user performance'
    });
  }
};

// Get recent activity - FROM LAST RESET (last 10 entries)
export const getRecentActivity = async (req: Request, res: Response) => {
  try {
    // Get the latest reset timestamp
    const resetTimestamp = await getLatestResetTimestamp();
    
    // Build the where clause based on reset timestamp
    const whereClause: any = {};
    
    if (resetTimestamp) {
      whereClause.createdAt = {
        gte: resetTimestamp
      };
    }

    // Get recent production entries with user details from last reset
    const recentEntries = await prisma.productionEntry.findMany({
      where: whereClause,
      take: 10,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        user: true
      }
    });

    const activities = recentEntries.map(entry => {
      const failureRate = entry.quantity > 0 ? (entry.failedCards / entry.quantity) * 100 : 0;
      
      let status: "success" | "warning" | "error" | "info" = "success";
      let type = "production";
      let message = `${entry.user.prenom} ${entry.user.nom} a produit ${entry.quantity} cartes ${entry.cardCode}`;
      
      if (failureRate > 2) {
        status = "warning";
        type = "alerte";
        message = `Taux de défaut élevé (${failureRate.toFixed(2)}%) sur la ligne ${entry.line}`;
      } else if (failureRate === 0) {
        status = "success";
        type = "excellence";
        message = `Production parfaite - 0% de défaut sur la ligne ${entry.line}`;
      }

      return {
        id: entry.id,
        type,
        message,
        timestamp: entry.createdAt.toISOString(),
        status,
        user: `${entry.user.prenom} ${entry.user.nom}`,
        line: entry.line
      };
    });

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recent activity'
    });
  }
};
