import socketio
import requests
import json
import time
import threading
import config
from offline_store import OfflineStore

class Connectivity:
    def __init__(self):
        self.sio = socketio.Client()
        self.connected = False
        self.offline_store = OfflineStore()
        self.setup_socket()

    def setup_socket(self):
        @self.sio.event
        def connect():
            print("Socket connected!")
            self.connected = True
            self.sio.emit('register', {'role': 'drone_client', 'drone_id': config.DRONE_ID})
            self.sync_offline_data()

        @self.sio.event
        def disconnect():
            print("Socket disconnected!")
            self.connected = False

        @self.sio.on('command')
        def on_command(data):
            print(f"Received command: {data}")
            # Ack command
            self.sio.emit('command_ack', {
                'drone_id': config.DRONE_ID,
                'action': data.get('action'),
                'status': 'received',
                'timestamp': datetime.now().isoformat()
            })
            # TODO: Execute command logic (callback or queue)

    def connect(self):
        try:
            self.sio.connect(config.SERVER_URL)
        except Exception as e:
            print(f"Connection failed: {e}")
            # Retry logic handled by main loop or auto-reconnect

    def send_telemetry(self, data):
        if self.connected:
            self.sio.emit('telemetry', data)
        else:
            # Telemetry might not be critical to store offline for MVP, but good to have.
            pass

    def send_event(self, payload, image_path=None):
        if self.connected:
            # Upload image first if exists
            if image_path:
                try:
                    with open(image_path, 'rb') as f:
                        files = {'file': f}
                        # Use REST for upload as Socket.IO binary can be complex
                        res = requests.post(f"{config.SERVER_URL}/api/media/upload", files=files, data={'type': 'image'})
                        if res.status_code == 201:
                            media_data = res.json()
                            # Update payload with image url/id if needed
                            # payload['image'] = {'mode': 'url', 'value': media_data['path']}
                            pass
                except Exception as e:
                    print(f"Image upload failed: {e}")
            
            self.sio.emit('thermal_event', payload)
        else:
            print("Offline: Saving event locally")
            self.offline_store.save_event(payload, image_path)

    def sync_offline_data(self):
        print("Syncing offline data...")
        events = self.offline_store.get_unsynced_events()
        for local_id, payload_json, image_path in events:
            try:
                payload = json.loads(payload_json)
                self.send_event(payload, image_path) # This calls send_event which handles upload
                self.offline_store.mark_synced(local_id)
                print(f"Synced event {local_id}")
            except Exception as e:
                print(f"Failed to sync event {local_id}: {e}")

from datetime import datetime
