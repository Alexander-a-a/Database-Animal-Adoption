var express = require('express');
var router = express.Router();
const { populate } = require('../services/PopulateDatabaseService');
const PopulateDatabaseService = require('../services/PopulateDatabaseService');

/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'Express', user: null });
});


router.post('/populate', async (req, res) => {
  const dbs = new PopulateDatabaseService(db);
  const result  = await dbs.runAll();
  if (!result.ok) return res.status(500).json(result);
  res.json(result);
})


router.get('/login', function (req, res, next) {
  res.render('login', { title: 'Express', user: null });
});


router.get('/signup', function (req, res, next) {
  res.render('signup', { title: 'Express', user: null });
});


module.exports = router;

