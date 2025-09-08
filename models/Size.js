module.exports = (sequelize, Sequelize) => {
    const Size = sequelize.define('Size', {
        id: { type: Sequelize.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
            allowNull: false 
        },
        name: {
            type: Sequelize.DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: { isIn: [['small', 'medium', 'large']] }
            }
    },{
        timestamps: false
    });
    Size.associate = function(models) {
        Size.hasMany(models.Animal, { foreignKey: 'sizeId', onDelete: 'RESTRICT'})
    }
    return Size;
}

