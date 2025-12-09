import time
import cv2
import os
import config
from connectivity import Connectivity
from thermal_analyzer import ThermalAnalyzer
from datetime import datetime
import random

def main():
    print("Starting Drone Client...")
    
    # Initialize components
    connectivity = Connectivity()
    analyzer = ThermalAnalyzer()
    
    # Connect to server
    connectivity.connect()
    
    last_telemetry_time = 0
    telemetry_interval = 1.0 # 1Hz
    
    try:
        while True:
            current_time = time.time()
            
            # 1. Process Video
            frame, event = analyzer.process_frame()
            
            if frame is None:
                # End of video or error, wait a bit
                time.sleep(0.1)
                continue
                
            # 2. Handle Event
            if event:
                print(f"Event detected: {event['type']}")
                
                # Save snapshot
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                image_filename = f"event_{timestamp}.jpg"
                image_path = os.path.join(config.OFFLINE_CACHE_DIR, image_filename)
                cv2.imwrite(image_path, frame)
                
                # Send event
                connectivity.send_event(event, image_path)
                
                # Debounce events (simple sleep for MVP)
                time.sleep(2) 
            
            # 3. Send Telemetry
            if current_time - last_telemetry_time > telemetry_interval:
                telemetry = {
                    "drone_id": config.DRONE_ID,
                    "lat": 24.7 + (random.random() - 0.5) * 0.01, # Mock movement
                    "lon": 46.6 + (random.random() - 0.5) * 0.01,
                    "alt": 50 + random.random() * 5,
                    "speed": 10 + random.random() * 2,
                    "battery": 85.0, # Mock
                    "timestamp": datetime.now().isoformat()
                }
                connectivity.send_telemetry(telemetry)
                last_telemetry_time = current_time
                
            # Maintain loop rate
            time.sleep(0.05)
            
    except KeyboardInterrupt:
        print("Stopping...")
    finally:
        analyzer.release()
        connectivity.sio.disconnect()

if __name__ == "__main__":
    main()
