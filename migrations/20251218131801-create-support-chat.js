'use strict';
const { defaultKeys, migrationDefaults } = require('../sequelize/defaults');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('support_chats', {
            ...defaultKeys("chat_id"),
            user_id: {
                type: Sequelize.STRING,
                allowNull: true, // For guest users
                references: { model: 'users', key: 'user_id' }
            },
            agent_id: {
                type: Sequelize.STRING,
                allowNull: true,
                references: { model: 'support_agents', key: 'agent_id' }
            },
            user_name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            user_email: {
                type: Sequelize.STRING,
                allowNull: false
            },
            help_page_url: {
                type: Sequelize.STRING,
                allowNull: true
            },
            help_category: {
                type: Sequelize.STRING,
                allowNull: true
            },
            issue_description: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            priority: {
                type: Sequelize.ENUM('Low', 'Medium', 'High'),
                defaultValue: 'Medium'
            },
            status: {
                type: Sequelize.ENUM('pending', 'active', 'resolved'),
                defaultValue: 'pending'
            },
            resolved_at: {
                type: Sequelize.DATE,
                allowNull: true
            },
            ...migrationDefaults({ isUser: true }),
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('support_chats');
    }
};
