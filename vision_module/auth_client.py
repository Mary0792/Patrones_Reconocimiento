import requests
import logging
from config import API_BACKEND_URL

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AuthClient:
    """Cliente para obtener datos de la sesión activa desde el backend"""
    
    def __init__(self, base_url=None):
        """
        Args:
            base_url: URL base de la API (default: de config)
        """
        self.base_url = base_url or API_BACKEND_URL
        self.token = None
        self.teacher_data = None
        self.sesion_data = None
    
    def obtener_sesion_activa(self):
        """
        Obtiene la sesión activa más reciente del backend
        
        Returns:
            bool: True si se obtuvo la sesión exitosamente
        """
        try:
            url = f"{self.base_url}/sesiones/activa"
            logger.info("Obteniendo sesión activa desde backend...")
            
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and data.get('data'):
                    sesion = data.get('data')
                    self.sesion_data = sesion
                    
                    logger.info("✓ Sesión activa encontrada")
                    logger.info("  Sesión ID: %s", sesion.get('sesion_id', 'N/A'))
                    logger.info("  Profesor: %s", sesion.get('profesor', 'N/A'))
                    logger.info("  Materia: %s", sesion.get('materia', 'N/A'))
                    logger.info("  Aula: %s", sesion.get('aula', 'N/A'))
                    return True
                else:
                    logger.error("✗ Error en respuesta: %s", data.get('message', 'Unknown error'))
                    return False
            elif response.status_code == 404:
                logger.error("✗ No hay sesiones activas")
                logger.error("  Por favor, crea una sesión desde el frontend:")
                logger.error("    1. Haz login en el frontend (http://localhost:5173/login)")
                logger.error("    2. Haz clic en 'Iniciar Monitoreo'")
                logger.error("    3. Completa el formulario y crea la sesión")
                return False
            else:
                logger.error("✗ Error al obtener sesión activa: %s", response.status_code)
                logger.error("  URL: %s", url)
                logger.error("  Respuesta: %s", response.text[:200])
                try:
                    error_data = response.json()
                    logger.error("  Mensaje: %s", error_data.get('message', 'Error desconocido'))
                except Exception:  # noqa: BLE001
                    pass
                return False
                
        except requests.exceptions.ConnectionError:
            logger.error("✗ Error de conexión: No se pudo conectar al backend")
            logger.error("  URL intentada: %s", url)
            logger.error("  Verifica que el backend esté corriendo en %s", self.base_url)
            return False
        except Exception as e:  # noqa: BLE001
            logger.error("✗ Error al obtener sesión activa: %s", e)
            return False
    
    def validate_token(self, token=None):  # noqa: ARG002
        """
        Método legacy - ahora obtiene la sesión activa en lugar de validar token
        Mantiene compatibilidad con el código existente
        
        Args:
            token: Ignorado (mantiene compatibilidad)
        """
        return self.obtener_sesion_activa()
    
    def login(self, token=None):  # noqa: ARG002
        """
        Alias para obtener_sesion_activa (mantiene compatibilidad)
        
        Args:
            token: Ignorado (mantiene compatibilidad)
        """
        return self.obtener_sesion_activa()
    
    def get_teacher_info(self):
        """
        Obtiene la información del profesor desde la sesión activa
        
        Returns:
            dict: Información del profesor (teacher_id, profesor, materia, aula, sesion_id) o None
        """
        if not self.sesion_data:
            return None
        
        try:
            teacher_id = self.sesion_data.get('teacher_id')
            profesor = self.sesion_data.get('profesor')
            materia = self.sesion_data.get('materia')
            aula = self.sesion_data.get('aula')
            sesion_id = self.sesion_data.get('sesion_id')
            
            if not teacher_id or not profesor or not materia or not aula or not sesion_id:
                logger.warning("⚠️  Información incompleta de la sesión")
                return None
            
            return {
                'teacher_id': teacher_id,
                'profesor': profesor,
                'materia': materia,
                'aula': aula,
                'sesion_id': sesion_id,
            }
        except Exception as e:  # noqa: BLE001
            logger.error("✗ Error al obtener información del profesor: %s", e)
            return None
    
    def is_authenticated(self):
        """Verifica si hay una sesión activa obtenida"""
        return self.sesion_data is not None

