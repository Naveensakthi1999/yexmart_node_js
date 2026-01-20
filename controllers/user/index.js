const { User, Credintial, Asset, Order } = require("../../models");
const { NO_PARAMS, SERVER_ERROR } = require("../../utils/errorMessage");
const { STATUS_CODE } = require("../../utils/utility");
const routeHandler = require("../../utils/routeHandler");
const { isNull } = require("../../utils/validation");
const { sendAppError } = require("../../utils/appError");
const { Op, fn, col } = require("sequelize");

const create = routeHandler(async (req, res, extras, next) => {
  const { fullname, mobile, email, password, password_confirm } =
    req.body;

  const { file } = req;
  const { user_id } = req.auth;

  const paramNames = [
    "Full Name",
    "Email",
    "Mobile Number",
    "User Name",
    "Password",
    "Confirm Password",
  ];
  const { hasNull, missingParams } = isNull([
    fullname,
    email,
    mobile,
    password,
    password_confirm,
  ]);
  if (hasNull) {
    const missingParamNames = missingParams.map((index) => paramNames[index]);
    return sendAppError(
      extras,
      `${missingParamNames.join(", ")} ${missingParamNames.length > 1 ? "are" : "is"
      } required`,
      STATUS_CODE.BAD_REQUEST
    );
  }

  if (password.length < 8) {
    return sendAppError(
      extras,
      "Please choose a longer password",
      STATUS_CODE.BAD_REQUEST
    );
  }

  if (password !== password_confirm) {
    return sendAppError(
      extras,
      "Passwords didn't match",
      STATUS_CODE.BAD_REQUEST
    );
  }

  try {
    const findUser = await User.findOne({
      where: {
        [Op.or]: [{ mobile }, { "$credintial.username$": fullname }],
      },
      include: [
        {
          model: Credintial,
          as: "credintial",
        },
      ],
      paranoid: false,
    });

    if (findUser?.mobile === mobile) {
      return sendAppError(
        extras,
        "Mobile number already registered",
        STATUS_CODE.BAD_REQUEST
      );
    }
    if (findUser?.credintial?.username === fullname) {
      return sendAppError(
        extras,
        "Username already registered",
        STATUS_CODE.BAD_REQUEST
      );
    }

    const user = await User.create(
      {
        fullname,
        email,
        mobile,
        status: true,
        created_by: user_id,
      }
      //   { transaction: extras.transaction }
    );

    await Credintial.create(
      {
        username: fullname,
        password: password,
        user_id: user.user_id,
      }
      //   { transaction: extras.transaction }
    );

    if (file) {
      await Asset.create(
        {
          type: "user_image",
          owner_id: user.user_id,
          name: file.originalname,
          data: file.buffer,
          mimetype: file.mimetype,
          created_by: user.user_id,
        }
        // { transaction: extras.transaction }
      );
    }

    await extras.transaction.commit();
    return res.sendRes(user, {
      message: "User created successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    await extras.transaction.rollback();
    return sendAppError(
      extras,
      SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const getAllStaff = routeHandler(async (req, res, extras) => {
  try {
    const { search, status } = req.query;
    const where = { role: { [Op.in]: [3, 4, 5] } };

    if (search) {
      where[Op.or] = [
        { fullname: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { mobile: { [Op.like]: `%${search}%` } }
      ];
    }

    if (status) {
      where.status = status === 'true';
    }

    const users = await User.findAll({
      where,
      //   include: [
      //     {
      //       model: Credintial,
      //       as: "credintial",
      //     },
      //   ],
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });
    // console.log(users);

    return res.sendRes(users, {
      message: "Staff loaded successfully",
      ...req.meta,
      total: await User.count({ where }),
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    if (extras.transaction) await extras.transaction.rollback();
    console.error("GetAllStaff Error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const getAll = routeHandler(async (req, res, extras) => {
  try {
    const { search, status } = req.query;
    // const where = { fullname: { [Op.ne]: "Admin" } };
    const where = {
      [Op.and]: [
        { role: { [Op.ne]: 4 } },
        { role: { [Op.ne]: 3 } },
        { role: { [Op.ne]: 5 } }
      ]
    };


    if (search) {
      where[Op.or] = [
        { fullname: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { mobile: { [Op.like]: `%${search}%` } }
      ];
    }

    if (status) {
      where.status = status === 'true';
    }

    const users = await User.findAll({
      where,
      //   include: [
      //     {
      //       model: Credintial,
      //       as: "credintial",
      //     },
      //   ],
      order: [["created_at", "DESC"]],
      ...req.paginate,
    });
    // console.log(users);

    return res.sendRes(users, {
      message: "Users loaded successfully",
      ...req.meta,
      total: await User.count({ where }),
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    if (extras.transaction) await extras.transaction.rollback();
    console.error("GetAllUsers Error:", error);
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
}, false);

const getById = routeHandler(async (req, res, extras) => {
  const { user_id } = req.params;

  try {
    const user = await User.findOne({
      where: { user_id },
      include: [
        {
          model: Credintial,
          as: "credintial",
          attributes: ["username"],
        },
        {
          model: Asset,
          as: "image",
        },
      ],
    });

    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    return res.sendRes(user, {
      message: "User loaded successfully",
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
  const { user_id } = req.params;
  const { fullname, email, mobile, status, ispremium, password } = req.body;
  const { file } = req;

  try {
    const user = await User.findOne({
      where: { user_id },
      include: [
        {
          model: Asset,
          as: "image",
        },
        {
          model: Credintial,
          as: "credintial",
        },
      ],
    });

    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    if (mobile || email) {
      const findUser = await User.findOne({
        where: {
          [Op.and]: [
            { user_id: { [Op.not]: user_id } },
            {
              [Op.or]: [
                ...(mobile ? [{ mobile }] : []),
                ...(email ? [{ email }] : [])
              ]
            }
          ]
        },
        paranoid: false,
      });

      if (findUser) {
        if (mobile && findUser.mobile === mobile) {
          return sendAppError(
            extras,
            "Mobile number already registered",
            STATUS_CODE.BAD_REQUEST
          );
        }
        if (email && findUser.email === email) {
          return sendAppError(
            extras,
            "Email already registered",
            STATUS_CODE.BAD_REQUEST
          );
        }
      }
    }

    await user.update(
      {
        fullname,
        email,
        mobile,
        status,
        ispremium,
      },
      { transaction: extras.transaction }
    );

    if (password && password.trim() !== "") {
      if (user.credintial) {
        await user.credintial.update(
          { password },
          { transaction: extras.transaction }
        );
      } else {
        await Credintial.create(
          {
            username: fullname || user.fullname,
            password,
            user_id,
          },
          { transaction: extras.transaction }
        );
      }
    }

    if (file) {
      if (user.image) {
        await user.image.update(
          {
            name: file.originalname,
            data: file.buffer,
            mimetype: file.mimetype,
            updated_by: user_id,
          },
          { transaction: extras.transaction }
        );
      } else {
        await Asset.create(
          {
            type: "user_image",
            owner_id: user_id,
            name: file.originalname,
            data: file.buffer,
            mimetype: file.mimetype,
            created_by: user_id,
          },
          { transaction: extras.transaction }
        );
      }
    }

    // routeHandler handles commit
    return res.sendRes(user, {
      message: "User updated successfully",
      status: STATUS_CODE.OK,
    });
  } catch (error) {
    // routeHandler handles rollback
    // if (extras.transaction) await extras.transaction.rollback(); 
    return sendAppError(
      extras,
      error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const updateRole = routeHandler(async (req, res, extras) => {
  const { user_id } = req.params;
  const { role } = req.body;

  if (!role || ![1, 2, 3, 4, 5].includes(parseInt(role))) {
    return sendAppError(extras, "Invalid role provided", STATUS_CODE.BAD_REQUEST);
  }

  try {
    const user = await User.findOne({ where: { user_id } });
    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    await user.update({ role }, { transaction: extras.transaction });
    // routeHandler handles commit

    return res.sendRes(user, {
      message: "User role updated successfully",
      status: STATUS_CODE.OK
    });
  } catch (error) {
    // routeHandler handles rollback
    // await extras.transaction.rollback();
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
});

const statusById = routeHandler(async (req, res, extras) => {
  const { user_id } = req.params;

  try {
    const user = await User.findOne({ where: { user_id } });
    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    await user.update(
      {
        status: !user?.status,
      }
      //   { transaction: extras.transaction }
    );

    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "User account deactivated successfully",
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
  const { user_id } = req.params;

  try {
    const user = await User.findOne({ where: { user_id } });
    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    await user.update(
      {
        deleted_by: req.auth.user_id,
      }
      //   { transaction: extras.transaction }
    );

    await user.destroy();
    await extras.transaction.commit();
    return res.sendRes(null, {
      message: "User account deleted successfully",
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
  try {
    const users = await User.findAll({
      include: [
        {
          model: Order,
          as: "orderDetails",
          required: false,
          attributes: ["order_id", "order_no", "total_amount"],
        },
      ],
      ...req.paginate,
    });

    const modifiedUsers = users.map((user) => {
      const totalOrderDetails = user.orderDetails.length;
      const totalAmount = user.orderDetails.reduce(
        (acc, order) => acc + order.total_amount,
        0
      );

      return {
        ...user.toJSON(),
        totalOrderDetails,
        totalAmount,
      };
    });

    return res.sendRes(modifiedUsers, {
      message: "Users loaded successfully",
      ...req.meta,
      total: await User.count(),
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

const changePassword = routeHandler(async (req, res, extras) => {
  const { user_id } = req.params;
  const { username, password, password_confirm } = req.body;

  const paramNames = [
    "Full Name",
    "Mobile Number",
    "User Name",
    "Password",
    "Confirm Password",
  ];
  const { hasNull, missingParams } = isNull([
    fullname,
    mobile,
    username,
    password,
    password_confirm,
  ]);
  if (hasNull) {
    const missingParamNames = missingParams.map((index) => paramNames[index]);
    return sendAppError(
      extras,
      `${missingParamNames.join(", ")} ${missingParamNames.length > 1 ? "are" : "is"
      } required`,
      STATUS_CODE.BAD_REQUEST
    );
  }
  try {
    const findUser = await User.findOne({
      where: {
        "$credintial.username$": username,
        user_id: {
          [Op.not]: user_id,
        },
      },
      include: [
        {
          model: Credintial,
          as: "credintial",
        },
      ],
    });
    if (findUser) {
      return sendAppError(
        extras,
        "Username already exist",
        STATUS_CODE.NOT_FOUND
      );
    }

    const user = await User.findOne({
      where: {
        user_id: user_id,
      },
      include: [
        {
          model: Credintial,
          as: "credintial",
        },
      ],
    });
    if (!user) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    if (password.length < 8) {
      return sendAppError(
        extras,
        "Please choose a longer password",
        STATUS_CODE.BAD_REQUEST
      );
    }

    if (password != password_confirm) {
      return sendAppError(
        extras,
        "Passwords did't match",
        STATUS_CODE.BAD_REQUEST
      );
    }

    await user.credintial.update(
      {
        username,
        password,
      }
      //   { transaction: extras.transaction }
    );

    await extras.transaction.commit();
    return res.sendRes(user, {
      message: "Credintials changed successfully",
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

const getuserId = routeHandler(async (req, res, extras) => {
  try {
    const users = await User.count({ paranoid: false });

    return res.sendRes(users, {
      message: "Users loaded successfully",
      ...req.meta,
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

const createStaff = routeHandler(async (req, res, extras) => {
  const { fullname, mobile, email, status, password, role } = req.body;
  const { user_id } = req.auth;

  // Validation similar to create logic
  if (!password) {
    return sendAppError(extras, "Password is required", STATUS_CODE.BAD_REQUEST);
  }

  // ... (simplified validation for brevity, reuse logic ideally)

  try {
    // Check existence
    const findUser = await User.findOne({
      where: {
        [Op.or]: [{ mobile }, { "$credintial.username$": fullname }],
      },
      include: [{ model: Credintial, as: "credintial" }],
      paranoid: false,
    });

    if (findUser) {
      return sendAppError(extras, "User already exists", STATUS_CODE.BAD_REQUEST);
    }

    if (findUser?.mobile == mobile) {
      return sendAppError(
        extras,
        "Mobile number already registered",
        STATUS_CODE.BAD_REQUEST
      );
    }

    const user = await User.create({
      fullname,
      mobile,
      email,
      status,
      created_by: user_id,
      role: role || 3
    });

    await Credintial.create({
      username: fullname,
      password: password,
      user_id: user.user_id,
    });

    await extras.transaction.commit();

    return res.sendRes(user, {
      message: "Staff created successfully",
      status: STATUS_CODE.OK
    });

  } catch (error) {
    await extras.transaction.rollback();
    return sendAppError(extras, error.message, STATUS_CODE.INTERNAL_SERVER_ERROR);
  }
});

module.exports = {
  create,
  getAllStaff,
  getAll,
  getById,
  updateById,
  deleteById,
  statusById,
  getAllReport,
  changePassword,
  getuserId,
  updateRole,
  createStaff
};
