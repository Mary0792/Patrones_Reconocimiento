import express from 'express';
import {
  obtenerSesion,
  obtenerSesionesPorFecha,
  obtenerSesionesPorProfesor,
  obtenerTodasLasSesiones,
  crearSesion,
  obtenerSesionActiva,
  obtenerSesionActivaDelDocente,
  finalizarSesion,
} from '../controllers/sesiones.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Ruta pública para obtener sesión activa (usada por módulo de visión)
router.get('/activa', obtenerSesionActiva);

// Todas las demás rutas requieren autenticación de docente
// IMPORTANTE: Las rutas específicas deben ir antes de las rutas con parámetros
router.post('/', protect, crearSesion); // Crear sesión
router.get('/activa/del-docente', protect, obtenerSesionActivaDelDocente); // Sesión activa del docente
router.patch('/:sesion_id/finalizar', protect, finalizarSesion); // Finalizar sesión
router.get('/fecha/:fecha', protect, obtenerSesionesPorFecha);
router.get('/profesor/:profesor', protect, obtenerSesionesPorProfesor);
router.get('/', protect, obtenerTodasLasSesiones); // Debe ir antes de /:sesion_id
router.get('/:sesion_id', protect, obtenerSesion);

export default router;


