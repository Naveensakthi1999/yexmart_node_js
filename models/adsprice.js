"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class AdsPrice extends Model {
    static associate(models) {
      actionUsers(AdsPrice, models, true);
    }
  }

  AdsPrice.init(
    {
      ...defaultKeys("adsprice_id"),
      adspackagename: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      content: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      max_ads: {
        type: DataTypes.INTEGER, // Changed from STRING to INTEGER
        allowNull: true, // Changed from false to true if it can be null
        defaultValue: null,
      },
      expiry_day: {
        type: DataTypes.INTEGER, // Changed from STRING to INTEGER
        allowNull: true,
        defaultValue: null,
      },
      billingcycle: {
        type: DataTypes.ENUM("yearly", "monthly", "quarterly", "one_time"), // Fixed enum values
        allowNull: false,
        defaultValue: "monthly",
      },
      status: {
        type: DataTypes.ENUM("inactive", "active"),
        allowNull: false,
        defaultValue: "active",
      },
    },
    modelDefaults(sequelize, "adsprice")
  );
  return AdsPrice;
};