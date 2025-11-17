# Sistema de Monitoreo de Comportamiento Estudiantil con IA

Sistema completo de detección y análisis de comportamiento estudiantil utilizando visión artificial. Detecta automáticamente estudiantes sentados/parados en un aula, procesa datos en tiempo real y genera reportes agregados cada 5 minutos.

## 🏗️ Arquitectura

El proyecto está dividido en tres módulos principales:

```
Patrones/
├── vision_module/    # Módulo Python (YOLOv8-Pose + OpenCV)
├── backend/          # API Node.js + Express + MongoDB
└── frontend/         # React + Vite + Tailwind
```

## 📋 Requisitos Previos

### Backend
- Node.js 18+ LTS
- MongoDB (local o Atlas)

### Módulo Python
- Python 3.9+
- Cámara web o IP (opcional para pruebas)

### Frontend
- Node.js 18+ LTS

## 🚀 Instalación

### 1. Backend

```bash
cd backend
npm install
```

**Configurar variables de entorno:**

Crea un archivo `.env` en `backend/` con:

```env
PORT=2025
MONGODB_URI=mongodb+srv://yonsn:1234@cluster0.7imrsfw.mongodb.net/aula_monitoring?retryWrites=true&w=majority
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

**Iniciar servidor:**

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:2025`

### 2. Módulo Python

```bash
cd vision_module
pip install -r requirements.txt
```

**Configurar variables de entorno:**

Copia `config.example.env` a `.env` y ajusta según necesites:

```env
CAMERA_URL=0
API_BACKEND_URL=http://localhost:2025/api
INTERVALO_AGREGACION_SEG=10
FPS_PROCESAMIENTO=1
UMBRAL_ALERTA_PARADOS=8
AULA=Aula 1
PROFESOR=Profesor
MATERIA=Materia
```

**Nota:** `CAMERA_URL=0` usa la webcam local. Para cámara IP, usa formato `rtsp://ip-camara:puerto`

**Ejecutar módulo:**

```bash
python main.py
```

Presiona 'q' para salir.

### 3. Frontend

```bash
cd frontend
npm install
```

**Configurar variables de entorno:**

Crea un archivo `.env` en `frontend/` con:

```env
VITE_API_URL=http://localhost:2025/api
VITE_WS_URL=http://localhost:2025
```

**Iniciar aplicación:**

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🎯 Funcionalidades

### Detección en Tiempo Real
- Procesamiento de video a 1 FPS
- Detección de hasta 30 personas simultáneamente
- Estimación de pose con 17 puntos clave
- Clasificación automática: sentado/parado

### Análisis y Agregación
- Conteo de movimientos (cambios de sentado→parado)
- Cálculo de promedios cada 10 segundos
- Identificación de picos de actividad
- Generación de métricas por sesión completa

### Dashboard Web
- **Monitoreo en Tiempo Real**: Indicadores, gráficas, alertas
- **Historial de Sesiones**: Lista con filtros por fecha, aula, profesor
- **Detalle de Sesión**: Gráfica completa, métricas, timeline de alertas
- **Reportes**: Comparativas y análisis

## 📊 Endpoints de la API

### Actividad
- `POST /api/actividad/resumen` - Recibir datos agregados del módulo Python
- `GET /api/actividad/tiempo-real/:sesion_id` - Últimos 30 minutos
- `GET /api/actividad/alertas/:sesion_id` - Alertas de una sesión

### Sesiones
- `GET /api/sesiones/:sesion_id` - Detalle de sesión completa
- `GET /api/sesiones/fecha/:fecha` - Sesiones por fecha
- `GET /api/sesiones/profesor/:profesor` - Historial por profesor
- `GET /api/sesiones` - Todas las sesiones (con paginación)

## 🔧 Configuración Avanzada

### Procesamiento de Video

