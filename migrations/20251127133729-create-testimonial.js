"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("testimonial", {
      ...defaultKeys("testimonial_id"),
      clientname: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      clientprofession: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      testimonialcontent: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      rating: {
        type: Sequelize.STRING,
        allowNull: false,
      }, 
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("testimonial");
  },
};
