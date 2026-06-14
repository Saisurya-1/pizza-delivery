const express = require('express');
const router = express.Router();
const { getMenuItems } = require('../controllers/pizzaController');
router.get('/menu', getMenuItems);
module.exports = router;
