"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class PrivacyPolicy extends Model {
    static associate(models) {
      actionUsers(PrivacyPolicy, models, true);
    }
  }

  PrivacyPolicy.init(
    {
      ...defaultKeys("privacypolicy_id"),
      title: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "Privacy Policy",
      },
      content: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    modelDefaults(sequelize, "privacypolicy")
  );

  // // BEFORE CREATE HOOK
  // PrivacyPolicy.beforeCreate(async (instance, options) => {
  //   const count = await YourModel.count();
  //   if (count >= 1) {
  //     throw new Error("Only one record allowed. Update the existing one.");
  //   }
  // });

  return PrivacyPolicy;
};
