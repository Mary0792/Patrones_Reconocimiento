import express from 'express';
import {
  crearResumen,
  obtenerTiempoReal,
  obtenerAlertas,
} from '../controllers/actividad.controller.js';
import { validateResumenActividad, validateRequest } from '../middleware/validator.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Crear resumen puede ser llamado por el módulo de visión (sin auth) o por docentes (con auth)
router.post('/resumen', optionalAuth, validateResumenActividad, validateRequest, crearResumen);

// Las consultas requieren autenticación de docente
router.get('/tiempo-real/:sesion_id', protect, obtenerTiempoReal);
router.get('/alertas/:sesion_id', protect, obtenerAlertas);

export default router;


