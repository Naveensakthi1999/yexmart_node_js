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
          fullname: "Admin",
          email: "admin@gmail.com",
          mobile: "123456789",
          status: true,
          role: 4, // Admin role
          credintial: {
            username: "admin",
            password: "12345678",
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
