module.exports = (sequelize, Sequelize) => {
    const Temperament = sequelize.define('Temperament', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        name: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true
            }
    },{
        timestamps: false
    });
    Temperament.associate = function(models) {
        Temperament.belongsToMany(models.Animal, {
            through: 'AnimalTemperaments',
            foreignKey: 'temperamentId',
            otherKey: 'animalId',
            onDelete: 'CASCADE',
        });
    };
    return Temperament;
}
