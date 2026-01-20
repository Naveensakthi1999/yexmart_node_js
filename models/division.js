'use strict';
const { Model } = require('sequelize');
const { defaultKeys, modelDefaults, actionUsers } = require('../sequelize/defaults');
module.exports = (sequelize, DataTypes) => {
  class Division extends Model {
    static associate(models) {
      actionUsers(Division, models);
      Division.hasMany(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'taluk'
        },
        sourceKey: 'division_id',
        as: 'taluks',
      });
      Division.hasMany(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'village'
        },
        sourceKey: 'division_id',
        as: 'villages',
      });
      Division.hasMany(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'ward'
        },
        sourceKey: 'division_id',
        as: 'wards',
      });

      Division.belongsTo(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'district'
        },
        targetKey: 'division_id',
        as: 'district',
      });
      Division.belongsTo(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'taluk'
        },
        targetKey: 'division_id',
        as: 'taluk',
      });
      Division.belongsTo(Division, {
        foreignKey: {
          allowNull: true,
          name: 'parent_id'
        },
        scope: {
          type: 'village'
        },
        targetKey: 'division_id',
        as: 'village',
      });

    }
  }
  Division.init({
    ...defaultKeys("division_id"),
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM(["district", "taluk", "village", "ward"]),
      allowNull: false,
    },
  }, modelDefaults(sequelize, 'divisions'));
  return Division;
};