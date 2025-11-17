import ResumenActividad from '../models/ResumenActividad.js';
import SesionClase from '../models/SesionClase.js';
import logger from '../utils/logger.js';
import gamificacionClient from '../services/gamificacionClient.js';

export const crearResumen = async (req, res) => {
  try {
    const datos = req.body;
    
    // Si hay sesion_id, intentar obtener datos de la sesión existente
    let sesionExistente = null;
    if (datos.sesion_id) {
      sesionExistente = await SesionClase.findOne({ sesion_id: datos.sesion_id }).lean();
    }
    
    // Obtener información del profesor desde el token, sesión existente, o desde la API
    let teacherInfo = null;
    
    // Si hay sesión existente, usar sus datos (prioridad más alta)
    if (sesionExistente) {
      teacherInfo = {
        teacher_id: sesionExistente.teacher_id,
        profesor: sesionExistente.profesor,
        materia: sesionExistente.materia,
        aula: sesionExistente.aula,
      };
    } else if (req.user) {
      // Usuario autenticado: usar datos del token
      if (!req.user.teacherProfile) {
        return res.status(400).json({
          success: false,
          message: 'Perfil de profesor no encontrado. Por favor, completa tu perfil en el sistema de gamificación.',
        });
      }
      
      teacherInfo = {
        teacher_id: req.user.id,
        profesor: req.user.teacherProfile.name,
        materia: req.user.teacherProfile.subject,
      };
      
      // Obtener aula desde el perfil del profesor o del request
      if (!datos.aula && req.user.teacherProfile.gradesAndSections && req.user.teacherProfile.gradesAndSections.length > 0) {
        // Usar la primera sección como aula por defecto
        const primeraSeccion = req.user.teacherProfile.gradesAndSections[0];
        teacherInfo.aula = `${primeraSeccion.grade}-${primeraSeccion.section}`;
      } else if (!datos.aula) {
        return res.status(400).json({
          success: false,
          message: 'El campo "aula" es requerido. Por favor, especifica el aula en el request o completa tu perfil con grados y secciones.',
        });
      } else {
        teacherInfo.aula = datos.aula;
      }
    } else {
      // Sin autenticación: requerir teacher_id y token para obtener datos de la API
      if (!datos.teacher_id) {
        return res.status(400).json({
          success: false,
          message: 'El campo "teacher_id" es requerido cuando no hay autenticación. Por favor, proporciona el ID del profesor (userId).',
        });
      }
      
      // Si hay token en el header, usarlo para obtener datos del profesor
      let token = null;
      if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
      }
      
      // Intentar obtener datos del profesor desde la API de Gamificación
      if (token) {
        try {
          const teacherResponse = await gamificacionClient.getTeacherFromToken(token);
          if (teacherResponse.success && teacherResponse.userId === datos.teacher_id) {
            // Usar datos del profesor obtenidos de la API
            teacherInfo = {
              teacher_id: teacherResponse.userId,
              profesor: teacherResponse.teacher.name,
              materia: teacherResponse.teacher.subject,
            };
            
            // Obtener aula desde gradesAndSections
            if (teacherResponse.teacher.gradesAndSections && teacherResponse.teacher.gradesAndSections.length > 0) {
              const primeraSeccion = teacherResponse.teacher.gradesAndSections[0];
              teacherInfo.aula = datos.aula || `${primeraSeccion.grade}-${primeraSeccion.section}`;
            } else if (!datos.aula) {
              return res.status(400).json({
                success: false,
                message: 'El campo "aula" es requerido. El profesor no tiene grados y secciones configurados en su perfil.',
              });
            } else {
              teacherInfo.aula = datos.aula;
            }
          } else {
            // Token inválido o no coincide con teacher_id
            logger.warn(`Token no válido o teacher_id no coincide. teacher_id: ${datos.teacher_id}`);
            // Continuar con datos del body si están disponibles
            if (!datos.profesor || !datos.materia || !datos.aula) {
              return res.status(400).json({
                success: false,
                message: 'No se pudo obtener datos del profesor desde la API. Por favor, proporciona: profesor, materia y aula.',
              });
            }
            teacherInfo = {
              teacher_id: datos.teacher_id,
              profesor: datos.profesor,
              materia: datos.materia,
              aula: datos.aula,
            };
          }
        } catch (error) {
          logger.error('Error obteniendo profesor desde token:', error);
          // Si falla, usar datos del body si están disponibles
          if (!datos.profesor || !datos.materia || !datos.aula) {
            return res.status(400).json({
              success: false,
              message: 'Error al obtener datos del profesor desde la API. Por favor, proporciona: profesor, materia y aula.',
            });
          }
          teacherInfo = {
            teacher_id: datos.teacher_id,
            profesor: datos.profesor,
            materia: datos.materia,
            aula: datos.aula,
          };
        }
      } else {
        // Sin token: requerir todos los datos en el body
        if (!datos.profesor || !datos.materia || !datos.aula) {
          return res.status(400).json({
            success: false,
            message: 'Cuando no hay autenticación ni token, se requieren los campos: teacher_id, profesor, materia y aula. O proporciona un token válido.',
          });
        }
        
        teacherInfo = {
          teacher_id: datos.teacher_id,
          profesor: datos.profesor,
          materia: datos.materia,
          aula: datos.aula,
        };
      }
    }
    
    // Crear resumen de actividad
    const resumen = new ResumenActividad({
      ...datos,
      timestamp: new Date(),
    });
    
    await resumen.save();
    
    // Actualizar o crear sesión de clase
    let sesion = await SesionClase.findOne({ sesion_id: datos.sesion_id });
    
    if (!sesion) {
      // Crear nueva sesión si no existe
      sesion = new SesionClase({
        sesion_id: datos.sesion_id,
        fecha: new Date(datos.intervalo_inicio),
        hora_inicio: new Date(datos.intervalo_inicio),
        aula: teacherInfo.aula,
        teacher_id: teacherInfo.teacher_id,
        profesor: teacherInfo.profesor,
        materia: teacherInfo.materia,
        estado: 'activa',
      });
    } else {
      // Actualizar información del profesor si no está presente o si hay datos más recientes
      if (!sesion.teacher_id || sesion.teacher_id === 'unknown') {
        sesion.teacher_id = teacherInfo.teacher_id;
        sesion.profesor = teacherInfo.profesor;
        sesion.materia = teacherInfo.materia;
        if (teacherInfo.aula) {
          sesion.aula = teacherInfo.aula;
        }
      }
    }
    
    // Actualizar métricas agregadas de la sesión
    const resumenes = await ResumenActividad.find({ sesion_id: datos.sesion_id });
    sesion.total_resumenes = resumenes.length;
    sesion.total_movimientos_sesion = resumenes.reduce((sum, r) => sum + r.total_movimientos, 0);
    sesion.max_personas_detectadas = Math.max(...resumenes.map(r => r.total_personas_detectadas));
    
    const totalSentados = resumenes.reduce((sum, r) => sum + r.promedio_sentados, 0);
    const totalParados = resumenes.reduce((sum, r) => sum + r.promedio_parados, 0);
    const total = totalSentados + totalParados;
    
    sesion.promedio_sentados_sesion = resumenes.length > 0 ? totalSentados / resumenes.length : 0;
    sesion.promedio_parados_sesion = resumenes.length > 0 ? totalParados / resumenes.length : 0;
    sesion.promedio_atencion = total > 0 ? (totalSentados / total) * 100 : 0;
    sesion.total_alertas = resumenes.reduce((sum, r) => sum + (r.alertas_generadas || 0), 0);
    
    await sesion.save();
    
    logger.info(`Resumen creado para sesión ${datos.sesion_id}`);
    
    // Emitir evento Socket.io si está disponible
    if (req.io) {
      req.io.emit('nueva_actividad', {
        sesion_id: datos.sesion_id,
        resumen: resumen.toObject(),
      });
    }
    
    res.status(201).json({
      success: true,
      data: resumen,
    });
  } catch (error) {
    logger.error('Error creando resumen:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear resumen de actividad',
      error: error.message,
    });
  }
};

