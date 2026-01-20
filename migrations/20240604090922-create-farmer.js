'use strict';
const { defaultKeys, migrationDefaults, relationShip } = require('../sequelize/defaults');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('farmers', {
      ...defaultKeys("farmer_id"),
      fullname: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      mobile: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      user_id: relationShip({
        modelName: "users",
        key: "user_id",
        allowNull: true,
      }),
      district_id: relationShip({
        modelName: "divisions",
        key: "division_id",
        allowNull: true,
      }),
      taluk_id: relationShip({
        modelName: "divisions",
        key: "division_id",
        allowNull: true,
      }),
      village_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      join_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      address: {
        type: Sequelize.TEXT(),
        allowNull: false,
      },
      location_link: {
        type: Sequelize.TEXT(),
        allowNull: true,
      },
      descp_box: {
        type: Sequelize.TEXT(),
        allowNull: true,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('farmers');
  }
};