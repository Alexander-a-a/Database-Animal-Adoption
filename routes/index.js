var express = require('express');
var router = express.Router();
const db = require('../models');
const PopulateDatabaseService = require('../services/PopulateDatabaseService');
const { checkIfAuthorized, isAdmin, requireRole } = require('../middleware/authMiddleware');

/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Express', user: req.user });
});

// Populate
router.post('/populate', requireRole('admin'), async (req, res) => {
  const dbs = new PopulateDatabaseService(db);
  const result  = await dbs.runAll();
  if (!result.ok) return res.status(500).json(result);
  res.json(result);
});


module.exports = router;

