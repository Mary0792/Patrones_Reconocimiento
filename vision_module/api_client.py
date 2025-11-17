import requests
import logging
from config import API_BACKEND_URL

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class APIClient:
    """Cliente para comunicarse con el backend API"""
    
    def __init__(self, base_url=None, token=None):
        """
        Args:
            base_url: URL base de la API (default: de config)
            token: Token de autenticación (opcional)
        """
        self.base_url = base_url or API_BACKEND_URL
        self.token = token
    
    def enviar_resumen(self, resumen):
        """
        Envía un resumen de actividad al backend
        
        Args:
            resumen: Dict con los datos del resumen
            
        Returns:
            bool: True si se envió correctamente, False en caso contrario
        """
        try:
            url = f"{self.base_url}/actividad/resumen"
            logger.debug(f"Enviando resumen a: {url}")
            
            headers = {}
            if self.token:
                headers['Authorization'] = f'Bearer {self.token}'
            
            response = requests.post(url, json=resumen, headers=headers, timeout=10)
            
            if response.status_code == 201:
                logger.info(f"✓ Resumen enviado exitosamente a {url}")
                return True
            else:
                logger.error(f"✗ Error al enviar resumen: {response.status_code}")
                logger.error(f"  URL: {url}")
                logger.error(f"  Respuesta: {response.text[:200]}")
                if response.status_code == 404:
                    logger.error("  → El endpoint no existe. Verifica que el backend esté corriendo y las rutas estén correctas.")
                return False
                
        except requests.exceptions.ConnectionError as e:
            logger.error(f"✗ Error de conexión: No se pudo conectar al backend")
            logger.error(f"  URL intentada: {url}")
            logger.error(f"  Asegúrate de que el backend esté corriendo en el puerto 2025")
            return False
        except requests.exceptions.RequestException as e:
            logger.error(f"✗ Error al enviar resumen: {e}")
            return False
    
    def verificar_conexion(self):
        """
        Verifica si el backend está disponible
        
        Returns:
            bool: True si está disponible
        """
        try:
            # Intentar conectar al endpoint de health
            # Si base_url es http://localhost:2025/api, entonces health debe ser http://localhost:2025/api/health
            # Pero el health está en /api/health, así que necesitamos construir la URL correcta
            if self.base_url.endswith('/api'):
                base = self.base_url[:-4]  # Quitar '/api'
            else:
                base = self.base_url
            
            health_url = f"{base}/api/health"
            logger.info(f"Verificando conexión en: {health_url}")
            response = requests.get(health_url, timeout=5)
            if response.status_code == 200:
                logger.info("✓ Backend conectado correctamente")
                return True
            else:
                logger.warning(f"Backend respondió con código {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            logger.error(f"❌ No se pudo conectar al backend en {health_url}")
            logger.error("   Asegúrate de que el backend esté corriendo: cd backend && npm run dev")
            return False
        except Exception as e:
            logger.error(f"Error al verificar conexión: {e}")
            return False


