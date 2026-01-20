const { ScrapProduct, ScrapSale, User } = require("../models");
const { SERVER_ERROR } = require("../utils/errorMessage");
const { STATUS_CODE } = require("../utils/utility");
const routeHandler = require("../utils/routeHandler");
const { isNull } = require("../utils/validation");
const { sendAppError } = require("../utils/appError");
const { Op } = require("sequelize");

// --- Scrap Product Controllers ---

const createProduct = routeHandler(async (req, res, extras) => {
    const { product_name, description, total_quantity, unit, status } = req.body;
    const { user_id } = req.auth;

    const { hasNull, missingParams } = isNull([product_name, total_quantity, unit]);
    if (hasNull) {
        return sendAppError(extras, "Product name, total quantity, and unit are required", STATUS_CODE.BAD_REQUEST);
    }

    try {
        const product = await ScrapProduct.create({
            product_name,
            description,
            total_quantity,
            unit,
            status: status !== undefined ? status : true,
            created_by: user_id
        }, { transaction: extras.transaction });

        return res.sendRes(product, { message: "Scrap product created successfully", status: STATUS_CODE.CREATED });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAllProducts = routeHandler(async (req, res, extras) => {
    try {
        const { search } = req.query;
        const where = {};
        if (search) {
            where.product_name = { [Op.like]: `%${search}%` };
        }

        const data = await ScrapProduct.findAll({
            where,
            order: [["created_at", "DESC"]],
            ...req.paginate
        });

        return res.sendRes(data, {
            message: "Scrap products loaded successfully",
            ...req.meta,
            total: await ScrapProduct.count({ where }),
            status: STATUS_CODE.OK
        });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const updateProduct = routeHandler(async (req, res, extras) => {
    const { scrap_product_id } = req.params;
    const { product_name, description, total_quantity, unit, status } = req.body;
    const { user_id } = req.auth;

    try {
        const product = await ScrapProduct.findOne({ where: { scrap_product_id } });
        if (!product) {
            return sendAppError(extras, "Product not found", STATUS_CODE.NOT_FOUND);
        }

        await product.update({
            product_name,
            description,
            total_quantity,
            unit,
            status,
            updated_by: user_id
        }, { transaction: extras.transaction });

        return res.sendRes(product, { message: "Scrap product updated successfully", status: STATUS_CODE.OK });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const deleteProduct = routeHandler(async (req, res, extras) => {
    const { scrap_product_id } = req.params;
    const { user_id } = req.auth;

    try {
        const product = await ScrapProduct.findOne({ where: { scrap_product_id } });
        if (!product) {
            return sendAppError(extras, "Product not found", STATUS_CODE.NOT_FOUND);
        }

        await product.update({ deleted_by: user_id }, { transaction: extras.transaction });
        await product.destroy({ transaction: extras.transaction });

        return res.sendRes(null, { message: "Scrap product deleted successfully", status: STATUS_CODE.OK });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

// --- Scrap Sale Controllers ---

const createSale = routeHandler(async (req, res, extras) => {
    const { scrap_product_id, buyer_name, quantity, price_per_unit, sale_date } = req.body;
    const { user_id } = req.auth;

    const { hasNull } = isNull([scrap_product_id, buyer_name, quantity, price_per_unit, sale_date]);
    if (hasNull) {
        return sendAppError(extras, "All fields are required", STATUS_CODE.BAD_REQUEST);
    }

    try {
        const product = await ScrapProduct.findOne({ where: { scrap_product_id } });
        if (!product) {
            return sendAppError(extras, "Scrap product not found", STATUS_CODE.NOT_FOUND);
        }

        if (parseFloat(product.total_quantity) < parseFloat(quantity)) {
            return sendAppError(extras, "Insufficient quantity in stock", STATUS_CODE.BAD_REQUEST);
        }

        const total_amount = parseFloat(quantity) * parseFloat(price_per_unit);

        const sale = await ScrapSale.create({
            scrap_product_id,
            buyer_name,
            quantity,
            price_per_unit,
            total_amount,
            sale_date,
            created_by: user_id
        }, { transaction: extras.transaction });

        // Update product quantity
        await product.update({
            total_quantity: parseFloat(product.total_quantity) - parseFloat(quantity),
            updated_by: user_id
        }, { transaction: extras.transaction });

        return res.sendRes(sale, { message: "Scrap sale recorded successfully", status: STATUS_CODE.CREATED });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAllSales = routeHandler(async (req, res, extras) => {
    try {
        const { search } = req.query;
        const where = {};
        if (search) {
            where.buyer_name = { [Op.like]: `%${search}%` };
        }

        const data = await ScrapSale.findAll({
            where,
            include: [{
                model: ScrapProduct,
                as: 'product',
                attributes: ['product_name', 'unit']
            }],
            order: [["created_at", "DESC"]],
            ...req.paginate
        });

        return res.sendRes(data, {
            message: "Scrap sales loaded successfully",
            ...req.meta,
            total: await ScrapSale.count({ where }),
            status: STATUS_CODE.OK
        });
    } catch (error) {
        return sendAppError(extras, error.message || SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    createSale,
    getAllSales
};
