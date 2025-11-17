import axios from 'axios';
import logger from '../utils/logger.js';

const GAMIFICACION_API_URL = process.env.GAMIFICACION_API_URL || 'http://localhost:5000/api';

/**
 * Cliente para comunicarse con la API de Gamificación
 */
class GamificacionClient {
  constructor() {
    this.baseURL = GAMIFICACION_API_URL;
  }

  /**
   * Realizar login en la API de Gamificación
   * @param {string} username - Nombre de usuario
   * @param {string} password - Contraseña
   * @returns {Promise<Object>} - Token y datos del usuario
   */
  async login(username, password) {
    try {
      const response = await axios.post(`${this.baseURL}/auth/login`, {
        username,
        password,
      });

      if (response.data.success && response.data.token) {
        return {
          success: true,
          token: response.data.token,
          user: response.data.user,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Error al iniciar sesión',
      };
    } catch (error) {
      logger.error('Error en login con API de Gamificación:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al conectar con la API de Gamificación',
      };
    }
  }

  /**
   * Obtener información del usuario actual desde el token
   * @param {string} token - JWT token
   * @returns {Promise<Object>} - Datos del usuario
   */
  async getMe(token) {
    try {
      const response = await axios.get(`${this.baseURL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        return {
          success: true,
          user: response.data.user,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Error al obtener usuario',
      };
    } catch (error) {
      logger.error('Error obteniendo usuario de API de Gamificación:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al conectar con la API de Gamificación',
      };
    }
  }

  /**
   * Obtener información del profesor por userId (sin token, para uso interno)
   * Busca el Teacher que tiene ese userId
   * @param {string} userId - ID del usuario (userId del Teacher)
   * @returns {Promise<Object>} - Datos del profesor
   */
  async getTeacherByUserId(userId) {
    try {
      // Primero intentar obtener el usuario con /auth/me usando un token de servicio
      // Pero como no tenemos token, necesitamos otro método
      // La API de Gamificación no tiene un endpoint público para esto
      // Por ahora, retornamos error indicando que se necesita token
      return {
        success: false,
        message: 'Se requiere autenticación para obtener datos del profesor. Por favor, proporciona un token o los datos completos del profesor.',
      };
    } catch (error) {
      logger.error('Error obteniendo profesor por userId:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al conectar con la API de Gamificación',
      };
    }
  }

  /**
   * Obtener información del profesor por ID del Teacher
   * @param {string} teacherId - ID del Teacher (no userId)
   * @param {string} token - JWT token
   * @returns {Promise<Object>} - Datos del profesor
   */
  async getTeacher(teacherId, token) {
    try {
      const response = await axios.get(`${this.baseURL}/teachers/${teacherId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        return {
          success: true,
          teacher: response.data.teacher || response.data.data,
        };
      }

      return {
        success: false,
        message: response.data.message || 'Error al obtener profesor',
      };
    } catch (error) {
      logger.error('Error obteniendo profesor de API de Gamificación:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al conectar con la API de Gamificación',
      };
    }
  }

  /**
   * Obtener información del profesor desde el token (usuario actual)
   * @param {string} token - JWT token
   * @returns {Promise<Object>} - Datos del profesor
   */
  async getTeacherFromToken(token) {
    try {
      // Obtener el usuario actual
      const userResponse = await this.getMe(token);
      if (!userResponse.success) {
        return userResponse;
      }

      if (userResponse.user.role !== 'teacher') {
        return {
          success: false,
          message: 'El usuario no es un profesor',
        };
      }

      // El perfil del profesor viene en user.profile
      if (userResponse.user.profile) {
        return {
          success: true,
          teacher: userResponse.user.profile,
          userId: userResponse.user.id,
        };
      }

      return {
        success: false,
        message: 'No se encontró el perfil del profesor',
      };
    } catch (error) {
      logger.error('Error obteniendo profesor desde token:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || 'Error al conectar con la API de Gamificación',
      };
    }
  }
}

export default new GamificacionClient();

