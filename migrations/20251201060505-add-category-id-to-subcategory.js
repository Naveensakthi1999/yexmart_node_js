"use strict";
const {
  defaultKeys,
  migrationDefaults,
  relationShip,
} = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("subcategory", {
      category_id: relationShip({
        modelName: "category",
        key: "category_id",
        allowNull: true,
      }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("subcategory", "category_id");
  },
};
