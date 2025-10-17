import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import userRoutes from './routes/userRoutes';
import productionRoutes from './routes/productionRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import objectiveRoutes from './routes/objectiveRoutes';
import qualityRoutes from './routes/qualityRoutes';
import feederRoutes from './routes/feederRoutes';
import exportRoutes from './routes/exportRoutes';
import temperatureRoutes from './routes/temperatureRoutes';
import avisRoutes from './routes/avisRoutes';
import clientRoutes from './routes/clientRoutes';

// Load environment variables
dotenv.config();

const app = express();

// Basic middleware
app.use(cors());
app.use(express.json());

// Serve static files (PDFs)
app.use('/uploads', express.static('uploads'));

// Simple test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Test route working!' });
});

// Test PDF serving
app.get('/api/test-pdf', (req, res) => {
  res.json({ 
    message: 'PDF serving test',
    uploadsPath: '/uploads',
    testUrl: 'http://localhost:5000/uploads/thermal-profiles/'
  });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/objectives', objectiveRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/feeders', feederRoutes);
app.use('/api/exports', exportRoutes);
app.use('/api/temperature', temperatureRoutes);
app.use('/api/avis', avisRoutes);
app.use('/api/clients', clientRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Factory Quality Control API is running',
    timestamp: new Date().toISOString()
  });
});

export default app;
