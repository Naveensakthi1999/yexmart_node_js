const { Product, OrderDetails, Order } = require("../../models");
const { NO_PARAMS, SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op, fn, col, literal } = require("sequelize");

const create = routeHandler(async (req, res, extras, next) => {
    const {
        product_name,
        price,
        discount_percentage
    } = req.body;

    const { user_id } = req.auth;

    const paramNames = ["Product Name", "Product Price", "Discount Price"];
    const { hasNull, missingParams } = isNull([product_name, price, discount_percentage]);
    if (hasNull || price <= 0) {
        const missingParamNames = missingParams.map(index => paramNames[index]);
        if (price <= 0) {
            return sendAppError(extras, `Price should be greater than zero`, STATUS_CODE.BAD_REQUEST);
        }
        return sendAppError(extras, `${missingParamNames.join(', ')} ${missingParamNames.length > 1 ? 'are' : 'is'} required`, STATUS_CODE.BAD_REQUEST);
    }
    try {
        const findProduct = await Product.findOne({
            where: {
                [Op.or]: [
                    { product_name }
                ],
            },
        });

        if (findProduct) {
            if (findProduct.product_name === product_name) {
                return sendAppError(extras, "Product Name already exists", STATUS_CODE.BAD_REQUEST);
            }
        }

        const product = await Product.create({
            product_name,
            price,
            discount_percentage,
            created_by: user_id
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(product, { message: 'Product created successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAll = routeHandler(async (req, res, extras) => {
    try {
        const products = await Product.findAll({
            order: [['created_at', 'DESC'],],
            ...req.paginate,
        });

        return res.sendRes(products, {
            message: 'Products loaded successfully',
            ...req.meta,
            total: await Product.count(),
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const getById = routeHandler(async (req, res, extras) => {
    const { product_id } = req.params;

    try {
        const product = await Product.findOne({
            where: { product_id }
        });

        if (!product) {
            return sendAppError(extras, 'Product not found', STATUS_CODE.NOT_FOUND);
        }

        return res.sendRes(product, { message: 'Product loaded successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
    const { product_id } = req.params;
    const { user_id } = req.auth;
    const {
        product_name,
        price,
        discount_percentage
    } = req.body;

    try {
        const product = await Product.findOne({
            where: { product_id },
        });

        if (!product) {
            return sendAppError(extras, 'Product not found', STATUS_CODE.NOT_FOUND);
        }

        if (product_name) {
            const findProduct = await Product.findOne({
                where: {
                    product_name,
                    product_id: { [Op.not]: product_id },
                },
                paranoid: false,
            });

            if (findProduct) {
                return sendAppError(extras, "Product Name already exists", STATUS_CODE.BAD_REQUEST);
            }
        }

        await product.update({
            product_name,
            price,
            discount_percentage,
            updated_by: user_id,
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(product, { message: 'Product updated successfully', status: STATUS_CODE.OK });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const deleteById = routeHandler(async (req, res, extras) => {
    const { product_id } = req.params;

    try {
        const product = await Product.findOne({ where: { product_id } });
        if (!product) {
            return sendAppError(extras, 'Product not found', STATUS_CODE.NOT_FOUND);
        }

        await product.update({
            deleted_by: req.auth.user_id,
        }, { transaction: extras.transaction });

        await product.destroy({ transaction: extras.transaction });
        await extras.transaction.commit();
        return res.sendRes(null, { message: 'Product details deleted successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAllReport = routeHandler(async (req, res, extras) => {
    const { fullname, user_id } = req.auth;

    const findObj = findObject(fullname, user_id);
    try {
        const products = await Product.findAll({
            include: [{
                model: OrderDetails,
                as: 'orderDetails',
                required: false,
                attributes: ['order_detail_id', 'order_id'],
                include: [
                    {
                        model: Order,
                        as: 'order',
                        where: findObj,
                        required: false,
                        attributes: [],
                    }
                ]
            }],
            ...req.paginate,
        });

        const modifiedProducts = products.map(product => {
            const totalOrderDetails = product.orderDetails.length;
            return {
                ...product.toJSON(),
                totalOrderDetails,
            };
        });

        const total = await Product.count({
            include: [{
                model: OrderDetails,
                as: 'orderDetails',
                required: false,
                attributes: [],
                include: [
                    {
                        model: Order,
                        as: 'order',
                        where: findObj,
                        required: false,
                        attributes: [],
                    }
                ]
            }],
            distinct: true,
            col: 'product_id'
        });

        return res.sendRes(modifiedProducts, {
            message: 'Products loaded successfully',
            ...req.meta,
            total,
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

function findObject(type, user_id) {
    const findObj = {};

    if (type !== 'Admin') {
        findObj.user_id = user_id;
    }

    return findObj;
}

module.exports = {
    create,
    getAll,
    getById,
    updateById,
    deleteById,
    getAllReport
};
