import React from 'react';
import { formatDate } from '../utils/formatters';

const AlertList = ({ alertas = [] }) => {
  if (alertas.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas</h3>
        <p className="text-gray-500 text-sm">No hay alertas en este momento</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas</h3>
      <div className="space-y-3">
        {alertas.map((alerta, index) => (
          <div
            key={index}
            className="flex items-center p-3 bg-red-50 border-l-4 border-red-500 rounded"
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-red-900">
                {alerta.motivo}
              </p>
              <p className="text-xs text-red-700 mt-1">
                {formatDate(alerta.timestamp)} - {alerta.parados_simultaneos}{' '}
                estudiantes parados
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertList;


