"use strict";
const { Model } = require("sequelize");
const {
    defaultKeys,
    modelDefaults,
    actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class SupportChatMessage extends Model {
        static associate(models) {
            actionUsers(SupportChatMessage, models);
            SupportChatMessage.belongsTo(models.SupportChat, {
                foreignKey: "chat_id",
                targetKey: "chat_id",
                as: "chat",
            });
        }
    }

    SupportChatMessage.init(
        {
            ...defaultKeys("message_id"),
            chat_id: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            sender_type: {
                type: DataTypes.ENUM('user', 'agent'),
                allowNull: false
            },
            message_content: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            attachments: {
                type: DataTypes.STRING,
                allowNull: true
            },
        },
        modelDefaults(sequelize, "support_chat_messages")
    );
    return SupportChatMessage;
};
