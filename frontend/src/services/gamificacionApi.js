import axios from 'axios';

// API de Gamificación para autenticación
const GAMIFICACION_API_URL = import.meta.env.VITE_GAMIFICACION_API_URL || 'http://localhost:5000/api';

const gamificacionApi = axios.create({
  baseURL: GAMIFICACION_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
gamificacionApi.interceptors.request.use(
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
gamificacionApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Mejorar mensajes de error para conexión
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('❌ No se pudo conectar a la API de Gamificación en:', GAMIFICACION_API_URL);
      console.error('   Asegúrate de que la API de Gamificación esté corriendo en el puerto 5000');
      error.userMessage = 'API de Gamificación no disponible. Verifica que esté corriendo en el puerto 5000.';
    } else if (error.response) {
      // Error del servidor
      console.error('Gamificación API Error:', error.response.status, error.response.data);
      
      // Si es error 401, limpiar token
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        // Redirigir a login si no estamos ya ahí
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    } else {
      console.error('Gamificación API Error:', error);
    }
    return Promise.reject(error);
  }
);

export const gamificacionAuthAPI = {
  // Login - Usa directamente la API de Gamificación
  login: (credentials) => gamificacionApi.post('/auth/login', credentials),
  
  // Obtener usuario actual - Usa directamente la API de Gamificación
  getMe: () => gamificacionApi.get('/auth/me'),
};

export default gamificacionApi;

