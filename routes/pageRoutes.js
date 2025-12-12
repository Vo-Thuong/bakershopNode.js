// routes/pageRoutes.js

const express = require("express");
const router = express.Router();
const pageController = require("../controllers/pageController");

// =================================================================
// 1. ROUTES CHÍNH (GET)
// =================================================================

router.get("/", pageController.home);
router.get("/about", pageController.about);
router.get("/contact", pageController.contact);

// =================================================================
// 2. ROUTES ĐĂNG NHẬP (Login)
// =================================================================

// Route để hiển thị form Đăng nhập
// ĐÃ SỬA: Dùng hàm getLoginPage (trong pageController.js bạn gọi là getLoginPage)
// Lưu ý: Trong file pageController.js bạn gửi trước đó, hàm này tên là 'login'.
// Tôi sẽ sử dụng tên hàm mới nhất chúng ta đã thống nhất: getLoginPage và postLoginUser.
router.get("/login", pageController.getLoginPage);

// Route để xử lý dữ liệu POST Đăng nhập và thực hiện Phân quyền
router.post("/login", pageController.postLoginUser);

// =================================================================
// 3. ROUTES ĐĂNG KÍ (Signup)
// =================================================================

// Route để hiển thị form Đăng kí
// ĐÃ SỬA: Loại bỏ route GET '/signup' bị lặp ở trên
router.get("/signup", pageController.getSignupPage);

// Route để xử lý dữ liệu POST Đăng kí
router.post("/signup", pageController.postRegisterUser);

module.exports = router;
