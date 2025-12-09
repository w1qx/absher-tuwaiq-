const Media = require('../models/Media');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

exports.uploadMiddleware = upload.single('file');

exports.uploadMedia = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { event_id, type } = req.body;

        const media = await Media.create({
            event_id: event_id ? parseInt(event_id) : null,
            type: type || 'image',
            path: req.file.filename
        });

        res.status(201).json(media);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMediaById = async (req, res) => {
    try {
        const media = await Media.findByPk(req.params.id);
        if (!media) return res.status(404).json({ error: 'Media not found' });
        res.json(media);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMediaByEventId = async (req, res) => {
    try {
        const media = await Media.findAll({
            where: { event_id: req.params.eventId }
        });
        res.json(media);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
