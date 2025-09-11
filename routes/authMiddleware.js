module.exports = {
  checkIfAuthorized: function (req, res, next) {
    if (req.isAuthenticated && req.isAuthenticated()) return next();
    if (req.method === 'GET') req.session.returnTo = req.originalUrl;
    return res.redirect('/auth/login');
  },

  isAdmin: function (req, res, next) {
    if (req.isAuthenticated && req.isAuthenticated()) {
      const roleName = (req.user?.Role?.name || req.user?.role || '').toLowerCase();
      if(roleName === 'admin') return next();
      return res.status(403).send('Forbidden')
    }

    if (req.method === 'GET') req.session.returnTo = req.originalUrl;
    return res.redirect('/auth/login');
  }

};
