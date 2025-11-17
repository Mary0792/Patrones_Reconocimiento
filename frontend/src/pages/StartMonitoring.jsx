import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sesionesAPI } from '../services/api';

const StartMonitoring = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Datos del formulario
  const [materia, setMateria] = useState('');
  const [selectedGradeSection, setSelectedGradeSection] = useState('');
  const [aula, setAula] = useState('');

  // Cargar datos del docente
  useEffect(() => {
    if (user?.profile) {
      // Establecer materia por defecto
      if (user.profile.subject) {
        setMateria(user.profile.subject);
      }
      
      // Si hay grados y secciones, establecer el primero por defecto
      if (user.profile.gradesAndSections && user.profile.gradesAndSections.length > 0) {
        const first = user.profile.gradesAndSections[0];
        setSelectedGradeSection(`${first.grade}-${first.section}`);
        setAula(`${first.grade}-${first.section}`);
      }
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validar campos
      if (!materia.trim()) {
        setError('La materia es requerida');
        setLoading(false);
        return;
      }

      if (!aula.trim()) {
        setError('El aula es requerida');
        setLoading(false);
        return;
      }

      // Crear sesión de monitoreo en el backend
      const response = await sesionesAPI.crearSesion({
        materia: materia.trim(),
        aula: aula.trim(),
      });

      if (response.data.success) {
        // Sesión creada exitosamente
        navigate('/', { 
          state: { 
            message: 'Sesión de monitoreo iniciada exitosamente',
            sesionId: response.data.data.sesion_id 
          } 
        });
      } else {
        setError(response.data.message || 'Error al crear sesión');
        setLoading(false);
      }
      
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al iniciar monitoreo');
      setLoading(false);
    }
  };

  if (!user?.profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500">Cargando información del docente...</p>
        </div>
      </div>
    );
  }

  const gradesAndSections = user.profile.gradesAndSections || [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Iniciar Sesión de Monitoreo
        </h2>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Información del Docente (solo lectura) */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Información del Docente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={user.profile.name || user.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usuario
                </label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Materia */}
          <div>
            <label htmlFor="materia" className="block text-sm font-medium text-gray-700 mb-2">
              Materia <span className="text-red-500">*</span>
            </label>
            <input
              id="materia"
              type="text"
              value={materia}
              onChange={(e) => setMateria(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Ej: Matemáticas, Lenguaje, etc."
            />
          </div>

          {/* Grado y Sección */}
          {gradesAndSections.length > 0 ? (
            <div>
              <label htmlFor="gradeSection" className="block text-sm font-medium text-gray-700 mb-2">
                Grado y Sección <span className="text-red-500">*</span>
              </label>
              <select
                id="gradeSection"
                value={selectedGradeSection}
                onChange={(e) => {
                  setSelectedGradeSection(e.target.value);
                  setAula(e.target.value);
                }}
                required
                disabled={loading}
              >
                <option value="">Selecciona un grado y sección</option>
                {gradesAndSections.map((gs, index) => {
                  const value = `${gs.grade}-${gs.section}`;
                  return (
                    <option key={index} value={value}>
                      {gs.grade}° - Sección {gs.section}
                    </option>
                  );
                })}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                El aula se establecerá automáticamente como: {selectedGradeSection || 'Grado-Sección'}
              </p>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <p className="text-sm text-yellow-800">
                ⚠️ No tienes grados y secciones configurados en tu perfil.
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                Completa tu perfil en el sistema de gamificación para seleccionar automáticamente el aula.
              </p>
            </div>
          )}

          {/* Aula */}
          <div>
            <label htmlFor="aula" className="block text-sm font-medium text-gray-700 mb-2">
              Aula <span className="text-red-500">*</span>
            </label>
            <input
              id="aula"
              type="text"
              value={aula}
              onChange={(e) => setAula(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Ej: 5to-A, Aula 101, etc."
            />
            {gradesAndSections.length > 0 && selectedGradeSection && (
              <p className="mt-1 text-xs text-gray-500">
                Puedes editar el aula si es diferente al formato Grado-Sección
              </p>
            )}
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Iniciando...' : 'Iniciar Monitoreo'}
            </button>
          </div>
        </form>

        {/* Información adicional */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            📋 Nota Importante
          </h4>
          <p className="text-xs text-blue-800">
            Después de iniciar el monitoreo, asegúrate de que el módulo de visión esté corriendo.
            El módulo de visión usará estos datos para crear las sesiones de monitoreo.
          </p>
        </div>
      </div>
    </div>
  );
};

export default StartMonitoring;

