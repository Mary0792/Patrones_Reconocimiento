import { body, validationResult } from 'express-validator';
import logger from '../utils/logger.js';

export const validateResumenActividad = [
  body('sesion_id').notEmpty().withMessage('sesion_id es requerido').isString(),
  body('intervalo_inicio').isISO8601().withMessage('intervalo_inicio debe ser una fecha válida'),
  body('intervalo_fin').isISO8601().withMessage('intervalo_fin debe ser una fecha válida'),
  body('total_personas_detectadas').isInt({ min: 0, max: 30 }).withMessage('total_personas_detectadas debe ser entre 0 y 30'),
  body('promedio_sentados').isFloat({ min: 0 }).withMessage('promedio_sentados debe ser un número positivo'),
  body('promedio_parados').isFloat({ min: 0 }).withMessage('promedio_parados debe ser un número positivo'),
  body('max_sentados_simultaneos').isInt({ min: 0 }).withMessage('max_sentados_simultaneos debe ser un entero positivo'),
  body('max_parados_simultaneos').isInt({ min: 0 }).withMessage('max_parados_simultaneos debe ser un entero positivo'),
  body('total_movimientos').isInt({ min: 0 }).withMessage('total_movimientos debe ser un entero positivo'),
  body('datos_por_persona').optional().isArray(),
];

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation errors:', errors.array());
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }
  next();
};


