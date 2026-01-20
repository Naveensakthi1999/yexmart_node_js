'use strict';
const { defaultKeys, migrationDefaults } = require('../sequelize/defaults');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('support_agents', {
            ...defaultKeys("agent_id"),
            user_id: {
                type: Sequelize.STRING,
                allowNull: false,
                references: { model: 'users', key: 'user_id' }
            },
            current_chats: {
                type: Sequelize.INTEGER,
                defaultValue: 0
            },
            availability: {
                type: Sequelize.BOOLEAN,
                defaultValue: true
            },
            assigned_categories: {
                type: Sequelize.STRING, // Comma-separated or JSON string
                allowNull: true
            },
            ...migrationDefaults({ isUser: true }),
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('support_agents');
    }
};
