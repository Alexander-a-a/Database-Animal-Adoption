module.exports = {
  checkIfAuthorized: function (req, res, next) {
    if (req.isAuthenticated && req.isAuthenticated()) return next();
    if (req.method === "GET") req.session.returnTo = req.originalUrl;
    return res.redirect("/auth/login");
  },

  isAdmin: function (req, res, next) {
    if (req.isAuthenticated && req.isAuthenticated()) {
      const roleName = (
        req.user?.Role?.name ||
        req.user?.role ||
        ""
      ).toLowerCase();
      if (roleName === "admin") return next();
      return res.status(403).send("Forbidden");
    }

    if (req.method === "GET") req.session.returnTo = req.originalUrl;
    return res.redirect("/auth/login");
  },

  requireRole: function (role) {
    const want = String(role).toLowerCase();

    return (req, res, next) => {
      if (
        !(typeof req.isAuthenticated === "function" && req.isAuthenticated())
      ) {
        if (req.method === "GET") {
          req.session.returnTo = req.originalUrl;
          return res.redirect("/auth/login"); 
        }
        return res.status(401).json({ ok: false, error: "Login required" });
      }
      const have = (req.user?.Role?.name || req.user?.role || "").toLowerCase();
      if (have === want) return next();

      if (req.method === "GET") {
        return res.redirect('/animals');
      }
      return res.status(403).json({ ok: false, error: "Forbidden" });
    };
  },
};
