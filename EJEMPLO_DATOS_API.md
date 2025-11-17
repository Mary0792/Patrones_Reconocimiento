# Ejemplo de Datos que DEBERÍA Retornar la API

## Endpoint: `GET /api/sesiones/:sesion_id`

### Respuesta Esperada:

```json
{
  "success": true,
  "data": {
    // ============================================
    // DATOS DE LA TABLA: SesionClase
    // Colección MongoDB: sesionclases
    // ============================================
    "_id": "507f1f77bcf86cd799439011",
    "sesion_id": "sesion_20241215_143022_abc123",
    "fecha": "2024-12-15T00:00:00.000Z",
    "hora_inicio": "2024-12-15T14:30:22.000Z",
    "hora_fin": "2024-12-15T15:20:45.000Z",
    "aula": "5-A",
    "teacher_id": "teacher_12345",
    "profesor": "Prof. Juan Pérez",
    "materia": "Matemáticas",
    "duracion_minutos": 50,
    "estado": "finalizada",
    "createdAt": "2024-12-15T14:30:22.000Z",
    "updatedAt": "2024-12-15T15:20:45.000Z",
    
    // MÉTRICAS AGREGADAS (calculadas de los resúmenes)
    "total_resumenes": 300,
    "promedio_atencion": 75.5,
    "total_movimientos_sesion": 145,
    "max_personas_detectadas": 28,
    "promedio_sentados_sesion": 21.3,
    "promedio_parados_sesion": 6.7,
    "pico_actividad_timestamp": "2024-12-15T14:45:30.000Z",
    "total_alertas": 3,
    
    // ============================================
    // DATOS DE LA TABLA: ResumenActividad
    // Colección MongoDB: resumenactividads
    // Array de resúmenes agregados cada 10 segundos
    // ============================================
    "resumenes": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "sesion_id": "sesion_20241215_143022_abc123",
        "timestamp": "2024-12-15T14:30:22.000Z",
        "intervalo_inicio": "2024-12-15T14:30:12.000Z",
        "intervalo_fin": "2024-12-15T14:30:22.000Z",
        "total_personas_detectadas": 25,
        "promedio_sentados": 20.5,
        "promedio_parados": 4.5,
        "max_sentados_simultaneos": 22,
        "max_parados_simultaneos": 5,
        "total_movimientos": 3,
        "alertas_generadas": 0,
        "createdAt": "2024-12-15T14:30:22.000Z",
        "updatedAt": "2024-12-15T14:30:22.000Z",
        "datos_por_persona": [
          {
            "persona_id": 0,
            "tiempo_sentado": 8.5,
            "tiempo_parado": 1.5,
            "movimientos": 2
          },
          {
            "persona_id": 1,
            "tiempo_sentado": 10.0,
            "tiempo_parado": 0.0,
            "movimientos": 0
          }
          // ... más personas
        ]
      },
      {
        "_id": "507f1f77bcf86cd799439013",
        "sesion_id": "sesion_20241215_143022_abc123",
        "timestamp": "2024-12-15T14:30:32.000Z",
        "intervalo_inicio": "2024-12-15T14:30:22.000Z",
        "intervalo_fin": "2024-12-15T14:30:32.000Z",
        "total_personas_detectadas": 26,
        "promedio_sentados": 18.0,
        "promedio_parados": 8.0,
        "max_sentados_simultaneos": 20,
        "max_parados_simultaneos": 9,
        "total_movimientos": 5,
        "alertas_generadas": 1,  // ⚠️ ALERTA: 9 parados >= 8 (umbral)
        "createdAt": "2024-12-15T14:30:32.000Z",
        "updatedAt": "2024-12-15T14:30:32.000Z",
        "datos_por_persona": []
      },
      {
        "_id": "507f1f77bcf86cd799439014",
        "sesion_id": "sesion_20241215_143022_abc123",
        "timestamp": "2024-12-15T14:30:42.000Z",
        "intervalo_inicio": "2024-12-15T14:30:32.000Z",
        "intervalo_fin": "2024-12-15T14:30:42.000Z",
        "total_personas_detectadas": 27,
        "promedio_sentados": 22.0,
        "promedio_parados": 5.0,
        "max_sentados_simultaneos": 24,
        "max_parados_simultaneos": 6,
        "total_movimientos": 2,
        "alertas_generadas": 0,
        "createdAt": "2024-12-15T14:30:42.000Z",
        "updatedAt": "2024-12-15T14:30:42.000Z",
        "datos_por_persona": []
      }
      // ... más resúmenes (uno cada 10 segundos)
      // Total: ~300 resúmenes para una sesión de 50 minutos
    ]
  }
}
```

