// controllers/productController.js

const Product = require("../models/product");
const multer = require("multer"); // <--- IMPORT MULTER
const path = require("path"); // <--- IMPORT PATH

// Hằng số cho phân trang
const ITEMS_PER_PAGE = 10;

// Cấu hình Multer Storage (Chọn nơi lưu file)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Đường dẫn: /public/uploads/
    cb(null, "public/uploads");
  },
  filename: (req, file, cb) => {
    // Tạo tên file duy nhất: tên trường-timestamp.đuôi
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 1024 * 1024 * 5 }, // Giới hạn file 5MB
});

// Chức năng upload file (Middleware)
exports.uploadProductImage = upload.single("anh");

// ------------------------------------------------------------------
// A. HIỂN THỊ TRANG QUẢN LÝ SẢN PHẨM (READ) - CÓ PHÂN TRANG VÀ SẮP XẾP
// ------------------------------------------------------------------
exports.getAdminPage = async (req, res) => {
  // 1. Phân trang
  const currentPage = parseInt(req.query.page) || 1;
  const skipAmount = (currentPage - 1) * ITEMS_PER_PAGE;

  // 2. Sắp xếp (orderBy có thể là 'name_asc', 'price_asc' hoặc 'date_desc')
  const orderBy = req.query.orderBy || "date_desc";
  let sort = {};

  switch (orderBy) {
    case "name_asc":
      sort = { ten: 1 }; // Sắp xếp theo tên (A-Z)
      break;
    case "price_asc":
      sort = { gia: 1 }; // Sắp xếp theo giá (Thấp-Cao)
      break;
    case "date_desc":
    default:
      sort = { date: -1 }; // Mặc định: Mới nhất
      break;
  }

  try {
    // A. Đếm tổng số sản phẩm
    const totalItems = await Product.countDocuments();
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE); // B. Truy vấn chỉ lấy sản phẩm của trang hiện tại

    const products = await Product.find({})
      .sort(sort) // <-- Áp dụng logic sắp xếp mới
      .skip(skipAmount)
      .limit(ITEMS_PER_PAGE);

    res.render("admin", {
      pageTitle: "Quản lý Sản phẩm",
      products: products,
      currentPage: currentPage, // Trang hiện tại
      totalPages: totalPages, // Tổng số trang
      orderBy: orderBy, // <-- Truyền biến sắp xếp mới vào view
      successMessage: req.query.success || null,
      errorMessage: req.query.error || null,
    });
  } catch (error) {
    console.error("Lỗi khi tải trang Admin:", error);
    res.render("error", {
      pageTitle: "Lỗi",
      errorMessage: "Không thể tải dữ liệu sản phẩm.",
    });
  }
};

// ------------------------------------------------------------------
// B. XỬ LÝ THÊM SẢN PHẨM MỚI (CREATE)
// ------------------------------------------------------------------
exports.postAddProduct = async (req, res) => {
  // req.body đã được Multer xử lý
  const { ten, gia, mo_ta } = req.body; // req.file chứa thông tin file đã upload
  const anh = req.file
    ? `/uploads/${req.file.filename}`
    : "/images/no_image.png";

  if (!ten || !gia) {
    return res.redirect("/admin?error=Vui lòng nhập Tên và Giá sản phẩm.");
  }

  try {
    const newProduct = new Product({
      ten: ten,
      gia: parseFloat(gia),
      mo_ta: mo_ta,
      anh: anh, // Lưu đường dẫn ảnh đã upload
    });

    await newProduct.save();
    console.log(`Đã thêm sản phẩm mới: ${ten}`);
    res.redirect("/admin?success=Thêm sản phẩm thành công!");
  } catch (error) {
    console.error("Lỗi khi thêm sản phẩm:", error);
    res.redirect("/admin?error=Có lỗi xảy ra khi thêm sản phẩm.");
  }
};

// C. HIỂN THỊ TRANG SỬA SẢN PHẨM (GET)
// ------------------------------------------------------------------
exports.getEditProduct = async (req, res) => {
  const productId = req.params.id;
  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.redirect("/admin?error=Không tìm thấy sản phẩm cần sửa.");
    }

    res.render("edit", {
      // Render view edit.ejs
      pageTitle: "Sửa Sản phẩm",
      product: product, // Truyền đối tượng sản phẩm sang view
      errorMessage: null,
    });
  } catch (error) {
    console.error("Lỗi khi tải trang Sửa:", error);
    res.redirect("/admin?error=Không thể tải dữ liệu sản phẩm.");
  }
};

// ------------------------------------------------------------------
// D. XỬ LÝ SỬA SẢN PHẨM (UPDATE)
// ------------------------------------------------------------------
exports.putEditProduct = async (req, res) => {
  const productId = req.params.id;
  const { ten, gia, mo_ta } = req.body; // Lấy tên file mới nếu có

  let anh = req.body.current_anh; // Giữ lại ảnh cũ
  if (req.file) {
    // Xử lý logic xóa ảnh cũ (Cần thêm thư viện fs)
    // ...
    anh = `/uploads/${req.file.filename}`; // Cập nhật ảnh mới
  }

  try {
    await Product.findByIdAndUpdate(productId, {
      ten: ten,
      gia: parseFloat(gia),
      mo_ta: mo_ta,
      anh: anh,
    });
    res.redirect("/admin?success=Cập nhật sản phẩm thành công!");
  } catch (error) {
    console.error("Lỗi khi cập nhật sản phẩm:", error);
    res.redirect("/admin?error=Có lỗi xảy ra khi cập nhật sản phẩm.");
  }
};

// ------------------------------------------------------------------
// E. XỬ LÝ XÓA SẢN PHẨM (DELETE)
// ------------------------------------------------------------------
exports.deleteProduct = async (req, res) => {
  const productId = req.params.id;

  try {
    // Có thể thêm logic xóa file ảnh khỏi server ở đây
    // ...

    await Product.findByIdAndDelete(productId);
    res.redirect("/admin?success=Xóa sản phẩm thành công!");
  } catch (error) {
    console.error("Lỗi khi xóa sản phẩm:", error);
    res.redirect("/admin?error=Có lỗi xảy ra khi xóa sản phẩm.");
  }
};
