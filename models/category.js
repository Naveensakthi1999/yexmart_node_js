"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      actionUsers(Category, models, true);
    //   Category.hasOne(models.Brand, {
    //     sourceKey: "brand_id",
    //     foreignKey: "brand_id",
    //     as: "brand",
    //   });
      Category.hasMany(models.SubCategory, {
        sourceKey: "category_id",
        foreignKey: "category_id",
        as: "subcategory",
      });  
    //   Brand.hasMany(models.SubCategory, {
    //     sourceKey: "subcategory_id",
    //     foreignKey: "subcategory_id",
    //     as: "subcategory",
    //   });
    }
  }

  Category.init(
    {
      ...defaultKeys("category_id"),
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
    modelDefaults(sequelize, "category")
  );
  return Category;
};
