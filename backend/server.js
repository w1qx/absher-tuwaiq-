require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const socketService = require('./src/services/socket.service');
const sequelize = require('./src/config/db');

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

// Initialize Socket.IO
socketService.init(server);

async function startServer() {
    try {
        // Ensure DB is connected
        await sequelize.authenticate();
        console.log('Database connected.');

        // Sync DB (optional here if using init-db.js, but good for dev)
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync({ alter: true });
            console.log('Database synced.');
        }

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
