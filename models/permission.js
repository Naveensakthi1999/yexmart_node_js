'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Permission extends Model {
        static associate(models) {
            Permission.belongsTo(models.Role, {
                foreignKey: 'role_id',
                as: 'role'
            });
        }
    }
    Permission.init({
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER
        },
        role_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'roles',
                key: 'id'
            }
        },
        module: {
            type: DataTypes.STRING,
            allowNull: false
        },
        can_view: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        can_create: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        can_edit: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        can_delete: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    }, {
        sequelize,
        modelName: 'Permission',
        tableName: 'permissions',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
    return Permission;
};
