var express = require('express');
var passport = require('passport');
var router = express.Router();
var bcrypt = require('bcrypt');
const db = require('../models');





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



router.get('/signup', (req, res) => {
  res.render('signup', { user: req.user, error: null });
})



router.post('/signup', async (req, res) => {
  try {

    const username = String(req.body.username || '').trim();
    const firstname = String(req.body.firstname || '').trim();
    const lastname = String(req.body.lastname || '').trim();
    const password = String(req.body.password || '');

    const fullName = [firstname, lastname].filter(Boolean).join(' ').trim();
    if (!/^[A-Za-z0-9_.-]{3,30}$/.test(username)) throw new Error('Username must be 3–30 chars');
    if (!firstname || !lastname) throw new Error('First and last name are required');
    if (password.length < 8) throw new Error('Password must be at least 8 characters');

    const exist = await db.User.findOne({ where: { username } });
    if (exist) throw new Error('Username already taken');

    const role = await db.Role.findOne({ where: { name: 'member' } });
    if (!role) throw new Error('Default member missing click populate Datatable on home!');

    
    const hash = await bcrypt.hash(password, 10);

    const user = await db.User.create({
      username, fullName, password: hash, roleId: role.id
    });


    req.login(user, (err) => {
      if (err) throw err;
      const dest = req.session.returnTo  || '/animals';
      delete req.session.returnTo;
      res.redirect(dest);
    });
  } catch (err) {
    res.status(400).render('signup', { user: null, error: err.message});
  }

})




module.exports = router;
