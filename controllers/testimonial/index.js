const { SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op } = require("sequelize");
const { Testimonial, Asset } = require("../../models");

const create = routeHandler(async (req, res, extras, next) => {
  console.log(req.body);

  const { clientname, clientprofession, testimonialcontent, rating, status } =
    req.body;

  // const clientimage = req.file ? req.file.filename : null;
  const { file } = req;

  const { user_id } = req.auth;

  const paramNames = [
    "clientname",
    "clientprofession",
    "testimonialcontent",
    "rating",
    "status",
  ];

  const { hasNull, missingParams } = isNull([
    clientname,
    clientprofession,
    testimonialcontent,
    rating,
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

  console.log(clientname, clientprofession, testimonialcontent, rating, status);

  try {
    const data = await Testimonial.create(
      {
        clientname,
        clientprofession,
        testimonialcontent,
        rating,
        status,
        created_by: req.user?.id || user_id,
      }
      // { transaction: extras.transaction }
    );
    console.log("✅ Testimonial created with ID:", data.testimonial_id);

    if (file) {
      await Asset.create(
        {
          type: "clientimage",
          owner_id: data.testimonial_id,
          name: file.originalname,
          data: file.buffer,
          mimetype: file.mimetype,
          created_by: user_id,
        },
        // { transaction: extras.transaction }
      );
    }
    // console.log(file);

    // await extras.transaction.commit();
    return res.sendRes(data, {
      message: "Testimonial created successfully",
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
    const data = await Testimonial.findAll({
      order: [["created_at", "DESC"]],
      include: [
        {
          model: Asset,
          as: "image",
        },
      ],
      ...req.paginate,
    });

    return res.sendRes(data, {
      message: "Testimonial loaded successfully",
      ...req.meta,
      status: STATUS_CODE.OK,
      total: await Testimonial.count(),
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
  const { testimonial_id } = req.params;

  try {
    const testimonial = await Testimonial.findOne({
      where: { testimonial_id },
      include: [
        {
          model: Asset,
          as: "image",
        },
      ],
    });

    if (!testimonial) {
      return sendAppError(
        extras,
        "Testimonial not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    return res.sendRes(testimonial, {
      message: "Testimonial loaded successfully",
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

// const updateById = routeHandler(async (req, res, extras) => {
//   const { testimonial_id } = req.params;
//   const { user_id } = req.auth;
//   const { clientname, clientprofession, testimonialcontent, rating, status } =
//     req.body;

//   try {
//     // 1️⃣ Find the record
//     const data = await Testimonial.findOne({
//       where: { testimonial_id },
//     });

//     if (!data) {
//       return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
//     }

//     // 2️⃣ Check duplicate title (if title changed)
//     // if (title) {
//     //   const findTitle = await Testimonial.findOne({
//     //     where: {
//     //       title,
//     //       testimonial_id: {
//     //         [Op.not]: testimonial_id,
//     //       },
//     //     },
//     //     paranoid: false,
//     //   });

//     //   if (findTitle) {
//     //     return sendAppError(
//     //       extras,
//     //       "Title already exists",
//     //       STATUS_CODE.BAD_REQUEST
//     //     );
//     //   }
//     // }

//     // 3️⃣ Update the record
//     await data.update(
//       {
//         clientname,
//         clientprofession,
//         testimonialcontent,
//         rating,
//         status,
//         updated_by: user_id,
//       },
//       { transaction: extras.transaction }
//     );

//     await extras.transaction.commit();

//     return res.sendRes(data, {
//       message: "Updated successfully",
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
// });

const updateById = routeHandler(async (req, res, extras) => {
  const { testimonial_id } = req.params;
  const { user_id } = req.auth;
  const { clientname, clientprofession, testimonialcontent, rating, status } =
    req.body;

  // Get uploaded file if exists
  const { file } = req;

  try {
    // 1️⃣ Find the record
    const data = await Testimonial.findOne({
      where: { testimonial_id },
      include: [
        {
          model: Asset,
          as: "image",
        },
      ],
    });

    if (!data) {
      return sendAppError(extras, "Record not found", STATUS_CODE.NOT_FOUND);
    }

    // 2️⃣ Prepare update object
    const updateData = {
      clientname,
      clientprofession,
      testimonialcontent,
      rating,
      status,
      updated_by: user_id,
    };

    // 4️⃣ Update the record
    await data.update(updateData);

    if (file) {
      if (data.image) {
        await data.image.update(
          {
            name: file.originalname,
            data: file.buffer,
            mimetype: file.mimetype,
            updated_by: user_id,
          },
          // { transaction: extras.transaction }
        );
      } else {
        await Asset.create(
          {
            type: "clientimage",
            owner_id: testimonial_id,
            name: file.originalname,
            data: file.buffer,
            mimetype: file.mimetype,
            created_by: user_id,
          },
          // { transaction: extras.transaction }
        );
      }
    }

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
  const { testimonial_id } = req.params;

  try {
    const testimonial = await Testimonial.findOne({
      where: { testimonial_id },
    });
    if (!testimonial) {
      return sendAppError(
        extras,
        "Testimonial not found",
        STATUS_CODE.NOT_FOUND
      );
    }

    await testimonial.update(
      {
        deleted_by: req.auth.user_id,
      },
      // { transaction: extras.transaction }
    );

    await testimonial.destroy();
    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "Testimonial deleted successfully",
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
      message: "Testimonial loaded successfully",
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
