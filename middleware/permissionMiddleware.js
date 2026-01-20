const { STATUS_CODE } = require("../utils/utility");
const { sendAppError } = require("../utils/appError");

module.exports = (moduleName, action = 'view') => {
    return (req, res, next) => {
        // req.auth is populated by jwtAuth
        const user = req.auth;

        if (!user) {
            return sendAppError({ req, res }, "Unauthorized", STATUS_CODE.UNAUTHORIZED);
        }

        // Super Admin (Role ID 4) has full access
        // Or if we check via slug/name if we prefer
        if (user.userRole && (user.userRole.id === 4 || user.userRole.slug === 'super-admin')) {
            return next();
        }

        if (!user.userRole || !user.userRole.permissions) {
            return sendAppError(
                { req, res },
                "Access denied. No permissions found.",
                STATUS_CODE.FORBIDDEN
            );
        }

        const permission = user.userRole.permissions.find(p => p.module === moduleName);

        if (!permission) {
            return sendAppError(
                { req, res },
                `Access denied. No permission for module ${moduleName}.`,
                STATUS_CODE.FORBIDDEN
            );
        }

        const actionMap = {
            'view': permission.can_view,
            'create': permission.can_create,
            'edit': permission.can_edit,
            'delete': permission.can_delete
        };

        if (!actionMap[action]) {
            return sendAppError(
                { req, res },
                `Access denied. You cannot ${action} ${moduleName}.`,
                STATUS_CODE.FORBIDDEN
            );
        }

        next();
    };
};
