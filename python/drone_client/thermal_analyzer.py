import cv2
import numpy as np
import config
from datetime import datetime

class ThermalAnalyzer:
    def __init__(self):
        source = config.THERMAL_SOURCE
        # Check if source is digit (camera index)
        if source.isdigit():
            self.cap = cv2.VideoCapture(int(source))
        else:
            self.cap = cv2.VideoCapture(source)

    def process_frame(self):
        ret, frame = self.cap.read()
        if not ret:
            # If video file loop, or if camera failed, try to reset or generate synthetic
            if self.cap.isOpened():
                self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                return None, None
            else:
                # Synthetic mode for testing without camera
                frame = np.zeros((480, 640, 3), dtype=np.uint8)
                # Add random noise
                noise = np.random.randint(0, 50, (480, 640, 3), dtype=np.uint8)
                frame = cv2.add(frame, noise)
                # Add a moving hot spot
                import time
                t = time.time()
                cx = int(320 + 100 * np.sin(t))
                cy = int(240 + 100 * np.cos(t))
                cv2.circle(frame, (cx, cy), 30, (0, 0, 255), -1)
                return frame, None # Return frame but let logic below detect it

        # Convert to grayscale (simulating thermal intensity)
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Thresholding
        _, thresh = cv2.threshold(gray, config.HOT_THRESHOLD, 255, cv2.THRESH_BINARY)

        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        event = None
        
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > config.MIN_CONTOUR_AREA:
                # Found hot spot
                x, y, w, h = cv2.boundingRect(contour)
                
                # Draw on frame for debug/snapshot
                cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 0, 255), 2)

                # Create event payload
                event = {
                    "drone_id": config.DRONE_ID,
                    "type": "heat_object",
                    "risk_level": "suspect", # Logic to upgrade risk based on size/temp
                    "lat": 0, # Placeholder, would come from mavlink
                    "lon": 0,
                    "temperature_value": 0, # Placeholder
                    "timestamp": datetime.now().isoformat(),
                    "meta": {"bbox": [x, y, w, h]}
                }
                break # Just one event per frame for MVP simplicity

        return frame, event

    def release(self):
        self.cap.release()
