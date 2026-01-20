'use strict';
const { Model } = require('sequelize');
const { defaultKeys, modelDefaults, actionUsers } = require('../sequelize/defaults');
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      actionUsers(Order, models);
      Order.belongsTo(models.Farmer, {
        targetKey: "farmer_id",
        foreignKey: "farmer_id",
        as: "farmer",
      });
      Order.belongsTo(models.User, {
        targetKey: "user_id",
        foreignKey: "user_id",
        as: "users",
      });
      Order.hasMany(models.OrderDetails, {
        sourceKey: "order_id",
        foreignKey: "order_id",
        as: "orderDetails",
      }); 
    }
  }

  Order.init({
    ...defaultKeys("order_id"),
    order_no: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    transaction_id: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    order_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  }, modelDefaults(sequelize, 'orders'));
  return Order;
};