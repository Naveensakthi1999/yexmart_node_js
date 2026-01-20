"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("adsprice", {
      ...defaultKeys("adsprice_id"),
      adspackagename: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      price: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      content: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      max_ads: {
        type: Sequelize.INTEGER, // Changed from STRING to INTEGER
        allowNull: true, // Changed from false to true if it can be null
        defaultValue: null,
      },
      expiry_day: {
        type: Sequelize.INTEGER, // Changed from STRING to INTEGER
        allowNull: true,
        defaultValue: null,
      },
      billingcycle: {
        type: Sequelize.ENUM("yearly", "monthly", "quarterly", "one_time"), // Fixed enum values
        allowNull: false,
        defaultValue: "monthly",
      },
      status: {
        type: Sequelize.ENUM("inactive", "active"),
        allowNull: false,
        defaultValue: "active",
      },
      ...migrationDefaults({ isUser: true }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("adsprice");
  },
};
