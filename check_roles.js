const { Role } = require('./models');

const checkRoles = async () => {
    try {
        const roles = await Role.findAll();
        console.log('Current Roles in DB:');
        roles.forEach(r => console.log(`ID: ${r.id}, Name: ${r.name}, Slug: ${r.slug}`));
    } catch (error) {
        console.error('Error fetching roles:', error);
    }
};

checkRoles();
