import { Router } from 'express';
import { 
  getDashboardStats, 
  getProductionByLines, 
  getComponentPerformance,
  getUserPerformance,
  getRecentActivity,
  resetProductionData,
  resetProductionLine
} from '../controllers/dashboardController';

const router = Router();

// GET /api/dashboard/stats - Get dashboard statistics
router.get('/stats', getDashboardStats);

// GET /api/dashboard/production-by-lines - Get production by lines
router.get('/production-by-lines', getProductionByLines);

// GET /api/dashboard/component-performance - Get component performance
router.get('/component-performance', getComponentPerformance);

// GET /api/dashboard/user-performance - Get user performance
router.get('/user-performance', getUserPerformance);

// GET /api/dashboard/recent-activity - Get recent activity
router.get('/recent-activity', getRecentActivity);

// POST /api/dashboard/reset - Reset all production data
router.post('/reset', resetProductionData);

// POST /api/dashboard/reset-line/:lineNumber - Reset specific line production data
router.post('/reset-line/:lineNumber', resetProductionLine);

export default router;
