const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { HelpSupport } = require("../../models");

const create = routeHandler(async (req, res, extras, next) => {
  const { title, email, content, contenttype, mobile, supporthours, status } =
    req.body;

  console.log(title, email, content, contenttype, mobile, supporthours, status);

  const { user_id } = req.auth;

  const paramNames = [
    "title",
    "email",
    "content",
    "contenttype",
    "mobile",
    "supporthours",
    "status",
  ];

  const { hasNull, missingParams } = isNull([
    title,
    email,
    content,
    contenttype,
    mobile,
    supporthours,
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
    const existingContentType = await HelpSupport.findOne({
      where: { contenttype },
    });

    if (existingContentType) {
      return sendAppError(
        extras,
        "Help Support already exists",
        STATUS_CODE.BAD_REQUEST
      );
    }
    const existingTitle = await HelpSupport.findOne({
      where: { title },
    });

    if (existingTitle) {
      return sendAppError(
        extras,
        "Help Support already exists",
        STATUS_CODE.BAD_REQUEST
      );
    }

    const data = await HelpSupport.create(
      {
        title,
        email,
        content,
        contenttype,
        mobile,
        supporthours,
        status,
        created_by: req.user?.id || user_id,
      },
      // { transaction: extras.transaction }
    );

    return res.sendRes(data, {
      message: "Help Support created successfully",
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
    const data = await HelpSupport.findAll({
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Help Support loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await HelpSupport.count(),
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

  const { helpsupport_id } = req.params;

  try {
    const helpsupport = await HelpSupport.findOne({
      where: { helpsupport_id },
    });

    if (!helpsupport) {
      return sendAppError(extras, "Help Support not found", STATUS_CODE.NOT_FOUND);
    }

    return res.sendRes(helpsupport, {
      message: "Help Support loaded successfully",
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
  const { helpsupport_id } = req.params;
  const { user_id } = req.auth;
  const { title, email, content, contenttype, mobile, supporthours, status } =
    req.body;

  try {
     
    const data = await HelpSupport.findOne({
      where: { helpsupport_id },
    });

    if (!data) {
      return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
    }
 
    if (title) {
      const findTitle = await HelpSupport.findOne({
        where: {
          title,
          helpsupport_id: {
            [Op.not]: helpsupport_id,
          },
        },
        paranoid: false,
      });

      if (findTitle) {
        return sendAppError(
          extras,
          "Title already exists",
          STATUS_CODE.BAD_REQUEST
        );
      }
    }

 
    await data.update(
      {
        title,
        email,
        content,
        contenttype,
        mobile,
        supporthours,
        status,
        updated_by: user_id,
      },
      // { transaction: extras.transaction }
    );

    // await extras.transaction.commit();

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
  const { helpsupport_id } = req.params;

  try {
    const helpsupport = await HelpSupport.findOne({
      where: { helpsupport_id },
    });
    if (!helpsupport) {
      return sendAppError(
        extras,
        "Help Support not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    await helpsupport.update(
      {
        deleted_by: req.auth.user_id,
      },
      // { transaction: extras.transaction }
    );

    await helpsupport.destroy();
    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "Product details deleted successfully",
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

const getAllReport = routeHandler(async (req, res, extras) => {
  const { fullname, user_id } = req.auth;

  const findObj = findObject(fullname, user_id);
  try {
    const products = await Product.findAll({
      include: [
        {
          model: OrderDetails,
          as: "orderDetails",
          required: false,
          attributes: ["order_detail_id", "order_id"],
          include: [
            {
              model: Order,
              as: "order",
              where: findObj,
              required: false,
              attributes: [],
            },
          ],
        },
      ],
      ...req.paginate,
    });

    const modifiedProducts = products.map((product) => {
      const totalOrderDetails = product.orderDetails.length;
      return {
        ...product.toJSON(),
        totalOrderDetails,
      };
    });

    const total = await Product.count({
      include: [
        {
          model: OrderDetails,
          as: "orderDetails",
          required: false,
          attributes: [],
          include: [
            {
              model: Order,
              as: "order",
              where: findObj,
              required: false,
              attributes: [],
            },
          ],
        },
      ],
      distinct: true,
      col: "brand_id",
    });

    return res.sendRes(modifiedProducts, {
      message: "HelpSupport loaded successfully",
      ...req.meta,
      total,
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

function findObject(type, user_id) {
  const findObj = {};

  if (type !== "Admin") {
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
};
