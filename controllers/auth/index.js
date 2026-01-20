const { Op } = require("sequelize");
const { sendAppError } = require("../../utils/appError");
const { User, Credintial, Role, Permission } = require("../../models");
const routeHandler = require("../../utils/routeHandler");
const { STATUS_CODE, generateAccessToken } = require("../../utils/utility");
const { isNull } = require("../../utils/validation");
const { SERVER_ERROR } = require("../../utils/errorMessage");
const bcrypt = require("bcrypt");

const login = routeHandler(async (req, res, extras) => {
  const { username, password, is_reminder } = req.body;

  const paramNames = ["User name", "Password"];
  const { hasNull, missingParams } = isNull([username, password]);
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
    // Step 1: Find Credintial first to avoid complex subquery joins
    const userCred = await Credintial.findOne({
      where: { username },
    });

    if (!userCred) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    // Step 2: Find User with details
    const findUser = await User.findOne({
      where: {
        user_id: userCred.user_id,
      },
      include: [
        {
          model: Credintial,
          as: "credintial",
          attributes: ["username", "password_hash"],
        },
        {
          model: Role,
          as: "userRole",
          include: [
            {
              model: Permission,
              as: "permissions",
            },
          ],
        },
      ],
      paranoid: false,
    });

    if (!findUser) {
      return sendAppError(extras, "User not found", STATUS_CODE.NOT_FOUND);
    }

    if (findUser.deletedAt || findUser.status === false) {
      return sendAppError(extras, "User account deactivated", STATUS_CODE.GONE);
    }

    const passwordMatch = await bcrypt.compare(
      password,
      findUser.credintial.password_hash
    );
    if (!passwordMatch) {
      return sendAppError(
        extras,
        "Incorrect Password",
        STATUS_CODE.BAD_REQUEST
      );
    }

    await extras.transaction.commit();

    const access_token = generateAccessToken(
      {
        user_id: findUser.user_id,
        role: findUser.role,
      },
      is_reminder
    );
    console.log("Token : ", access_token);
    // res.cookie("token", access_token, {
    //   httpOnly: true, // Prevents client-side JS from accessing the cookie
    //   secure: process.env.NODE_ENV === "production", // Use HTTPS in production
    //   maxAge: is_reminder ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000, // 7 days or 1 day
    //   sameSite: "strict", // CSRF protection
    // });

    delete findUser.dataValues.credintial.dataValues.password_hash;

    return res.sendRes(
      { user: findUser, access_token },
      {
        message: "Login success",
        status: STATUS_CODE.OK,
      }
    );
  } catch (error) {
    console.error("Login Error:", error);
    await extras.transaction.rollback();
    return sendAppError(
      extras,
      SERVER_ERROR,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

const { OAuth2Client } = require("google-auth-library");
const admin = require("../../config/firebase"); // Re-use initialized admin
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const googleLogin = routeHandler(async (req, res, extras) => {
  const { idToken } = req.body;

  if (!idToken) {
    return sendAppError(
      extras,
      "ID Token is required",
      STATUS_CODE.BAD_REQUEST
    );
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Find or Create User
    let user = await User.findOne({
      where: { google_id: googleId },
    });

    if (!user) {
      // Also check by email to merge accounts if needed, or just create
      user = await User.findOne({ where: { email: email } });

      if (user) {
        // Update existing user with google_id
        await user.update(
          { google_id: googleId },
          { transaction: extras.transaction }
        );
      } else {
        // Create new user
        user = await User.create(
          {
            email,
            fullname: name,
            google_id: googleId,
            // Add other defaults as necessary
            role: "customer",
            status: true,
          },
          { transaction: extras.transaction }
        );

        // Note: We might need to handle Credintial creation if strictly required by constraints,
        // but for Google Auth it might be optional?
        // Based on User model, 'credintial' is hasOne.
      }
    }

    // Update last login or relevant stats if needed

    await extras.transaction.commit();

    // Generate Backend JWT
    const access_token = generateAccessToken({
      user_id: user.user_id,
      role: user.role,
    });

    // Generate Firebase Custom Token
    let firebaseToken;
    if (admin.apps.length > 0) {
      try {
        firebaseToken = await admin
          .auth()
          .createCustomToken(user.user_id.toString(), {
            email: user.email,
            role: user.role,
          });
      } catch (fbError) {
        console.error("Firebase Token Generation Error:", fbError);
        // Non-blocking but worth noting
      }
    }

    return res.sendRes(
      {
        user: {
          id: user.user_id,
          name: user.fullname,
          email: user.email,
          googleId: user.google_id,
          picture: picture,
        },
        access_token, // JWT
        firebaseToken, // Firebase Custom Token
      },
      {
        message: "Google Login success",
        status: STATUS_CODE.OK,
      }
    );
  } catch (error) {
    await extras.transaction.rollback();
    console.error("Google Login Error:", error);
    return sendAppError(
      extras,
      "Google Login Failed: " + error.message,
      STATUS_CODE.INTERNAL_SERVER_ERROR
    );
  }
});

module.exports = {
  login,
  googleLogin,
};
