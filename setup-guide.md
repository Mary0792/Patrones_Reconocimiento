# Guía de Configuración Rápida

## Pasos para Configurar el Proyecto

### 1. Backend

```bash
cd backend
npm install
```

Crea el archivo `.env`:

```bash
# En Windows (PowerShell)
@"
PORT=2025
MONGODB_URI=mongodb+srv://yonsn:1234@cluster0.7imrsfw.mongodb.net/aula_monitoring?retryWrites=true&w=majority
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
"@ | Out-File -FilePath .env -Encoding utf8

# En Linux/Mac
cat > .env << EOF
PORT=2025
MONGODB_URI=mongodb+srv://yonsn:1234@cluster0.7imrsfw.mongodb.net/aula_monitoring?retryWrites=true&w=majority
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
EOF
```

### 2. Módulo Python

```bash
cd vision_module
pip install -r requirements.txt
```

Crea el archivo `.env`:

```bash
# En Windows (PowerShell)
@"
CAMERA_URL=0
API_BACKEND_URL=http://localhost:2025/api
INTERVALO_AGREGACION_SEG=10
FPS_PROCESAMIENTO=1
UMBRAL_ALERTA_PARADOS=8
AULA=Aula 1
PROFESOR=Profesor
MATERIA=Materia
"@ | Out-File -FilePath .env -Encoding utf8

# En Linux/Mac
cp config.example.env .env
```

### 3. Frontend

```bash
cd frontend
npm install
```

Crea el archivo `.env`:

```bash
# En Windows (PowerShell)
@"
VITE_API_URL=http://localhost:2025/api
VITE_WS_URL=http://localhost:2025
"@ | Out-File -FilePath .env -Encoding utf8

# En Linux/Mac
cat > .env << EOF
VITE_API_URL=http://localhost:2025/api
VITE_WS_URL=http://localhost:2025
EOF
```

## Orden de Ejecución

1. **Backend**: `cd backend && npm run dev`
2. **Frontend**: `cd frontend && npm run dev` (en otra terminal)
3. **Módulo Python**: `cd vision_module && python main.py` (en otra terminal)

## Verificación

- Backend: http://localhost:2025/api/health
- Frontend: http://localhost:5173
- Python: Verifica que la cámara se abra correctamente


