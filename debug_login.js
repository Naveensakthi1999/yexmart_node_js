const { User, Credintial, Role } = require("./models");

const check = async () => {
  try {
    console.log("--- Debug Start ---");
    const roles = await Role.findAll();
    console.log(
      "Roles found:",
      roles.map((r) => r.name)
    );

    console.log("Checking for Super Admin...");
    const user = await User.findOne({
      where: { email: "superadmin@example.com" },
      include: [
        { model: Credintial, as: "credintial" },
        { model: Role, as: "userRole" },
      ],
    });

    if (!user) {
      console.log("User NOT FOUND");
    } else {
      console.log("User FOUND:", user.toJSON());
      if (!user.credintial) {
        console.log("Credential MISSING");
      } else {
        console.log(
          "Credential FOUND. Hash:",
          user.credintial.password_hash ? "Present" : "Missing"
        );
      }
    }
    console.log("--- Debug End ---");
  } catch (error) {
    console.error("Error:", error);
  }
};

check();
