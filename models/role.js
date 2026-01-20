'use strict';
const { Model } = require('sequelize');
const {
    defaultKeys,
    modelDefaults,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class Role extends Model {
        static associate(models) {
            Role.hasMany(models.User, {
                foreignKey: 'role',
                as: 'users'
            });
            Role.hasMany(models.Permission, {
                foreignKey: 'role_id',
                as: 'permissions'
            });
        }
    }
    Role.init({
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
    }, {
        sequelize,
        modelName: 'Role',
        tableName: 'roles',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });
    return Role;
};