Para mejorar el rendimiento:
- Reducir `FPS_PROCESAMIENTO` si hay problemas de rendimiento
- Ajustar `INTERVALO_AGREGACION_SEG` para cambiar frecuencia de reportes (en segundos)
- Usar GPU para YOLOv8 (requiere CUDA)

### MongoDB

El sistema usa MongoDB Atlas por defecto. Para MongoDB local:

```env
MONGODB_URI=mongodb://localhost:27017/aula_monitoring
```

### Alertas

Las alertas se generan automáticamente cuando:
- 8 o más estudiantes están parados simultáneamente

Puedes ajustar el umbral en `vision_module/config.py`:

```python
UMBRAL_ALERTA_PARADOS=8
```

## 🐛 Solución de Problemas

### Backend no conecta con MongoDB
- Verifica que la URI de MongoDB sea correcta
- Asegúrate de que MongoDB esté corriendo
- Revisa los logs en `backend/logs/`

### Módulo Python no detecta personas
- Verifica que la cámara esté funcionando
- Ajusta `CAMERA_URL` si usas cámara IP
- Revisa que YOLOv8 se haya descargado correctamente (primera ejecución)

### Frontend no muestra datos
- Verifica que el backend esté corriendo
- Revisa la consola del navegador para errores
- Asegúrate de que las variables de entorno estén configuradas

## 📦 Estructura de Datos

### Resumen de Actividad (cada 10 segundos)
```json
{
  "sesion_id": "sesion_20240101_120000_abc123",
  "timestamp": "2024-01-01T12:05:00Z",
  "total_personas_detectadas": 25,
  "promedio_sentados": 20.5,
  "promedio_parados": 4.5,
  "max_sentados_simultaneos": 23,
  "max_parados_simultaneos": 7,
  "total_movimientos": 12,
  "alertas_generadas": 0
}
```

### Sesión de Clase
```json
{
  "sesion_id": "sesion_20240101_120000_abc123",
  "fecha": "2024-01-01T00:00:00Z",
  "aula": "Aula 1",
  "profesor": "Profesor",
  "materia": "Materia",
  "promedio_atencion": 82.5,
  "total_movimientos_sesion": 45,
  "max_personas_detectadas": 25
}
```

## 🔐 Seguridad y Privacidad

- **Anonimización**: Solo IDs numéricos anónimos (persona_id: 1-30)
- **Sin reconocimiento facial**: Solo detección de pose
- **Datos agregados**: Solo resúmenes cada 5 minutos, no datos individuales
- **Variables de entorno**: Credenciales en archivos `.env` (no commitear)

## 🚀 Inicio Rápido

### Scripts de Inicio Automático

Para iniciar todos los componentes de una vez, puedes usar los scripts incluidos:

**Windows (PowerShell):**
```powershell
.\start-all.ps1
```

**Windows (CMD):**
```cmd
start-all.bat
```

**Linux / macOS:**
```bash
chmod +x start-all.sh
./start-all.sh
```

**Node.js (Multiplataforma):**
```bash
node start-all.js
```

Ver `README-START.md` para más detalles sobre los scripts.

### Orden de Ejecución Manual

Si prefieres iniciar cada componente manualmente:

1. Iniciar MongoDB (si es local)
2. Iniciar Backend (`cd backend && npm run dev`)
3. Iniciar Frontend (`cd frontend && npm run dev`)
4. Iniciar Módulo Python (`cd vision_module && python main.py`)

### Testing

Para probar sin cámara física, puedes:
- Usar un video de prueba modificando `main.py`
- Simular datos con un script de prueba
- Usar la webcam de tu computadora

## 📄 Licencia

ISC

## 👥 Contribuciones

Este es un proyecto educativo. Las contribuciones son bienvenidas.

## 📞 Soporte

Para problemas o preguntas, revisa los logs en:
- Backend: `backend/logs/`
- Python: Salida en consola
- Frontend: Consola del navegador

---

**Desarrollado con ❤️ para el monitoreo educativo**

