import React from 'react';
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
import { formatTime } from '../utils/formatters';

const ActivityChart = ({ data = [] }) => {
  // Transformar datos para el gráfico
  const chartData = data.map((item) => ({
    tiempo: formatTime(item.timestamp || item.intervalo_inicio),
    timestamp: item.timestamp || item.intervalo_inicio,
    sentados: item.promedio_sentados || 0,
    parados: item.promedio_parados || 0,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Actividad en Tiempo Real
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="tiempo"
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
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
  );
};

export default ActivityChart;


