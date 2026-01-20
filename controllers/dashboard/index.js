const { Farmer, Order, User } = require("../../models");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { sendAppError } = require("../../utils/appError");
const { Op, fn, col } = require("sequelize");

const getByCount = routeHandler(async (req, res, extras) => {
    const { fullname, user_id } = req.auth;

    let findObj = findObject(fullname, user_id);

    try {
        const totalOrderAmountResult = await Order.findAll({
            attributes: [
                [fn('SUM', fn('COALESCE', col('total_amount'), 0)), 'totalOrderGrandTotalAmount']
            ],
            raw: true,
            where: findObj
        });

        const totalOrderAmount = totalOrderAmountResult[0]?.totalOrderGrandTotalAmount || 0;

        const dashBoardCount = {
            orderAmount: totalOrderAmount,
            farmerCount: await Farmer.count({ where: findObj }),
            orderCount: await Order.count({ where: findObj }),
            userCount: await User.count({where: { fullname: { [Op.ne]: 'Admin' } }}),
        }

        return res.sendRes(dashBoardCount, {
            message: 'Dashboard Count loaded successfully',
            ...req.meta,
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
    getByCount,
};
