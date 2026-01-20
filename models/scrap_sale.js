"use strict";
const { Model } = require("sequelize");
const {
    defaultKeys,
    modelDefaults,
    actionUsers,
} = require("../sequelize/defaults");

module.exports = (sequelize, DataTypes) => {
    class ScrapSale extends Model {
        static associate(models) {
            actionUsers(ScrapSale, models);
            ScrapSale.belongsTo(models.ScrapProduct, {
                targetKey: "scrap_product_id",
                foreignKey: "scrap_product_id",
                as: "product",
            });
        }
    }

    ScrapSale.init(
        {
            ...defaultKeys("scrap_sale_id"),
            scrap_product_id: {
                type: DataTypes.STRING,
                allowNull: false,
                references: {
                    model: 'scrap_products',
                    key: 'scrap_product_id'
                }
            },
            buyer_name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            quantity: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
            },
            price_per_unit: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
            },
            total_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
            },
            sale_date: {
                type: DataTypes.DATEONLY,
                allowNull: false,
            },
        },
        modelDefaults(sequelize, "scrap_sales")
    );
    return ScrapSale;
};
