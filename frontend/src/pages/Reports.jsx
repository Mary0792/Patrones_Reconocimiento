import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { sesionesAPI } from '../services/api';
import { formatDate, formatTime, formatPercentage } from '../utils/formatters';
import StatsCard from '../components/StatsCard';
import AlertList from '../components/AlertList';

const Reports = () => {
  const [searchParams] = useSearchParams();
  const sesionId = searchParams.get('sesion');

  const { data: sesionData, isLoading } = useQuery({
    queryKey: ['sesion-detalle', sesionId],
    queryFn: () => sesionesAPI.obtenerSesion(sesionId),
    enabled: !!sesionId,
  });

  const sesion = sesionData?.data?.data;
  const resumenes = sesion?.resumenes || [];

  // Transformar datos para el gráfico
  const chartData = resumenes.map((resumen) => ({
    tiempo: formatTime(resumen.timestamp || resumen.intervalo_inicio),
    sentados: resumen.promedio_sentados || 0,
    parados: resumen.promedio_parados || 0,
  }));

  // Calcular métricas
  const calcularMetricas = () => {
    if (resumenes.length === 0) return null;

    const maxParados = Math.max(...resumenes.map((r) => r.max_parados_simultaneos));
    const maxParadosResumen = resumenes.find(
      (r) => r.max_parados_simultaneos === maxParados
    );

    const minParados = Math.min(...resumenes.map((r) => r.max_parados_simultaneos));
    const minParadosResumen = resumenes.find(
      (r) => r.max_parados_simultaneos === minParados
    );

    const totalMovimientos = resumenes.reduce((sum, r) => sum + (r.total_movimientos || 0), 0);

    return {
      maxParados,
      maxParadosResumen,
      minParados,
      minParadosResumen,
      totalMovimientos,
    };
  };

  const metricas = calcularMetricas();

  if (!sesionId) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-500 mb-4">No se seleccionó ninguna sesión</p>
        <p className="text-sm text-gray-400">
          Ve al historial y selecciona una sesión para ver su detalle
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Cargando detalles de la sesión...</p>
      </div>
    );
  }

  if (!sesion) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center">
        <p className="text-gray-500">Sesión no encontrada</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Detalle de Sesión
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
          <div>
            <span className="text-gray-600">Aula: </span>
            <span className="font-medium">{sesion.aula}</span>
          </div>
          <div>
            <span className="text-gray-600">Profesor: </span>
            <span className="font-medium">{sesion.profesor}</span>
          </div>
          <div>
            <span className="text-gray-600">Materia: </span>
            <span className="font-medium">{sesion.materia}</span>
          </div>
          <div>
            <span className="text-gray-600">Fecha: </span>
            <span className="font-medium">{formatDate(sesion.fecha)}</span>
          </div>
          <div>
            <span className="text-gray-600">Hora Inicio: </span>
            <span className="font-medium">
              {formatDate(sesion.hora_inicio, 'HH:mm:ss')}
            </span>
          </div>
          {sesion.hora_fin && (
            <div>
              <span className="text-gray-600">Hora Fin: </span>
              <span className="font-medium">
                {formatDate(sesion.hora_fin, 'HH:mm:ss')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards - Solo mostrar si hay datos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Atención Promedio"
          value={sesion.promedio_atencion != null ? formatPercentage(sesion.promedio_atencion) : 'N/A'}
          subtitle="Porcentaje de tiempo sentados"
          color="blue"
        />
        <StatsCard
          title="Total Movimientos"
          value={sesion.total_movimientos_sesion != null ? sesion.total_movimientos_sesion : 'N/A'}
          subtitle="En toda la sesión"
          color="purple"
        />
        <StatsCard
          title="Máx. Personas"
          value={sesion.max_personas_detectadas != null ? sesion.max_personas_detectadas : 'N/A'}
          subtitle="Simultáneas"
          color="green"
        />
        <StatsCard
          title="Alertas"
          value={sesion.total_alertas != null ? sesion.total_alertas : 'N/A'}
          subtitle="Generadas"
          color="red"
        />
      </div>

      {/* Gráfica Completa - Solo mostrar si hay datos */}
      {chartData.length > 0 ? (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Actividad Completa de la Sesión
          </h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="tiempo"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="sentados"
                stroke="#10b981"
                strokeWidth={2}
                name="Sentados"
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="parados"
                stroke="#ef4444"
                strokeWidth={2}
                name="Parados"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="mt-4 text-sm font-semibold text-gray-900">No hay datos de actividad</h3>
            <p className="mt-2 text-sm text-gray-500">
              Esta sesión no tiene resúmenes de actividad registrados.
            </p>
          </div>
        </div>
      )}

      {/* Métricas Clave - Solo mostrar si hay datos */}
      {metricas && resumenes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Momentos Clave
            </h3>
            <div className="space-y-4">
              {metricas.maxParadosResumen && (
                <div>
                  <p className="text-sm text-gray-600">Momento más activo:</p>
                  <p className="font-medium">
                    {formatDate(metricas.maxParadosResumen.timestamp || metricas.maxParadosResumen.intervalo_inicio)}{' '}
                    ({metricas.maxParados} estudiantes parados)
                  </p>
                </div>
              )}
              {metricas.minParadosResumen && (
                <div>
                  <p className="text-sm text-gray-600">Momento más tranquilo:</p>
                  <p className="font-medium">
                    {formatDate(metricas.minParadosResumen.timestamp || metricas.minParadosResumen.intervalo_inicio)}{' '}
                    ({metricas.minParados} estudiantes parados)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Resúmenes de Actividad
            </h3>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                Total de resúmenes: <span className="font-medium">{resumenes.length}</span>
              </p>
              {resumenes.length > 0 && (() => {
                // Calcular intervalo real desde los datos
                const primerResumen = resumenes[0];
                const ultimoResumen = resumenes[resumenes.length - 1];
                if (primerResumen.intervalo_inicio && primerResumen.intervalo_fin) {
                  const inicio = new Date(primerResumen.intervalo_inicio);
                  const fin = new Date(primerResumen.intervalo_fin);
                  const intervaloMs = fin - inicio;
                  const intervaloSeg = Math.round(intervaloMs / 1000);
                  return (
                    <>
                      <p className="text-sm text-gray-600">
                        Intervalo de agregación: <span className="font-medium">{intervaloSeg} segundos</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Duración total: <span className="font-medium">{Math.round((resumenes.length * intervaloSeg) / 60)} minutos</span>
                      </p>
                    </>
                  );
                }
                return null;
              })()}
              {sesion.hora_inicio && sesion.hora_fin && (
                <p className="text-sm text-gray-600">
                  Duración real: <span className="font-medium">
                    {Math.round((new Date(sesion.hora_fin) - new Date(sesion.hora_inicio)) / (1000 * 60))} minutos
                  </span>
                </p>
              )}
              {sesion.duracion_minutos != null && (
                <p className="text-sm text-gray-600">
                  Duración registrada: <span className="font-medium">{sesion.duracion_minutos} minutos</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;


