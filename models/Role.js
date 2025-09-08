module.exports = (sequelize, Sequelize) => {
    const Role = sequelize.define('Role', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        name: { type: Sequelize.DataTypes.STRING,
            unique: true,
            allowNull: false
        }
    },{
        timestamps: false
    });
    Role.associate = function(models) {
        Role.hasMany(models.User, { foreignKey: 'roleId', onDelete: 'RESTRICT'});
    };
    return Role;
}