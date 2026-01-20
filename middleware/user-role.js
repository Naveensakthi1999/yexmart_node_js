const { User, Credintial } = require("../models");


module.exports = async (req, res, next) => {
  try {
    const user = await User.findOne({
      where: { user_id: req.user.user_id },
      include: [{ model: Credintial, as: "credintial" }],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      user_id: user.user_id,
      fullname: user.fullname, 
      role: user.role,
    });
  } catch (err) {
    return res.status(401).json({ message: "User not found" });
  }
}; 
