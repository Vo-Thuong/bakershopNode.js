// routes/adminRoutes.js

const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { isAdmin } = require("../middleware/isAuth");

// BẢO VỆ TẤT CẢ CÁC ROUTE ADMIN BÊN DƯỚI BẰNG isAdmin
router.use(isAdmin);

// Route hiển thị trang Quản lý Sản phẩm (READ)
router.get("/", productController.getAdminPage);

// Route hiển thị trang Sửa Sản phẩm (GET) <-- THÊM DÒNG NÀY
router.get("/products/edit/:id", productController.getEditProduct);

// Route xử lý thêm sản phẩm (CREATE)
router.post(
  "/products/add",
  productController.uploadProductImage, // <-- CHÈN MULTER
  productController.postAddProduct
);

// Route xử lý sửa sản phẩm (UPDATE - Sử dụng POST hoặc PUT/PATCH)
// Để đơn giản, ta dùng POST cho form, nhưng dùng PUT method trong form ẩn
router.post(
  "/products/edit/:id",
  productController.uploadProductImage, // <-- CHÈN MULTER
  productController.putEditProduct
);

// Route xử lý xóa sản phẩm (DELETE - Sử dụng POST hoặc DELETE method trong form ẩn)
router.post("/products/delete/:id", productController.deleteProduct);

module.exports = router;
