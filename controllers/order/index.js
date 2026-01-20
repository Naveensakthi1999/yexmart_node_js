const { Order, Farmer, OrderDetails, Product } = require("../../models");
const { NO_PARAMS, SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op, fn, col } = require("sequelize");
const moment = require("moment");

const create = routeHandler(async (req, res, extras, next) => {
    const {
        farmer_id,
        order_no,
        transaction_id,
        order_date,
        total_amount,
        orderDetails
    } = req.body;

    const { user_id } = req.auth;

    const paramNames = ["Farmer's Name", "Order Id", "Order Date", "Total Amount"];
    const { hasNull, missingParams } = isNull([farmer_id, order_no, order_date, total_amount]);
    if (hasNull) {
        const missingParamNames = missingParams.map(index => paramNames[index]);
        return sendAppError(extras, `${missingParamNames.join(', ')} ${missingParamNames.length > 1 ? 'are' : 'is'} required`, STATUS_CODE.BAD_REQUEST);
    }

    if (!Array.isArray(orderDetails) || orderDetails.length === 0) {
        return sendAppError(extras, NO_PARAMS, STATUS_CODE.BAD_REQUEST);
    }

    try {
        const order = await Order.create({
            farmer_id,
            order_no,
            transaction_id,
            user_id: user_id,
            order_date: new Date(order_date),
            total_amount,
            created_by: user_id
        }, { transaction: extras.transaction });

        const tableRowsData = orderDetails.map(row => ({
            order_id: order.dataValues.order_id,
            product_id: row.product_id,
            quantity: row.quantity,
            price: row.price,
            discount_percentage: row.discount_percentage,
            sub_amount: row.sub_amount,
            amount: row.amount,
            created_by: user_id,
        }));

        await OrderDetails.bulkCreate(tableRowsData, { transaction: extras.transaction });

        await extras.transaction.commit();

        const newOrderDetails = await Order.findOne({
            where: { order_id: order.dataValues.order_id },
            include: [{ model: OrderDetails, as: 'orderDetails' }]
        });
        return res.sendRes(newOrderDetails, { message: 'Order created successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAll = routeHandler(async (req, res, extras) => {
    const farmer_id = req.query?.farmer_id;
    const user_id_val = req.query?.user_id;
    const month = req.query?.month_no;
    const fromData = req.query?.from_date;
    const toData = req.query?.to_date;

    const { fullname, user_id } = req.auth;

    let findObj = findObject(farmer_id, user_id_val, month, fromData, toData, fullname, user_id);
    try {
        const orders = await Order.findAll({
            where: findObj,
            include: [
                {
                    model: Farmer,
                    as: 'farmer',
                    attributes: ['farmer_id', 'fullname', 'mobile'],
                },
                {
                    model: OrderDetails,
                    as: 'orderDetails',
                    include: [
                        {
                            model: Product,
                            as: 'product',
                            attributes: ['product_id', 'product_name', 'price'],
                        }
                    ]
                }
            ],
            order: [['created_at', 'DESC'],],
            ...req.paginate,
        });

        return res.sendRes(orders, {
            message: 'Orders loaded successfully',
            ...req.meta,
            total: await Order.count({ where: findObj }),
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        console.log('error', error);
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const getOrderId = routeHandler(async (req, res, extras) => {
    try {
        const orders = await Order.count({ paranoid: false, });

        return res.sendRes(orders, {
            message: 'Orders loaded successfully',
            ...req.meta,
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

function findObject(farmer_id, user_id_val, month, fromData, toData, type, user_id) {
    const currentYear = new Date().getFullYear();
    const findObj = {};

    if (farmer_id && farmer_id != 'undefined') findObj.farmer_id = farmer_id;
    if (user_id_val && user_id_val != 'undefined') findObj.user_id = user_id_val;

    if (month) {
        findObj.order_date = {
            [Op.and]: [
                { [Op.gte]: new Date(currentYear, month - 1, 1) },
                { [Op.lt]: new Date(currentYear, month, 1) }
            ]
        };
    } else if (fromData && toData) {
        findObj.order_date = {
            [Op.and]: [
                { [Op.gte]: new Date(fromData) },
                { [Op.lte]: new Date(toData) }
            ]
        };
    } else if (type !== 'Admin') {
        findObj.user_id = user_id;
    }

    return findObj;
}

const getById = routeHandler(async (req, res, extras) => {
    const { order_id } = req.params;

    try {
        const order = await Order.findOne({
            where: { order_id },
            include: [
                {
                    model: OrderDetails,
                    as: 'orderDetails',
                }
            ],
        });

        if (!order) {
            return sendAppError(extras, 'Order not found', STATUS_CODE.NOT_FOUND);
        }

        return res.sendRes(order, { message: 'Order loaded successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
    const { order_id } = req.params;
    const { user_id } = req.auth;
    const {
        farmer_id,
        transaction_id,
        order_date,
        total_amount,
        orderDetails
    } = req.body;

    try {
        const order = await Order.findOne({
            where: { order_id },
        });

        if (!order) {
            return sendAppError(extras, 'Order not found', STATUS_CODE.NOT_FOUND);
        }

        if (!Array.isArray(orderDetails) || orderDetails.length === 0) {
            return sendAppError(extras, NO_PARAMS, STATUS_CODE.BAD_REQUEST);
        }

        const deleteOrderDetails = await OrderDetails.findAll({ where: { order_id }, transaction: extras.transaction });

        if (deleteOrderDetails.length > 0) {
            await OrderDetails.destroy({ where: { order_id }, transaction: extras.transaction });
        }

        await order.update({
            farmer_id,
            transaction_id,
            user_id: user_id,
            order_date,
            total_amount,
            updated_by: user_id,
        }, { transaction: extras.transaction });

        const tableRowsData = orderDetails.map(row => ({
            order_id,
            product_id: row.product_id,
            quantity: row.quantity,
            price: row.price,
            discount_percentage: row.discount_percentage,
            sub_amount: row.sub_amount,
            amount: row.amount,
            created_by: user_id,
        }));

        await OrderDetails.bulkCreate(tableRowsData, { transaction: extras.transaction });

        await extras.transaction.commit();

        const updateOrderDetails = await Order.findOne({
            where: { order_id },
            include: [{ model: OrderDetails, as: 'orderDetails' }]
        });

        return res.sendRes(updateOrderDetails, { message: 'Order updated successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const updateTransId = routeHandler(async (req, res, extras) => {
    const { order_id } = req.params;
    const { user_id } = req.auth;
    const {
        transaction_id,
    } = req.body;

    try {
        const order = await Order.findOne({
            where: { order_id },
        });

        if (!order) {
            return sendAppError(extras, 'Order not found', STATUS_CODE.NOT_FOUND);
        }

        await order.update({
            transaction_id,
            updated_by: user_id,
        }, { transaction: extras.transaction });

        await extras.transaction.commit();

        const updateOrderDetails = await Order.findOne({
            where: { order_id },
            include: [{ model: OrderDetails, as: 'orderDetails' }]
        });

        return res.sendRes(updateOrderDetails, { message: 'Order updated successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const deleteById = routeHandler(async (req, res, extras) => {
    const { order_id } = req.params;

    try {
        const order = await Order.findOne({ where: { order_id } });
        if (!order) {
            return sendAppError(extras, 'Order not found', STATUS_CODE.NOT_FOUND);
        }

        await order.update({
            deleted_by: req.auth.user_id,
        }, { transaction: extras.transaction });

        await order.destroy({ transaction: extras.transaction });

        const orderDetails = await OrderDetails.findAll({ where: { order_id }, transaction: extras.transaction });

        if (orderDetails.length > 0) {
            await OrderDetails.destroy({ where: { order_id }, transaction: extras.transaction });
        }

        await extras.transaction.commit();
        return res.sendRes(null, { message: 'Order details deleted successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const monthlyReport = routeHandler(async (req, res, extras) => {
    try {
        const currentYear = new Date().getFullYear();
        const months = Array.from({ length: 12 }, (_, i) => i + 1);
        const { fullname, user_id } = req.auth;

        const findObj = findObject(null, null, null, null, null, fullname, user_id);

        const orderCount = await Promise.all(months.map(async month => {
            const start = new Date(currentYear, month - 1, 1);
            const end = new Date(currentYear, month, 1);

            const orders = await Order.findAll({
                attributes: [[fn('COUNT', col('order_id')), 'count']],
                where: {
                    ...findObj,
                    order_date: {
                        [Op.and]: [
                            { [Op.gte]: start },
                            { [Op.lt]: end }
                        ]
                    },
                },
            });

            const count = orders[0]?.get('count') || 0;
            return {
                month: {
                    number: month,
                    name: start.toLocaleString('en-US', { month: 'long' })
                },
                count
            };
        }));

        return res.sendRes(orderCount, {
            message: 'Orders loaded successfully',
            ...req.meta,
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

module.exports = {
    create,
    getAll,
    getById,
    updateById,
    deleteById,
    monthlyReport,
    getOrderId,
    updateTransId
};
