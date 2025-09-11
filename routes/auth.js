var express = require('express');
var passport = require('passport');
var router = express.Router();






router.get('/login', function(req, res, next) {
  res.render('login', { user: req.user });
});

router.post('/login/password', passport.authenticate('local', {
    successReturnToOrRedirect: '/animals',
    failureRedirect: '/auth/login',
    failureMessage: true
}));  
  




router.get('/logout', function(req, res, next) {
  req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/');
  });
});




module.exports = router;
