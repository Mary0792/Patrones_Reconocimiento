import numpy as np

class PostureClassifier:
    """
    Clasifica si una persona está sentada o parada basándose en keypoints
    """
    
    # Índices de keypoints YOLOv8-Pose (17 puntos)
    NOSE = 0
    LEFT_EYE = 1
    RIGHT_EYE = 2
    LEFT_EAR = 3
    RIGHT_EAR = 4
    LEFT_SHOULDER = 5
    RIGHT_SHOULDER = 6
    LEFT_ELBOW = 7
    RIGHT_ELBOW = 8
    LEFT_WRIST = 9
    RIGHT_WRIST = 10
    LEFT_HIP = 11
    RIGHT_HIP = 12
    LEFT_KNEE = 13
    RIGHT_KNEE = 14
    LEFT_ANKLE = 15
    RIGHT_ANKLE = 16
    
    def __init__(self, confidence_threshold=0.5):
        """
        Args:
            confidence_threshold: Umbral mínimo de confianza para keypoints
        """
        self.confidence_threshold = confidence_threshold
    
    def classify(self, keypoints):
        """
        Clasifica si la persona está sentada o parada
        
        Args:
            keypoints: Array numpy de shape (17, 3) - (x, y, confidence)
            
        Returns:
            str: 'sentado' o 'parado'
        """
        if keypoints is None or len(keypoints) < 17:
            return 'parado'  # Por defecto
        
        kpts = np.array(keypoints)
        
        # Filtrar keypoints con baja confianza
        valid_mask = kpts[:, 2] > self.confidence_threshold
        
        if not np.any(valid_mask):
            return 'parado'
        
        # Obtener puntos clave
        left_hip = kpts[self.LEFT_HIP] if valid_mask[self.LEFT_HIP] else None
        right_hip = kpts[self.RIGHT_HIP] if valid_mask[self.RIGHT_HIP] else None
        left_knee = kpts[self.LEFT_KNEE] if valid_mask[self.LEFT_KNEE] else None
        right_knee = kpts[self.RIGHT_KNEE] if valid_mask[self.RIGHT_KNEE] else None
        left_ankle = kpts[self.LEFT_ANKLE] if valid_mask[self.LEFT_ANKLE] else None
        right_ankle = kpts[self.RIGHT_ANKLE] if valid_mask[self.RIGHT_ANKLE] else None
        
        # Método 1: Comparar altura de cadera vs rodilla
        # Si las rodillas están cerca o debajo de las caderas, probablemente está sentado
        if left_hip is not None and left_knee is not None:
            hip_y = left_hip[1]
            knee_y = left_knee[1]
            
            # Si la rodilla está a una altura similar o más alta que la cadera
            if knee_y <= hip_y + 50:  # Tolerancia de 50 píxeles
                return 'sentado'
        
        # Método 2: Comparar altura de cadera vs tobillo
        # Si los tobillos están muy cerca de las caderas (verticalmente), está sentado
        if left_hip is not None and left_ankle is not None:
            hip_y = left_hip[1]
            ankle_y = left_ankle[1]
            
            # Si la diferencia vertical es pequeña (menos de 100 píxeles)
            if abs(ankle_y - hip_y) < 100:
                return 'sentado'
        
        # Método 3: Ángulo entre cadera-rodilla-tobillo
        # Si el ángulo es muy pequeño (pierna doblada), está sentado
        if left_hip is not None and left_knee is not None and left_ankle is not None:
            angle = self._calculate_angle(
                left_hip[:2],
                left_knee[:2],
                left_ankle[:2]
            )
            
            # Ángulo muy pequeño (< 90°) indica pierna doblada (sentado)
            if angle < 90:
                return 'sentado'
        
        # Método 4: Comparar altura de hombros vs caderas
        left_shoulder = kpts[self.LEFT_SHOULDER] if valid_mask[self.LEFT_SHOULDER] else None
        if left_shoulder is not None and left_hip is not None:
            shoulder_y = left_shoulder[1]
            hip_y = left_hip[1]
            
            # Si la diferencia vertical es muy pequeña, probablemente está sentado
            if abs(hip_y - shoulder_y) < 150:
                return 'sentado'
        
        # Por defecto, asumimos que está parado
        return 'parado'
    
    def _calculate_angle(self, point1, point2, point3):
        """
        Calcula el ángulo en grados entre tres puntos (point2 es el vértice)
        
        Args:
            point1, point2, point3: Puntos (x, y)
            
        Returns:
            float: Ángulo en grados
        """
        a = np.array(point1)
        b = np.array(point2)
        c = np.array(point3)
        
        radians = np.arctan2(c[1] - b[1], c[0] - b[0]) - np.arctan2(a[1] - b[1], a[0] - b[0])
        angle = np.abs(radians * 180.0 / np.pi)
        
        if angle > 180.0:
            angle = 360 - angle
        
        return angle


