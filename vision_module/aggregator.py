import time
from datetime import datetime, timedelta
from collections import defaultdict

class DataAggregator:
    """
    Agrega datos de actividad durante intervalos de tiempo
    """
    
    def __init__(self, intervalo_segundos=10):
        """
        Args:
            intervalo_segundos: Intervalo de tiempo para agregación en segundos (default: 10 segundos)
        """
        self.intervalo_segundos = intervalo_segundos
        self.reset()
    
    def reset(self):
        """Reinicia el agregador para un nuevo intervalo"""
        self.inicio_intervalo = datetime.now()
        self.fin_intervalo = self.inicio_intervalo + timedelta(seconds=self.intervalo_segundos)
        
        # Datos por persona
        self.datos_personas = defaultdict(lambda: {
            'tiempo_sentado': 0,
            'tiempo_parado': 0,
            'movimientos': 0,
            'estado_anterior': None,
            'frames_sentado': 0,
            'frames_parado': 0,
            'total_frames': 0,
        })
        
        # Contadores globales
        self.total_frames = 0
        self.max_sentados_simultaneos = 0
        self.max_parados_simultaneos = 0
    
    def agregar_frame(self, detecciones):
        """
        Agrega datos de un frame al acumulador
        
        Args:
            detecciones: Lista de detecciones con estado 'sentado' o 'parado'
                         Cada detección debe tener: {'persona_id', 'estado'}
        """
        self.total_frames += 1
        
        # Contar sentados y parados en este frame
        sentados = sum(1 for d in detecciones if d.get('estado') == 'sentado')
        parados = sum(1 for d in detecciones if d.get('estado') == 'parado')
        
        # Actualizar máximos simultáneos
        self.max_sentados_simultaneos = max(self.max_sentados_simultaneos, sentados)
        self.max_parados_simultaneos = max(self.max_parados_simultaneos, parados)
        
        # Actualizar datos por persona
        for deteccion in detecciones:
            persona_id = deteccion.get('persona_id')
            estado = deteccion.get('estado')
            
            if persona_id is None or estado is None:
                continue
            
            persona_data = self.datos_personas[persona_id]
            persona_data['total_frames'] += 1
            
            # Actualizar contadores según estado
            if estado == 'sentado':
                persona_data['frames_sentado'] += 1
            elif estado == 'parado':
                persona_data['frames_parado'] += 1
            
            # Detectar movimientos (cambios de estado)
            if persona_data['estado_anterior'] is not None:
                if persona_data['estado_anterior'] != estado:
                    persona_data['movimientos'] += 1
            
            persona_data['estado_anterior'] = estado
    
    def obtener_resumen(self, sesion_id, aula, profesor, materia, teacher_id=None):
        """
        Genera un resumen agregado del intervalo actual
        
        Args:
            sesion_id: ID de la sesión de clase
            aula: Nombre del aula
            profesor: Nombre del profesor
            materia: Nombre de la materia
            teacher_id: ID del profesor de la API de Gamificación (opcional)
            
        Returns:
            dict: Resumen agregado listo para enviar al backend
        """
        total_personas = len(self.datos_personas)
        
        # Calcular promedios
        total_frames_sentado = sum(p['frames_sentado'] for p in self.datos_personas.values())
        total_frames_parado = sum(p['frames_parado'] for p in self.datos_personas.values())
        total_frames = sum(p['total_frames'] for p in self.datos_personas.values())
        
        promedio_sentados = (total_frames_sentado / total_frames * total_personas) if total_frames > 0 else 0
        promedio_parados = (total_frames_parado / total_frames * total_personas) if total_frames > 0 else 0
        
        # Calcular tiempo total por persona (en segundos, asumiendo 1 FPS)
        datos_por_persona = []
        for persona_id, data in self.datos_personas.items():
            datos_por_persona.append({
                'persona_id': persona_id,
                'tiempo_sentado': data['frames_sentado'],  # En segundos (1 FPS)
                'tiempo_parado': data['frames_parado'],    # En segundos (1 FPS)
                'movimientos': data['movimientos'],
            })
        
        # Calcular alertas
        alertas_generadas = 1 if self.max_parados_simultaneos >= 8 else 0
        
        resumen = {
            'sesion_id': sesion_id,
            'intervalo_inicio': self.inicio_intervalo.isoformat(),
            'intervalo_fin': self.fin_intervalo.isoformat(),
            'total_personas_detectadas': total_personas,
            'promedio_sentados': round(promedio_sentados, 2),
            'promedio_parados': round(promedio_parados, 2),
            'max_sentados_simultaneos': self.max_sentados_simultaneos,
            'max_parados_simultaneos': self.max_parados_simultaneos,
            'total_movimientos': sum(p['movimientos'] for p in self.datos_personas.values()),
            'alertas_generadas': alertas_generadas,
            'datos_por_persona': datos_por_persona,
            'aula': aula,
            'profesor': profesor,
            'materia': materia,
        }
        
        # Agregar teacher_id si está disponible
        if teacher_id:
            resumen['teacher_id'] = teacher_id
        
        return resumen
    
    def debe_enviar(self):
        """
        Verifica si debe enviarse el resumen (ha pasado el intervalo)
        
        Returns:
            bool: True si debe enviarse
        """
        return datetime.now() >= self.fin_intervalo

