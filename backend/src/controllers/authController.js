import gamificacionClient from '../services/gamificacionClient.js';
import logger from '../utils/logger.js';

/**
 * @desc    Iniciar sesión usando API de Gamificación
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validar campos
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingresa usuario y contraseña',
      });
    }

    // Intentar login en API de Gamificación
    const loginResponse = await gamificacionClient.login(username, password);

    if (!loginResponse.success) {
      return res.status(401).json({
        success: false,
        message: loginResponse.message || 'Credenciales inválidas',
      });
    }

    // Verificar que el usuario sea docente
    if (loginResponse.user.role !== 'teacher') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo los docentes pueden acceder a este sistema.',
      });
    }

    // Verificar que tenga perfil de profesor
    if (!loginResponse.user.profile) {
      return res.status(403).json({
        success: false,
        message: 'Perfil de profesor no encontrado. Por favor, completa tu perfil en el sistema de gamificación.',
      });
    }

    logger.info(`Docente ${username} inició sesión exitosamente`);

    // Retornar token y datos del usuario
    res.json({
      success: true,
      token: loginResponse.token,
      user: {
        id: loginResponse.user.id,
        username: loginResponse.user.username,
        role: loginResponse.user.role,
        profile: loginResponse.user.profile,
      },
    });
  } catch (error) {
    logger.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al iniciar sesión',
    });
  }
};

/**
 * @desc    Obtener usuario actual desde token
 * @route   GET /api/auth/me
 * @access  Private (solo docentes)
 */
export const getMe = async (req, res) => {
  try {
    // El usuario ya está en req.user gracias al middleware protect
    res.json({
      success: true,
      user: {
        id: req.user.id,
        username: req.user.username,
        role: req.user.role,
        teacherId: req.user.teacherId,
        profile: req.user.teacherProfile,
      },
    });
  } catch (error) {
    logger.error('Error obteniendo usuario:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al obtener usuario',
    });
  }
};

