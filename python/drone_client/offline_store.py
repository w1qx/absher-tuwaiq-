import sqlite3
import json
import os
from datetime import datetime
import config

class OfflineStore:
    def __init__(self):
        self.conn = sqlite3.connect(config.OFFLINE_DB_PATH, check_same_thread=False)
        self.create_table()

    def create_table(self):
        cursor = self.conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS offline_events (
                local_id INTEGER PRIMARY KEY AUTOINCREMENT,
                drone_id TEXT,
                payload JSON,
                image_path TEXT,
                created_at TIMESTAMP,
                synced BOOLEAN DEFAULT 0
            )
        ''')
        self.conn.commit()

    def save_event(self, payload, image_path):
        cursor = self.conn.cursor()
        cursor.execute('''
            INSERT INTO offline_events (drone_id, payload, image_path, created_at)
            VALUES (?, ?, ?, ?)
        ''', (config.DRONE_ID, json.dumps(payload), image_path, datetime.now().isoformat()))
        self.conn.commit()
        print(f"Saved offline event: {payload.get('type')}")

    def get_unsynced_events(self):
        cursor = self.conn.cursor()
        cursor.execute('SELECT local_id, payload, image_path FROM offline_events WHERE synced = 0 ORDER BY created_at ASC')
        return cursor.fetchall()

    def mark_synced(self, local_id):
        cursor = self.conn.cursor()
        cursor.execute('UPDATE offline_events SET synced = 1 WHERE local_id = ?', (local_id,))
        self.conn.commit()

    def close(self):
        self.conn.close()
