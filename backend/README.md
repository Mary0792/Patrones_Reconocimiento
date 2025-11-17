# Backend API - Sistema de Monitoreo Estudiantil

## Instalación

```bash
npm install
```

## Configuración

Crea un archivo `.env` en la raíz del backend con:

```env
PORT=2025
MONGODB_URI=mongodb+srv://yonsn:1234@cluster0.7imrsfw.mongodb.net/aula_monitoring?retryWrites=true&w=majority
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
GAMIFICACION_API_URL=http://localhost:5000/api
```

**Variables de entorno:**
- `PORT`: Puerto del servidor (default: 2025)
- `MONGODB_URI`: URI de conexión a MongoDB
- `NODE_ENV`: Entorno (development/production)
- `CORS_ORIGIN`: Origen permitido para CORS
- `GAMIFICACION_API_URL`: URL de la API de Gamificación (default: http://localhost:5000/api)

## Ejecutar

```bash
# Desarrollo (con auto-reload)
npm run dev

# Producción
npm start
```

## Endpoints

### Autenticación (Público)
- `POST /api/auth/login` - Iniciar sesión (solo docentes)
  - Body: `{ username, password }`
  - Retorna: `{ success, token, user }`

### Autenticación (Protegido - requiere token)
- `GET /api/auth/me` - Obtener usuario actual
  - Headers: `Authorization: Bearer <token>`

### Actividad (Protegido - solo docentes)
- `POST /api/actividad/resumen` - Recibir resumen de actividad
  - Con auth: Los datos del profesor se obtienen automáticamente del token
  - Sin auth: Debe incluir `teacher_id`, `profesor`, `materia` y `aula` en el body
  - **IMPORTANTE**: Ya NO se aceptan valores por defecto. Todos los datos deben ser proporcionados.
- `GET /api/actividad/tiempo-real/:sesion_id` - Datos tiempo real (solo del docente)
- `GET /api/actividad/alertas/:sesion_id` - Alertas de sesión (solo del docente)

### Sesiones (Protegido - solo docentes)
- `GET /api/sesiones` - Todas las sesiones del docente autenticado
- `GET /api/sesiones/:sesion_id` - Detalle de sesión (solo del docente)
- `GET /api/sesiones/fecha/:fecha` - Sesiones por fecha (solo del docente)
- `GET /api/sesiones/profesor/:profesor` - Sesiones por profesor (solo del docente autenticado)

### Health Check (Público)
- `GET /api/health` - Health check

**Nota:** 
- Todas las rutas protegidas requieren el header `Authorization: Bearer <token>` y solo permiten acceso a docentes.
- Los docentes solo pueden ver sus propias sesiones.
- **El sistema ya NO usa datos estáticos**: Todos los datos del profesor (nombre, materia, aula) deben provenir de la API de Gamificación o ser proporcionados explícitamente en el request.

## Logs

Los logs se guardan en `logs/`:
- `logs/error.log` - Solo errores
- `logs/combined.log` - Todos los logs


