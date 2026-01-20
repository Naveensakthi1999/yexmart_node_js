const { NO_PARAMS, SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Division } = require("../../models");
const { Op, fn, col } = require("sequelize");

const create = routeHandler(async (req, res, extras) => {
    const {
        name,
        parent_id,
        type,
    } = req.body;

    const { user_id } = req.auth;

    const types = ["DISTRICT", "TALUK", "VILLAGE", "WARD"];

    const paramNames = ["Division name", "Division type"];
    const { hasNull, missingParams } = isNull([name, type]);

    if (hasNull || !types.includes(type)) {
        const missingParamNames = missingParams.map(index => paramNames[index]);
        if (!types.includes(type)) {
            return sendAppError(extras, `Invalid type '${type}'. Expected types are: ${types.join(', ')}`, STATUS_CODE.BAD_REQUEST);
        }
        return sendAppError(extras, `${missingParamNames.join(', ')} ${missingParamNames.length > 1 ? 'are' : 'is'} required`, STATUS_CODE.BAD_REQUEST);
    }
    try {
        if (type != "DISTRICT") {
            if (!parent_id) {
                return sendAppError(extras, NO_PARAMS, STATUS_CODE.BAD_REQUEST);
            }

            const findParentDivision = await Division.findOne({ where: { division_id: parent_id, type: types[types.indexOf(type) - 1] } });
            if (!findParentDivision) {
                return sendAppError(extras, 'Parent division not found', STATUS_CODE.NOT_FOUND);
            }
        }

        const division = await Division.create({
            name: name.replace(/ /g, "_").toUpperCase(),
            type: type.replace(/ /g, "_").toUpperCase(),
            parent_id: type == "DISTRICT" ? null : parent_id,
            created_by: user_id,
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(division, {
            message: 'Division saved successfully',
            status: STATUS_CODE.CREATED,
        });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const getAll = routeHandler(async (req, res, extras) => {
    const { type, q } = req.query;

    let findObj = findObject(type, q);

    try {
        const divisions = await Division.findAll({
            order: [['created_at', 'DESC'],],
            ...req.paginate,
            where: findObj,
        });
        return res.sendRes(divisions, {
            message: "Divisions loaded successfully",
            ...req.meta,
            total: await Division.count(),
            status: STATUS_CODE.OK,
        });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

function findObject(type, q) {
    const findObj = {};
    
    if (type) findObj.type = type;
    if (q) {
        findObj.name = {
            [Op.like]: `%${q}%`,
        };
    }

    return findObj;
}

const getAllDistrictsWithChildren = routeHandler(async (req, res, extras) => {
    try {
        const divisions = await Division.findAll({
            order: [['created_at', 'DESC'],],
            where: {
                type: "DISTRICT",
            },
            include: [
                {
                    model: Division,
                    as: "taluks",
                    include: [
                        {
                            model: Division,
                            as: "villages",
                            include: [
                                {
                                    model: Division,
                                    as: "wards",
                                }
                            ],
                        }
                    ],
                }
            ],
            ...req.paginate,
        });
        return res.sendRes(divisions, {
            message: "Divisions loaded successfully",
            ...req.meta,
            total: await Division.count(),
            status: STATUS_CODE.OK,
        });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const getById = routeHandler(async (req, res, extras) => {
    const { division_id } = req.params;
    try {
        const division = await Division.findOne({ where: { division_id } });

        if (!division) {
            return sendAppError(extras, 'Division not found', STATUS_CODE.NOT_FOUND);
        }
        return res.sendRes(division, { message: 'Division loaded successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const getParentById = routeHandler(async (req, res, extras) => {
    const { division_id } = req.params;
    try {
        const division = await Division.findOne({
            where: { division_id },
            include: [
                {
                    model: Division,
                    as: 'village',
                    include: [
                        {
                            model: Division,
                            as: 'taluk',
                            include: [
                                {
                                    model: Division,
                                    as: 'district',
                                },
                            ],
                        },
                    ],
                },
                {
                    model: Division,
                    as: 'taluk',
                    include: [
                        {
                            model: Division,
                            as: 'district',
                        },
                    ],
                },
                {
                    model: Division,
                    as: 'district',
                },
            ],
        });

        if (!division) {
            return sendAppError(extras, 'Division not found', STATUS_CODE.NOT_FOUND);
        }
        return res.sendRes(division, { message: 'Division loaded successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
    const { division_id } = req.params;
    const { user_id } = req.auth;

    const {
        name,
    } = req.body;

    const paramNames = ["Division name"];
    const { hasNull, missingParams } = isNull([name]);

    if (hasNull) {
        const missingParamNames = missingParams.map(index => paramNames[index]);
        return sendAppError(extras, `${missingParamNames.join(', ')} ${missingParamNames.length > 1 ? 'are' : 'is'} required`, STATUS_CODE.BAD_REQUEST);
    }
    try {
        const division = await Division.findOne({
            where: { division_id },
        });
        if (!division) {
            return sendAppError(extras, 'Division not found', STATUS_CODE.NOT_FOUND);
        }

        await division.update({
            name: name.replace(/ /g, "_").toUpperCase(),
            updated_by: user_id,
        }, { transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(division, { message: 'Division updated successfully', status: STATUS_CODE.OK, });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

const deleteById = routeHandler(async (req, res, extras) => {
    const { division_id } = req.params;
    const { user_id } = req.auth;
    try {
        const division = await Division.findOne({ where: { division_id } });

        if (!division) {
            return sendAppError(extras, 'Division not found', STATUS_CODE.NOT_FOUND);
        }

        await division.update({
            deleted_by: user_id,
        }, { transaction: extras.transaction });

        await division.destroy({ transaction: extras.transaction });

        await extras.transaction.commit();
        return res.sendRes(null, { message: 'Division deleted successfully', status: STATUS_CODE.OK });
    } catch (error) {
        await extras.transaction.rollback();
        return sendAppError(extras, SERVER_ERROR, STATUS_CODE.INTERNAL_SERVER_ERROR);
    }
});

module.exports = {
    create,
    getAll,
    getAllDistrictsWithChildren,
    getById,
    getParentById,
    updateById,
    deleteById,
};
