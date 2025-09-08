module.exports = (sequelize, Sequelize) => {
    const User = sequelize.define('User', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        fullName: { type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        username: { type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: { type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        roleId: { type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        }
    },{
        timestamps: false
    });
        User.associate = function(models) {
        User.hasMany(models.Adoption, { foreignKey: 'userId', onDelete: 'RESTRICT'});
        User.belongsTo(models.Role, { foreignKey: 'roleId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});
    }
    return User;
}