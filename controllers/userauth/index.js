const { Op } = require("sequelize");
const { sendAppError } = require("../../utils/appError");
const { User, Credintial, Asset } = require("../../models"); // Added Asset
const routeHandler = require("../../utils/routeHandler");
const { STATUS_CODE, generateAccessToken } = require("../../utils/utility");
const { isNull } = require("../../utils/validation");
const { SERVER_ERROR } = require("../../utils/errorMessage");
const bcrypt = require("bcrypt");

const login = routeHandler(async (req, res, extras) => {
  const { user, password, is_reminder } = req.body;

  const paramNames = ["User", "Password"];
  const { hasNull, missingParams } = isNull([user, password]);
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
    // First, let's debug what we're finding
    console.log("Looking for user with:", user);

    const findUser = await User.findOne({
      where: {
        [Op.or]: [{ email: user }, { mobile: user }],
      },
      include: [
        {
          model: Credintial,
          as: "credintial",
        },
      ],
      paranoid: false,
    });

    console.log(
      "Found user:",
      findUser ? JSON.stringify(findUser, null, 2) : "No user found"
    );

    if (!findUser) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    if (findUser.deletedAt || findUser.status === false) {
      return sendAppError(extras, "User account deactivated", STATUS_CODE.GONE);
    }

    // Debug credential
    console.log("User credential: ", findUser.credintial);
    console.log(
      "Credential fields:",
      findUser.credintial
        ? Object.keys(findUser.credintial.dataValues)
        : "No credential"
    );

    // Check if credential exists and has password field
    if (!findUser.credintial) {
      console.log("No credential association found");
      // Try to find credential separately
      const credential = await Credintial.findOne({
        where: { user_id: findUser.user_id },
      });
      console.log("Separate credential lookup:", credential);

      if (!credential) {
        return sendAppError(
          extras,
          "No credential found for user",
          STATUS_CODE.BAD_REQUEST
        );
      }

      const passwordMatch = await bcrypt.compare(
        password,
        credential.password_hash
      );
      if (!passwordMatch) {
        return sendAppError(
          extras,
          "Incorrect Password",
          STATUS_CODE.BAD_REQUEST
        );
      }

      // Continue with token generation...
    } else {
      const credential = await Credintial.findOne({
        where: { user_id: findUser.user_id },
      });

      console.log("Password field to compare:", credential.password_hash);

      const passwordMatch = await bcrypt.compare(password, credential.password_hash);

      if (!passwordMatch) {
        return sendAppError(
          extras,
          "Incorrect Password",
          STATUS_CODE.BAD_REQUEST
        );
      }
    }

    const access_token = generateAccessToken(
      {
        user_id: findUser.user_id,
      },
      is_reminder
    );

    // Create user response object without sensitive data
    const userResponse = {
      user_id: findUser.user_id,
      fullname: findUser.fullname,
      email: findUser.email,
      mobile: findUser.mobile,
      role: findUser.role,
    };

    return res.sendRes(
      { user: userResponse, access_token },
      {
        message: "Login success",
        status: STATUS_CODE.OK,
      }
    );
  } catch (error) {
    console.error("Login error details:", error);
    console.error("Error stack:", error.stack);
    return sendAppError(
      extras,
      SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

// const register = routeHandler(async (req, res, extras) => {
//   const { fullname, mobile, email, password, password_confirm } = req.body;
//   const { file } = req;

//   const paramNames = [
//     "Full Name",
//     "Mobile Number",
//     "Email",
//     "Password",
//     "Confirm Password",
//   ];

//   const { hasNull, missingParams } = isNull([
//     fullname,
//     mobile,
//     email,
//     password,
//     password_confirm,
//   ]);

//   if (hasNull) {
//     const missingParamNames = missingParams.map((index) => paramNames[index]);
//     return sendAppError(
//       extras,
//       `${missingParamNames.join(", ")} ${missingParamNames.length > 1 ? "are" : "is"
//       } required`,
//       STATUS_CODE.BAD_REQUEST
//     );
//   }

//   if (password.length < 8) {
//     return sendAppError(
//       extras,
//       "Password must be at least 8 characters long",
//       STATUS_CODE.BAD_REQUEST
//     );
//   }

//   if (password !== password_confirm) {
//     return sendAppError(
//       extras,
//       "Passwords do not match",
//       STATUS_CODE.BAD_REQUEST
//     );
//   }

//   // Email validation
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   if (!emailRegex.test(email)) {
//     return sendAppError(
//       extras,
//       "Please provide a valid email address",
//       STATUS_CODE.BAD_REQUEST
//     );
//   }

//   // Mobile validation (simple example)
//   if (mobile.length < 10) {
//     return sendAppError(
//       extras,
//       "Please provide a valid mobile number",
//       STATUS_CODE.BAD_REQUEST
//     );
//   }

//   try {
//     // Check for existing user
//     const existingUser = await User.findOne({
//       where: {
//         [Op.or]: [{ email }, { mobile }],
//       },
//       paranoid: false,
//     });

//     if (existingUser) {
//       if (existingUser.mobile === mobile) {
//         return sendAppError(
//           extras,
//           "Mobile number already registered",
//           STATUS_CODE.BAD_REQUEST
//         );
//       }
//       if (existingUser.email === email) {
//         return sendAppError(
//           extras,
//           "Email already registered",
//           STATUS_CODE.BAD_REQUEST
//         );
//       }
//     }

//     // Start transaction
//     // const transaction = await User.sequelize.transaction();

//     try {
//       // Create user
//       const newUser = await User.create(
//         {
//           fullname,
//           mobile,
//           email,
//         },
//         // { transaction }
//       );

//       // Hash password and create credential
//       const hashedPassword = await bcrypt.hash(password, 10);
//       await Credintial.create(
//         {
//           username: fullname,
//           password_hash: hashedPassword,
//           user_id: newUser.user_id,
//         },
//         // { transaction }
//       );

//       // Handle profile image if provided
//       if (file) {
//         await Asset.create(
//           {
//             type: "user_image",
//             owner_id: newUser.user_id,
//             name: file.originalname,
//             data: file.buffer,
//             mimetype: file.mimetype,
//             created_by: newUser.user_id,
//           },
//           // { transaction }
//         );
//       }

//       // Commit transaction
//       // await transaction.commit();

//       // Generate token for auto-login after registration
//       const access_token = generateAccessToken(
//         {
//           user_id: newUser.user_id,
//         },
//         false
//       );

//       const userResponse = {
//         user_id: newUser.user_id,
//         fullname: newUser.fullname,
//         email: newUser.email,
//         mobile: newUser.mobile,
//       };

//       return res.sendRes(
//         { user: userResponse, access_token },
//         {
//           message: "Registration successful",
//           status: STATUS_CODE.CREATED,
//         }
//       );
//     } catch (error) {
//       // Rollback transaction on error
//       // await transaction.rollback();
//       throw error;
//     }
//   } catch (error) {
//     console.error("Registration error:", error);

//     // Handle specific sequelize errors
//     if (error.name === "SequelizeValidationError") {
//       const messages = error.errors.map((err) => err.message).join(", ");
//       return sendAppError(
//         extras,
//         `Validation error: ${messages}`,
//         STATUS_CODE.BAD_REQUEST
//       );
//     }

//     if (error.name === "SequelizeUniqueConstraintError") {
//       return sendAppError(
//         extras,
//         "User with this email or mobile already exists",
//         STATUS_CODE.BAD_REQUEST
//       );
//     }

//     return sendAppError(
//       extras,
//       SERVER_ERROR,
//       STATUS_CODE.INTERNAL_SERVER_ERROR
//     );
//   }
// });

const register = routeHandler(async (req, res, extras) => {
  const { fullname, mobile, email, password, password_confirm } = req.body;
  const { file } = req;

  const paramNames = [
    "Full Name",
    "Mobile Number",
    "Email",
    "Password",
    "Confirm Password",
  ];

  const { hasNull, missingParams } = isNull([
    fullname,
    mobile,
    email,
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
      "Password must be at least 8 characters long",
      STATUS_CODE.BAD_REQUEST
    );
  }

  if (password !== password_confirm) {
    return sendAppError(
      extras,
      "Passwords do not match",
      STATUS_CODE.BAD_REQUEST
    );
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return sendAppError(
      extras,
      "Please provide a valid email address",
      STATUS_CODE.BAD_REQUEST
    );
  }

  // Mobile validation (simple example)
  if (mobile.length < 10) {
    return sendAppError(
      extras,
      "Please provide a valid mobile number",
      STATUS_CODE.BAD_REQUEST
    );
  }

  try {
    // Check for existing user
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { mobile }],
      },
      paranoid: false,
    });

    if (existingUser) {
      if (existingUser.mobile === mobile) {
        return sendAppError(
          extras,
          "Mobile number already registered",
          STATUS_CODE.BAD_REQUEST
        );
      }
      if (existingUser.email === email) {
        return sendAppError(
          extras,
          "Email already registered",
          STATUS_CODE.BAD_REQUEST
        );
      }
    }

    // Start transaction
    // const transaction = await User.sequelize.transaction();

    try {
      // Create user
      const newUser = await User.create(
        {
          fullname,
          mobile,
          email,
        },
        // { transaction }
      );

      // Hash password and create credential
      const hashedPassword = await bcrypt.hash(password, 10);
      await Credintial.create(
        {
          username: fullname,
          password_hash: hashedPassword,
          user_id: newUser.user_id,
        },
        // { transaction }
      );

      // Handle profile image if provided
      if (file) {
        await Asset.create(
          {
            type: "user_image",
            owner_id: newUser.user_id,
            name: file.originalname,
            data: file.buffer,
            mimetype: file.mimetype,
            created_by: newUser.user_id,
          },
          // { transaction }
        );
      }

      // Commit transaction
      // await transaction.commit();

      // Generate token for auto-login after registration
      const access_token = generateAccessToken(
        {
          user_id: newUser.user_id,
        },
        false
      );

      const userResponse = {
        user_id: newUser.user_id,
        fullname: newUser.fullname,
        email: newUser.email,
        mobile: newUser.mobile,
      };

      return res.sendRes(
        { user: userResponse, access_token },
        {
          message: "Registration successful",
          status: STATUS_CODE.CREATED,
        }
      );
    } catch (error) {
      // Rollback transaction on error
      // await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error("Registration error:", error);

    // Handle specific sequelize errors
    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((err) => err.message).join(", ");
      return sendAppError(
        extras,
        `Validation error: ${messages}`,
        STATUS_CODE.BAD_REQUEST
      );
    }

    if (error.name === "SequelizeUniqueConstraintError") {
      const fieldName = Object.keys(error.fields)[0];
      let message = "Duplicate entry detected";

      if (fieldName === 'mobile') {
        message = "Mobile number already registered";
      } else if (fieldName === 'email') {
        message = "Email already registered";
      } else if (fieldName === 'google_id') {
        message = "This Google account is already linked";
      }

      return sendAppError(
        extras,
        message,
        STATUS_CODE.BAD_REQUEST
      );
    }

    return sendAppError(
      extras,
      SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

module.exports = {
  login,
  register,
};
