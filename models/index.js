"use strict";
require('dotenv').config();
const Sequelize = require("sequelize");
const process = require("process");
const env = process.env.NODE_ENV || "production";
const config = require(__dirname + "/../config/config.json")[env];
const db = {};

console.log("Environment :", env);

/** @type {Sequelize} */
let sequelize;
if (config?.use_env_variable) {
  // @ts-ignore
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  // @ts-ignore
  sequelize = new Sequelize(config.database, config.username, config.password, {
    ...config,
  });
}

db.Asset = require("../models/asset")(sequelize, Sequelize.DataTypes);
db.User = require("../models/user")(sequelize, Sequelize.DataTypes);
db.Ads = require("../models/ads")(sequelize, Sequelize.DataTypes);
db.AdsPrice = require("../models/adsprice")(sequelize, Sequelize.DataTypes);
db.HelpSupport = require("../models/helpsupport")(sequelize, Sequelize.DataTypes);
db.Testimonial = require("../models/testimonial")(sequelize, Sequelize.DataTypes);
db.TermsConditions = require("./terms_conditions")(sequelize, Sequelize.DataTypes);
db.PrivacyPolicy = require("./privacy_policy")(sequelize, Sequelize.DataTypes);
db.Brand = require("../models/brand")(sequelize, Sequelize.DataTypes);
db.Category = require("../models/category")(sequelize, Sequelize.DataTypes);
db.SubCategory = require("../models/subcategory")(sequelize, Sequelize.DataTypes);


db.Credintial = require("../models/credintial")(sequelize, Sequelize.DataTypes);
db.Division = require("../models/division")(sequelize, Sequelize.DataTypes);
db.Farmer = require("../models/farmer")(sequelize, Sequelize.DataTypes);
db.Product = require("../models/product")(sequelize, Sequelize.DataTypes);
db.Order = require("../models/order")(sequelize, Sequelize.DataTypes);
db.OrderDetails = require("../models/order-detail")(sequelize, Sequelize.DataTypes);
db.Settings = require("../models/settings")(sequelize, Sequelize.DataTypes);
db.Role = require("../models/role")(sequelize, Sequelize.DataTypes);
db.Permission = require("../models/permission")(sequelize, Sequelize.DataTypes);

db.ScrapProduct = require("../models/scrap_product")(sequelize, Sequelize.DataTypes);
db.ScrapSale = require("../models/scrap_sale")(sequelize, Sequelize.DataTypes);
db.SupportAgent = require("../models/support_agent")(sequelize, Sequelize.DataTypes);
db.SupportChat = require("../models/support_chat")(sequelize, Sequelize.DataTypes);
db.SupportChatMessage = require("../models/support_chat_message")(sequelize, Sequelize.DataTypes);

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;