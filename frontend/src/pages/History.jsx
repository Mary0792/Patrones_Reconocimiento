import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { sesionesAPI } from '../services/api';
import { formatDate, formatDuration, formatPercentage } from '../utils/formatters';

const History = () => {
  const [fechaFiltro, setFechaFiltro] = useState('');

  // Obtener todas las sesiones del docente autenticado (ya filtrado por teacher_id en backend)
  const { data, isLoading, error } = useQuery({
    queryKey: ['sesiones', fechaFiltro],
    queryFn: () => {
      if (fechaFiltro) {
        return sesionesAPI.obtenerPorFecha(fechaFiltro);
      }
      return sesionesAPI.obtenerTodas({ limit: 50 });
    },
  });

  const sesiones = data?.data?.data || [];

  return (
    <div className="space-y-6">
      {/* Header y Filtros */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Historial de Sesiones
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Fecha
            </label>
            <input
              type="date"
              value={fechaFiltro}
              onChange={(e) => setFechaFiltro(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {fechaFiltro && (
          <button
            onClick={() => setFechaFiltro('')}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800"
          >
            Limpiar filtro
          </button>
        )}
      </div>

      {/* Lista de Sesiones */}
      {isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500">Cargando sesiones...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error al cargar sesiones</p>
        </div>
      )}

      {!isLoading && !error && sesiones.length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No se encontraron sesiones</p>
        </div>
      )}

      {!isLoading && !error && sesiones.length > 0 && (
        <div className="space-y-4">
          {sesiones.map((sesion) => (
            <div
              key={sesion.sesion_id}
              className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {sesion.aula}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        sesion.estado === 'activa'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {sesion.estado === 'activa' ? 'Activa' : 'Finalizada'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
                      <span className="font-medium">
                        {formatDate(sesion.fecha, 'dd/MM/yyyy')}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Hora: </span>
                      <span className="font-medium">
                        {formatDate(sesion.hora_inicio, 'HH:mm')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="bg-blue-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Atención Promedio</p>
                      <p className="text-lg font-bold text-blue-600">
                        {sesion.promedio_atencion != null ? formatPercentage(sesion.promedio_atencion) : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-green-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Movimientos</p>
                      <p className="text-lg font-bold text-green-600">
                        {sesion.total_movimientos_sesion != null ? sesion.total_movimientos_sesion : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Máx. Detectados</p>
                      <p className="text-lg font-bold text-purple-600">
                        {sesion.max_personas_detectadas != null ? sesion.max_personas_detectadas : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-red-50 p-3 rounded">
                      <p className="text-xs text-gray-600">Alertas</p>
                      <p className="text-lg font-bold text-red-600">
                        {sesion.total_alertas != null ? sesion.total_alertas : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/reports?sesion=${sesion.sesion_id}`}
                  className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                >
                  Ver Detalle
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;


