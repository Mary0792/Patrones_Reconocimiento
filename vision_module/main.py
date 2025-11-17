import cv2
import time
import uuid
from datetime import datetime
from detector import PersonDetector
from classifier import PostureClassifier
from aggregator import DataAggregator
from api_client import APIClient
from config import (
    CAMERA_URL,
    INTERVALO_AGREGACION_SEG,
    FPS_PROCESAMIENTO,
    UMBRAL_ALERTA_PARADOS,
)
from auth_client import AuthClient

def main():
    """Función principal del módulo de visión"""
    
    print("=" * 60)
    print("Sistema de Monitoreo de Comportamiento Estudiantil")
    print("=" * 60)
    
    # Inicializar componentes
    print("Inicializando componentes...")
    detector = PersonDetector()
    classifier = PostureClassifier()
    aggregator = DataAggregator(intervalo_segundos=INTERVALO_AGREGACION_SEG)
    auth_client = AuthClient()
    
    # Obtener sesión activa del backend
    if not auth_client.obtener_sesion_activa():
        print("❌ ERROR: No se pudo obtener la sesión activa.")
        print("   Por favor, crea una sesión desde el frontend:")
        print("     1. Haz login en el frontend (http://localhost:5173/login)")
        print("     2. Haz clic en 'Iniciar Monitoreo'")
        print("     3. Completa el formulario y crea la sesión")
        return
    
    # Crear API client (sin token, ya que la sesión activa no requiere autenticación para enviar datos)
    api_client = APIClient()
    
    # Verificar conexión con backend
    print("Verificando conexión con backend...")
    if not api_client.verificar_conexion():
        print("⚠️  ADVERTENCIA: No se pudo conectar al backend. Los datos se perderán.")
        print("   Asegúrate de que el backend esté corriendo en", api_client.base_url)
        return
    else:
        print("✓ Backend conectado correctamente")
    
    # Obtener información de la sesión activa
    session_info = auth_client.get_teacher_info()
    if not session_info:
        print("❌ ERROR: No se pudo obtener información de la sesión activa.")
        return
    
    # Usar datos de la sesión activa
    sesion_id = session_info.get('sesion_id')
    AULA = session_info.get('aula')
    PROFESOR = session_info.get('profesor')
    MATERIA = session_info.get('materia')
    TEACHER_ID = session_info.get('teacher_id')
    
    print(f"\n✓ Configuración completada desde sesión activa")
    print(f"Sesión ID: {sesion_id}")
    print(f"Aula: {AULA} | Profesor: {PROFESOR} | Materia: {MATERIA}")
    print(f"Teacher ID: {TEACHER_ID}")
    print(f"Procesamiento a {FPS_PROCESAMIENTO} FPS")
    print(f"Agregación cada {INTERVALO_AGREGACION_SEG} segundos")
    print("-" * 60)
    
    # Abrir cámara
    print(f"Abriendo cámara: {CAMERA_URL}")
    try:
        if CAMERA_URL.isdigit():
            cap = cv2.VideoCapture(int(CAMERA_URL))
        else:
            cap = cv2.VideoCapture(CAMERA_URL)
        
        if not cap.isOpened():
            raise Exception("No se pudo abrir la cámara")
        
        print("✓ Cámara abierta correctamente")
    except Exception as e:
        print(f"❌ Error al abrir cámara: {e}")
        return
    
    # Configurar FPS
    fps_interval = 1.0 / FPS_PROCESAMIENTO
    
    # Variables para tracking de personas
    persona_id_counter = 0
    personas_tracking = {}  # {bbox_hash: persona_id}
    
    print("\nIniciando procesamiento...")
    print("Presiona 'q' para salir\n")
    
    try:
        while True:
            inicio_frame = time.time()
            
            # Leer frame
            ret, frame = cap.read()
            if not ret:
                print("Error al leer frame de la cámara")
                break
            
            # Redimensionar si es muy grande (para mejor rendimiento)
            height, width = frame.shape[:2]
            if width > 1280:
                scale = 1280 / width
                new_width = 1280
                new_height = int(height * scale)
                frame = cv2.resize(frame, (new_width, new_height))
            
            # Detectar personas
            detecciones_raw = detector.detect(frame)
            
            # Clasificar y preparar datos
            detecciones_procesadas = []
            for det in detecciones_raw:
                keypoints = det['keypoints']
                estado = classifier.classify(keypoints)
                
                # Tracking simple: asignar ID basado en posición
                bbox = det['bbox']
                bbox_center = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
                bbox_hash = f"{int(bbox_center[0]//50)}_{int(bbox_center[1]//50)}"
                
                if bbox_hash not in personas_tracking:
                    personas_tracking[bbox_hash] = persona_id_counter
                    persona_id_counter += 1
                    if persona_id_counter > 30:
                        persona_id_counter = 0  # Reset si supera 30
                
                persona_id = personas_tracking[bbox_hash]
                
                detecciones_procesadas.append({
                    'persona_id': persona_id,
                    'estado': estado,
                    'bbox': bbox,
                    'confidence': det['confidence'],
                })
            
            # Agregar al acumulador
            aggregator.agregar_frame(detecciones_procesadas)
            
            # Visualización (opcional, comentar en producción)
            frame_vis = frame.copy()
            for det in detecciones_procesadas:
                x1, y1, x2, y2 = [int(x) for x in det['bbox']]
                estado = det['estado']
                persona_id = det['persona_id']
                
                # Color según estado
                color = (0, 255, 0) if estado == 'sentado' else (0, 0, 255)
                
                # Dibujar bbox
                cv2.rectangle(frame_vis, (x1, y1), (x2, y2), color, 2)
                
                # Etiqueta
                label = f"ID:{persona_id} {estado}"
                cv2.putText(frame_vis, label, (x1, y1 - 10),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
            # Mostrar estadísticas
            stats_text = [
                f"Personas: {len(detecciones_procesadas)}",
                f"Sentados: {sum(1 for d in detecciones_procesadas if d['estado'] == 'sentado')}",
                f"Parados: {sum(1 for d in detecciones_procesadas if d['estado'] == 'parado')}",
                f"Proximo envio: {aggregator.fin_intervalo.strftime('%H:%M:%S')}",
            ]
            
            y_offset = 30
            for text in stats_text:
                cv2.putText(frame_vis, text, (10, y_offset),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
                y_offset += 25
            
            cv2.imshow('Monitoring System', frame_vis)
            
            # Verificar si debe enviar resumen
            if aggregator.debe_enviar():
                print("\n[INFO] Generando y enviando resumen...")
                resumen = aggregator.obtener_resumen(sesion_id, AULA, PROFESOR, MATERIA, TEACHER_ID)
                
                print(f"  - Personas detectadas: {resumen['total_personas_detectadas']}")
                print(f"  - Promedio sentados: {resumen['promedio_sentados']:.2f}")
                print(f"  - Promedio parados: {resumen['promedio_parados']:.2f}")
                print(f"  - Movimientos: {resumen['total_movimientos']}")
                
                if api_client.enviar_resumen(resumen):
                    print("  ✓ Resumen enviado correctamente")
                else:
                    print("  ✗ Error al enviar resumen")
                
                # Reiniciar agregador
                aggregator.reset()
                print(f"  Nuevo intervalo iniciado (envío en {INTERVALO_AGREGACION_SEG} segundos)\n")
            
            # Controlar FPS
            tiempo_procesamiento = time.time() - inicio_frame
            tiempo_espera = max(0, fps_interval - tiempo_procesamiento)
            if tiempo_espera > 0:
                time.sleep(tiempo_espera)
            
            # Salir con 'q'
            if cv2.waitKey(1) & 0xFF == ord('q'):
                print("\nDeteniendo procesamiento...")
                break
                
    except KeyboardInterrupt:
        print("\n\nInterrupción del usuario")
    except Exception as e:
        print(f"\n❌ Error durante procesamiento: {e}")
        import traceback
        traceback.print_exc()
    finally:
        # Enviar último resumen si hay datos
        if aggregator.total_frames > 0:
            print("\n[INFO] Enviando resumen final...")
            resumen = aggregator.obtener_resumen(sesion_id, AULA, PROFESOR, MATERIA, TEACHER_ID)
            api_client.enviar_resumen(resumen)
        
        cap.release()
        cv2.destroyAllWindows()
        print("✓ Cámara cerrada")
        print("Sistema finalizado")

if __name__ == '__main__':
    main()

