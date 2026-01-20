'use strict';
const { defaultKeys, migrationDefaults, relationShip } = require('../sequelize/defaults');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('divisions', {
      ...defaultKeys("division_id"),
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      type: {
        type: Sequelize.ENUM(["DISTRICT", "TALUK", "VILLAGE", "WARD"]),
        allowNull: false,
      },
      parent_id: relationShip({
        modelName: "divisions",
        key: "division_id",
        allowNull: true,
      }),
      ...migrationDefaults(),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('divisions');
  }
};