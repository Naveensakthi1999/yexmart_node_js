"use strict";
const { Model } = require("sequelize");
const {
    defaultKeys,
    modelDefaults,
    actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class ScrapProduct extends Model {
        static associate(models) {
            actionUsers(ScrapProduct, models);
            ScrapProduct.hasMany(models.ScrapSale, {
                sourceKey: "scrap_product_id",
                foreignKey: "scrap_product_id",
                as: "sales",
            });
        }
    }

    ScrapProduct.init(
        {
            ...defaultKeys("scrap_product_id"),
            product_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            total_quantity: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                defaultValue: 0,
            },
            unit: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: 'kg',
            },
            status: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
        },
        modelDefaults(sequelize, "scrap_products")
    );
    return ScrapProduct;
};
