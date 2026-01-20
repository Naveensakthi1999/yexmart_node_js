"use strict";
const {
  defaultKeys,
  migrationDefaults,
  relationShip,
} = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("orders", {
      ...defaultKeys("order_id"),
      farmer_id: relationShip({
        modelName: "farmers",
        key: "farmer_id",
        allowNull: true,
      }),
      user_id: relationShip({
        modelName: "users",
        key: "user_id",
        allowNull: true,
      }),
      order_no: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      transaction_id: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },
      order_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("orders");
  },
};
