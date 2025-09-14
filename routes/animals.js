var express = require('express');
var router = express.Router();
const { checkIfAuthorized, isAdmin, requireRole } = require('../middleware/authMiddleware');
var db = require("../models");
var AnimalService = require('../services/AnimalService');
var animalService = new AnimalService(db);
const { QueryTypes } = require("sequelize");



router.get('/', async (req, res) => {
  try {
    const animals = await animalService.getAll();
    res.render('animals', { animals: animals, user: req.user });
  } catch (err) {
    res.render('animals', { animals: [], user: req.user, error: 'Could not load animals' });
  }
  
});



router.get('/list', async (req, res) => {
  try {
    const animals = await animalService.getAll();
    res.json({ ok: true, rows: animals });
    
  } catch (err) {
    console.error('GET /animals/list failed: ', err);
    res.status(500).json({ ok: false, error: 'Failed to load animals' });
  }
});


router.get('/new', requireRole('admin'), async (req, res, next) => {
  try {
    const [ species, sizes, temperaments ] = await Promise.all([
      db.Species.findAll({ order: [['name', 'ASC']] }),
      db.Size.findAll({ order: [['name', 'ASC']] }),
      db.Temperament.findAll({ order: [['name', 'ASC']] })
    ]);
    res.render('animals-new', { species, sizes, temperaments, user: req.user, formData: {} });

  } catch (err) {
    next(err); 
  }
});



router.post('/create', requireRole('admin'), async (req, res, next) => {
  try {
    const { name, birthday,  speciesId, sizeId } = req.body;

    let { temperamentIds } = req.body;
    if (!Array.isArray(temperamentIds)) {
      temperamentIds = temperamentIds ? [temperamentIds] : [];
    }

    await animalService.create(name, birthday, speciesId, sizeId, temperamentIds);
    res.redirect('/animals');

  } catch (err) {
    console.error('Create animal failed: ', err);

    const [ species, sizes, temperaments ] = await Promise.all([
      db.Species.findAll({ order: [['name', 'ASC']] }),
      db.Size.findAll({ order: [['name', 'ASC']] }),
      db.Temperament.findAll({ order: [['name', 'ASC']] })
    ]);

    const { name, birthday, speciesId, sizeId } = req.body;
    let { temperamentIds } = req.body;
    if (!Array.isArray(temperamentIds)) {
    temperamentIds = temperamentIds ? [temperamentIds] : [];
    }

    res.status(400).render('animals-new', { species, sizes, temperaments, user: req.user, error: err.message || 'Could not create animal', formData: { name, birthday, speciesId, sizeId, temperamentIds}});
  }
})


router.post('/adopt/:animalId', checkIfAuthorized, requireRole('member'), async (req, res) => {
  const animalId = Number(req.params.animalId);
  if (!Number.isInteger(animalId) || animalId <= 0) {
    return res.status(400).json({ ok: false, error: 'Invalid animal id' });
  }

  try {
    await animalService.adopt(animalId, req.user.id);
    return res.json({ ok: true });
  } catch (err) {
    if (
      err.code === 'ALREADY_ADOPTED' ||
      err.name === 'SequelizeUniqueConstraintError' ||
      err.original?.code === 'ER_DUP_ENTRY'
    ) {
      return res.status(409).json({ ok: false, error: 'This animal id already adopted' });

    }
    if (err.code === 'ANIMAL_NOT_FOUND') {
      return res.status(404).json({ ok: false, error: 'Animal not found' });
    }
    console.error('Adopt failed:', err);
    return res.status(500).json({ ok: false, error: 'Failed to adopt animal' });
  }
})


