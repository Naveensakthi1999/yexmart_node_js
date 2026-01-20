"use strict";
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      actionUsers(Product, models);
      Product.hasMany(models.OrderDetails, {
        sourceKey: "product_id",
        foreignKey: "product_id",
        as: "orderDetails",
      });
    }
  }

  Product.init(
    {
      ...defaultKeys("product_id"),
      product_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      discount_percentage: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    modelDefaults(sequelize, "products")
  );
  return Product;
};