export const obtenerTiempoReal = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    const { minutos = 30 } = req.query; // Por defecto últimos 30 minutos
    
    // Verificar que la sesión pertenezca al docente autenticado
    if (req.user) {
      const sesion = await SesionClase.findOne({ sesion_id }).lean();
      if (sesion) {
        // Usar teacherId del usuario autenticado (ID del Teacher, no del User)
        const teacherId = req.user.teacherId || req.user.id;
        // Convertir ambos a string para comparación segura
        const sesionTeacherId = String(sesion.teacher_id || '');
        const userTeacherId = String(teacherId || '');
        
        logger.info(`Verificando acceso a sesión ${sesion_id} - Sesión teacher_id: ${sesionTeacherId}, Usuario teacherId: ${userTeacherId}, Usuario id: ${req.user.id}`);
        
        if (sesionTeacherId && userTeacherId && sesionTeacherId !== userTeacherId) {
          logger.warn(`Acceso denegado a sesión ${sesion_id}. Sesión teacher_id: ${sesionTeacherId}, Usuario teacherId: ${userTeacherId}, Usuario id: ${req.user.id}`);
          return res.status(403).json({
            success: false,
            message: 'No tienes permiso para acceder a esta sesión',
          });
        } else if (sesionTeacherId && userTeacherId) {
          logger.info(`Acceso permitido a sesión ${sesion_id} - IDs coinciden: ${sesionTeacherId}`);
        }
      }
    }
    
    // Calcular límite dinámicamente basado en intervalo real (10 segundos por defecto)
    // Intervalo de agregación típico: 10 segundos
    // Para X minutos: (X * 60) / 10 = número de resúmenes
    const minutosNum = parseInt(minutos, 10);
    const intervaloAgregacionSeg = 10; // Intervalo estándar del módulo de visión
    const limite = Math.ceil((minutosNum * 60) / intervaloAgregacionSeg);
    
    // Obtener resúmenes de los últimos X minutos
    const fechaLimite = new Date();
    fechaLimite.setMinutes(fechaLimite.getMinutes() - minutosNum);
    
    const resumenes = await ResumenActividad.find({
      sesion_id,
      timestamp: { $gte: fechaLimite },
    })
      .sort({ timestamp: 1 }) // Ordenar cronológicamente (más antiguo primero)
      .limit(limite)
      .lean();
    
    // Si no hay resúmenes, retornar array vacío (no inventar datos)
    res.status(200).json({
      success: true,
      data: resumenes,
      count: resumenes.length,
      minutos: minutosNum,
    });
  } catch (error) {
    logger.error('Error obteniendo tiempo real:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener datos en tiempo real',
      error: error.message,
    });
  }
};

