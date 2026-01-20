"use strict";

const {
  defaultKeys,
  migrationDefaults, 
} = require("../sequelize/defaults");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("ads", {
      ...defaultKeys("ads_id"),
      adsname: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      price: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      user_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      mobile: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      //   location: {
      //     type: Sequelize.STRING,
      //     allowNull: true,
      //   },
      status: {
        // type: Sequelize.BOOLEAN,
        // allowNull: true,
        type: Sequelize.ENUM("pending", "active", "paused", "rejected"),
        allowNull: false,
        defaultValue: "pending",
      },
      ...migrationDefaults({ isUser: true }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("ads");
  },
};
