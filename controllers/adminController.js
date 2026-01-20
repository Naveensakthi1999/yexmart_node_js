const { Op } = require("sequelize");
const { User, Credintial, Role, Permission, sequelize } = require("../models");
const routeHandler = require("../utils/routeHandler");
const { STATUS_CODE } = require("../utils/utility");
const { sendAppError } = require("../utils/appError");
const bcrypt = require("bcrypt");

// Get all roles
const getRoles = routeHandler(async (req, res, extras) => {
    const roles = await Role.findAll();
    return res.sendRes({ roles }, { status: STATUS_CODE.OK });
}, false);

// Create a new Admin
const createAdmin = routeHandler(async (req, res, extras) => {
    const { fullname, email, mobile, password, role_id } = req.body;

    // 1. Basic Validation
    if (!fullname || !email || !mobile || !password || !role_id) {
        return sendAppError(extras, "All fields (Full Name, Email, Mobile, Password, Role) are required.", STATUS_CODE.BAD_REQUEST);
    }

    // Restrict creation to Staff (3) or Admin (4)
    if (![3, 4].includes(parseInt(role_id))) {
        return sendAppError(extras, "You can only create Admin or Staff users", STATUS_CODE.FORBIDDEN);
    }

    const role = await Role.findByPk(role_id);
    if (!role) {
        return sendAppError(extras, "Invalid Role", STATUS_CODE.BAD_REQUEST);
    }

    // 2. Uniqueness Checks
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
        return sendAppError(extras, "User with this Email already exists.", STATUS_CODE.BAD_REQUEST);
    }

    const existingMobile = await User.findOne({ where: { mobile } });
    if (existingMobile) {
        return sendAppError(extras, "User with this Mobile Number already exists.", STATUS_CODE.BAD_REQUEST);
    }

    // routeHandler handles transaction start/commit/rollback
    // Use extras.transaction

    const newUser = await User.create({
        fullname,
        email,
        mobile,
        role: role_id,
        status: true
    }, { transaction: extras.transaction });

    const hashedPassword = await bcrypt.hash(password, 10);
    await Credintial.create({
        user_id: newUser.user_id,
        username: email, // Using email as username for admins
        password_hash: hashedPassword
    }, { transaction: extras.transaction });

    return res.sendRes({ user: newUser }, { message: "User created successfully", status: STATUS_CODE.CREATED });
});

// Get all Admins
const getAdmins = routeHandler(async (req, res, extras) => {
    const admins = await User.findAll({
        where: {
            role: {
                [Op.in]: [3, 4, 5] // Staff, Admin and Super Admin
            }
        },
        include: [
            {
                model: Role,
                as: 'userRole'
            }
        ]
    });
    return res.sendRes({ admins }, { status: STATUS_CODE.OK });
}, false);

// Get Permissions for a Role
const getPermissions = routeHandler(async (req, res, extras) => {
    const { role_id } = req.params;
    const permissions = await Permission.findAll({
        where: { role_id }
    });
    return res.sendRes({ permissions }, { status: STATUS_CODE.OK });
}, false);

// Update Permissions for a Role
const updatePermissions = routeHandler(async (req, res, extras) => {
    const { role_id } = req.params;
    const { permissions } = req.body; // Array of { module, can_view, can_create, ... }

    // Restrict permission updates to Staff (3) or Admin (4)
    if (![3, 4].includes(parseInt(role_id))) {
        return sendAppError(extras, "You can only edit permissions for Admin or Staff roles", STATUS_CODE.FORBIDDEN);
    }

    // permissions should be an array of objects
    // We will upsert permissions for this role

    // Use extras.transaction from routeHandler
    // We can either delete all and recreate, or update individually.
    // Delete all for this role first is simplest for full update
    await Permission.destroy({
        where: { role_id },
        transaction: extras.transaction
    });

    const newPermissions = permissions.map(p => ({
        ...p,
        role_id
    }));

    await Permission.bulkCreate(newPermissions, { transaction: extras.transaction });

    return res.sendRes(null, { message: "Permissions updated successfully", status: STATUS_CODE.OK });
});

module.exports = {
    getRoles,
    createAdmin,
    getAdmins,
    getPermissions,
    updatePermissions
};
