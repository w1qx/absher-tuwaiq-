const express = require('express');
const router = express.Router();
const commandsController = require('../controllers/commands.controller');

router.post('/', commandsController.sendCommand);

module.exports = router;
