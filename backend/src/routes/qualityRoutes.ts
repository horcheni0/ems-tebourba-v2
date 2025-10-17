import express from 'express';
import {
  getAllQualityControlSMD,
  getQualityControlSMDById,
  createQualityControlSMD,
  updateQualityControlSMD,
  deleteQualityControlSMD,
  getQualityControlStats
} from '../controllers/qualityController';

import {
  getAllQualityDocuments,
  getQualityDocumentById,
  createQualityDocument,
  updateQualityDocument,
  deleteQualityDocument,
  getQualityDocumentStats
} from '../controllers/qualityDocumentController';

import { 
  getTemperatureControls, 
  getTemperatureControlById, 
  createTemperatureControl, 
  updateTemperatureControl, 
  deleteTemperatureControl,
  getTemperatureStats
} from '../controllers/temperatureController';
import { 
  getAllThermalProfiles, 
  getThermalProfileById, 
  createThermalProfile, 
  updateThermalProfile, 
  deleteThermalProfile,
  getThermalProfileStats,
  uploadMiddleware
} from '../controllers/thermalProfileController';

const router = express.Router();

// Quality control SMD routes
router.get('/smd', getAllQualityControlSMD);
router.get('/smd/stats', getQualityControlStats);
router.get('/smd/:id', getQualityControlSMDById);
router.post('/smd', createQualityControlSMD);
router.put('/smd/:id', updateQualityControlSMD);
router.delete('/smd/:id', deleteQualityControlSMD);

// Quality document routes
router.get('/documents', getAllQualityDocuments);
router.get('/documents/stats', getQualityDocumentStats);
router.get('/documents/:id', getQualityDocumentById);
router.post('/documents', createQualityDocument);
router.put('/documents/:id', updateQualityDocument);
router.delete('/documents/:id', deleteQualityDocument);

// Temperature control routes
router.get('/temperature', getTemperatureControls);
router.get('/temperature/stats', getTemperatureStats);
router.get('/temperature/:id', getTemperatureControlById);
router.post('/temperature', createTemperatureControl);
router.put('/temperature/:id', updateTemperatureControl);
router.delete('/temperature/:id', deleteTemperatureControl);

// Thermal profile routes
router.get('/thermal-profile', getAllThermalProfiles);
router.get('/thermal-profile/stats', getThermalProfileStats);
router.get('/thermal-profile/:id', getThermalProfileById);
router.post('/thermal-profile', uploadMiddleware, createThermalProfile);
router.put('/thermal-profile/:id', uploadMiddleware, updateThermalProfile);
router.delete('/thermal-profile/:id', deleteThermalProfile);

export default router;
