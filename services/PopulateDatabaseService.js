const fs = require('fs/promises')
const path = require('path')

class PopulateDatabaseService {
    constructor(db) {
        this.sequelize = db.sequelize;
        this.models = db;
        this.loadOrder = [ 'roles', 'users', 'sizes', 'species', 'animals', 'temperaments', 'animalTemperaments'];

        this.stageModelMap = {
            roles: 'Role',
            users: 'User',
            sizes: 'Size',
            species: 'Species',
            animals: 'Animal',
            temperaments: 'Temperament',
            animalTemperaments: 'AnimalTemperaments'
        }
        
        const base = path.resolve(process.cwd(), 'public', 'json');

        this.files = {
            roles: path.join(base, 'roles.json'),
            users: path.join(base, 'users.json'),
            sizes: path.join(base, 'sizes.json'),
            species: path.join(base, 'species.json'),
            animals: path.join(base, 'animals.json'),
            temperaments: path.join(base, 'temperaments.json'),
            animalTemperaments: path.join(base, 'animalTemperaments.json')
        };
    }
    async assertFilesExist() {
        for (const stage of this.loadOrder) {
            const p = this.files[stage];
            if (!p) throw new Error(`Missing file path for stage "${stage}"`);
            try { await fs.access(p); }
            catch { throw new Error(`JSON file not found for stage "${stage}": ${p}`); }
        }
    }

    async tableHasRows(stage, transaction) {
        const modelName = this.stageModelMap[stage];
        const Model = this.models[modelName];
        if (!Model) return false;
        const count = await Model.count({ transaction });
        return count > 0;
    }
    


    async runAll() {
        const summary = [];
        let t;
        let currentStage = null;
        let currentItemId = null;

        try {
            await this.assertFilesExist();
            t = await this.sequelize.transaction();

            for (const stage of this.loadOrder) {
                currentStage = stage;

                const hasRows = await this.tableHasRows(stage, t);
                if (hasRows) {
                    summary.push({ stage, skipped: true, reason: 'Table already has rows'})
                    continue;
                }
            

            const filePath = this.files[stage];
            const raw = await fs.readFile(filePath, 'utf8');
            const items = JSON.parse(raw);
            let executed = 0;

            for (const item of items) {
                currentItemId = item.id ?? null;
                const q = String(item.query || '').trim();
                if (!q) continue;
                await this.sequelize.query(q, { transaction: t });
                executed += 1;
            }

            summary.push({ stage, executed, skipped: false});
        }

        await t.commit();
        return { ok: true, summary };
    } catch (err) {
        if (t) await t.rollback();
        return {
            ok: false,
            error: `Populate failed at stage "${currentStage}"` +
            (currentItemId != null ? ` (item id ${currentItemId})` : '') +
            `: ${err.message}`,
            summary,
            };
        }
    }
}
module.exports = PopulateDatabaseService;