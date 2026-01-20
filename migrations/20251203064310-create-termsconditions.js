"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("termsconditions", {
      ...defaultKeys("termsconditions_id"),
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      content: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      status: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("termsconditions");
  },
};
