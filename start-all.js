#!/usr/bin/env node

/**
 * Script para ejecutar todos los componentes del sistema
 * Backend, Frontend y Módulo de Visión
 * 
 * Uso:
 *   node start-all.js
 *   npm run start:all (si se agrega al package.json)
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const SCRIPT_DIR = __dirname;

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  white: '\x1b[37m',
};

function log(message, color = 'white') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Crear directorio de logs si no existe
const logsDir = path.join(SCRIPT_DIR, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

log('========================================', 'cyan');
log('  Sistema de Monitoreo Estudiantil', 'cyan');
log('  Iniciando todos los componentes...', 'cyan');
log('========================================', 'cyan');
console.log('');

const processes = [];

// Función para iniciar un proceso
function startProcess(name, command, args, cwd, logFile) {
  log(`[${processes.length + 1}/3] Iniciando ${name}...`, 'green');
  
  const logStream = fs.createWriteStream(logFile, { flags: 'a' });
  
  const proc = spawn(command, args, {
    cwd: cwd,
    stdio: ['ignore', logStream, logStream],
    shell: true,
  });
  
  proc.on('error', (error) => {
    log(`  ❌ Error al iniciar ${name}: ${error.message}`, 'red');
  });
  
  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      log(`  ⚠️  ${name} terminó con código ${code}`, 'yellow');
    }
  });
  
  processes.push({ name, process: proc, logFile });
  return proc;
}

// Iniciar Backend
const backendProc = startProcess(
  'Backend (Node.js)',
  'npm',
  ['run', 'dev'],
  path.join(SCRIPT_DIR, 'backend'),
  path.join(logsDir, 'backend.log')
);

setTimeout(() => {
  // Iniciar Frontend
  const frontendProc = startProcess(
    'Frontend (Vite)',
    'npm',
    ['run', 'dev'],
    path.join(SCRIPT_DIR, 'frontend'),
    path.join(logsDir, 'frontend.log')
  );
  
  setTimeout(() => {
    // Iniciar Módulo de Visión
    log('', 'white');
    log('  ⚠️  NOTA: El módulo de visión requiere:', 'yellow');
    log('     - Cámara conectada', 'yellow');
    log('     - Variables de entorno configuradas (GAMIFICACION_USERNAME, GAMIFICACION_PASSWORD)', 'yellow');
    log('     - Dependencias de Python instaladas (pip install -r requirements.txt)', 'yellow');
    log('', 'white');
    
    const visionProc = startProcess(
      'Módulo de Visión (Python)',
      'python',
      ['main.py'],
      path.join(SCRIPT_DIR, 'vision_module'),
      path.join(logsDir, 'vision.log')
    );
    
    log('', 'white');
    log('========================================', 'cyan');
    log('  ✓ Todos los componentes iniciados', 'green');
    log('========================================', 'cyan');
    log('', 'white');
    log('  Backend:    http://localhost:2025', 'white');
    log('  Frontend:   http://localhost:5173', 'white');
    log('  Visión:     Ejecutándose en segundo plano', 'white');
    log('', 'white');
    log('  Logs:', 'white');
    log('    - Backend:  logs/backend.log', 'white');
    log('    - Frontend: logs/frontend.log', 'white');
    log('    - Visión:   logs/vision.log', 'white');
    log('', 'white');
    log('  Presiona Ctrl+C para detener todos los servicios', 'yellow');
    log('', 'white');
  }, 3000);
}, 3000);

// Manejar Ctrl+C
process.on('SIGINT', () => {
  log('', 'white');
  log('[INFO] Deteniendo todos los servicios...', 'yellow');
  
  processes.forEach(({ name, process: proc }) => {
    proc.kill('SIGTERM');
    log(`  ✓ ${name} detenido`, 'green');
  });
  
  setTimeout(() => {
    process.exit(0);
  }, 1000);
});

process.on('SIGTERM', () => {
  processes.forEach(({ process: proc }) => {
    proc.kill('SIGTERM');
  });
  process.exit(0);
});

