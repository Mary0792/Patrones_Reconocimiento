import cv2
import numpy as np
from ultralytics import YOLO
from config import MODELO_YOLO

class PersonDetector:
    def __init__(self):
        """Inicializa el detector YOLOv8-Pose"""
        self.model = YOLO(MODELO_YOLO)
        self.model.fuse()
    
    def detect(self, frame):
        """
        Detecta personas y estima pose en un frame
        
        Args:
            frame: Frame de video (numpy array BGR)
            
        Returns:
            list: Lista de detecciones, cada una con:
                - bbox: [x1, y1, x2, y2]
                - keypoints: 17 puntos clave (x, y, confidence)
                - confidence: Confianza de la detección
        """
        results = self.model(frame, verbose=False)
        detections = []
        
        for result in results:
            boxes = result.boxes
            keypoints = result.keypoints
            
            for i in range(len(boxes)):
                box = boxes[i]
                keypoint = keypoints[i]
                
                # Extraer bounding box
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                
                # Extraer keypoints (17 puntos: nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles)
                kpts = keypoint.data[0].cpu().numpy()  # Shape: (17, 3) - (x, y, confidence)
                
                detections.append({
                    'bbox': [float(x1), float(y1), float(x2), float(y2)],
                    'keypoints': kpts.tolist(),
                    'confidence': float(box.conf[0].cpu().numpy()),
                })
        
        return detections


