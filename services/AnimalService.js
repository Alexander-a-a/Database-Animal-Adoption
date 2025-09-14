class AnimalService {
  constructor(db) {
    this.Animal = db.Animal;
    this.Species = db.Species;
    this.Size = db.Size;
    this.Temperament = db.Temperament;
    this.AnimalTemperaments = db.AnimalTemperaments;
    this.Adoption = db.Adoption;
    this.User = db.User;
  }

  async create(name, birthday, speciesId, sizeId, temperamentIds = [] ) {
    const n = String(name || '').trim();
    if (!n) throw new Error('Name is required');

    const b = String(birthday ?? '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b)) throw new Error('Birthday must be YYYY-MM-DD');
    if (Number.isNaN(Date.parse(b))) throw new Error('Invalid birthday');
    if (new Date(b) > new Date()) throw new Error('Birthday cannot be in the future');
    

    const sId = Number(speciesId);
    const szId = Number(sizeId);
    if (!Number.isInteger(sId) ||  sId <= 0) throw new Error('Invalid speciesId');
    if (!Number.isInteger(szId) ||  szId <= 0) throw new Error('Invalid sizeId');

    const species = await this.Species.findByPk(sId);
    if (!species) throw new Error('Species not found');

    const size = await this.Size.findByPk(szId);
    if (!size) throw new Error('Size not found');

    const animal = await this.Animal.create({ 
        name: n,
        birthday: b,
        speciesId: sId,
        sizeId: szId

    });
    
    const ids = (temperamentIds || [])
    .map(x => Number(x))
    .filter(x => Number.isInteger(x) && x > 0);

    if (ids.length && typeof animal.setTemperaments === 'function') {
      await animal.setTemperaments(ids);
    }

    return { id: animal.id, name: animal.name, birthday: animal.birthday,  speciesId: sId,  sizeId: szId}
  }

  async getAll() {
      const include = [
        { model: this.Species, attributes: ['id', 'name'] },
        { model: this.Size, attributes: ['id', 'name']}
      ];

      if (this.Temperament && this.AnimalTemperaments) {
        include.push({
          model: this.Temperament,
          attributes: ['name'],
          through: { attributes: [] }
        });
      }

      if (this.Adoption) {
        include.push({
          model: this.Adoption,
          attributes: ['adoptedAt'],
          required: false,
          separate: true,
          include: this.User
          ?[{ model: this.User, attributes: ['id', 'username', 'fullName'] }]
          : []
        });

        }


      return this.Animal.findAll({
        distinct: true,
        attributes: ['id', 'name', 'birthday', 'speciesId', 'sizeId'],
        include,
        order: [['name', 'ASC']]
      });

  }

  async getById(animalId) {
    const id = Number(animalId);
    if (!Number.isInteger(id) ||  id <= 0) throw new Error('Id must be whole number');
    const include = [
        { model: this.Species, attributes: ['id', 'name'] },
        { model: this.Size, attributes: ['id', 'name']}
      ];

      if (this.Temperament && this.AnimalTemperaments) {
        include.push({
          model: this.Temperament,
          attributes: ['name'],
          through: { attributes: [] }
        });
      }

      if (this.Adoption) {
        include.push({
          model: this.Adoption,
          attributes: ['adoptedAt'],
          required: false,
          include: this.User
          ?[{ model: this.User, attributes: ['id', 'username', 'fullName'] }]
          : []
        });

        }


      return this.Animal.findByPk(id,{
        attributes: ['id', 'name', 'birthday', 'speciesId', 'sizeId'],
        include
      });
  }

  async update(animalId, name) {

    const id = Number(animalId);
    if (!Number.isInteger(id) ||  id <= 0) return false; 

    const n = String(name || '').trim();
    if (!n) return false;

    const [ count ] = await this.Animal.update({ name: n }, { where: { id } });
    return count > 0;
  }

  async adopt(animalId, userId) {
    if (!this.Adoption) {
      throw Object.assign(new Error('Adoption model not configured'), { code: 'NO_ADOPTION_MODEL' });
    }

    const id = Number(animalId);
    const uid = Number(userId);

    if (!Number.isInteger(id) || id <= 0) {
       throw Object.assign(new Error('Invalid animal id'), { code: 'BAD_ID' });
    }
    if (!Number.isInteger(uid) || uid <= 0) {
      throw Object.assign(new Error('Invalid user id'), { code: 'BAD_USER' });
    }

    const animal = await this.Animal.findByPk(id);
    if (!animal) {
      throw Object.assign(new Error('Animal not found'), { code: 'ANIMAL_NOT_FOUND' });
    }


    try {
      await this.Adoption.create({ animalId: id, userId: uid, adoptedAt: new Date() });
      return true;

    } catch (err) {
      const isDup = 
        err?.name === 'SequelizeUniqueConstraintError' ||
        err?.original?.code === 'ER_DUP_ENTRY';
      if (isDup) {
        throw Object.assign(new Error('Already adopted'), { code: 'ALREADY_ADOPTED' });
      }
      throw err;
    }
  }

  async cancelAdoption(animalId) {
    if (!this.Adoption) {
    throw Object.assign(new Error('Adoption model not configured'), { code: 'NO_ADOPTION_MODEL' });
    }
    const id = Number(animalId);
    if (!Number.isInteger(id) || id <= 0) return false;

    try {
      const deleted = await this.Adoption.destroy({ where: { animalId: id } });
    return deleted > 0;
    } catch (err) {
      console.error('cancelAdoption error: ', err);
      throw err;
    }
  }



  async delete(animalId) {
    const id = Number(animalId);
    if (!Number.isInteger(id) || id <= 0) return false;
    
    try {
      const count = await this.Animal.destroy({
      where: { id } });
      return count > 0;
    } catch (err) {
      const fkError = err?.name === 'SequelizeForeignKeyConstraintError' ||
                    err?.original?.code === 'ER_ROW_IS_REFERENCED_2';
      if (fkError) {
        throw Object.assign(new Error('Animal has active adoption'), { code: 'ADOPTION_EXISTS' });
      }
      throw err;
    }
    
  }
}


module.exports = AnimalService;
