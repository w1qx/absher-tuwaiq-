const { getIO } = require('../services/socket.service');

exports.sendCommand = async (req, res) => {
    try {
        const { drone_id, action, lat, lon, alt } = req.body;

        if (!drone_id || !action) {
            return res.status(400).json({ error: 'drone_id and action are required' });
        }

        const commandPayload = { drone_id, action, lat, lon, alt };

        // Emit to specific drone room
        getIO().to(drone_id).emit('command', commandPayload);

        res.json({ status: 'queued', command: commandPayload });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
