#!/bin/bash

# Script para ejecutar todos los componentes del sistema
# Backend, Frontend y Módulo de Visión

echo "========================================"
echo "  Sistema de Monitoreo Estudiantil"
echo "  Iniciando todos los componentes..."
echo "========================================"
echo ""

# Cambiar al directorio del script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Función para verificar si un puerto está en uso
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo "  ⚠️  Puerto $port ya está en uso"
        return 1
    fi
    return 0
}

# Verificar puertos
echo "[INFO] Verificando puertos..."
check_port 2025
check_port 5173
echo ""

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "[INFO] Deteniendo todos los servicios..."
    kill $BACKEND_PID $FRONTEND_PID $VISION_PID 2>/dev/null
    wait $BACKEND_PID $FRONTEND_PID $VISION_PID 2>/dev/null
    echo "  ✓ Servicios detenidos"
    exit 0
}

# Capturar Ctrl+C
trap cleanup SIGINT SIGTERM

# Iniciar Backend
echo "[1/3] Iniciando Backend (Node.js)..."
cd "$SCRIPT_DIR/backend"
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd "$SCRIPT_DIR"
sleep 3

# Iniciar Frontend
echo "[2/3] Iniciando Frontend (Vite)..."
cd "$SCRIPT_DIR/frontend"
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"
sleep 3

# Iniciar Módulo de Visión
echo "[3/3] Iniciando Módulo de Visión (Python)..."
echo ""
echo "  ⚠️  NOTA: El módulo de visión requiere:"
echo "     - Cámara conectada"
echo "     - Variables de entorno configuradas (GAMIFICACION_USERNAME, GAMIFICACION_PASSWORD)"
echo "     - Dependencias de Python instaladas (pip install -r requirements.txt)"
echo ""

cd "$SCRIPT_DIR/vision_module"
python main.py > ../logs/vision.log 2>&1 &
VISION_PID=$!
cd "$SCRIPT_DIR"

# Crear directorio de logs si no existe
mkdir -p logs

echo ""
echo "========================================"
echo "  ✓ Todos los componentes iniciados"
echo "========================================"
echo ""
echo "  Backend:    http://localhost:2025"
echo "  Frontend:   http://localhost:5173"
echo "  Visión:     Ejecutándose en segundo plano"
echo ""
echo "  Logs:"
echo "    - Backend:  logs/backend.log"
echo "    - Frontend: logs/frontend.log"
echo "    - Visión:   logs/vision.log"
echo ""
echo "  Presiona Ctrl+C para detener todos los servicios"
echo ""

# Esperar a que el usuario presione Ctrl+C
wait

