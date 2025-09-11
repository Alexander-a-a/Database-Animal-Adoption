var express = require('express');
var router = express.Router();
const db = require('../models');
const PopulateDatabaseService = require('../services/PopulateDatabaseService');

/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Express', user: req.user });
});


router.post('/populate', async (req, res) => {
  const dbs = new PopulateDatabaseService(db);
  const result  = await dbs.runAll();
  if (!result.ok) return res.status(500).json(result);
  res.json(result);
})





router.get('/signup', function (req, res, next) {
  res.render('signup', { title: 'Express', user: req.user });
});


module.exports = router;

