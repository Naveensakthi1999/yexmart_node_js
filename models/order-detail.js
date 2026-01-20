'use strict';
const { Model } = require('sequelize');
const { defaultKeys, modelDefaults, actionUsers } = require('../sequelize/defaults');
module.exports = (sequelize, DataTypes) => {
  class OrderDetails extends Model {
    static associate(models) {
      actionUsers(OrderDetails, models);
      OrderDetails.belongsTo(models.Order, {
        targetKey: "order_id",
        foreignKey: "order_id",
        as: "order",
      });
      OrderDetails.belongsTo(models.Product, {
        targetKey: "product_id",
        foreignKey: "product_id",
        as: "product",
      });
    }
  }

  OrderDetails.init({
    ...defaultKeys("order_detail_id"),
    quantity: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    discount_percentage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    sub_amount: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    amount: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  }, modelDefaults(sequelize, 'order_details'));
  return OrderDetails;
};