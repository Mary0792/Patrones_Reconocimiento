@echo off
REM Script para ejecutar todos los componentes del sistema
REM Backend, Frontend y Módulo de Visión

echo ========================================
echo   Sistema de Monitoreo Estudiantil
echo   Iniciando todos los componentes...
echo ========================================
echo.

REM Cambiar al directorio del script
cd /d "%~dp0"

REM Iniciar Backend en nueva ventana
echo [1/3] Iniciando Backend (Node.js)...
start "Backend - Patrones Reconocimiento" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak >nul

REM Iniciar Frontend en nueva ventana
echo [2/3] Iniciando Frontend (Vite)...
start "Frontend - Patrones Reconocimiento" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

REM Iniciar Módulo de Visión en nueva ventana
echo [3/3] Iniciando Modulo de Vision (Python)...
echo.
echo   NOTA: El modulo de vision requiere:
echo     - Camara conectada
echo     - Variables de entorno configuradas (GAMIFICACION_USERNAME, GAMIFICACION_PASSWORD)
echo     - Dependencias de Python instaladas (pip install -r requirements.txt)
echo.
start "Vision Module - Patrones Reconocimiento" cmd /k "cd vision_module && python main.py"

echo.
echo ========================================
echo   Todos los componentes iniciados
echo ========================================
echo.
echo   Backend:    http://localhost:2025
echo   Frontend:   http://localhost:5173
echo   Vision:     Ejecutandose en ventana separada
echo.
echo   Cierra las ventanas para detener los servicios
echo.
pause

