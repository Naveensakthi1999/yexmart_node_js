const express = require("express");
const router = express.Router();
const jwtAuth = require("../utils/jwtAuth");
const multer = require("multer");

// Set up Multer storage configuration
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Import Controllers
const authController = require("../controllers/auth");
const userController = require("../controllers/user");
const assetController = require("../controllers/asset");
const dashboardController = require("../controllers/dashboard");
const settingController = require("../controllers/setting");
const brand = require("../controllers/brand");
const adsprice = require("../controllers/adsprice");
const HelpSupport = require("../controllers/helpsupport");
const Testimonial = require("../controllers/testimonial");
const category = require("../controllers/category");
const subcategory = require("../controllers/subcategory");
const privacypolicy = require("../controllers/privacypolicy");
const termsconditions = require("../controllers/termsconditions");
const adsController = require("../controllers/ads");
const scrapController = require("../controllers/scrapController");

const userAuthController = require("../controllers/userauth");
const chatController = require("../controllers/chatController");
const checkRole = require("../middleware/roleMiddleware");
const adminController = require("../controllers/adminController");
const checkPermission = require("../middleware/permissionMiddleware");
const supportChatController = require("../controllers/supportChatController");

router.get("/me", jwtAuth(), (req, res) => {
  return res.status(200).json({
    status: "success",
    data: {
      user: req.auth,
    },
  });
});

// Admin Management Routes (Super Admin Only)
router
  .route("/admin/roles")
  .get(jwtAuth(), checkRole([5]), adminController.getRoles);
router
  .route("/admin/create")
  .post(jwtAuth(), checkRole([5]), adminController.createAdmin);
router
  .route("/admin/list")
  .get(jwtAuth(), checkRole([5]), adminController.getAdmins);
router
  .route("/admin/permissions/:role_id")
  .get(jwtAuth(), checkRole([5]), adminController.getPermissions)
  .put(jwtAuth(), checkRole([5]), adminController.updatePermissions);

// Example of permission-protected route
// router.route("/some-module").get(jwtAuth(), checkPermission("some_module", "view"), controller.method);

// router.route("/me").get(userrole)
// const allowRoles = require("../middleware/allowRoles");

// Authentication routes
router.route("/auth/login").post(authController.login);
router.route("/auth/google").post(authController.googleLogin);

router.route("/userauth/register").post(userAuthController.register);
router.route("/userauth/login").post(userAuthController.login);

// Chat routes
router.route("/chat/token").get(jwtAuth(), chatController.getToken);
router.route("/chat/send").post(jwtAuth(), chatController.sendMessage);
router.route("/chat/start").post(jwtAuth(), chatController.startChat);
router.route("/chat/list/:userId").get(jwtAuth(), chatController.getChatList);
router
  .route("/chat/:chatId/messages")
  .get(jwtAuth(), chatController.getMessages);

// Dashboard routes (Admin only)
router
  .route("/dashboard")
  .get(jwtAuth(), checkRole([4, 5]), dashboardController.getByCount);

// User routes (Restricted to Admin/Staff for listing, Admin for role updates)
router
  .route("/user")
  .post(jwtAuth(), upload.single("image"), userController.create)
  .get(jwtAuth(), checkRole([4, 5]), userController.getAll); // Admin & super admin can view users

router
  .route("/staff")
  .get(jwtAuth(), checkRole([4, 5]), userController.getAllStaff);
router
  .route("/staff/add")
  .post(jwtAuth(), checkRole([4, 5]), userController.createStaff);

// Scrap Sale Routes
router
  .route("/scrap/product")
  .get(jwtAuth(), checkRole([4, 5]), scrapController.getAllProducts)
  .post(jwtAuth(), checkRole([4, 5]), scrapController.createProduct);

router
  .route("/scrap/product/:scrap_product_id")
  .put(jwtAuth(), checkRole([4, 5]), scrapController.updateProduct)
  .delete(jwtAuth(), checkRole([4, 5]), scrapController.deleteProduct);

router
  .route("/scrap/sale")
  .get(jwtAuth(), checkRole([4, 5]), scrapController.getAllSales)
  .post(jwtAuth(), checkRole([4, 5]), scrapController.createSale);

router
  .route("/user/:user_id")
  .get(jwtAuth(), userController.getById) // User should be able to get their own profile potentially, logic in controller needed or allow specific role
  .put(jwtAuth(), upload.single("image"), userController.updateById)
  .delete(jwtAuth(), checkRole([4, 5]), userController.deleteById); // Only Admin/SuperAdmin can delete

router
  .route("/user/role/:user_id")
  .patch(jwtAuth(), checkRole([4, 5]), userController.updateRole); // Only Admin/SuperAdmin can update role

router.route("/user/status/:user_id").put(jwtAuth(), userController.statusById);

router
  .route("/user/password/:user_id")
  .post(jwtAuth(), userController.changePassword);

router.route("/user_no").get(jwtAuth(), userController.getuserId);

// Asset routes
router
  .route("/asset")
  .post(jwtAuth(), upload.array("asset", 5), assetController.create)
  .get(jwtAuth(), assetController.getAll);
router
  .route("/asset/:asset_id")
  .get(jwtAuth(), assetController.getById)
  .put(jwtAuth(), upload.single("asset"), assetController.updateById)
  .delete(jwtAuth(), assetController.deleteById);

// Settings routes
router
  .route("/settings")
  .post(jwtAuth(), settingController.create)
  .get(settingController.getAll);
router
  .route("/settings/:setting_id")
  .get(settingController.getById)
  .put(jwtAuth(), settingController.updateById)
  .delete(jwtAuth(), settingController.deleteById);

