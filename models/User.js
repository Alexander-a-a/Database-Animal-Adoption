const bcrypt = require('bcrypt');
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

        User.beforeCreate(async (user) => {
            if (user.password) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        });

        User.beforeUpdate(async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        })

        User.associate = function(models) {
        User.hasMany(models.Adoption, { foreignKey: 'userId', onDelete: 'RESTRICT'});
        User.belongsTo(models.Role, { foreignKey: 'roleId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});
    }
    return User;
}