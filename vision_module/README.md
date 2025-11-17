# Módulo de Visión - Sistema de Monitoreo Estudiantil

## Instalación

```bash
pip install -r requirements.txt
```

## Configuración

Copia `config.example.env` a `.env` y ajusta:

```env
CAMERA_URL=0  # 0 = webcam, o rtsp://ip-camara
API_BACKEND_URL=http://localhost:2025/api
INTERVALO_AGREGACION_SEG=10
FPS_PROCESAMIENTO=1
UMBRAL_ALERTA_PARADOS=8
AULA=Aula 1
PROFESOR=Profesor
MATERIA=Materia
```

## Ejecutar

```bash
python main.py
```

Presiona 'q' para salir.

## Notas

- La primera ejecución descargará el modelo YOLOv8 automáticamente
- El modelo se guarda en el directorio actual
- Asegúrate de que el backend esté corriendo antes de iniciar este módulo