// -----------------------------------------------------------------------------------------

//  Ads Price
router.route("/adsprice/add").post(jwtAuth(), adsprice.create);
router.route("/adsprice/all").get(jwtAuth(), adsprice.getAll);
router.route("/adsprice/:adsprice_id").get(jwtAuth(), adsprice.getById);
router
  .route("/adsprice/update/:adsprice_id")
  .put(jwtAuth(), adsprice.updateById);
router
  .route("/adsprice/delete/:adsprice_id")
  .delete(jwtAuth(), adsprice.deleteById);

//  HelpSupport
router
  .route("/helpsupport/add")
  .post(jwtAuth(), upload.single("image"), HelpSupport.create);
router.route("/helpsupport/all").get(jwtAuth(), HelpSupport.getAll);
router
  .route("/helpsupport/:helpsupport_id")
  .get(jwtAuth(), HelpSupport.getById);
router.route("/helpsupport/update/:helpsupport_id").put(
  jwtAuth(),
  upload.single("image"),
  HelpSupport.updateById
);
router
  .route("/helpsupport/delete/:helpsupport_id")
  .delete(jwtAuth(), HelpSupport.deleteById);

// Testimonial routes
router
  .route("/testimonial/add")
  .post(jwtAuth(), upload.single("clientimage"), Testimonial.create);
router.route("/testimonial/all").get(jwtAuth(), Testimonial.getAll);
router
  .route("/testimonial/:testimonial_id")
  .get(jwtAuth(), Testimonial.getById);
router.route("/testimonial/update/:testimonial_id").put(
  jwtAuth(),
  upload.single("clientimage"),
  Testimonial.updateById
); // Added upload middleware
router
  .route("/testimonial/delete/:testimonial_id")
  .delete(jwtAuth(), Testimonial.deleteById);

//  brand
router.route("/brand/add").post(jwtAuth(), brand.create);
router.route("/brand/all").get(jwtAuth(), brand.getAll);
router.route("/brand/:brand_id").get(jwtAuth(), brand.getById);
router.route("/brand/update/:brand_id").put(jwtAuth(), brand.updateById);
router.route("/brand/delete/:brand_id").delete(jwtAuth(), brand.deleteById);

//  category
router.route("/category/add").post(jwtAuth(), category.create);
router.route("/category/all").get(jwtAuth(), category.getAll);
router.route("/category/:category_id").get(jwtAuth(), category.getById);
router
  .route("/category/update/:category_id")
  .put(jwtAuth(), category.updateById);
router
  .route("/category/delete/:category_id")
  .delete(jwtAuth(), category.deleteById);

//  subcategory
router.route("/subcategory/add").post(jwtAuth(), subcategory.create);
router.route("/subcategory/all").get(jwtAuth(), subcategory.getAll);
router
  .route("/subcategory/:subcategory_id")
  .get(jwtAuth(), subcategory.getById);
router
  .route("/subcategory/update/:subcategory_id")
  .put(jwtAuth(), subcategory.updateById);
router
  .route("/subcategory/delete/:subcategory_id")
  .delete(jwtAuth(), subcategory.deleteById);

// privacypolicy

router.route("/privacypolicy/add").post(jwtAuth(), privacypolicy.create);
router.route("/privacypolicy/all").get(jwtAuth(), privacypolicy.getAll);
router
  .route("/privacypolicy/:privacypolicy_id")
  .get(jwtAuth(), privacypolicy.getById);
router
  .route("/privacypolicy/update/:privacypolicy_id")
  .put(jwtAuth(), privacypolicy.updateById);
router
  .route("/privacypolicy/delete/:privacypolicy_id")
  .delete(jwtAuth(), privacypolicy.deleteById);

// termsconditions

router.route("/termsconditions/add").post(jwtAuth(), termsconditions.create);
router.route("/termsconditions/all").get(jwtAuth(), termsconditions.getAll);
router
  .route("/termsconditions/:termsconditions_id")
  .get(jwtAuth(), termsconditions.getById);
router
  .route("/termsconditions/update/:termsconditions_id")
  .put(jwtAuth(), termsconditions.updateById);
router
  .route("/termsconditions/delete/:termsconditions_id")
  .delete(jwtAuth(), termsconditions.deleteById);

// Ads Management
router.route("/ads/create").post(jwtAuth(), adsController.create);
router
  .route("/ads/list")
  .get(jwtAuth(), checkRole([3, 4, 5]), adsController.getAll); // Admin list
router
  .route("/ads/status/:ads_id")
  .put(jwtAuth(), checkRole([3, 4, 5]), adsController.updateStatus);
router.route("/ads/search").get(adsController.getSearch); // Public
router
  .route("/ads/:ads_id")
  .get(adsController.getById)
  .delete(jwtAuth(), adsController.deleteById);

// --- Support Chat Routes ---
router.route("/support/chat/start").post(supportChatController.startChat); // Guest allowed
router
  .route("/support/chat/message")
  .post(supportChatController.sendMessage)
  .get(supportChatController.getChatMessages); // Use query param for chat_id or refine route

router
  .route("/support/chat/list")
  .get(jwtAuth(), checkRole([4, 5]), supportChatController.getAllChats);
router
  .route("/support/chat/:chat_id/resolve")
  .put(jwtAuth(), checkRole([4, 5]), supportChatController.resolveChat);
router
  .route("/support/chat/:chat_id/assign")
  .put(jwtAuth(), checkRole([4, 5]), supportChatController.assignAgent);
router
  .route("/support/chat/messages/:chat_id")
  .get(supportChatController.getChatMessages);

module.exports = router;
