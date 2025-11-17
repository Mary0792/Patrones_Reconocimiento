import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { actividadAPI } from '../services/api';
import io from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:2025';

export const useRealTimeData = (sesionId) => {
  const [socket, setSocket] = useState(null);

  // Query para obtener datos iniciales
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['tiempo-real', sesionId],
    queryFn: async () => {
      const response = await actividadAPI.obtenerTiempoReal(sesionId);
      // Log para debug
      console.log('📊 Respuesta obtenerTiempoReal:', {
        success: response.data.success,
        dataLength: response.data.data?.length || 0,
        count: response.data.count,
        minutos: response.data.minutos,
        fullResponse: response.data,
      });
      return response;
    },
    enabled: !!sesionId,
    refetchInterval: 10000, // Refetch cada 10 segundos (más frecuente)
  });

  // Configurar Socket.io
  useEffect(() => {
    if (!sesionId) return;

    const newSocket = io(WS_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Socket conectado');
      newSocket.emit('subscribe', sesionId);
    });

    newSocket.on('nueva_actividad', () => {
      // Refetch cuando hay nueva actividad
      refetch();
    });

    return () => {
      newSocket.close();
    };
  }, [sesionId, refetch]);

  // Estructura de respuesta:
  // - actividadAPI.obtenerTiempoReal() retorna: axios response
  // - response.data = { success: true, data: resumenes, count: ..., minutos: ... }
  // - response.data.data = array de resúmenes
  // - data (de useQuery) = response completo de axios
  // - data.data = { success: true, data: resumenes, ... }
  // - data.data.data = array de resúmenes
  
  const resumenes = data?.data?.data || [];
  
  // Log para debug
  useEffect(() => {
    if (sesionId && !isLoading) {
      console.log('🔍 useRealTimeData - Estado:', {
        sesionId,
        tieneData: !!data,
        resumenesLength: resumenes.length,
        isLoading,
        error: error?.message,
        estructura: {
          data: !!data,
          'data.data': !!data?.data,
          'data.data.data': !!data?.data?.data,
        },
      });
    }
  }, [sesionId, data, resumenes.length, isLoading, error]);
  
  return {
    data: resumenes,
    isLoading,
    error,
    socket,
  };
};


