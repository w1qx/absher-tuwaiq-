import os

# Server Configuration
SERVER_URL = os.getenv('SERVER_URL', 'http://localhost:3000')
DRONE_ID = os.getenv('DRONE_ID', 'drone-1')

# Thermal Configuration
THERMAL_SOURCE = os.getenv('THERMAL_SOURCE', '0') # '0' for cam, or path to file
HOT_THRESHOLD = int(os.getenv('HOT_THRESHOLD', '200')) # 0-255 for grayscale
MIN_CONTOUR_AREA = int(os.getenv('MIN_CONTOUR_AREA', '50'))

# Offline Configuration
OFFLINE_DB_PATH = os.getenv('OFFLINE_DB_PATH', 'offline_events.db')
OFFLINE_CACHE_DIR = os.getenv('OFFLINE_CACHE_DIR', 'offline_cache/images')

# Ensure cache dir exists
if not os.path.exists(OFFLINE_CACHE_DIR):
    os.makedirs(OFFLINE_CACHE_DIR)
