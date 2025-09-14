const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10;

class UserService {
  constructor(db) {
    this.client = db.sequelize;
    this.User = db.User;
    this.Role = db.Role;
  }

  async create(fullName, username, password, roleName = "member") {
    const fn = String(fullName ?? '').trim();
    const un = String(username ?? '').trim();

    if (!fn) throw new Error('Full name is required');
    if (!un) throw new Error('Username is required');

    if (!password || typeof password !== 'string' || !password.trim()) {
      throw new Error('Password required');
    }

    const existing = await this.User.findOne({ where: {username: un} });
    if (existing) throw new Error('Username already exists');

    const hashed = await bcrypt.hash(password.trim(), SALT_ROUNDS);

    const role = await this.Role.findOne({
      where: { name: roleName.toLowerCase() },
    });
    if (!role) throw new Error(`Role not found: ${roleName}`);

    const user = await this.User.create({
      fullName: fn,
      username: un,
      password: hashed,
      roleId: role.id,
    });
    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      role: role.name,
    };
  }

  async getAll() {
    return this.User.findAll({
      include: [{ model: this.Role }],
      attributes: {
        exclude: ["password"],
      },
    });
  }

  async getOneUser(userId) {
    const id = Number(userId);
    if (!Number.isInteger(id) || id <= 0) throw new Error('Id must be whole number')
    return this.User.findByPk(id, {
      include: [
        {
          model: this.Role,
        },
      ],
      attributes: {
        exclude: ["password"],
      },
    });
  }
  async findByUsername(username) {
    if (typeof username !== "string") return null;
    const u = username.trim();
    if (!u) return null;

    return this.User.findOne({
      where: { username: u },
      include: [
        {
          model: this.Role,
        },
      ],
    });
  }

  async deleteUser(userId) {
    const id = Number(userId);
    if (!Number.isInteger(id) || id <= 0) return false;

    const user = await this.User.findByPk(id, {
      include: [{ model: this.Role }],
    });
    if (!user) return false;

    const roleName = (user.Role?.name || "").toLowerCase();
    if (roleName === "admin") return false;

    const count = await this.User.destroy({
      where: { id },
    });
    return count > 0;
  }
}
module.exports = UserService;
