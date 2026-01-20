"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("roles", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      slug: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // Seed default roles
    await queryInterface.bulkInsert("roles", [
      {
        name: "User",
        slug: "user",
        created_at: new Date(),
        updated_at: new Date(),
      }, // 1
      {
        name: "Vendor",
        slug: "vendor",
        created_at: new Date(),
        updated_at: new Date(),
      }, // 2
      {
        name: "Staff",
        slug: "staff",
        created_at: new Date(),
        updated_at: new Date(),
      }, // 3
      {
        name: "Super Admin",
        slug: "super-admin",
        created_at: new Date(),
        updated_at: new Date(),
      }, // 4
      {
        name: "Admin",
        slug: "admin",
        created_at: new Date(),
        updated_at: new Date(),
      }, // 5 (New Admin Role)
    ]);
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("roles");
  },
};
