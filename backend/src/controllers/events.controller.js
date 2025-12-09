const Event = require('../models/Event');
const { Op } = require('sequelize');

exports.getEvents = async (req, res) => {
    try {
        const { limit, offset, risk_level, type, from, to } = req.query;
        const where = {};

        if (risk_level) where.risk_level = risk_level;
        if (type) where.type = type;
        if (from || to) {
            where.created_at = {};
            if (from) where.created_at[Op.gte] = new Date(from);
            if (to) where.created_at[Op.lte] = new Date(to);
        }

        const events = await Event.findAndCountAll({
            where,
            limit: limit ? parseInt(limit) : 50,
            offset: offset ? parseInt(offset) : 0,
            order: [['created_at', 'DESC']],
        });

        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findByPk(req.params.id);
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createEvent = async (req, res) => {
    try {
        const event = await Event.create(req.body);
        // TODO: Emit socket event if created via REST?
        // For now, assume this is fallback and monitors poll or we emit here too.
        const { getIO } = require('../services/socket.service');
        try {
            getIO().to('monitor_client').emit('new_alert', { ...event.toJSON(), id: event.id });
        } catch (e) {
            console.warn('Socket not ready or failed to emit', e);
        }
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
