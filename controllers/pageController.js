const User = require("../models/user");
const Product = require("../models/product");
const bcrypt = require("bcrypt");
const saltRounds = 10;

// ==================================================================
// CÁC HÀM HIỂN THỊ TRANG (GET)
// ==================================================================

const Slide = require("../models/slide");

exports.home = async (req, res) => {
  try {
    const slides = await Slide.find({}).lean();

    const products = await Product.find().sort({ date: -1 }).limit(4).lean();

    const top_products = await Product.find().lean();

    res.render("index", {
      slides: slides,
      products: products,
      product_count: products.length,
      top_products: top_products,
      top_product_count: top_products.length,
      pageTitle: "Trang Chủ",
    });
  } catch (err) {
    console.error("Lỗi khi tải trang chủ:", err);
    res.render("index", {
      slides: [],
      products: [],
      product_count: 0,
      top_products: [],
      top_product_count: 0,
      pageTitle: "Lỗi",
    });
  }
};

exports.about = (req, res) => {
  res.render("about");
};

exports.contact = (req, res) => {
  res.render("contact");
};

exports.aboutUser = (req, res) => {
  res.render("users/aboutUser");
};

exports.contactUser = (req, res) => {
  res.render("users/contactUser");
};

// ==================================================================
// HÀM HIỂN THỊ TRANG CHI TIẾT SẢN PHẨM
// ==================================================================
exports.getDetailProductPage = async (req, res) => {
  try {
    const productId = req.query.id;

    if (!productId) {
      return res.status(400).send("Thiếu ID sản phẩm.");
    }

    const product = await Product.findById(productId).lean();

    if (!product) {
      console.log(`Sản phẩm với ID: ${productId} không tồn tại.`);
      return res.status(404).send("Không tìm thấy sản phẩm này.");
    }
    res.render("products/detailProduct", {
      product: product,
      pageTitle: product.ten,
    });
  } catch (err) {
    // 1. GHI LỖI GỐC RA CONSOLE
    console.error("LỖI GỐC TỪ MONGOOSE/SERVER:", err.message);

    // 2. LOG ID ĐỂ KIỂM TRA
    console.error("ID sản phẩm đang được thử:", req.query.id);

    // 3. Thông báo cho client
    res
      .status(500)
      .send(
        "Lỗi Server hoặc ID sản phẩm không hợp lệ. Vui lòng kiểm tra console server."
      );
  }
};

// ==================================================================
// HÀM HIỂN THỊ TRANG CHI TIẾT SẢN PHẨM USER
// ==================================================================
exports.getDetailProductUserPage = async (req, res) => {
  try {
    const productId = req.query.id;

    if (!productId) {
      return res.status(400).send("Thiếu ID sản phẩm.");
    }

    const product = await Product.findById(productId).lean();

    if (!product) {
      console.log(`Sản phẩm với ID: ${productId} không tồn tại.`);
      return res.status(404).send("Không tìm thấy sản phẩm này.");
    }
    res.render("users/detailProductUser", {
      product: product,
      pageTitle: product.ten,
    });
  } catch (err) {
    // 1. GHI LỖI GỐC RA CONSOLE
    console.error("LỖI GỐC TỪ MONGOOSE/SERVER:", err.message);

    // 2. LOG ID ĐỂ KIỂM TRA
    console.error("ID sản phẩm đang được thử:", req.query.id);

    // 3. Thông báo cho client
    res
      .status(500)
      .send(
        "Lỗi Server hoặc ID sản phẩm không hợp lệ. Vui lòng kiểm tra console server."
      );
  }
};

// ==================================================================
// HÀM XỬ LÝ GIỎ HÀNG (CẬP NHẬT LOGIC SESSION & ĐỒNG BỘ TÊN BIẾN/HÀM)
// ==================================================================

exports.addToCard = async (req, res) => {
  try {
    const productId = req.params.id;

    // Kiểm tra nếu ID gửi lên bị rỗng hoặc không đúng định dạng 24 ký tự của MongoDB
    if (!productId || productId.length !== 24) {
      console.log("ID nhận được không hợp lệ:", productId);
      return res.redirect("/home"); // Nếu lỗi thì quay về trang chủ
    }

    // 1. Tìm sản phẩm
    const productToAdd = await Product.findById(productId).lean();
    if (!productToAdd) {
      return res.status(404).send("Sản phẩm không tồn tại.");
    }

    // 2. Khởi tạo/Lấy giỏ hàng từ session
    if (!req.session.shoppingCard) {
      req.session.shoppingCard = [];
    }

    // 3. Logic thêm/tăng số lượng
    const existingItem = req.session.shoppingCard.find(
      (item) => item._id.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 0) + 1;
    } else {
      productToAdd.quantity = 1;
      req.session.shoppingCard.push(productToAdd);
    }

    // 4. Lưu session và quay lại trang trước đó (Referer)
    return req.session.save((err) => {
      if (err) {
        console.error("Lỗi session:", err);
        return res.redirect("/home");
      }
      // Dùng Referer để người dùng nhấn nút xong vẫn ở lại trang đó,
      // giỏ hàng trên Header sẽ tự cập nhật.
      const backURL = req.header("Referer") || "/home";
      return res.redirect(backURL);
    });
  } catch (err) {
    console.error("Lỗi addToCard:", err);
    return res.status(500).send("Có lỗi xảy ra.");
  }
};

