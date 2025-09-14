module.exports = (sequelize, Sequelize) => {
    const Animal = sequelize.define('Animal', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        name: { type: Sequelize.DataTypes.STRING,
            allowNull: false
        },
        birthday: { type: Sequelize.DataTypes.DATEONLY,
            allowNull: false
        },
        speciesId: { type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        },
        sizeId: { type: Sequelize.DataTypes.INTEGER,
            allowNull: false
        }
    },{
        timestamps: false
    });
    Animal.associate = function(models) {
        Animal.hasMany(models.Adoption, { foreignKey: 'animalId', onDelete: 'RESTRICT'});
        Animal.belongsTo(models.Size, { foreignKey: 'sizeId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});
        Animal.belongsTo(models.Species, { foreignKey: 'speciesId', onDelete: 'RESTRICT', onUpdate: 'CASCADE'});

        Animal.belongsToMany(models.Temperament, {
            through: 'AnimalTemperaments',
            foreignKey: 'animalId',
            otherKey: 'temperamentId',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE'
        });
    }
    return Animal;
}