"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class TermsConditions extends Model {
    static associate(models) {
      actionUsers(TermsConditions, models, true);
    }
  }

  TermsConditions.init(
    {
      ...defaultKeys("termsconditions_id"),
      title: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "Terms & Conditions",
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
    modelDefaults(sequelize, "termsconditions")
  );
  // // BEFORE CREATE HOOK
  // TermsConditions.beforeCreate(async (instance, options) => {
  //   const count = await YourModel.count();
  //   if (count >= 1) {
  //     throw new Error("Only one record allowed. Update the existing one.");
  //   }
  // });

  return TermsConditions;
};
