'use strict';
const { Model } = require('sequelize');
const { defaultKeys, modelDefaults, actionUsers } = require('../sequelize/defaults');
module.exports = (sequelize, DataTypes) => {
  class Farmer extends Model {
    static associate(models) {
      actionUsers(Farmer, models);
      Farmer.belongsTo(models.User, {
        targetKey: "user_id",
        foreignKey: "user_id",
        as: "users",
      });
      Farmer.belongsTo(models.Division, {
        targetKey: "division_id",
        foreignKey: "district_id",
        as: "district",
      });
      Farmer.belongsTo(models.Division, {
        targetKey: "division_id",
        foreignKey: "taluk_id",
        as: "taluk",
      });
      Farmer.hasMany(models.Order, {
        sourceKey: "farmer_id",
        foreignKey: "farmer_id",
        as: "orderDetails",
      });
    }
  }

  Farmer.init({
    ...defaultKeys("farmer_id"),
    fullname: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mobile: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    village_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    join_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT(),
      allowNull: false,
    },
    location_link: {
      type: DataTypes.TEXT(),
      allowNull: true,
    },
    descp_box: {
      type: DataTypes.TEXT(),
      allowNull: true,
    },
  }, modelDefaults(sequelize, 'farmers'));
  return Farmer;
};