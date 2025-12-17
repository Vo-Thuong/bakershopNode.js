// routes/pageRoutes.js

const express = require("express");
const router = express.Router();
const pageController = require("../controllers/pageController");
const authMiddleware = require("../middleware/authMiddleware");

// =================================================================
// 1. ROUTES CHÍNH (GET)
// =================================================================

router.get("/", pageController.home);

router.get("/about", pageController.about);
router.get("/contact", authMiddleware, pageController.contact);
router.get("/detailProduct", pageController.getDetailProductPage);

// =================================================================
// 1. ROUTES USER (GET)
// =================================================================
router.get("/home", pageController.homeUser);
router.get("/aboutUser", pageController.aboutUser);
router.get("/contactUser", authMiddleware, pageController.contactUser);
router.get("/detailProductUser", pageController.getDetailProductUserPage);
// routes/pageRoutes.js
router.get("/api/search", pageController.apiSearch);

// 1. Route xử lý Thêm vào giỏ hàng
router.get("/shoppingCard/:id", pageController.addToCard);

// 2. Route hiển thị trang giỏ hàng
router.get("/shoppingCard", pageController.getShoppingCardPage);
router.get("/removeCardItem/:id", pageController.removeCardItem);

// =================================================================
// 2. ROUTES ĐĂNG NHẬP (Login)
// =================================================================

// Route để hiển thị form Đăng nhập
router.get("/login", pageController.getLoginPage);

// Route để xử lý dữ liệu POST Đăng nhập và thực hiện Phân quyền
router.post("/login", pageController.postLoginUser);

// =================================================================
// 3. ROUTES ĐĂNG KÍ (Signup)
// =================================================================

// Route để hiển thị form Đăng kí
router.get("/signup", pageController.getSignupPage);

// Route để xử lý dữ liệu POST Đăng kí
router.post("/signup", pageController.postRegisterUser);
// =================================================================
// 4. ROUTES DĂNG XUẤT (Logout)
// =================================================================
router.get("/logout", pageController.logoutUser);

module.exports = router;
