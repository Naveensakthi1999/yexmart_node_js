const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { Ads, Category, Asset } = require("../../models");

// Create Ad (User)
const create = routeHandler(async (req, res, extras) => {
  const { adsname, email, price, mobile, description, category_id, expiry_date, user_no } = req.body;
  const { user_id } = req.auth;

  const { hasNull, missingParams } = isNull({ adsname, email, price, mobile });

  if (hasNull) {
    const missingParamNames = missingParams.join(", ");
    return sendAppError(extras, `${missingParamNames} are required`, STATUS_CODE.BAD_REQUEST);
  }

  try {
    const data = await Ads.create({
      adsname,
      email,
      price,
      mobile,
      description,
      category_id,
      expiry_date,
      user_no,
      status: 'pending', // Default status
      created_by: user_id,
    }, { transaction: extras.transaction });

    return res.sendRes(data, {
      message: "Ad submitted successfully for approval",
      status: STATUS_CODE.CREATED,
    });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
});

// Get All Ads (Admin) - With filters
const getAll = routeHandler(async (req, res, extras) => {
  try {
    const { status, search } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.adsname = { [Op.like]: `%${search}%` };
    }

    const data = await Ads.findAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Asset, as: 'image' } // Assuming image is handled separately or linked
      ],
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Ads loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await Ads.count({ where }),
    });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
}, false);

// Update Status (Admin) - Approve/Reject
const updateStatus = routeHandler(async (req, res, extras) => {
  const { ads_id } = req.params;
  const { status, rejection_reason } = req.body;
  const { user_id } = req.auth;

  if (!['active', 'rejected', 'pending'].includes(status)) {
    return sendAppError(extras, "Invalid status", STATUS_CODE.BAD_REQUEST);
  }

  try {
    const ad = await Ads.findOne({ where: { ads_id } });

    if (!ad) {
      return sendAppError(extras, "Ad not found", STATUS_CODE.NOT_FOUND);
    }

    await ad.update({
      status,
      rejection_reason: status === 'rejected' ? rejection_reason : null,
      updated_by: user_id
    }, { transaction: extras.transaction });

    return res.sendRes(ad, {
      message: `Ad ${status} successfully`,
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
});

// Public Search - Only Active Ads
const getSearch = routeHandler(async (req, res, extras) => {
  try {
    const { search, category_id } = req.query;
    const where = { status: 'active' }; // Only active ads

    if (search) {
      where.adsname = { [Op.like]: `%${search}%` };
    }

    if (category_id) {
      where.category_id = category_id;
    }

    const data = await Ads.findAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Asset, as: 'image' }
      ],
      order: [["created_at", "DESC"]], // Or prioritized logic if needed
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Ads loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await Ads.count({ where }),
    });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
}, false);

const getById = routeHandler(async (req, res, extras) => {
  const { ads_id } = req.params;
  try {
    const ad = await Ads.findOne({
      where: { ads_id },
      include: [
        { model: Category, as: 'category' },
        { model: Asset, as: 'image' }
      ]
    });
    if (!ad) return sendAppError(extras, "Ad not found", STATUS_CODE.NOT_FOUND);
    return res.sendRes(ad, { status: STATUS_CODE.OK });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
}, false);

const deleteById = routeHandler(async (req, res, extras) => {
  const { ads_id } = req.params;
  try {
    const ad = await Ads.findByPk(ads_id);
    if (!ad) return sendAppError(extras, "Ad not found", STATUS_CODE.NOT_FOUND);

    await ad.destroy({ transaction: extras.transaction });
    return res.sendRes(null, { message: "Ad deleted", status: STATUS_CODE.OK });
  } catch (error) {
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
});

module.exports = {
  create,
  getAll,
  updateStatus,
  getSearch,
  getById,
  deleteById
};
