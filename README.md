DAB - Adopt Animal 

A simple animal adoption web app rebuilt to use MySQL + Sequelize instead of in-memory JSON.

Users can sign up, sign in and (if they are members) adopt animals. Admins manage species and cancel adoptions and add new animals.

___________

Stack 

* Node.js v22
* Express 4 + EJS templates
* MySQL 8
* Sequelize 6 (ORM & raw SQL)
* Passport.js (local strategy; passwords hashed with bcrypt in model hooks)
* Bootstrap 5
* dotenv
* bcrypt
* express-session

___________

Features

* Full DB schema in 3NF with Sequelize models:
    * Users > Roles (1:N)
    * Animals > Species & Sizes (N:1)
    * Animals > Temperaments (M:N via AnimalTemperaments)
    * Adoptions (enforces 1 adoption per animal via unique index)

* Auth: sign up, sign in/out; role-based guards (member, admin)
* Animals page: list all, show Adopted status & age (computed); adopt (member), cancel (admin), Also option to add new animal (admin-only)
* Species page: (admin-only): add/rename / delete (FK-safe)
* Populate Database: button (home) reads raw SQL from JSON files and seeds DB idempotently
* Raw SQL buttons on Animals page:
    * All adoption details (open to all users/guests)
    * Animals by age (open to all)
    * Animals born in date range (open to all)
    * Number of animals per size (admin-only)

___________


Project Structure

/config
/middleware
/models               # Sequelize models & associations
/public
  /img
  /js                 # client scripts (populate.js, common.js, calcAge.js)
  /json               # seeding queries (one file per table)
  /stylesheets
/routes               # animals.js, species.js, auth.js, (populate route is in index.js)
/services             # PopulateDatabaseService, AnimalService, etc.
/views                # EJS pages + partials (navbar.ejs)
app.js


___________


Environment Variables

Create a .env in the project root


DATABASE_NAME=adoptiondb
ADMIN_USERNAME=dabcaowner
ADMIN_PASSWORD=dabca1234
HOST=localhost
DIALECT=mysql
PORT=3000
SESSION_SECRET=devsecret
   

NODE_ENV=development

* Adjust to your local setup as needed.


___________


Install & Run

# install
 * npm install

# start
 * npm start

# or start dev with nodemon (if configured)
 * npm run dev

then open: http://localhost:3000

___________


First-time Setup: Create DB & Access

-- DATABASE

```
CREATE DATABASE IF NOT EXISTS adoptiondb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Tables are created by Sequelize models on app start



--DATABASEACCESS

```
CREATE USER IF NOT EXISTS 'dabcaowner'@'%' IDENTIFIED BY 'dabca1234';
GRANT ALL PRIVILEGES ON adoptiondb.* TO 'dabcaowner'@'%';
FLUSH PRIVILEGES;
```

___________


Populate the Database (from JSON)

1. Start the app and sign in as admin.
2. Go to Home > click Populate Database.

___________


Default Users (after Populate)

* Admin: username Admin, password admin1234 (role: admin)
* User: username User, password user1234 (role: member)
* User2: username User2, password User1234 (role: member)


___________


Pages & Roles

* Home (/) - anyone: Populate visible to admin
* Animals (/animals): everyone: Adopt (member), Cancel (admin), Add Animal (admin)
* Species (/species): admin-only page for CRUD
* Auth (/auth/login, /auth/signup): sign in/up: signup creates a member

___________


Database Rules (enforced)

* Each animal has one species and one size
* Animal <-> Temperaments is many-to-many
* A user has one role
* Each animal can be adopted only once (unique index on Adoptions.animalId)
* Species delete blocked if referenced by animals (FK RESTRICT)
* Age is computed from birthday (not stored)


___________


Troubleshooting

* Navbar overlaps page top: ensure global CSS (or body class) adds top padding for fixed-top navbar, e.g. body { padding-top: 56px; }.

___________
