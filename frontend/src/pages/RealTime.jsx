import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import StatsCard from '../components/StatsCard';
import ActivityChart from '../components/ActivityChart';
import AlertList from '../components/AlertList';
import { actividadAPI, sesionesAPI } from '../services/api';
import { useRealTimeData } from '../hooks/useRealTimeData';
import { formatDate } from '../utils/formatters';

const RealTime = () => {
  const [sesionId, setSesionId] = useState(null);
  const [sesionActual, setSesionActual] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Obtener la sesión activa del docente autenticado
  const { data: sesionData, error: sesionesError, isLoading: sesionesLoading } = useQuery({
    queryKey: ['sesion-activa-docente'],
    queryFn: () => sesionesAPI.obtenerSesionActivaDelDocente(),
    refetchInterval: 10000,
    retry: false, // No reintentar si falla la conexión
  });

  useEffect(() => {
    if (sesionData?.data?.data) {
      const sesion = sesionData.data.data;
      setSesionId(sesion.sesion_id);
      setSesionActual(sesion);
    } else if (sesionData?.data?.success === false) {
      // No hay sesión activa
      setSesionId(null);
      setSesionActual(null);
    }
  }, [sesionData]);

  // Mutación para finalizar sesión
  const finalizarSesionMutation = useMutation({
    mutationFn: (id) => sesionesAPI.finalizarSesion(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['sesiones-activas']);
      queryClient.invalidateQueries(['sesiones']);
      navigate('/history');
    },
  });

  const handleFinalizarSesion = () => {
    if (window.confirm('¿Estás seguro de que deseas finalizar esta sesión de monitoreo?')) {
      finalizarSesionMutation.mutate(sesionId);
    }
  };

  // Obtener datos en tiempo real
  const { data: tiempoRealData, isLoading, error: tiempoRealError } = useRealTimeData(sesionId);

  // Obtener alertas
  const { data: alertasData } = useQuery({
    queryKey: ['alertas', sesionId],
    queryFn: () => actividadAPI.obtenerAlertas(sesionId),
    enabled: !!sesionId,
    refetchInterval: 15000,
  });

  // Calcular estadísticas actuales (solo si hay datos reales)
  // tiempoRealData puede ser un array o undefined/null
  const esArrayValido = Array.isArray(tiempoRealData);
  const ultimoResumen = esArrayValido && tiempoRealData.length > 0 ? tiempoRealData[tiempoRealData.length - 1] : null;
  
  // Solo calcular stats si hay datos reales
  const tieneDatos = ultimoResumen !== null;
  
  // Debug: mostrar información en consola
  React.useEffect(() => {
    if (sesionId) {
      console.log('🔍 Debug RealTime:', {
        sesionId,
        tiempoRealDataLength: esArrayValido ? tiempoRealData.length : 'no es array',
        tieneDatos,
        ultimoResumen: ultimoResumen ? 'existe' : 'null',
        isLoading,
        error: tiempoRealError,
      });
    }
  }, [sesionId, tiempoRealData, tieneDatos, ultimoResumen, isLoading, tiempoRealError, esArrayValido]);
  const stats = tieneDatos ? {
    totalDetectados: ultimoResumen.total_personas_detectadas ?? 0,
    sentados: Math.round(ultimoResumen.promedio_sentados ?? 0),
    parados: Math.round(ultimoResumen.promedio_parados ?? 0),
    movimientos: ultimoResumen.total_movimientos ?? 0,
  } : {
    totalDetectados: 0,
    sentados: 0,
    parados: 0,
    movimientos: 0,
  };

  // Mostrar error de conexión si no hay backend
  if (sesionesError && (sesionesError.code === 'ERR_NETWORK' || sesionesError.message === 'Network Error')) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Backend no disponible
            </h3>
            <p className="text-red-700 mb-4">
              No se pudo conectar al backend en el puerto 2025.
            </p>
            <div className="bg-white rounded p-4 text-left">
              <p className="text-sm text-gray-700 font-medium mb-2">Para solucionarlo:</p>
              <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
                <li>Abre una terminal nueva</li>
                <li>Ejecuta: <code className="bg-gray-100 px-2 py-1 rounded">cd backend</code></li>
                <li>Ejecuta: <code className="bg-gray-100 px-2 py-1 rounded">npm run dev</code></li>
                <li>Espera a ver: "Servidor corriendo en puerto 2025"</li>
                <li>Recarga esta página</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mostrar estado cuando no hay sesión activa
  if (!sesionId && !sesionesLoading) {
    // Verificar si es error 404 (no hay sesión) o error de conexión
    const esError404 = sesionesError?.response?.status === 404 || sesionData?.data?.success === false;
    
    if (esError404) {
      // No hay sesión activa - mostrar botón para crear
    return (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center max-w-md">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="mb-6">
                <svg
                  className="mx-auto h-16 w-16 text-indigo-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No hay sesión activa
              </h3>
              <p className="text-gray-600 mb-6">
                Inicia una nueva sesión de monitoreo para comenzar a rastrear el comportamiento estudiantil
              </p>
              <Link
                to="/start-monitoring"
                className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Iniciar Monitoreo
              </Link>
              <p className="text-xs text-gray-500 mt-4">
                Después de iniciar, asegúrate de que el módulo de visión esté corriendo
          </p>
            </div>
        </div>
      </div>
    );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-2">
          <h2 className="text-2xl font-bold text-gray-900">
          Monitoreo en Tiempo Real
        </h2>
          {sesionActual && sesionActual.estado === 'activa' && (
            <button
              onClick={handleFinalizarSesion}
              disabled={finalizarSesionMutation.isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
                />
              </svg>
              <span>{finalizarSesionMutation.isLoading ? 'Finalizando...' : 'Finalizar Sesión'}</span>
            </button>
          )}
        </div>
        {sesionActual && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
            <div>
              <span className="text-gray-600">Aula: </span>
              <span className="font-medium">{sesionActual.aula}</span>
            </div>
            <div>
              <span className="text-gray-600">Profesor: </span>
              <span className="font-medium">{sesionActual.profesor}</span>
            </div>
            <div>
              <span className="text-gray-600">Materia: </span>
              <span className="font-medium">{sesionActual.materia}</span>
            </div>
            <div>
              <span className="text-gray-600">Inicio: </span>
              <span className="font-medium">
                {formatDate(sesionActual.hora_inicio)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Estado: </span>
              <span className={`font-medium px-2 py-1 rounded text-xs ${
                sesionActual.estado === 'activa' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {sesionActual.estado === 'activa' ? 'Activa' : 'Finalizada'}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Sesión ID: </span>
              <span className="font-mono text-xs">{sesionId}</span>
            </div>
          </div>
        )}
      </div>

      {/* Mostrar mensaje si no hay datos aún */}
      {!tieneDatos && !isLoading && sesionId && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-blue-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h3 className="text-sm font-semibold text-blue-900">Esperando datos del módulo de visión</h3>
              <p className="text-sm text-blue-700 mt-1">
                La sesión está activa. Asegúrate de que el módulo de visión esté corriendo para comenzar a recibir datos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Solo mostrar si hay datos */}
      {tieneDatos && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Detectados"
          value={stats.totalDetectados}
          subtitle="Estudiantes en el aula"
          color="blue"
          icon={
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          }
        />
        <StatsCard
          title="Sentados"
          value={stats.sentados}
          subtitle="Promedio actual"
          color="green"
          icon={
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />
        <StatsCard
          title="Parados"
          value={stats.parados}
          subtitle="Promedio actual"
          color={stats.parados >= 8 ? 'red' : 'yellow'}
          icon={
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          }
        />
        <StatsCard
          title="Movimientos"
          value={stats.movimientos}
          subtitle="Total en la sesión"
          color="purple"
          icon={
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          }
        />
      </div>
      )}

      {/* Chart and Alerts - Solo mostrar si hay datos */}
      {tieneDatos && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityChart data={tiempoRealData || []} />
        <AlertList alertas={alertasData?.data?.data || []} />
      </div>
      )}

      {isLoading && (
        <div className="text-center py-4">
          <p className="text-gray-500">Cargando datos...</p>
        </div>
      )}
    </div>
  );
};

export default RealTime;


