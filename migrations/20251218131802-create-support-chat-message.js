"use strict";
const { defaultKeys, migrationDefaults } = require("../sequelize/defaults");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("support_chat_messages", {
      ...defaultKeys("message_id"),
      chat_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: { model: "support_chats", key: "chat_id" },
      },
      sender_type: {
        type: Sequelize.ENUM("user", "agent"),
        allowNull: false,
      },
      message_content: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      attachments: {
        type: Sequelize.STRING, // File path or JSON string
        allowNull: true,
      },
      ...migrationDefaults({ isUser: true }),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("support_chat_messages");
  },
};
