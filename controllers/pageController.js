// pageController.js

const User = require("../models/user");
const bcrypt = require("bcrypt");
const saltRounds = 10;

// ==================================================================
// CÁC HÀM HIỂN THỊ TRANG (GET)
// ==================================================================

const Slide = require("../models/slide"); // Giữ nguyên import này

exports.home = async (req, res) => {
  try {
    const slides = await Slide.find({});
    res.render("index", {
      slides: slides,
      // Thêm thông tin session nếu cần thiết
    });
  } catch (error) {
    console.log(error);
    res.render("index", { slides: [] });
  }
};

exports.about = (req, res) => {
  res.render("about");
};

exports.contact = (req, res) => {
  res.render("contact");
};

// ------------------------------------------------------------------
// ĐÃ SỬA: Hàm hiển thị trang Đăng nhập (Thay thế exports.login)
// ------------------------------------------------------------------
exports.getLoginPage = (req, res) => {
  // Truyền thông báo lỗi nếu có (ví dụ: lỗi từ redirect sau khi đăng nhập thất bại)
  res.render("login", {
    pageTitle: "Đăng nhập Tài khoản",
    errorMessage: req.query.error || null,
    successMessage: req.query.success || null,
  });
};

// ĐÃ XÓA: exports.login cũ (vì đã thay bằng exports.getLoginPage)

exports.signup = (req, res) => {
  res.render("signup");
};

// ------------------------------------------------------------------
// HIỂN THỊ & XỬ LÝ ĐĂNG KÍ (GIỮ NGUYÊN)
// ------------------------------------------------------------------

exports.getSignupPage = (req, res) => {
  res.render("signup", {
    pageTitle: "Đăng kí Tài khoản Mới",
    errorMessage: null, // Đảm bảo truyền biến này cho EJS
  });
};

exports.postRegisterUser = async (req, res) => {
  // ... (Logic đăng kí giữ nguyên)
  const { email, fullname, address, phone, password, re_password } = req.body;

  if (password !== re_password) {
    console.log("Lỗi: Mật khẩu xác nhận không khớp.");
    return res.render("signup", {
      pageTitle: "Đăng kí",
      errorMessage: "Mật khẩu và Mật khẩu xác nhận không khớp!",
    });
  }

  try {
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      console.log("Lỗi: Email đã được sử dụng.");
      return res.render("signup", {
        pageTitle: "Đăng kí",
        errorMessage: "Email này đã có người đăng kí!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = new User({
      email: email,
      fullname: fullname,
      address: address,
      phone: phone,
      password: hashedPassword,
      role: 0, // <-- GÁN VAI TRÒ MẶC ĐỊNH LÀ USER THƯỜNG (0)
    });

    await newUser.save();

    console.log("Đăng kí thành công:", email);

    res.redirect("/login?success=registered");
  } catch (err) {
    console.error("Lỗi khi đăng kí người dùng:", err);
    res.render("signup", {
      pageTitle: "Đăng kí",
      errorMessage: "Có lỗi xảy ra trong quá trình đăng kí. Vui lòng thử lại.",
    });
  }
};

// ==================================================================
// XỬ LÝ ĐĂNG NHẬP VÀ PHÂN QUYỀN (POST /login)
// ==================================================================
exports.postLoginUser = async (req, res) => {
  const { email, password } = req.body; // 1. Kiểm tra input (validation cơ bản)

  if (!email || !password) {
    return res.redirect("/login?error=Vui lòng nhập đầy đủ email và mật khẩu.");
  }

  try {
    // 2. Tìm kiếm người dùng (Sử dụng trim() để loại bỏ khoảng trắng)
    const user = await User.findOne({ email: email.trim() }); // Tinh chỉnh: dùng trim()

    if (!user) {
      console.log("Đăng nhập thất bại: Email không tồn tại."); // Lỗi chung chung để bảo mật hơn
      return res.redirect("/login?error=Email hoặc mật khẩu không đúng.");
    } // 3. So sánh mật khẩu đã băm // Tinh chỉnh: Luôn kiểm tra isMatch, ngay cả khi mật khẩu sai, để tránh lỗi timing attack.

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log("Đăng nhập thất bại: Sai mật khẩu."); // Lỗi chung chung
      return res.redirect("/login?error=Email hoặc mật khẩu không đúng.");
    } // 4. THIẾT LẬP SESSION/COOKIE

    req.session.userId = user._id;
    req.session.userRole = user.role; // 5. PHÂN QUYỀN VÀ CHUYỂN HƯỚNG

    if (user.role === 1) {
      // Vai trò Admin
      console.log(`Admin ${user.email} đã đăng nhập thành công.`);
      // Thêm middleware isAuth để bảo vệ các route admin
      res.redirect("/admin");
    } else {
      // Vai trò User thường
      console.log(`User ${user.email} đã đăng nhập thành công.`);
      res.redirect("/");
    }
  } catch (err) {
    console.error("Lỗi hệ thống khi đăng nhập:", err);
    res.redirect("/login?error=Đã xảy ra lỗi hệ thống.");
  }
};
