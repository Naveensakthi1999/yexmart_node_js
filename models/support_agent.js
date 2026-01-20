"use strict";
const { Model } = require("sequelize");
const {
    defaultKeys,
    modelDefaults,
    actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class SupportAgent extends Model {
        static associate(models) {
            actionUsers(SupportAgent, models);
            SupportAgent.belongsTo(models.User, {
                foreignKey: "user_id",
                targetKey: "user_id",
                as: "user",
            });
            SupportAgent.hasMany(models.SupportChat, {
                foreignKey: "agent_id",
                sourceKey: "agent_id",
                as: "chats",
            });
        }
    }

    SupportAgent.init(
        {
            ...defaultKeys("agent_id"),
            user_id: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            current_chats: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
            },
            availability: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            assigned_categories: {
                type: DataTypes.STRING,
                allowNull: true,
            },
        },
        modelDefaults(sequelize, "support_agents")
    );
    return SupportAgent;
};
