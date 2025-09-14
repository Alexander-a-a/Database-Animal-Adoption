const LocalStrategy = require('passport-local').Strategy;
var bcrypt = require('bcrypt');

module.exports = (passport, db) => {
    passport.use(new LocalStrategy(
        { usernameField: 'username', passwordField: 'password'},
        async (username, password, done) => {
            try {
                const user = await db.User.findOne({
                    where: { username },
                    include: [{ model: db.Role }]
                });


                const invalidMsg = { message: 'Invalid username or password!' };

                if (!user) return done(null, false, invalidMsg);
                
                const ok = await bcrypt.compare(password, user.password);
                if (!ok) return done(null, false, invalidMsg);

                return done(null, user);

            } catch (err) {
                return done(err);
            }
        }
    ));

    passport.serializeUser((user, done) => done(null, user.id));
    


    passport.deserializeUser(async (id, done) => {
        try {
            const user = await db.User.findByPk(id, { include: [{ model: db.Role }] });
            done(null, user);
        } catch (err) {
            return done(err);
        }
    });
}