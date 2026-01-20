const { Role, sequelize } = require('./models');

const fixRoles = async () => {
    const t = await sequelize.transaction();
    try {
        console.log('Swapping Role IDs 4 and 5...');

        // Fetch roles to be safe
        const role4 = await Role.findByPk(4);
        const role5 = await Role.findByPk(5);

        if (!role4 || !role5) {
            console.error('Roles 4 or 5 not found!');
            return;
        }

        // We want 4 -> Admin, 5 -> Super Admin
        // Currently 4 -> Super Admin, 5 -> Admin

        // Use temp slug to avoid unique constraint error
        await role4.update({ slug: 'temp-slug', name: 'Temp' }, { transaction: t });

        await role5.update({ slug: 'super-admin', name: 'Super Admin' }, { transaction: t });
        await role4.update({ slug: 'admin', name: 'Admin' }, { transaction: t });

        await t.commit();
        console.log('Roles swapped successfully.');
    } catch (error) {
        await t.rollback();
        console.error('Error swapping roles:', error);
    }
};

fixRoles();
