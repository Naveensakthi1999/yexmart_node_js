"use strict";
const bcrypt = require("bcrypt");
const { faker } = require("@faker-js/faker");
const { Settings } = require("../models");
const { v4 } = require("uuid");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await Settings.create({
        setting_name: "CONTACT_US",
        setting_type: "CONTACT_US",
        setting_desc: JSON.stringify({
          company_name: "Arasampatti JK 365",
          company_email: "email@gmail.com",
          company_number: "9876543210",
          company_address: "karur",
        }),
        created_by: "5597a5b5-7df8-4669-a6e4-56122a3451c0",
      });
    } catch (error) {
      console.error("Error seeding settings data:", error);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("settings", null, {});
  },
};