// Hiển thị trang Giỏ hàng
exports.getShoppingCardPage = (req, res) => {
  try {
    // Lấy giỏ hàng từ session. Nếu không có, mặc định là mảng rỗng
    const cardItems = req.session.shoppingCard || [];

    // Tính tổng tiền cho tất cả sản phẩm trong giỏ (Total)
    const cartTotal = cardItems.reduce((total, item) => {
      const price = item.gia || 0;
      const qty = item.quantity || 1;
      return total + price * qty;
    }, 0);

    res.render("products/shoppingCard", {
      // Đảm bảo view là "products/shoppingCard"
      cardItems: cardItems, // Truyền mảng sản phẩm
      cartTotal: cartTotal,
      pageTitle: "Giỏ hàng của bạn",
    });
  } catch (err) {
    console.error("Lỗi khi tải trang giỏ hàng:", err.message);
    res.status(500).send("Không thể tải trang giỏ hàng.");
  }
};
// hàm xóa sản phẩm khỏi giỏ hàng
exports.removeCardItem = (req, res) => {
  try {
    const productIdToRemove = req.params.id;

    if (!productIdToRemove) {
      return res.redirect("/shoppingCard");
    }

    if (req.session.shoppingCard && req.session.shoppingCard.length > 0) {
      req.session.shoppingCard = req.session.shoppingCard.filter(
        (item) => item._id.toString() !== productIdToRemove
      );

      console.log(`Đã xóa sản phẩm ID: ${productIdToRemove} khỏi giỏ hàng.`);
    }

    res.redirect("/shoppingCard");
  } catch (err) {
    console.error("Lỗi khi xóa sản phẩm khỏi giỏ hàng:", err.message);
    res.status(500).send("Có lỗi xảy ra khi xóa sản phẩm.");
  }
};

exports.homeUser = async (req, res) => {
  try {
    const searchKeyword = req.query.s || "";

    let query = {};
    if (searchKeyword) {
      query = { ten: { $regex: searchKeyword, $options: "i" } };
    }

    const [slides, products, top_products] = await Promise.all([
      Slide.find({}).lean(),
      Product.find(query).sort({ date: -1 }).limit(4).lean(),
      Product.find(query).lean(),
    ]);

    res.render("users/home", {
      slides: slides,
      products: products,
      product_count: products.length,
      top_products: top_products,
      top_product_count: top_products.length,
      pageTitle: searchKeyword ? `Kết quả cho: ${searchKeyword}` : "Trang Chủ",
      searchKeyword: searchKeyword, // Gửi lại từ khóa để hiển thị trên ô input
    });
  } catch (err) {
    console.error("Lỗi khi tải trang chủ:", err);
    res.render("users/home", {
      slides: [],
      products: [],
      product_count: 0,
      top_products: [],
      top_product_count: 0,
      pageTitle: "Lỗi",
      searchKeyword: "",
    });
  }
};

exports.apiSearch = async (req, res) => {
  try {
    const keyword = req.query.s || "";
    const maxPrice = req.query.price || 999999999;

    let query = {
      gia: { $lte: parseFloat(maxPrice) },
    };

    if (keyword) {
      query.ten = { $regex: keyword, $options: "i" };
    }

    const products = await Product.find(query).limit(10).lean();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Lỗi API lọc giá" });
  }
};

// ------------------------------------------------------------------
// Hàm hiển thị trang Đăng nhập
// ------------------------------------------------------------------
exports.getLoginPage = (req, res) => {
  res.render("login", {
    pageTitle: "Đăng nhập Tài khoản",
    errorMessage: req.query.error || null,
    successMessage: req.query.success || null,
  });
};

exports.signup = (req, res) => {
  res.render("signup");
};

// ------------------------------------------------------------------
// HIỂN THỊ & XỬ LÝ ĐĂNG KÍ
// ------------------------------------------------------------------

exports.getSignupPage = (req, res) => {
  res.render("signup", {
    pageTitle: "Đăng kí Tài khoản Mới",
    errorMessage: null,
  });
};

exports.postRegisterUser = async (req, res) => {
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
      role: 0,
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
  const { email, password } = req.body;

  if (!email || !password) {
    return res.redirect("/login?error=Vui lòng nhập đầy đủ email và mật khẩu.");
  }

  try {
    const user = await User.findOne({ email: email.trim() });

    if (!user) {
      console.log("Đăng nhập thất bại: Email không tồn tại.");
      return res.redirect("/login?error=Email hoặc mật khẩu không đúng.");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.log("Đăng nhập thất bại: Sai mật khẩu.");
      return res.redirect("/login?error=Email hoặc mật khẩu không đúng.");
    }

    req.session.userId = user._id;
    req.session.userRole = user.role;

    if (user.role === 1) {
      console.log(`Admin ${user.email} đã đăng nhập thành công.`);

      res.redirect("/admin");
    } else {
      console.log(`User ${user.email} đã đăng nhập thành công.`);
      res.redirect("/home");
    }
  } catch (err) {
    console.error("Lỗi hệ thống khi đăng nhập:", err);
    res.redirect("/login?error=Đã xảy ra lỗi hệ thống.");
  }
};

exports.logoutUser = (req, res) => {
  if (req.session.userId) {
    req.session.destroy((err) => {
      if (err) {
        console.error("Lỗi khi hủy session:", err);
        return res.redirect("/");
      }
      console.log("Người dùng đã đăng xuất thành công.");
      res.redirect("/login?success=loggedOut");
    });
  } else {
    res.redirect("/login");
  }
};
