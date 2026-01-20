"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class SubCategory extends Model {
    static associate(models) {
      actionUsers(SubCategory, models, true);
      SubCategory.belongsTo(models.Category, {
        foreignKey: "category_id",
        targetKey: "category_id",
        as: "category",
      });
    }
  }

  SubCategory.init(
    {
      ...defaultKeys("subcategory_id"),
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      category_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    modelDefaults(sequelize, "subcategory")
  );

  return SubCategory;
};