export const obtenerAlertas = async (req, res) => {
  try {
    const { sesion_id } = req.params;
    
    // Verificar que la sesión pertenezca al docente autenticado
    if (req.user) {
      const sesion = await SesionClase.findOne({ sesion_id }).lean();
      if (sesion) {
        // Usar teacherId del usuario autenticado (ID del Teacher, no del User)
        const teacherId = req.user.teacherId || req.user.id;
        // Convertir ambos a string para comparación segura
        const sesionTeacherId = String(sesion.teacher_id || '');
        const userTeacherId = String(teacherId || '');
        
        if (sesionTeacherId && userTeacherId && sesionTeacherId !== userTeacherId) {
          logger.warn(`Acceso denegado a sesión ${sesion_id} para alertas. Sesión teacher_id: ${sesionTeacherId}, Usuario teacherId: ${userTeacherId}, Usuario id: ${req.user.id}`);
          return res.status(403).json({
            success: false,
            message: 'No tienes permiso para acceder a esta sesión',
          });
        }
      }
    }
    
    const resumenes = await ResumenActividad.find({
      sesion_id,
      alertas_generadas: { $gt: 0 },
    })
      .sort({ timestamp: -1 })
      .lean();
    
    const alertas = resumenes.map((resumen) => ({
      timestamp: resumen.timestamp,
      parados_simultaneos: resumen.max_parados_simultaneos,
      motivo: resumen.max_parados_simultaneos >= 8 ? 'Muchos estudiantes parados' : 'Alta actividad',
    }));
    
    res.status(200).json({
      success: true,
      data: alertas,
    });
  } catch (error) {
    logger.error('Error obteniendo alertas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener alertas',
      error: error.message,
    });
  }
};


