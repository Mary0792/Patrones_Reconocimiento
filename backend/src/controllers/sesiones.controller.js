import SesionClase from '../models/SesionClase.js';
import ResumenActividad from '../models/ResumenActividad.js';
import logger from '../utils/logger.js';
import gamificacionClient from '../services/gamificacionClient.js';

export const obtenerSesion = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    
    // Buscar sesión
    const sesion = await SesionClase.findOne({ sesion_id }).lean();
    
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada',
      });
    }
    
    // Verificar que la sesión pertenezca al docente autenticado
    const teacherId = req.user?.teacherId || req.user?.id;
    if (req.user && sesion.teacher_id !== teacherId) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para acceder a esta sesión',
      });
    }
    
    // Obtener todos los resúmenes de la sesión
    const resumenes = await ResumenActividad.find({ sesion_id })
      .sort({ timestamp: 1 })
      .lean();
    
    res.status(200).json({
      success: true,
      data: {
        ...sesion,
        resumenes,
      },
    });
  } catch (error) {
    logger.error('Error obteniendo sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesión',
      error: error.message,
    });
  }
};

export const obtenerSesionesPorFecha = async (req, res) => {
  try {
    const { fecha } = req.params;
    
    const startDate = new Date(fecha);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(fecha);
    endDate.setHours(23, 59, 59, 999);
    
    // Construir query con filtro por docente si está autenticado
    const query = {
      fecha: {
        $gte: startDate,
        $lte: endDate,
      },
    };
    
    // Si hay usuario autenticado, filtrar solo sus sesiones
    if (req.user) {
      query.teacher_id = req.user.teacherId || req.user.id;
    }
    
    const sesiones = await SesionClase.find(query)
      .sort({ hora_inicio: -1 })
      .lean();
    
    res.status(200).json({
      success: true,
      data: sesiones,
    });
  } catch (error) {
    logger.error('Error obteniendo sesiones por fecha:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesiones',
      error: error.message,
    });
  }
};

export const obtenerSesionesPorProfesor = async (req, res) => {
  try {
    // Requerir autenticación
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticación requerida. Por favor, inicia sesión.',
      });
    }
    
    // Usar teacher_id del usuario autenticado
    const teacherId = req.user.teacherId || req.user.id;
    const sesiones = await SesionClase.find({ teacher_id: teacherId })
      .sort({ fecha: -1, hora_inicio: -1 })
      .lean();
    
    res.status(200).json({
      success: true,
      data: sesiones,
    });
  } catch (error) {
    logger.error('Error obteniendo sesiones por profesor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesiones',
      error: error.message,
    });
  }
};

export const obtenerTodasLasSesiones = async (req, res) => {
  try {
    const { limit = 50, skip = 0, estado } = req.query;
    
    // Si hay usuario autenticado, filtrar solo sus sesiones
    let query = {};
    if (req.user) {
      const teacherId = req.user.teacherId || req.user.id;
      query = { teacher_id: teacherId };
    }
    
    // Filtrar por estado si se proporciona (activa o finalizada)
    if (estado && (estado === 'activa' || estado === 'finalizada')) {
      query.estado = estado;
    }
    
    const sesiones = await SesionClase.find(query)
      .sort({ fecha: -1, hora_inicio: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();
    
    res.status(200).json({
      success: true,
      data: sesiones,
      count: sesiones.length,
    });
  } catch (error) {
    logger.error('Error obteniendo todas las sesiones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesiones',
      error: error.message,
    });
  }
};

/**
 * Obtener la sesión activa más reciente (pública, para módulo de visión)
 * @route   GET /api/sesiones/activa
 * @access  Public
 */
export const obtenerSesionActiva = async (req, res) => {
  try {
    // Buscar la sesión activa más reciente
    const sesion = await SesionClase.findOne({ estado: 'activa' })
      .sort({ hora_inicio: -1 })
      .lean();
    
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'No hay sesiones activas. Por favor, crea una sesión desde el frontend.',
      });
    }
    
    res.status(200).json({
      success: true,
      data: sesion,
    });
  } catch (error) {
    logger.error('Error obteniendo sesión activa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesión activa',
      error: error.message,
    });
  }
};

/**
 * Obtener la sesión activa del docente autenticado
 * @route   GET /api/sesiones/activa/del-docente
 * @access  Private (solo docentes)
 */
