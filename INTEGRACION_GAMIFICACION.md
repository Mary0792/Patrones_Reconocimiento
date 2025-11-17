# Integración con API de Gamificación

## Resumen de Cambios

El sistema de Patrones de Reconocimiento ahora está integrado con la API de Gamificación para:
- Autenticación de usuarios (solo docentes)
- Obtener información de profesores, materias y aulas desde la API de Gamificación
- Control de acceso: cada docente solo puede ver sus propias sesiones
- **Eliminación de datos estáticos**: El sistema ya NO usa valores por defecto como "Profesor", "Materia", "Aula 1". Todos los datos deben provenir de la API de Gamificación o ser proporcionados explícitamente.

## Configuración

### Backend (Patrones_reconocimiento/backend)

Agregar en `.env`:
```env
GAMIFICACION_API_URL=http://localhost:5000/api
```

### Módulo de Visión (REQUERIDO)

El módulo de visión ahora **requiere** autenticación. Agrega en `vision_module/.env`:
```env
GAMIFICACION_USERNAME=profesor01
GAMIFICACION_PASSWORD=password123
```

**IMPORTANTE**: Los valores `AULA`, `PROFESOR`, `MATERIA`, `TEACHER_ID` ya NO son necesarios. Se obtienen automáticamente de la API después de autenticar.

## Nuevos Endpoints

### Autenticación

#### `POST /api/auth/login`
Iniciar sesión (solo docentes)

**Request:**
```json
{
  "username": "profesor01",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "6581bc1234567890",
    "username": "profesor01",
    "role": "teacher",
    "profile": {
      "_id": "...",
      "name": "Profesor Ejemplo",
      "subject": "Matemáticas",
      "gradesAndSections": [...]
    }
  }
}
```

#### `GET /api/auth/me`
Obtener usuario actual (requiere token)

**Headers:**
```
Authorization: Bearer <token>
```

## Cambios en Modelos

### SesionClase
- **Nuevo campo**: `teacher_id` (String, requerido, indexado) - ID del profesor de la API de Gamificación
- **Campo existente**: `profesor` (String, opcional) - Nombre del profesor (cacheado)
- **Campo existente**: `materia` (String, requerido) - Materia obtenida del perfil del profesor

## Seguridad

### Rutas Protegidas
Todas las rutas de consulta requieren autenticación y solo permiten acceso a docentes:

- `GET /api/sesiones` - Solo sesiones del docente autenticado
- `GET /api/sesiones/:sesion_id` - Solo si la sesión pertenece al docente
- `GET /api/sesiones/fecha/:fecha` - Solo sesiones del docente en esa fecha
- `GET /api/sesiones/profesor/:profesor` - Solo sesiones del docente autenticado
- `GET /api/actividad/tiempo-real/:sesion_id` - Solo si la sesión pertenece al docente
- `GET /api/actividad/alertas/:sesion_id` - Solo si la sesión pertenece al docente

### Ruta con Autenticación Opcional
- `POST /api/actividad/resumen` - Puede ser llamado sin auth, pero **debe** incluir `teacher_id`, `profesor`, `materia` y `aula` en el body. Si se envía con token, estos datos se obtienen automáticamente del perfil del profesor.

## Flujo de Uso

### 1. Login del Docente
```javascript
// Frontend
const response = await fetch('http://localhost:2025/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password })
});

const { token, user } = await response.json();
// Guardar token en localStorage/sessionStorage
```

### 2. Consultar Sesiones
```javascript
// Frontend
const response = await fetch('http://localhost:2025/api/sesiones', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { data } = await response.json();
// data contiene solo las sesiones del docente autenticado
```

### 3. Crear Resumen (Módulo de Visión)
El módulo de visión ahora:
- **Se autentica automáticamente** al iniciar usando `GAMIFICACION_USERNAME` y `GAMIFICACION_PASSWORD`
- **Obtiene los datos del profesor** desde la API (nombre, materia, aula)
- **Envía el token** en cada request para asociar correctamente las sesiones
- **Ya NO acepta valores por defecto**: Si falta algún dato, el sistema rechazará la petición

## Archivos Modificados

### Backend
- `src/services/gamificacionClient.js` - Cliente HTTP para API de Gamificación
- `src/middleware/authMiddleware.js` - Middleware de autenticación
- `src/controllers/authController.js` - Controlador de autenticación
- `src/routes/auth.routes.js` - Rutas de autenticación
- `src/models/SesionClase.js` - Agregado campo `teacher_id`
- `src/controllers/actividad.controller.js` - Usa datos del profesor autenticado
- `src/controllers/sesiones.controller.js` - Filtra sesiones por docente
- `src/routes/actividad.routes.js` - Protección de rutas
- `src/routes/sesiones.routes.js` - Protección de rutas
- `src/index.js` - Agregadas rutas de autenticación

### Módulo de Visión
- `auth_client.py` - **NUEVO**: Cliente de autenticación para obtener datos del profesor
- `config.py` - Agregadas variables `GAMIFICACION_USERNAME` y `GAMIFICACION_PASSWORD` (requeridas)
- `api_client.py` - Modificado para aceptar y enviar token de autenticación
- `aggregator.py` - Agregado parámetro `teacher_id` en `obtener_resumen()`
- `main.py` - Modificado para autenticar al inicio y obtener datos del profesor desde la API

## Notas Importantes

1. **Solo docentes pueden acceder**: El sistema rechaza usuarios que no sean docentes
2. **Aislamiento de datos**: Cada docente solo ve sus propias sesiones
3. **Sin datos estáticos**: El sistema ya NO acepta valores por defecto. Todos los datos deben provenir de la API o ser proporcionados explícitamente
4. **Autenticación requerida en módulo de visión**: El módulo de visión ahora requiere autenticación para funcionar
5. **Token JWT**: Los tokens son generados por la API de Gamificación y validados en cada request
6. **Materia y aula automáticas**: La materia y el aula se obtienen del perfil del profesor en la API de Gamificación
7. **Validación estricta**: Si falta información del profesor, el sistema rechazará la petición con un error descriptivo

## Próximos Pasos

1. Actualizar el frontend para usar el nuevo sistema de login
2. Configurar `GAMIFICACION_USERNAME` y `GAMIFICACION_PASSWORD` en el módulo de visión
3. Verificar que la API de Gamificación esté corriendo en el puerto configurado
4. Asegurarse de que los profesores tengan completado su perfil con `gradesAndSections` para obtener el aula automáticamente

