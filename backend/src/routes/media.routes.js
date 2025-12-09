const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/media.controller');

router.post('/upload', mediaController.uploadMiddleware, mediaController.uploadMedia);
router.get('/:id', mediaController.getMediaById);
router.get('/by-event/:eventId', mediaController.getMediaByEventId);

module.exports = router;
