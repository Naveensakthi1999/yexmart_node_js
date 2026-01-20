'use strict';
const { defaultKeys, migrationDefaults, relationShip } = require('../sequelize/defaults');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('order_details', {
      ...defaultKeys("order_detail_id"),
      order_id: relationShip({
        modelName: "orders",
        key: "order_id",
        allowNull: true,
      }),
      product_id: relationShip({
        modelName: "products",
        key: "product_id",
        allowNull: true,
      }),
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      discount_percentage: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      sub_amount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      amount: {
        type: Sequelize.DOUBLE,
        allowNull: false,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('order_details');
  }
};