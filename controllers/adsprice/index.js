const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { AdsPrice } = require("../../models"); // Removed HelpSupport

const create = routeHandler(async (req, res, extras, next) => {
  const { adspackagename, price, content, billingcycle, status } = req.body;

  console.log("Received data:", req.body);

  const { user_id } = req.auth;

  const paramNames = [
    "adspackagename",
    "price",
    "content",
    "billingcycle",
    "status",
  ];

  const { hasNull, missingParams } = isNull([
    adspackagename,
    price,
    content,
    billingcycle,
    status,
  ]);

  if (hasNull) {
    const missingParamNames = missingParams.map((index) => paramNames[index]);
    return sendAppError(
      extras,
      `${missingParamNames.join(", ")} ${
        missingParamNames.length > 1 ? "are" : "is"
      } required`,
      STATUS_CODE.BAD_REQUEST
    );
  }

  try {
    // Check if package name already exists
    const existingPackage = await AdsPrice.findOne({
      where: { adspackagename },
    });

    if (existingPackage) {
      return sendAppError(
        extras,
        "Ads Package Name already exists",
        STATUS_CODE.BAD_REQUEST
      );
    }

    // Helper function to calculate expiry days (simplified)
    function calculateExpiryDays(billingcycle) {
      switch (billingcycle) {
        case "monthly":
          return 30;
        case "quarterly":
          return 90;
        case "yearly":
          return 365;
        case "one_time":
          return 36500; // 100 years
        default:
          return 30;
      }
    }

    // Helper function to calculate max ads
    function calculateMaxAds(billingcycle) {
      switch (billingcycle) {
        case "monthly":
          return 30;
        case "quarterly":
          return 90;
        case "yearly":
          return 365;
        case "one_time":
          return 999; // High number for one-time
        default:
          return 30;
      }
    }

    // Create the AdsPrice record
    const data = await AdsPrice.create({
      adspackagename,
      price,
      content,
      billingcycle,
      status,
      expiry_day: calculateExpiryDays(billingcycle),
      max_ads: calculateMaxAds(billingcycle),
      created_by: user_id, // Use user_id from req.auth
    });

    console.log("Created successfully:", data);

    return res.sendRes(data, {
      message: "Ads Price created successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    console.error("Create error:", error);
    return sendAppError(
      extras,
      error.message || SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const getAll = routeHandler(async (req, res, extras) => {
  try {
    const data = await AdsPrice.findAll({
      // Changed from HelpSupport to AdsPrice
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Ads Prices loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await AdsPrice.count(), // Changed to AdsPrice
    });
  } catch (error) {
    console.error("Get all error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const getById = routeHandler(async (req, res, extras) => {
  const { adsprice_id } = req.params; 

  try {
    const adsPrice = await AdsPrice.findOne({
      // Changed from HelpSupport to AdsPrice
      where: { adsprice_id },
    });

    if (!adsPrice) {
      return sendAppError(extras, "Ads Price not found", STATUS_CODE.NOT_FOUND);
    }

    return res.sendRes(adsPrice, {
      message: "Ads Price loaded successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    console.error("Get by ID error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
  const { adsprice_id } = req.params;
  const { user_id } = req.auth;
  const { adspackagename, price, content, billingcycle, status } = req.body;

  try {
    const data = await AdsPrice.findOne({
      where: { adsprice_id },
    });

    if (!data) {
      return sendAppError(extras, "Ads Price not found", STATUS_CODE.NOT_FOUND);
    }

    if (adspackagename && adspackagename !== data.adspackagename) {
      const existingPackage = await AdsPrice.findOne({
        where: {
          adspackagename,
          adsprice_id: { [Op.ne]: adsprice_id },
        },
      });

      if (existingPackage) {
        return sendAppError(
          extras,
          "Ads Package Name already exists",
          STATUS_CODE.BAD_REQUEST
        );
      }
    }

    let updateData = {
      adspackagename,
      price,
      content,
      billingcycle,
      status, 
      updated_by: user_id,
    };

    if (billingcycle && billingcycle !== data.billingcycle) {
      // Helper functions (same as create)
      function calculateExpiryDays(billingcycle) {
        switch (billingcycle) {
          case "monthly":
            return 30;
          case "quarterly":
            return 90;
          case "yearly":
            return 365;
          case "one_time":
            return 36500;
          default:
            return 30;
        }
      }

      function calculateMaxAds(billingcycle) {
        switch (billingcycle) {
          case "monthly":
            return 30;
          case "quarterly":
            return 90;
          case "yearly":
            return 365;
          case "one_time":
            return 999;
          default:
            return 30;
        }
      }

      updateData.expiry_day = calculateExpiryDays(billingcycle);
      updateData.max_ads = calculateMaxAds(billingcycle);
    }

    await data.update(updateData);

    return res.sendRes(data, {
      message: "Ads Price updated successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    console.error("Update error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const deleteById = routeHandler(async (req, res, extras) => {
  const { adsprice_id } = req.params; // Changed from helpsupport_id to adsprice_id
  const { user_id } = req.auth;

  try {
    const adsPrice = await AdsPrice.findOne({
      // Changed from HelpSupport to AdsPrice
      where: { adsprice_id },
    });

    if (!adsPrice) {
      return sendAppError(extras, "Ads Price not found", STATUS_CODE.NOT_FOUND);
    }

    await adsPrice.update({
      deleted_by: user_id,
    });

    await adsPrice.destroy();

    return res.sendRes(null, {
      message: "Ads Price deleted successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    console.error("Delete error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

// Remove getAllReport function if not needed for AdsPrice

module.exports = {
  create,
  getAll,
  getById,
  updateById,
  deleteById,
};
