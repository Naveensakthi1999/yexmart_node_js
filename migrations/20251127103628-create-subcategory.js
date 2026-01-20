"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("subcategory", {
      ...defaultKeys("subcategory_id"),
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      status: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: true,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("subcategory");
  },
};
