# Scripts para Iniciar el Sistema

Este proyecto incluye varios scripts para iniciar todos los componentes del sistema (Backend, Frontend y Módulo de Visión) de una sola vez.

## Scripts Disponibles

### Windows

#### PowerShell (Recomendado)
```powershell
.\start-all.ps1
```

#### Batch (Alternativa)
```cmd
start-all.bat
```

### Linux / macOS

```bash
chmod +x start-all.sh
./start-all.sh
```

### Node.js (Multiplataforma)

```bash
node start-all.js
```

## Componentes que se Inician

1. **Backend** (Node.js)
   - Puerto: `2025`
   - URL: `http://localhost:2025`
   - Comando: `npm run dev` (desde `backend/`)

2. **Frontend** (Vite + React)
   - Puerto: `5173`
   - URL: `http://localhost:5173`
   - Comando: `npm run dev` (desde `frontend/`)

3. **Módulo de Visión** (Python)
   - Ejecuta el procesamiento de video en tiempo real
   - Comando: `python main.py` (desde `vision_module/`)

## Requisitos Previos

Antes de ejecutar los scripts, asegúrate de tener:

### Backend
- Node.js instalado
- Dependencias instaladas: `cd backend && npm install`
- Archivo `.env` configurado con:
  ```env
  PORT=2025
  MONGODB_URI=...
  GAMIFICACION_API_URL=http://localhost:5000/api
  ```

### Frontend
- Node.js instalado
- Dependencias instaladas: `cd frontend && npm install`

### Módulo de Visión
- Python 3.8+ instalado
- Dependencias instaladas: `cd vision_module && pip install -r requirements.txt`
- Archivo `.env` configurado con:
  ```env
  GAMIFICACION_USERNAME=profesor01
  GAMIFICACION_PASSWORD=password123
  API_BACKEND_URL=http://localhost:2025/api
  ```
- Cámara conectada o configurada

## Logs

Los logs se guardan en el directorio `logs/`:
- `logs/backend.log` - Logs del backend
- `logs/frontend.log` - Logs del frontend
- `logs/vision.log` - Logs del módulo de visión

## Detener los Servicios

- **Windows (PowerShell/Batch)**: Cierra las ventanas o presiona Ctrl+C
- **Linux/macOS**: Presiona Ctrl+C en la terminal
- **Node.js**: Presiona Ctrl+C

## Solución de Problemas

### Puerto ya en uso
Si un puerto está en uso, el script mostrará una advertencia. Puedes:
- Detener el proceso que está usando el puerto
- Cambiar el puerto en los archivos de configuración

### Error de permisos (Linux/macOS)
```bash
chmod +x start-all.sh
```

### Error de ejecución de scripts (Windows PowerShell)
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### El módulo de visión no inicia
- Verifica que Python esté instalado: `python --version`
- Verifica que las dependencias estén instaladas: `pip install -r requirements.txt`
- Verifica que el archivo `.env` esté configurado correctamente
- Verifica que la cámara esté conectada

## Notas

- Los scripts esperan 3 segundos entre cada inicio para dar tiempo a que cada servicio se inicialice
- El módulo de visión requiere autenticación con la API de Gamificación
- Asegúrate de que la API de Gamificación esté corriendo antes de iniciar el módulo de visión

