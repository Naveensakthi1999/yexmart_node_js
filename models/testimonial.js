"use strict";
const bcrypt = require("bcrypt");
const { Model } = require("sequelize");
const {
  defaultKeys,
  modelDefaults,
  actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
  class Testimonial extends Model {
    static associate(models) {
      actionUsers(Testimonial, models, true);
      Testimonial.hasOne(models.Asset, {
        foreignKey: "owner_id",
        sourceKey: "testimonial_id",
        scope: {
          type: "clientimage",
        },
        as: "image",
      });
    }
  }

  Testimonial.init(
    {
      ...defaultKeys("testimonial_id"),

      clientname: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      clientprofession: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      testimonialcontent: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      rating: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
    },
    modelDefaults(sequelize, "testimonial")
  );

  return Testimonial;
};
