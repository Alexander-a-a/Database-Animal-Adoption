var express = require('express');
var router = express.Router();
const { checkIfAuthorized, isAdmin, requireRole } = require('../middleware/authMiddleware');
var db = require("../models");
var SpeciesService = require('../services/SpeciesService');
var speciesService = new SpeciesService(db);



router.get('/', checkIfAuthorized, async function (req, res, next) {
    try {
        const species = await speciesService.getAll()
        res.render("species", {species: species})
    } catch (err) {
        res.render('species', { species: [], error: 'Could not load species' })
    }
    
});

// Create
router.post('/create', isAdmin, async (req, res) => {
    try {
        await speciesService.create(req.body.name);
        res.redirect('/species');
    } catch (err) {
        const species = await speciesService.getAll();
        const msg = err?.message?.includes('unique') ? 'Species name already exists' : (err?.message || 'Could not create species');
        res.status(400).render('species', { species, error: msg});
    }
});

// Update (rename)
router.post('/:id/edit', isAdmin, async (req, res) => {
    try {
        const ok = await speciesService.updateSpecies(req.params.id, req.body.name);
        if (!ok) throw new Error('Could not create species');
        res.redirect('/species');
    } catch (err) {
        const species = await speciesService.getAll();
        const msg = err?.message?.includes('unique') ? 'Species name already exists' : (err?.message || 'Could not update species');
        res.status(400).render('species', { species, error: msg});
    }
});

// Delete
router.post('/:id/delete', isAdmin, async (req, res) => {
    try {
        const ok =  await speciesService.deleteSpecies(req.params.id);
        if (!ok) throw new Error('Species not found');
        res.redirect('/species');
    } catch (err) {
        const species = await speciesService.getAll();
        const msg = (err?.message?.includes('ForeignKey') ||  err.message?.includes('in use'))
        ? 'Species is in use and cant be deleted'
        : (err?.message || 'Could not delete species');
        res.status(400).render('species', { species, error: msg});
    }
});


module.exports = router;