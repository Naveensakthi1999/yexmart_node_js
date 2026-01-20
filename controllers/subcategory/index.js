const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { SubCategory, Category } = require("../../models");

const create = routeHandler(async (req, res, extras, next) => {
  const { title, status, category_id } = req.body;
  console.log(title, status, category_id);

  const { user_id } = req.auth;

  const paramNames = ["title", "status", "category_id "];
  const { hasNull, missingParams } = isNull([title, status]);
  if (hasNull) {
    const missingParamNames = missingParams.map((index) => paramNames[index]);
    if (!title || status === undefined) {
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
    const existingSubCategory = await SubCategory.findOne({
      where: { title },
    });

    if (existingSubCategory) {
      return sendAppError(
        extras,
        "SubCategory already exists",
        STATUS_CODE.BAD_REQUEST
      );
    }

    const data = await SubCategory.create(
      {
        title,
        status,
        category_id,
        created_by: req.user?.id || user_id,
      }
      // { transaction: extras.transaction }
    );

    return res.sendRes(data, {
      message: "SubCategory created successfully",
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
    const data = await SubCategory.findAll({
      order: [["created_at", "DESC"]],
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["category_id", "title", "status"],
        },
      ],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "SubCategory loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await SubCategory.count(),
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
  const { subcategory_id } = req.params;

  try {
    const subcategory = await SubCategory.findOne({
      where: { subcategory_id },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["category_id", "title", "status"],
        },
      ],
    });

    if (!subcategory) {
      return sendAppError(extras, "Product not found", STATUS_CODE.NOT_FOUND);
    }

    return res.sendRes(subcategory, {
      message: "SubCategory loaded successfully",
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
  const { subcategory_id } = req.params;
  const { user_id } = req.auth;
  const { title, status, category_id } = req.body;

  try {
 
    const data = await SubCategory.findOne({
      where: { subcategory_id },
    });

    if (!data) {
      return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
    }

    if (title) {
      const findTitle = await SubCategory.findOne({
        where: {
          title,
          subcategory_id: {
            [Op.not]: subcategory_id,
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
        status,
        category_id,
        updated_by: user_id,
      },
      { transaction: extras.transaction }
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
  const { subcategory_id } = req.params;

  try {
    const subcategory = await SubCategory.findOne({
      where: { subcategory_id },
    });
    if (!subcategory) {
      return sendAppError(
        extras,
        "SubCategory not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    await subcategory.update(
      {
        deleted_by: req.auth.user_id,
      },
      { transaction: extras.transaction }
    );

    await subcategory.destroy({ transaction: extras.transaction });
    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "SubCategory details deleted successfully",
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
      message: "Products loaded successfully",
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
