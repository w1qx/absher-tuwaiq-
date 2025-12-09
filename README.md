# Smart Thermal Drone Platform MVP

This project contains the backend and field computer software for a smart thermal drone system.

## Structure

- `backend/`: Node.js backend (API, Socket.IO, Database).
- `python/`: Python client for the field computer (Thermal processing, Connectivity).
- `docker-compose.yml`: Orchestration for Backend and MySQL.

## Prerequisites

- Docker & Docker Compose
- Node.js 20+
- Python 3.10+

## Setup & Run

### 1. Start Backend & Database

```bash
# Start MySQL and Node.js Backend
docker-compose up --build
```

The backend will be available at `http://localhost:3000`.

### 2. Run Python Client (Field Computer)

```bash
cd python
pip install -r requirements.txt

# Run the client (simulating thermal camera with a file or webcam)
# Set THERMAL_SOURCE to a video file path or '0' for webcam
export THERMAL_SOURCE=0 
export SERVER_URL=http://localhost:3000
python drone_client/main.py
```

## API Endpoints

- `GET /api/health`: Check system status.
- `GET /api/events`: List thermal events.
- `GET /api/tracks/latest?drone_id=drone-1`: Get latest drone position.
- `POST /api/commands`: Send command to drone.

## Socket.IO Events

- `register`: Client registration.
- `telemetry`: Drone status updates.
- `thermal_event`: Thermal anomaly alerts.
- `command`: Commands from backend to drone.

## Offline Mode

The Python client automatically switches to offline mode if the server is unreachable. Events are saved to `offline_events.db` and synced when the connection is restored.
