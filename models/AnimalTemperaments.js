module.exports = (sequelize, Sequelize) => {
  const AnimalTemperaments = sequelize.define('AnimalTemperaments', {
    animalId: { type: Sequelize.DataTypes.INTEGER, allowNull: false },
    temperamentId: { type: Sequelize.DataTypes.INTEGER, allowNull: false },
  }, {
    timestamps: false,
    indexes: [
      { unique: true, fields: ['animalId', 'temperamentId'] }
    ],
  });

  return AnimalTemperaments;
};