"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class Ads extends Model {
    static associate(models) {
      actionUsers(Ads, models, true);

      Ads.belongsTo(models.Category, {
        foreignKey: "category_id",
        as: "category",
      });

      Ads.hasOne(models.Asset, {
        foreignKey: "owner_id",
        sourceKey: "ads_id",
        constraints: false,
        scope: {
          type: "ads_image",
        },
        as: "image",
      });
      //   Ads.hasOne(models.Credintial, {
      //     foreignKey: "user_id",
      //     sourceKey: "user_id",
      //     as: "credintial",
      //   });
      //   Ads.hasMany(models.Order, {
      //     sourceKey: "user_id",
      //     foreignKey: "user_id",
      //     as: "orderDetails",
      //   });
    }
  }

  Ads.init(
    {
      ...defaultKeys("ads_id"),
      adsname: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      user_no: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      mobile: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      expiry_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      rejection_reason: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("pending", "active", "paused", "rejected"),
        allowNull: false,
        defaultValue: "pending",
      },
    },
    modelDefaults(sequelize, "ads")
  );
  return Ads;
};
