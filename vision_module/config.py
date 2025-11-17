import os
from dotenv import load_dotenv

load_dotenv()

# Configuración de cámara
CAMERA_URL = os.getenv('CAMERA_URL', '0')  # 0 = webcam local, o rtsp://ip-camara

# Configuración de API
API_BACKEND_URL = os.getenv('API_BACKEND_URL', 'http://localhost:2025/api')

# Configuración de procesamiento
INTERVALO_AGREGACION_SEG = int(os.getenv('INTERVALO_AGREGACION_SEG', '10'))  # Intervalo en segundos
FPS_PROCESAMIENTO = int(os.getenv('FPS_PROCESAMIENTO', '1'))
UMBRAL_ALERTA_PARADOS = int(os.getenv('UMBRAL_ALERTA_PARADOS', '8'))

# Token de autenticación (OPCIONAL - ya no es necesario)
# El módulo de visión ahora obtiene los datos de la sesión activa del backend
# GAMIFICACION_TOKEN = os.getenv('GAMIFICACION_TOKEN', None)

# Valores legacy (DEPRECATED - se obtienen automáticamente de la API)
# Estos valores ya no se usan, se obtienen de la API después de autenticar
AULA = os.getenv('AULA', None)
PROFESOR = os.getenv('PROFESOR', None)
MATERIA = os.getenv('MATERIA', None)
TEACHER_ID = os.getenv('TEACHER_ID', None)

# Modelo YOLOv8
MODELO_YOLO = 'yolov8n-pose.pt'  # nano = más rápido

