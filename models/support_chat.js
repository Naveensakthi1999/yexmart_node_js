"use strict";
const { Model } = require("sequelize");
const {
    defaultKeys,
    modelDefaults,
    actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class SupportChat extends Model {
        static associate(models) {
            actionUsers(SupportChat, models);
            SupportChat.belongsTo(models.User, {
                foreignKey: "user_id",
                targetKey: "user_id",
                as: "user",
            });
            SupportChat.belongsTo(models.SupportAgent, {
                foreignKey: "agent_id",
                targetKey: "agent_id",
                as: "agent",
            });
            SupportChat.hasMany(models.SupportChatMessage, {
                foreignKey: "chat_id",
                sourceKey: "chat_id",
                as: "messages",
            });
        }
    }

    SupportChat.init(
        {
            ...defaultKeys("chat_id"),
            user_id: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            agent_id: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            user_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            user_email: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            help_page_url: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            help_category: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            issue_description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            priority: {
                type: DataTypes.ENUM('Low', 'Medium', 'High'),
                defaultValue: 'Medium'
            },
            status: {
                type: DataTypes.ENUM('pending', 'active', 'resolved'),
                defaultValue: 'pending'
            },
            resolved_at: {
                type: DataTypes.DATE,
                allowNull: true
            },
        },
        modelDefaults(sequelize, "support_chats")
    );
    return SupportChat;
};
