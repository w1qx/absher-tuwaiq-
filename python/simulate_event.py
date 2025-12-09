import socketio
import time
import json

sio = socketio.Client()

@sio.event
def connect():
    print("Connected to server")
    sio.emit('register', {'role': 'drone_client', 'drone_id': 'sim-drone-1'})

@sio.event
def disconnect():
    print("Disconnected from server")

def simulate():
    sio.connect('http://localhost:3000')
    
    # Simulate Telemetry
    telemetry = {
        "drone_id": "sim-drone-1",
        "lat": 24.71,
        "lon": 46.61,
        "alt": 50,
        "speed": 15,
        "battery": 90,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S")
    }
    sio.emit('telemetry', telemetry)
    print("Sent telemetry")
    
    time.sleep(1)
    
    # Simulate Event
    event = {
        "drone_id": "sim-drone-1",
        "type": "heat_object",
        "risk_level": "danger",
        "lat": 24.72,
        "lon": 46.62,
        "temperature_value": 45.5,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "meta": {"notes": "Simulated event"}
    }
    sio.emit('thermal_event', event)
    print("Sent event")
    
    time.sleep(2)
    sio.disconnect()

if __name__ == "__main__":
    simulate()
