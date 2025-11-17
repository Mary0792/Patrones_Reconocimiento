# 🚀 Guía Rápida: Iniciar el Proyecto

## ⚠️ IMPORTANTE: Orden de Ejecución

**DEBES iniciar los servicios en este orden:**

### 1️⃣ Backend (OBLIGATORIO - Primero)

Abre una terminal y ejecuta:

```powershell
cd backend
npm install  # Solo la primera vez
npm run dev
```

**✅ Verifica que veas:**
```
Servidor corriendo en puerto 2025
MongoDB Connected: ...
```

**🔍 Prueba que funciona:**
Abre en tu navegador: `http://localhost:2025/api/health`
Deberías ver un JSON con `"success": true`

---

### 2️⃣ Frontend (Opcional - Para ver el dashboard)

Abre **otra terminal** y ejecuta:

```powershell
cd frontend
npm install  # Solo la primera vez
npm run dev
```

**✅ Verifica que veas:**
```
VITE ready in xxx ms
➜  Local:   http://localhost:5173/
```

Abre: `http://localhost:5173`

---

### 3️⃣ Módulo Python (Opcional - Para detectar personas)

Abre **otra terminal** y ejecuta:

```powershell
cd vision_module
pip install -r requirements.txt  # Solo la primera vez
python main.py
```

**✅ Verifica que veas:**
```
✓ Backend conectado correctamente
✓ Cámara abierta correctamente
```

---

## 🔧 Solución de Problemas

### Error: "ERR_CONNECTION_REFUSED"

**Causa:** El backend no está corriendo

**Solución:**
1. Ve a la terminal donde debería estar el backend
2. Si no está corriendo, ejecuta: `cd backend && npm run dev`
3. Espera a ver: `Servidor corriendo en puerto 2025`
4. Recarga el frontend

### Error: "Puerto 2025 ya en uso"

**Solución:**
```powershell
# Encuentra qué proceso usa el puerto
netstat -ano | findstr :2025

# Mata el proceso (reemplaza PID con el número que aparezca)
taskkill /PID <PID> /F
```

### Error: MongoDB no conecta

**Solución:**
1. Verifica la URI en `backend/.env`
2. Asegúrate de que MongoDB Atlas esté accesible
3. Revisa los logs en `backend/logs/`

### Error: "Module not found"

**Solución:**
```powershell
# Instala dependencias
cd backend
npm install

# O en frontend
cd frontend
npm install

# O en Python
cd vision_module
pip install -r requirements.txt
```

---

## 📋 Checklist de Verificación

Antes de usar el sistema, verifica:

- [ ] Backend corriendo en puerto 2025
- [ ] MongoDB conectado (ver logs del backend)
- [ ] Frontend accesible en `http://localhost:5173`
- [ ] Módulo Python puede conectarse al backend

---

## 🎯 Estado Esperado

Cuando todo funciona correctamente:

### Terminal Backend:
```
Servidor corriendo en puerto 2025
MongoDB Connected: cluster0.7imrsfw.mongodb.net
```

### Terminal Frontend:
```
VITE ready
➜  Local:   http://localhost:5173/
```

### Terminal Python:
```
✓ Backend conectado correctamente
✓ Cámara abierta correctamente
[INFO] Generando y enviando resumen...
  ✓ Resumen enviado correctamente
```

### Navegador:
- Dashboard muestra datos en tiempo real
- No hay errores de conexión en la consola
- Gráficas se actualizan cada 10 segundos

---

## 💡 Tips

1. **Siempre inicia el backend primero** - Los otros módulos dependen de él
2. **Mantén las terminales abiertas** - Cada servicio necesita su propia terminal
3. **Revisa los logs** - Si algo falla, los mensajes de error te dirán qué pasa
4. **Verifica el puerto** - Asegúrate de que el puerto 2025 no esté ocupado

---

## 🆘 ¿Necesitas ayuda?

Revisa los logs en:
- Backend: `backend/logs/combined.log`
- Python: Salida en consola
- Frontend: Consola del navegador (F12)

