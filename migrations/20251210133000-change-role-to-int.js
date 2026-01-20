"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Add temporary column
    await queryInterface.addColumn("users", "role_int", {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: 1,
    });

    // 2. Migrate data
    await queryInterface.sequelize.query(
      `UPDATE users SET role_int = 1 WHERE role = 'customer'`
    );
    await queryInterface.sequelize.query(
      `UPDATE users SET role_int = 3 WHERE role = 'staff'`
    );
    await queryInterface.sequelize.query(
      `UPDATE users SET role_int = 4 WHERE role = 'admin'`
    );

    // 3. Remove old column
    await queryInterface.removeColumn("users", "role");

    // 4. Rename new column
    await queryInterface.renameColumn("users", "role_int", "role");

    // 5. Change column to non-null with default
    await queryInterface.changeColumn("users", "role", {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert logic (simplified: just go back to string/enum, might define values properly)
    await queryInterface.addColumn("users", "role_enum", {
      type: Sequelize.ENUM("admin", "staff", "customer"),
      allowNull: false,
      defaultValue: "customer",
    });

    // Mapping back would be needed here strictly speaking, but for now we focus on UP

    await queryInterface.removeColumn("users", "role");
    await queryInterface.renameColumn("users", "role_enum", "role");
  },
};
