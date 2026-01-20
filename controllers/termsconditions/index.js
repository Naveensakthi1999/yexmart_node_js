const { TermsConditions } = require("../../models");
const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");

const create = routeHandler(async (req, res, extras, next) => {
  console.log(req.body);

  const { content, status } = req.body;

  const { user_id } = req.auth;

  const paramNames = ["Content", "Status"];
  const { hasNull, missingParams } = isNull([content, status]);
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
    // const count = await Model.count();

    // if (count >= 1) {
    //   return sendAppError(
    //     extras,
    //     "Only one record allowed. Update or Delete the existing one.",
    //     STATUS_CODE.INTERNAL_SERVER_ERROR
    //   );
    // }

    const data = await TermsConditions.create(
      {
        content,
        status,
        created_by: req.user?.id || user_id,
      },
      // { transaction: extras.transaction }
    );

    return res.sendRes(data, {
      message: "Terms & Conditions created successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    return sendAppError(
      extras,
      SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const getAll = routeHandler(async (req, res, extras) => {
  try {
    const data = await TermsConditions.findAll({
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Terms & Conditions loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await TermsConditions.count(),
    });
  } catch (error) {
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const getById = routeHandler(async (req, res, extras) => {
  const { termsconditions_id } = req.params;

  try {
    const termsconditions = await TermsConditions.findOne({
      where: { termsconditions_id },
    });

    if (!termsconditions) {
      return sendAppError(
        extras,
        "Terms & Conditions not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    return res.sendRes(termsconditions, {
      message: "Terms & Conditions loaded successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    await extras.transaction.rollback();
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const updateById = routeHandler(async (req, res, extras) => {
  const { termsconditions_id } = req.params;
  const { user_id } = req.auth;
  const { content, status } = req.body;

  try {
    // 1️⃣ Find the record
    const data = await TermsConditions.findOne({
      where: { termsconditions_id },
    });

    if (!data) {
      return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
    }

    // 3️⃣ Update the record
    await data.update(
      {
        content,
        status,
        updated_by: user_id,
      }
      //   { transaction: extras.transaction }
    );

    await extras.transaction.commit();

    return res.sendRes(data, {
      message: "Updated successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    await extras.transaction.rollback();
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const deleteById = routeHandler(async (req, res, extras) => {
  const { termsconditions_id } = req.params;

  try {
    const termsconditions = await TermsConditions.findOne({
      where: { termsconditions_id },
    });
    if (!termsconditions) {
      return sendAppError(
        extras,
        "Terms & Conditions not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    await termsconditions.update(
      {
        deleted_by: req.auth.user_id,
      }
      //   { transaction: extras.transaction }
    );

    await termsconditions.destroy();
    // await extras.transaction.commit();
    return res.sendRes(null, {
      message: "Terms & Conditions details deleted successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    await extras.transaction.rollback();
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

// const getAllReport = routeHandler(async (req, res, extras) => {
//   const { fullname, user_id } = req.auth;

//   const findObj = findObject(fullname, user_id);

//   try {
//     const products = await Product.findAll({
//       include: [
//         {
//           model: OrderDetails,
//           as: "orderDetails",
//           required: false,
//           attributes: ["order_detail_id", "order_id"],
//           include: [
//             {
//               model: Order,
//               as: "order",
//               where: findObj,
//               required: false,
//               attributes: [],
//             },
//           ],
//         },
//       ],
//       ...req.paginate,
//     });

//     const modifiedProducts = products.map((product) => {
//       const totalOrderDetails = product.orderDetails.length;
//       return {
//         ...product.toJSON(),
//         totalOrderDetails,
//       };
//     });

//     const total = await Product.count({
//       include: [
//         {
//           model: OrderDetails,
//           as: "orderDetails",
//           required: false,
//           attributes: [],
//           include: [
//             {
//               model: Order,
//               as: "order",
//               where: findObj,
//               required: false,
//               attributes: [],
//             },
//           ],
//         },
//       ],
//       distinct: true,
//       col: "product_id",
//     });

//     return res.sendRes(modifiedProducts, {
//       message: "Products loaded successfully",
//       ...req.meta,
//       total,
//       status: STATUS_CODE.OK,
//     });
//   } catch (error) {
//     await extras.transaction.rollback();
//     return sendAppError(
//       extras,
//       error.message,
//       STATUS_CODE.INTERNAL_SERVER_ERROR
//     );
//   }
// }, false);

// function findObject(type, user_id) {
//   const findObj = {};

//   if (type !== "Admin") {
//     findObj.user_id = user_id;
//   }

// return findObj;
// }

module.exports = {
  create,
  getAll,
  getById,
  updateById,
  deleteById,
  // getAllReport,
};
