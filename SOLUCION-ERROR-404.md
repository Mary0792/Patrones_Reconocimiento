# Solución: Error 404 al enviar datos al backend

## Problema
El módulo Python muestra:
```
ERROR:api_client:Error al enviar resumen: 404 - Cannot POST /api/actividad/resumen
```

## Solución

### 1. Verificar que el Backend esté corriendo

**Abre una terminal nueva y ejecuta:**

```powershell
cd backend
npm install
npm run dev
```

**Deberías ver:**
```
Servidor corriendo en puerto 2025
Entorno: development
MongoDB Connected: ...
```

### 2. Verificar que el backend responde

**Abre tu navegador o usa curl:**
```
http://localhost:2025/api/health
```

**Deberías recibir:**
```json
{
  "success": true,
  "message": "API funcionando correctamente",
  "timestamp": "..."
}
```

### 3. Verificar las rutas del backend

El endpoint correcto es:
- **POST** `http://localhost:2025/api/actividad/resumen`

### 4. Orden correcto de ejecución

1. **Primero**: Backend (Terminal 1)
   ```powershell
   cd backend
   npm run dev
   ```

2. **Segundo**: Frontend (Terminal 2) - Opcional para ver el dashboard
   ```powershell
   cd frontend
   npm run dev
   ```

3. **Tercero**: Módulo Python (Terminal 3)
   ```powershell
   cd vision_module
   python main.py
   ```

## Verificación rápida

Si el backend está corriendo, deberías ver al iniciar el módulo Python:

```
Verificando conexión con backend...
✓ Backend conectado correctamente
```

Si ves:
```
⚠️  ADVERTENCIA: No se pudo conectar al backend
```

Entonces el backend NO está corriendo. **Inicia el backend primero.**

## Problemas comunes

### Error: Puerto 2025 ya en uso
```powershell
# Encuentra el proceso usando el puerto
netstat -ano | findstr :2025
# Luego mata el proceso o cambia el puerto en backend/.env
```

### Error: MongoDB no conecta
- Verifica la URI en `backend/.env`
- Asegúrate de que MongoDB Atlas esté accesible
- Revisa los logs en `backend/logs/`

### Error: Module not found en backend
```powershell
cd backend
npm install
```

## Estado esperado

Cuando todo funciona correctamente:
- ✅ Backend corriendo en puerto 2025
- ✅ MongoDB conectado
- ✅ Python detecta personas
- ✅ Python envía datos cada 10 segundos
- ✅ Backend recibe y guarda datos
- ✅ Frontend muestra datos en tiempo real

