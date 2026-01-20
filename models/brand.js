"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class Brand extends Model {
    static associate(models) {
      actionUsers(Brand, models, true);
      // Brand.hasMany(models.Category, {
      //   sourceKey: "category_id",
      //   foreignKey: "category_id",
      //   as: "category",
      // });
    }
  }

  Brand.init(
    {
      ...defaultKeys("brand_id"),
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: true,
      },
    },
    modelDefaults(sequelize, "brand")
  );
  return Brand;
};
