"use strict";
const {
  defaultKeys,
  migrationDefaults,
  relationShip,
} = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("scrap_sales", {
      ...defaultKeys("scrap_sale_id"),
      scrap_product_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: { model: "scrap_products", key: "scrap_product_id" },
        onDelete: "CASCADE",
      },
      buyer_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      quantity: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      price_per_unit: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      total_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      sale_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
        defaultValue: Sequelize.literal("(CURRENT_DATE)"),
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
    await queryInterface.dropTable("scrap_sales");
  },
};
