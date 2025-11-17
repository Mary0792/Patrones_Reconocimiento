import { createContext, useContext, useState, useEffect } from 'react';
import { gamificacionAuthAPI } from '../services/gamificacionApi';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Cargar usuario al iniciar si hay token
  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async () => {
    try {
      const response = await gamificacionAuthAPI.getMe();
      if (response.data.success) {
        const userData = response.data.user;
        
        // Verificar que el usuario sea docente
        if (userData.role !== 'teacher') {
          console.warn('Usuario no es docente, cerrando sesión');
          logout();
          return;
        }
        
        // Verificar que tenga perfil de profesor
        if (!userData.profile) {
          console.warn('Usuario no tiene perfil de profesor, cerrando sesión');
          logout();
          return;
        }
        
        setUser(userData);
      } else {
        // Token inválido
        logout();
      }
    } catch (error) {
      console.error('Error cargando usuario:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      // Usar directamente la API de Gamificación
      const response = await gamificacionAuthAPI.login({ username, password });
      
      if (response.data.success) {
        const { token: newToken, user: userData } = response.data;
        
        // Verificar que el usuario sea docente
        if (userData.role !== 'teacher') {
          return { 
            success: false, 
            message: 'Acceso denegado. Solo los docentes pueden acceder a este sistema.' 
          };
        }
        
        // Verificar que tenga perfil de profesor
        if (!userData.profile) {
          return { 
            success: false, 
            message: 'Perfil de profesor no encontrado. Por favor, completa tu perfil en el sistema de gamificación.' 
          };
        }
        
        setToken(newToken);
        setUser(userData);
        localStorage.setItem('token', newToken);
        return { success: true };
      } else {
        return { success: false, message: response.data.message || 'Error al iniciar sesión' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Error al conectar con el servidor';
      return { success: false, message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!token && !!user && user.role === 'teacher',
    isTeacher: user?.role === 'teacher',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

