const TrackPoint = require('../models/TrackPoint');
const { Op } = require('sequelize');

exports.getLatestTrack = async (req, res) => {
    try {
        const { drone_id } = req.query;
        if (!drone_id) return res.status(400).json({ error: 'drone_id is required' });

        const track = await TrackPoint.findOne({
            where: { drone_id },
            order: [['created_at', 'DESC']],
        });

        res.json(track);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const { drone_id, from, to } = req.query;
        const where = {};

        if (drone_id) where.drone_id = drone_id;
        if (from || to) {
            where.created_at = {};
            if (from) where.created_at[Op.gte] = new Date(from);
            if (to) where.created_at[Op.lte] = new Date(to);
        }

        const tracks = await TrackPoint.findAll({
            where,
            order: [['created_at', 'ASC']], // Chronological for path drawing
            limit: 1000 // Safety limit
        });

        res.json(tracks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
