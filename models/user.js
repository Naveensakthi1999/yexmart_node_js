"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      actionUsers(User, models, true);
      User.hasOne(models.Credintial, {
        foreignKey: "user_id",
        sourceKey: "user_id",
        as: "credintial",
      });
      User.belongsTo(models.Role, {
        foreignKey: "role",
        as: "userRole"
      });
      User.hasOne(models.Asset, {
        foreignKey: "owner_id",
        sourceKey: "user_id",
        constraints: false,
        scope: {
          type: "user_image",
        },
        as: "image",
      });
      User.hasMany(models.Order, {
        sourceKey: "user_id",
        foreignKey: "user_id",
        as: "orderDetails",
      });
    }
  }

  User.init(
    {
      ...defaultKeys("user_id"),
      fullname: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      mobile: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      location: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      ispremium: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true,
      },
      role: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      google_id: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
    },
    modelDefaults(sequelize, "users")
  );
  return User;
};
