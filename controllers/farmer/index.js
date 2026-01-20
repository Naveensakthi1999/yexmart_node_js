const { Farmer, Order, Division } = require("../../models");
const { NO_PARAMS, SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op, fn, col } = require("sequelize");
const { includes } = require("lodash");

const create = routeHandler(async (req, res, extras, next) => {
    const {
        fullname,
        mobile,
        district_id,
        taluk_id,
        village_name,
        join_date,
        address,
        location_link,
        descp_box
    } = req.body;

    const { user_id } = req.auth;

    const paramNames = ["Farmers Name", "Mobile Number", "District Name", "Taluk Name", "Village Name", "Date", "Address", "Location Link"];
    const { hasNull, missingParams } = isNull([fullname, mobile, district_id, taluk_id, village_name, address, join_date, location_link]);

    if (hasNull) {
        const missingParamNames = missingParams.map(index => paramNames[index]);
        return sendAppError(extras, `${missingParamNames.join(', ')} ${missingParamNames.length > 1 ? 'are' : 'is'} required`, STATUS_CODE.BAD_REQUEST);
    }

    const findFarmer = await Farmer.findOne({
        where: {
            [Op.or]: [
                { mobile },
                { fullname },
            ],
        },
    });

    if (findFarmer) {
        if (findFarmer.mobile === mobile) {
            return sendAppError(extras, "Mobile number already registered", STATUS_CODE.BAD_REQUEST);
        }
        if (findFarmer.fullname === fullname) {
            return sendAppError(extras, "Name already registered", STATUS_CODE.BAD_REQUEST);
        }
    }

    try {
        const farmer = await Farmer.create({
            fullname,
            mobile,
            user_id,
            district_id,
            taluk_id,
            village_name,
            join_date: new Date(join_date),
            address,
            location_link,
            descp_box,
            created_by: user_id
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(farmer, { message: 'Farmer created successfully', status: STATUS_CODE.OK });
    } catch (error) {
        console.log(error);
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAll = routeHandler(async (req, res, extras) => {
    const { fullname, user_id } = req.auth;

    let findObj = findObject(fullname, user_id);

    try {
        const farmers = await Farmer.findAll({
            include: [
                {
                    model: Division,
                    as: 'district',
                    attributes: ['name'],
                },
                {
                    model: Division,
                    as: 'taluk',
                    attributes: ['name'],
                }
            ],
            where: findObj,
            order: [['created_at', 'DESC'],],
            ...req.paginate,
        });

        return res.sendRes(farmers, {
            message: 'Farmers loaded successfully',
            ...req.meta,
            total: await Farmer.count({ where: findObj }),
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

const getById = routeHandler(async (req, res, extras) => {
    const { farmer_id } = req.params;

    try {
        const farmer = await Farmer.findOne({
            where: { farmer_id },
            include: [
                {
                    model: Division,
                    as: 'district',
                    attributes: ['name'],
                },
                {
                    model: Division,
                    as: 'taluk',
                    attributes: ['name'],
                },
                {
                    model: Division,
                    as: 'village',
                    attributes: ['name'],
                },
            ],
        });

        if (!farmer) {
            return sendAppError(extras, 'Farmer not found', STATUS_CODE.NOT_FOUND);
        }

        return res.sendRes(farmer, { message: 'Farmer loaded successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
    const { farmer_id } = req.params;
    const { user_id } = req.auth;
    const {
        fullname,
        mobile,
        district_id,
        taluk_id,
        village_name,
        join_date,
        address,
        location_link,
        descp_box
    } = req.body;

    try {
        const farmer = await Farmer.findOne({
            where: { farmer_id },
        });

        if (!farmer) {
            return sendAppError(extras, 'Farmer not found', STATUS_CODE.NOT_FOUND);
        }

        if (mobile) {
            const findFarmer = await Farmer.findOne({
                where: {
                    mobile,
                    farmer_id: { [Op.not]: farmer_id },
                },
                paranoid: false,
            });

            if (findFarmer) {
                return sendAppError(extras, "Mobile number already registered", STATUS_CODE.BAD_REQUEST);
            }
        }

        await farmer.update({
            fullname,
            mobile,
            district_id,
            taluk_id,
            village_name,
            join_date,
            address,
            location_link,
            descp_box,
            updated_by: user_id,
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(farmer, { message: 'Farmer updated successfully', status: STATUS_CODE.OK });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const deleteById = routeHandler(async (req, res, extras) => {
    const { farmer_id } = req.params;

    try {
        const farmer = await Farmer.findOne({ where: { farmer_id } });
        if (!farmer) {
            return sendAppError(extras, 'Farmer not found', STATUS_CODE.NOT_FOUND);
        }

        await farmer.update({
            deleted_by: req.auth.user_id,
        }, { transaction: extras.transaction });

        await farmer.destroy({ transaction: extras.transaction });
        await extras.transaction.commit();
        return res.sendRes(null, { message: 'Farmer details deleted successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAllReport = routeHandler(async (req, res, extras) => {
    const { fullname, user_id } = req.auth;

    let findObj = findObject(fullname, user_id);
    try {
        const farmers = await Farmer.findAll({
            include: [
                {
                    model: Division,
                    as: 'district',
                    attributes: ['name'],
                },
                {
                    model: Division,
                    as: 'taluk',
                    attributes: ['name'],
                }, 
                {
                    model: Order,
                    as: 'orderDetails',
                    required: false,
                    attributes: ['order_id', 'order_no', 'total_amount'],
                }],
            where: findObj,
            ...req.paginate,
        });

        const modifiedFarmers = farmers.map(farmer => {
            const totalOrderDetails = farmer.orderDetails.length;
            const totalAmount = farmer.orderDetails.reduce((acc, order) => Number(acc) + Number(order.total_amount), 0);

            return {
                ...farmer.toJSON(),
                totalOrderDetails,
                totalAmount,
            };
        });

        return res.sendRes(modifiedFarmers, {
            message: 'Farmers loaded successfully',
            ...req.meta,
            total: await Farmer.count(),
            status: STATUS_CODE.OK,
        });

    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);


module.exports = {
    create,
    getAll,
    getById,
    updateById,
    deleteById,
    getAllReport
};
