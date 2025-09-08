module.exports = (sequelize, Sequelize) => {
    const Adoption = sequelize.define('Adoption', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        userId: { type: Sequelize.DataTypes.INTEGER,
            allowNull: false,
        },
        animalId: { type: Sequelize.DataTypes.INTEGER,
            allowNull: false,
            unique: true
        },
        adoptedAt: { type: Sequelize.DataTypes.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }
    },{
        timestamps: true,
        indexes:  [
            { unique: true, fields: ['animalId'] },
            { fields: ['userId']}
        ]
    });
    Adoption.associate = function(models) {
        Adoption.belongsTo(models.User, { foreignKey: 'userId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});
        Adoption.belongsTo(models.Animal, { foreignKey: 'animalId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});
    }
    return Adoption;
}