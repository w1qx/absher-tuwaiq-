const { Server } = require('socket.io');
const Event = require('../models/Event');
const TrackPoint = require('../models/TrackPoint');

let io;

const init = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*", // Allow all for MVP
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        socket.on('register', (data) => {
            console.log('Client registered:', data);
            socket.join(data.role); // Join room based on role (drone_client, monitor_client)
            if (data.drone_id) {
                socket.join(data.drone_id); // Join room for specific drone
            }
        });

        // Telemetry from Python
        socket.on('telemetry', async (data) => {
            // Save to DB (optional optimization: batch save or throttle)
            try {
                await TrackPoint.create({
                    drone_id: data.drone_id,
                    latitude: data.lat,
                    longitude: data.lon,
                    altitude: data.alt,
                    speed: data.speed,
                    battery: data.battery,
                    created_at: data.timestamp
                });
                // Re-emit to monitors
                io.to('monitor_client').emit('telemetry', data);
            } catch (err) {
                console.error('Error saving telemetry:', err);
            }
        });

        // Thermal Event from Python
        socket.on('thermal_event', async (data) => {
            console.log('Received thermal event:', data);
            try {
                // Save to DB
                const event = await Event.create({
                    drone_id: data.drone_id,
                    type: data.type,
                    risk_level: data.risk_level,
                    latitude: data.lat,
                    longitude: data.lon,
                    temperature_value: data.temperature_value,
                    meta: data.meta,
                    created_at: data.timestamp
                    // image handling is separate or base64? 
                    // Spec says "image": { "mode": "url|base64", "value": "..." }
                    // If base64, we might want to save it to disk and create Media record.
                    // For MVP simplicity, if URL, just store it. If base64, maybe skip or handle later.
                    // Assuming Python uploads media first via REST or sends URL if already uploaded.
                });

                // Re-emit to monitors with DB ID
                io.to('monitor_client').emit('new_alert', { ...data, id: event.id });
            } catch (err) {
                console.error('Error saving event:', err);
            }
        });

        // Command Ack from Python
        socket.on('command_ack', (data) => {
            console.log('Command ack:', data);
            io.to('monitor_client').emit('command_ack', data);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO not initialized!');
    }
    return io;
};

module.exports = {
    init,
    getIO
};
