"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("scrap_products", {
      ...defaultKeys("scrap_product_id"),
      product_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      total_quantity: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      unit: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "kg",
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: true,
        references: { model: "users", key: "user_id" },
      },
      updated_by: {
        type: Sequelize.STRING,
        allowNull: true,
        references: { model: "users", key: "user_id" },
      },
      deleted_by: {
        type: Sequelize.STRING,
        allowNull: true,
        references: { model: "users", key: "user_id" },
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("scrap_products");
  },
};
