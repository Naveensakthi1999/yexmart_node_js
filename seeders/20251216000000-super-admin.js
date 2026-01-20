"use strict";
const bcrypt = require("bcrypt");
const { faker } = require("@faker-js/faker");
const { User, Credintial } = require("../models");
const { v4 } = require("uuid");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await User.create(
        {
          fullname: "SuperAdmin",
          email: "superadmin@example.com",
          mobile: "123456789",
          status: true,
          role: 5, // Super Admin role
          credintial: {
            username: "superadmin",
            password: "password123",
          },
        },
        {
          include: [
            {
              model: Credintial,
              as: "credintial",
            },
          ],
        }
      );
    } catch (error) {
      console.log(error);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", null, {});
    await queryInterface.bulkDelete("credintials", null, {});
  },
};
