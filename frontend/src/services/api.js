import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:2025/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Mejorar mensajes de error para conexión
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('❌ No se pudo conectar al backend en:', API_URL);
      console.error('   Asegúrate de que el backend esté corriendo: cd backend && npm run dev');
      error.userMessage = 'Backend no disponible. Verifica que esté corriendo en el puerto 2025.';
    } else if (error.response) {
      // Error del servidor
      console.error('API Error:', error.response.status, error.response.data);
      
      // Si es error 401, limpiar token
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        // Redirigir a login si no estamos ya ahí
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    } else {
      console.error('API Error:', error);
    }
    return Promise.reject(error);
  }
);

export const actividadAPI = {
  // Enviar resumen de actividad (usado por módulo Python)
  enviarResumen: (data) => api.post('/actividad/resumen', data),
  
  // Obtener datos en tiempo real
  obtenerTiempoReal: (sesionId) => api.get(`/actividad/tiempo-real/${sesionId}`),
  
  // Obtener alertas
  obtenerAlertas: (sesionId) => api.get(`/actividad/alertas/${sesionId}`),
};

export const sesionesAPI = {
  // Crear nueva sesión de monitoreo
  crearSesion: (data) => api.post('/sesiones', data),
  
  // Finalizar sesión de monitoreo
  finalizarSesion: (sesionId) => api.patch(`/sesiones/${sesionId}/finalizar`),
  
  // Obtener sesión activa del docente autenticado
  obtenerSesionActivaDelDocente: () => api.get('/sesiones/activa/del-docente'),
  
  // Obtener sesión completa
  obtenerSesion: (sesionId) => api.get(`/sesiones/${sesionId}`),
  
  // Obtener sesiones por fecha
  obtenerPorFecha: (fecha) => api.get(`/sesiones/fecha/${fecha}`),
  
  // Obtener sesiones por profesor
  obtenerPorProfesor: (profesor) => api.get(`/sesiones/profesor/${profesor}`),
  
  // Obtener todas las sesiones
  obtenerTodas: (params) => api.get('/sesiones', { params }),
};

// Nota: La autenticación ahora se hace directamente con la API de Gamificación
// Ver: services/gamificacionApi.js

export default api;


