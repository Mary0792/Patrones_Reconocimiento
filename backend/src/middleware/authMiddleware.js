import jwt from 'jsonwebtoken';
import gamificacionClient from '../services/gamificacionClient.js';
import logger from '../utils/logger.js';

/**
 * Middleware para proteger rutas - verifica token JWT de Gamificación
 * y verifica que el usuario sea docente
 */
export const protect = async (req, res, next) => {
  let token;

  // Obtener token del header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado, no hay token',
    });
  }

  try {
    // Verificar token con la API de Gamificación
    const userResponse = await gamificacionClient.getMe(token);

    if (!userResponse.success) {
      return res.status(401).json({
        success: false,
        message: userResponse.message || 'Token no válido',
      });
    }

    const user = userResponse.user;

    // Verificar que el usuario sea docente
    if (user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo los docentes pueden acceder a esta funcionalidad.',
      });
    }

    // Verificar que tenga perfil de profesor
    if (!user.profile) {
      return res.status(403).json({
        success: false,
        message: 'Perfil de profesor no encontrado',
      });
    }

    // Agregar información del usuario al request
    const teacherId = user.profile._id || user.profile.id;
    logger.info(`Usuario autenticado - User ID: ${user.id}, Teacher ID: ${teacherId}, Profile ID: ${user.profile._id || user.profile.id || 'N/A'}`);
    
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      teacherId: teacherId ? String(teacherId) : null,
      teacherProfile: user.profile,
    };

    next();
  } catch (error) {
    logger.error('Error en middleware de autenticación:', error);
    return res.status(401).json({
      success: false,
      message: 'Token no válido o error de autenticación',
    });
  }
};

/**
 * Middleware opcional - verifica token pero no requiere rol específico
 * Útil para endpoints que pueden ser accedidos por diferentes roles
 */
export const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const userResponse = await gamificacionClient.getMe(token);
      if (userResponse.success) {
        req.user = {
          id: userResponse.user.id,
          username: userResponse.user.username,
          role: userResponse.user.role,
          profile: userResponse.user.profile,
        };
      }
    } catch (error) {
      // Si hay error, continuar sin usuario (autenticación opcional)
      logger.warn('Error en autenticación opcional:', error.message);
    }
  }

  next();
};

