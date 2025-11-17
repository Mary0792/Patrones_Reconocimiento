import express from 'express';
import { login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Ruta pública
router.post('/login', login);

// Rutas protegidas (solo docentes)
router.get('/me', protect, getMe);

export default router;

