module.exports = (sequelize, Sequelize) => {
    const Species = sequelize.define('Species', {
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
    Species.associate = function(models) {
        Species.hasMany(models.Animal, { foreignKey: 'speciesId', onDelete: 'RESTRICT'});
    };
    return Species;
}

