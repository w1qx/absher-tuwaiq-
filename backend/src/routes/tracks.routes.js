const express = require('express');
const router = express.Router();
const tracksController = require('../controllers/tracks.controller');

router.get('/latest', tracksController.getLatestTrack);
router.get('/history', tracksController.getHistory);

module.exports = router;
