const { Permission } = require("./models");

async function seedStaffPermissions() {
  try {
    const role_id = 3; // Staff

    // Updated permissions for Staff
    // Now including 'ads' as user wants them redirected to /adsmanage/all-ads
    // Also keeping 'users' from previous request
    const allowedModules = ["users", "ads"];

    // Clear existing permissions for Role 3 first
    await Permission.destroy({ where: { role_id } });

    console.log(`Cleared permissions for Role ${role_id}`);

    const permissions = allowedModules.map((mod) => ({
      role_id,
      module: mod,
      can_create: true,
      can_update: true,
      can_delete: false,
      can_view: true,
    }));

    await Permission.bulkCreate(permissions);
    console.log(`Seeded permissions for Role ${role_id}:`, allowedModules);
  } catch (error) {
    console.error("Error seeding staff permissions:", error);
  }
}

seedStaffPermissions();
