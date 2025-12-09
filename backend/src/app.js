const express = require('express');
const cors = require('cors');
const path = require('path');
const healthRoutes = require('./routes/health.routes');
const eventRoutes = require('./routes/events.routes');
const trackRoutes = require('./routes/tracks.routes');
const commandRoutes = require('./routes/commands.routes');
const mediaRoutes = require('./routes/media.routes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tracks', trackRoutes);
app.use('/api/commands', commandRoutes);
app.use('/api/media', mediaRoutes);

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = app;
