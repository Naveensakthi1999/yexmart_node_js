"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");
module.exports = (sequelize, DataTypes) => {
  class HelpSupport extends Model {
    static associate(models) {
      actionUsers(HelpSupport, models, true);
    }
  }

  HelpSupport.init(
    {
      ...defaultKeys("helpsupport_id"),
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      content: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      contenttype: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mobile: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      supporthours: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
    },
    modelDefaults(sequelize, "helpsupport")
  );
  return HelpSupport;
};
