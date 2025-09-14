class SpeciesService {
  constructor(db) {
    this.client = db.sequelize;
    this.Species = db.Species;
    this.Role = db.Role;
  }

  async create(name) {
    const n = String(name || '').trim();
    if (!n) throw new Error('Name is required');

    const species = await this.Species.create({ name: n });
    return { id: species.id, name: species.name}
  }

  async getAll() {
    return this.Species.findAll({
      order: [[ 'name', 'ASC']]
    });
  }

  async getOneSpecies(speciesId) {
    const id = Number(speciesId);
    if (!Number.isInteger(id) ||  id <= 0) throw new Error('Id must be whole number');
    return this.Species.findByPk(id);
  }

  async updateSpecies(speciesId, species) {

    const id = Number(speciesId);
    if (!Number.isInteger(id) ||  id <= 0) return false; 

    const name = String(species || '').trim();
    if (!name) return false;

    const [ count ] = await this.Species.update({ name }, { where: { id } });
    return count > 0;
  }

  async deleteSpecies(speciesId) {
    const id = Number(speciesId);
    if (!Number.isInteger(id) || id <= 0) return false;
    
    const count = await this.Species.destroy({
      where: { id },
    });
    return count > 0;
  }
}
module.exports = SpeciesService;
