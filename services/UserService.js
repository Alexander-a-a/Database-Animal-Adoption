const { Op } = require("sequelize");
class UserService {
    constructor(db) {
        this.client = db.sequelize;
        this.User = db.User;
        this.Role = db.Role;

    }

    async create(fullName, username, password, roleName = 'member') {
        const role = await this.Role.findOne({ where: { name: roleName.toLowerCase() } });
        if (!role) throw new Error(`Role not found: ${roleName}`);

        const user = await this.User.create({
                fullName,
                username,
                password,
                roleId: role.id
            }
        )
        return { id: user.id, fullName: user.fullName, username: user.username, role: role.name};
    }

    async getAll() {
        return this.User.findAll({
            where: {}
        })
    }
    
    async getOne(userId) {        
        return await this.User.findOne({
            where: {id: userId},
            include: {
                model: this.Room,
                through: {
                    attributes: ['StartDate', 'EndDate']
                }, 
                include: {
                    model: this.Hotel
                }            
            }
        });
    }
    async getOneByName(username) {        
        return await this.User.findOne({
            where: {username: username},
            include: {
                model: this.Room,
                through: {
                    attributes: ['StartDate', 'EndDate']
                }, 
                include: {
                    model: this.Hotel
                }            
            }
        });
    }

    async deleteUser(userId) {
      return this.User.destroy({
          where: {
              id: userId,
              Role: {
                  [Op.not]: 'Admin'
              }
          }
      })
  }
}
module.exports = UserService;