export const obtenerSesionActivaDelDocente = async (req, res) => {
  try {
    // Verificar que el usuario esté autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticación requerida. Por favor, inicia sesión.',
      });
    }

    // Buscar la sesión activa del docente autenticado
    const teacherId = req.user.teacherId || req.user.id;
    const sesion = await SesionClase.findOne({
      teacher_id: teacherId,
      estado: 'activa',
    })
      .sort({ hora_inicio: -1 })
      .lean();
    
    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'No tienes sesiones activas. Crea una nueva sesión desde "Iniciar Monitoreo".',
      });
    }
    
    res.status(200).json({
      success: true,
      data: sesion,
    });
  } catch (error) {
    logger.error('Error obteniendo sesión activa del docente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener sesión activa',
      error: error.message,
    });
  }
};

/**
 * Finalizar una sesión de monitoreo
 * @route   PATCH /api/sesiones/:sesion_id/finalizar
 * @access  Private (solo docentes)
 */
export const finalizarSesion = async (req, res) => {
  try {
    const { sesion_id } = req.params;

    // Verificar que el usuario esté autenticado
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticación requerida. Solo los docentes pueden finalizar sesiones.',
      });
    }

    // Buscar la sesión
    const sesion = await SesionClase.findOne({ sesion_id });

    if (!sesion) {
      return res.status(404).json({
        success: false,
        message: 'Sesión no encontrada',
      });
    }

    // Verificar que la sesión pertenezca al docente autenticado
    const teacherId = req.user.teacherId || req.user.id;
    if (sesion.teacher_id !== teacherId) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para finalizar esta sesión',
      });
    }

    // Verificar que la sesión esté activa
    if (sesion.estado === 'finalizada') {
      return res.status(400).json({
        success: false,
        message: 'La sesión ya está finalizada',
      });
    }

    // Calcular duración
    const ahora = new Date();
    const duracionMs = ahora - sesion.hora_inicio;
    const duracionMinutos = Math.round(duracionMs / (1000 * 60));

    // Actualizar sesión
    sesion.estado = 'finalizada';
    sesion.hora_fin = ahora;
    sesion.duracion_minutos = duracionMinutos;

    await sesion.save();

    logger.info(`Sesión ${sesion_id} finalizada por docente ${req.user.teacherProfile?.name || req.user.id}`);

    res.status(200).json({
      success: true,
      message: 'Sesión finalizada exitosamente',
      data: sesion,
    });
  } catch (error) {
    logger.error('Error finalizando sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al finalizar sesión',
      error: error.message,
    });
  }
};

/**
 * Crear una nueva sesión de monitoreo
 * @route   POST /api/sesiones
 * @access  Private (solo docentes)
 */
export const crearSesion = async (req, res) => {
  try {
    // Verificar que el usuario esté autenticado y sea docente
    if (!req.user || !req.user.teacherProfile) {
      return res.status(401).json({
        success: false,
        message: 'Autenticación requerida. Solo los docentes pueden crear sesiones.',
      });
    }

    const { materia, aula } = req.body;

    // Validar campos requeridos
    if (!materia || !aula) {
      return res.status(400).json({
        success: false,
        message: 'Los campos "materia" y "aula" son requeridos.',
      });
    }

    // Obtener datos del docente desde el token
    const teacherId = req.user.teacherId || req.user.id;
    const teacherInfo = {
      teacher_id: teacherId,
      profesor: req.user.teacherProfile.name,
      materia: materia || req.user.teacherProfile.subject,
      aula: aula,
    };

    // Generar ID único para la sesión
    const sesion_id = `sesion_${new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]}_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
    
    const ahora = new Date();

    // Crear nueva sesión
    const nuevaSesion = new SesionClase({
      sesion_id,
      fecha: ahora,
      hora_inicio: ahora,
      aula: teacherInfo.aula,
      teacher_id: teacherInfo.teacher_id,
      profesor: teacherInfo.profesor,
      materia: teacherInfo.materia,
      estado: 'activa',
    });

    await nuevaSesion.save();

    logger.info(`Nueva sesión creada: ${sesion_id} por docente ${teacherInfo.profesor}`);

    res.status(201).json({
      success: true,
      message: 'Sesión de monitoreo creada exitosamente',
      data: nuevaSesion,
    });
  } catch (error) {
    logger.error('Error creando sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear sesión de monitoreo',
      error: error.message,
    });
  }
};