router.post('/cancel/:animalId', requireRole('admin'), async (req, res) => {
  const animalId = Number(req.params.animalId);
  if (!Number.isInteger(animalId) || animalId <= 0) {
    return res.status(400).json({ ok: false, error: 'Invalid animal id'});
  }

  try {
    const removed = await animalService.cancelAdoption(animalId);
    if(!removed) {
      return res.status(404).json({ ok: false, error: 'No adoption found for this animal'});
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error('Cancel adoption failed: ', err);
    return res.status(500).json({ ok: false, error: 'Failed to cancel adoption'})
  }
})


router.get('/q/adoptions', async (req, res) => {
  try {
    const sql = `
      SELECT  a.id AS animalId,
              a.name AS animal,
              s.name AS species,
              ad.adoptedAt,
              COALESCE(u.fullName, u.username) AS adopter,
              u.username AS username
      FROM animals a
      INNER JOIN adoptions ad   ON ad.animalId = a.id
      INNER JOIN users u        ON u.id = ad.userId
      INNER JOIN species s      ON s.id = a.speciesId
      ORDER BY ad.adoptedAt DESC, a.name ASC`;

      const rows = await db.sequelize.query(sql, { type: QueryTypes.SELECT });
      res.json({ ok: true, rows})
  } catch (err) {
    console.error('q/adoptions failed: ', err);
    res.status(500).json({ ok: false, error: 'Failed to load adoption details' });
  }
});

router.get('/q/by-age', async (req, res) => {
  try {
    const sql = `
    SELECT a.id,
           a.name,
           s.name AS species,
           a.birthday,
           TIMESTAMPDIFF(YEAR, a.birthday, CURDATE()) AS ageYears,
           si.name AS size,
           GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') AS temperaments,
           CASE WHEN MAX(ad.id) IS NULL THEN 'No' ELSE 'Yes' END AS adopted
    FROM animals a
    INNER JOIN species s ON s.id = a.speciesId
    INNER JOIN sizes si ON si.id = a.sizeId
    LEFT JOIN animaltemperaments at ON at.animalId = a.id
    LEFT JOIN temperaments t        ON t.id = at.temperamentId
    LEFT JOIN adoptions ad          ON ad.animalId = a.id
    GROUP BY a.id, a.name, s.name, a.birthday, si.name, ageYears
    ORDER BY ageYears DESC, a.name ASC`;

    const rows = await db.sequelize.query(sql, { type: QueryTypes.SELECT });
    res.json({ ok: true, rows})
  } catch (err) {
    console.error('q/by-age failed: ', err);
    res.status(500).json({ ok: false, error: 'Failed to load animals by age' });
  }
});

router.get('/q/born-between', async (req, res) => {
  try {
    const { start, end } = req.query;
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (!iso.test(start || '') || !iso.test(end || '')) {
      return res.status(400).json({ ok: false, error: 'Use YYYY-MM-DD for start/end' });
    }

    const sql = `
    SELECT a.id,
           a.name,
           s.name AS species,
           a.birthday,
           TIMESTAMPDIFF(YEAR, a.birthday, CURDATE()) AS ageYears,
           si.name AS size,
           GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') AS temperaments,
           CASE WHEN MAX(ad.id) IS NULL THEN 'No' ELSE 'Yes' END AS adopted
    FROM animals a
    INNER JOIN species s ON s.id = a.speciesId
    INNER JOIN sizes si ON si.id = a.sizeId
    LEFT JOIN animaltemperaments at ON at.animalId = a.id
    LEFT JOIN temperaments t        ON t.id = at.temperamentId
    LEFT JOIN adoptions ad          ON ad.animalId = a.id
    WHERE a.birthday BETWEEN :start AND :end
    GROUP BY a.id, a.name, s.name, a.birthday, si.name, ageYears
    ORDER BY a.birthday ASC, a.name ASC`;
    const rows = await db.sequelize.query(sql, {
      replacements: { start, end },
      type: QueryTypes.SELECT
    });
    res.json({ ok: true, rows });
  } catch (err) {
    console.error('q/born-between failed: ', err);
    res.status(500).json({ ok: false, error: 'Failed to load animals in range' });
  }
});




router.get('/q/count-by-size', requireRole('admin'), async (req, res) => {
  try {
    const sql = `
    SELECT si.name AS size, COUNT(*) AS count
    FROM animals a
    INNER JOIN sizes si ON si.id = a.sizeId
    GROUP BY si.name
    ORDER BY si.name ASC`;
    const rows = await db.sequelize.query(sql, { type: QueryTypes.SELECT });
    res.json({ ok: true, rows});
  } catch (err) {
    console.error('q/count-by-size failed:', err);
    res.status(500).json({ ok: false, error: 'Failed to get counts' });
  }
});








module.exports = router;