## Resumen de Campos por Tabla

### Tabla: `SesionClase` (sesionclases)
| Campo | Tipo | Descripción | ¿Se muestra en Reportes? |
|-------|------|-------------|-------------------------|
| `sesion_id` | String | ID único de la sesión | ✅ Sí (en URL) |
| `aula` | String | Aula donde se realizó | ✅ Sí |
| `profesor` | String | Nombre del profesor | ✅ Sí |
| `materia` | String | Materia impartida | ✅ Sí |
| `fecha` | Date | Fecha de la sesión | ✅ Sí |
| `hora_inicio` | Date | Hora de inicio | ✅ Sí |
| `hora_fin` | Date | Hora de finalización | ✅ Sí (si existe) |
| `estado` | String | "activa" o "finalizada" | ❌ **NO** |
| `duracion_minutos` | Number | Duración en minutos | ✅ Sí |
| `promedio_atencion` | Number | % de atención (0-100) | ✅ Sí |
| `total_movimientos_sesion` | Number | Total de movimientos | ✅ Sí |
| `max_personas_detectadas` | Number | Máximo de personas | ✅ Sí |
| `total_alertas` | Number | Total de alertas | ✅ Sí |
| `promedio_sentados_sesion` | Number | Promedio sentados | ❌ **NO** |
| `promedio_parados_sesion` | Number | Promedio parados | ❌ **NO** |
| `pico_actividad_timestamp` | Date | Momento de mayor actividad | ❌ **NO** |
| `total_resumenes` | Number | Cantidad de resúmenes | ❌ **NO** |

### Tabla: `ResumenActividad` (resumenactividads)
| Campo | Tipo | Descripción | ¿Se muestra en Reportes? |
|-------|------|-------------|-------------------------|
| `sesion_id` | String | ID de la sesión | ✅ Sí (implícito) |
| `timestamp` | Date | Timestamp del resumen | ✅ Sí (en gráfica) |
| `intervalo_inicio` | Date | Inicio del intervalo | ✅ Sí (calculado) |
| `intervalo_fin` | Date | Fin del intervalo | ✅ Sí (calculado) |
| `total_personas_detectadas` | Number | Total detectadas | ❌ **NO** |
| `promedio_sentados` | Number | Promedio sentados | ✅ Sí (gráfica) |
| `promedio_parados` | Number | Promedio parados | ✅ Sí (gráfica) |
| `max_parados_simultaneos` | Number | Máx. parados | ✅ Sí (momentos clave) |
| `total_movimientos` | Number | Movimientos en intervalo | ❌ **NO** |
| `alertas_generadas` | Number | 0 o 1 si hubo alerta | ❌ **NO** (solo total) |
| `datos_por_persona` | Array | Datos individuales | ❌ **NO** |

## Qué DEBERÍA Mostrarse en Reportes

### ✅ Ya se muestra:
1. Información básica (aula, profesor, materia, fecha, horas)
2. 4 métricas principales (atención, movimientos, máx. personas, alertas)
3. Gráfica de sentados vs parados
4. Momentos clave (más activo y más tranquilo)
5. Resumen de actividad (total resúmenes, intervalo, duración)

### ❌ NO se muestra (pero debería):
1. **Estado de la sesión** (activa/finalizada)
2. **Promedio Sentados por Sesión** (`promedio_sentados_sesion`)
3. **Promedio Parados por Sesión** (`promedio_parados_sesion`)
4. **Pico de Actividad** (`pico_actividad_timestamp`)
5. **Tabla de resúmenes individuales** (cada intervalo con sus datos)
6. **Lista detallada de alertas** (con timestamps, no solo el total)
7. **Total de resúmenes** (`total_resumenes`)

## Cómo Verificar los Datos Reales

1. **Abrir DevTools en el navegador** (F12)
2. **Ir a la pestaña Network**
3. **Navegar a Reportes** (seleccionar una sesión)
4. **Buscar la petición**: `GET /api/sesiones/:sesion_id`
5. **Ver la respuesta** en la pestaña "Response" o "Preview"

O usar el script de prueba:
```bash
node test-api.js
```
(Necesitas un token válido de un docente autenticado)

