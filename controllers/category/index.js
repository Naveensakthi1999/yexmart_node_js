const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { Category } = require("../../models");

const create = routeHandler(async (req, res, extras, next) => {
  const { title, status } = req.body;
  console.log(title, status);

  const { user_id } = req.auth;

  const paramNames = ["title", "status"];
  const { hasNull, missingParams } = isNull([title, status]);
  if (hasNull) {
    const missingParamNames = missingParams.map((index) => paramNames[index]);
    if (!title || status ) {
      return res.status(400).json({ message: "All fields are required" });
    }
    return sendAppError(
      extras,
      `${missingParamNames.join(", ")} ${
        missingParamNames.length > 1 ? "are" : "is"
      } required`,
      STATUS_CODE.BAD_REQUEST
    );
  }
  try {
    
    const existingCategory = await Category.findOne({
      where: { title },
    });

    if (existingCategory) {
      return sendAppError(
        extras,
        "Category already exists",
        STATUS_CODE.BAD_REQUEST
      );
    }

    const data = await Category.create(
      {
        title,
        status,
        created_by: req.user?.id || user_id,
      }
      // { transaction: extras.transaction }
    );

    return res.sendRes(data, {
      message: "Category created successfully",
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
    const data = await Category.findAll({
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Category loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await Category.count(),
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
  const { category_id } = req.params;

  try {
    const category = await Category.findOne({
      where: { category_id },
    });

    if (!category) {
      return sendAppError(extras, "Category not found", STATUS_CODE.NOT_FOUND);
    }

    return res.sendRes(category, {
      message: "Category loaded successfully",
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
  const { category_id } = req.params;
  const { user_id } = req.auth;
  const { title, status } = req.body;

  try {
    // 1️⃣ Find the record
    const data = await Category.findOne({
      where: { category_id },
    });

    if (!data) {
      return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
    }

    // 2️⃣ Check duplicate title (if title changed)
    if (title) {
      const findTitle = await Category.findOne({
        where: {
          title,
          category_id: {
            [Op.not]: category_id,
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

    // 3️⃣ Update the record
    await data.update(
      {
        title,
        status,
        updated_by: user_id,
      },
      // { transaction: extras.transaction }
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
  const { category_id } = req.params;

  try {
    const category = await Category.findOne({ where: { category_id } });
    if (!category) {
      return sendAppError(extras, "Category not found", STATUS_CODE.NOT_FOUND);
    }

    await category.update(
      {
        deleted_by: req.auth.user_id,
      },
      // { transaction: extras.transaction }
    );

    await category.destroy();
    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "Category details deleted successfully",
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
    const products = await SubCategory.findAll({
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
      col: "product_id",
    });

    return res.sendRes(modifiedProducts, {
      message: "SubCategory loaded successfully",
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
