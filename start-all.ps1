# Script para ejecutar todos los componentes del sistema
# Backend, Frontend y Módulo de Visión

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Sistema de Monitoreo Estudiantil" -ForegroundColor Cyan
Write-Host "  Iniciando todos los componentes..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Función para verificar si un puerto está en uso
function Test-Port {
    param([int]$Port)
    $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue
    return $connection.TcpTestSucceeded
}

# Verificar puertos
Write-Host "[INFO] Verificando puertos..." -ForegroundColor Yellow
if (Test-Port -Port 2025) {
    Write-Host "  ⚠️  Puerto 2025 (Backend) ya está en uso" -ForegroundColor Yellow
}
if (Test-Port -Port 5173) {
    Write-Host "  ⚠️  Puerto 5173 (Frontend) ya está en uso" -ForegroundColor Yellow
}
Write-Host ""

# Cambiar al directorio del script
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Iniciar Backend
Write-Host "[1/3] Iniciando Backend (Node.js)..." -ForegroundColor Green
$backendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptPath\backend'; npm run dev" -PassThru

Start-Sleep -Seconds 3

# Iniciar Frontend
Write-Host "[2/3] Iniciando Frontend (Vite)..." -ForegroundColor Green
$frontendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptPath\frontend'; npm run dev" -PassThru

Start-Sleep -Seconds 3

# Iniciar Módulo de Visión
Write-Host "[3/3] Iniciando Módulo de Visión (Python)..." -ForegroundColor Green
Write-Host ""
Write-Host "  ⚠️  NOTA: El módulo de visión requiere:" -ForegroundColor Yellow
Write-Host "     - Cámara conectada" -ForegroundColor Yellow
Write-Host "     - Variables de entorno configuradas (GAMIFICACION_USERNAME, GAMIFICACION_PASSWORD)" -ForegroundColor Yellow
Write-Host "     - Dependencias de Python instaladas (pip install -r requirements.txt)" -ForegroundColor Yellow
Write-Host ""

$visionProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptPath\vision_module'; python main.py" -PassThru

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ✓ Todos los componentes iniciados" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Backend:    http://localhost:2025" -ForegroundColor White
Write-Host "  Frontend:   http://localhost:5173" -ForegroundColor White
Write-Host "  Visión:     Ejecutándose en segundo plano" -ForegroundColor White
Write-Host ""
Write-Host "  Presiona Ctrl+C para detener todos los servicios" -ForegroundColor Yellow
Write-Host ""

# Esperar a que el usuario presione Ctrl+C
try {
    Write-Host "  Presiona cualquier tecla para detener todos los servicios..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
} catch {
    # Si hay error, simplemente continuar
} finally {
    Write-Host ""
    Write-Host "[INFO] Deteniendo todos los servicios..." -ForegroundColor Yellow
    
    # Detener todos los procesos
    if ($backendProcess -and !$backendProcess.HasExited) {
        Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
        Write-Host "  ✓ Backend detenido" -ForegroundColor Green
    }
    if ($frontendProcess -and !$frontendProcess.HasExited) {
        Stop-Process -Id $frontendProcess.Id -Force -ErrorAction SilentlyContinue
        Write-Host "  ✓ Frontend detenido" -ForegroundColor Green
    }
    if ($visionProcess -and !$visionProcess.HasExited) {
        Stop-Process -Id $visionProcess.Id -Force -ErrorAction SilentlyContinue
        Write-Host "  ✓ Módulo de visión detenido" -ForegroundColor Green
    }
    
    Write-Host "  ✓ Todos los servicios detenidos" -ForegroundColor Green
}

