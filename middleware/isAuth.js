// middleware/isAuth.js

exports.isAdmin = (req, res, next) => {
  // 1. Kiểm tra đã đăng nhập chưa
  if (!req.session || !req.session.userId) {
    // Nếu chưa đăng nhập, chuyển hướng về trang đăng nhập
    return res.redirect("/login?error=Bạn cần đăng nhập để truy cập.");
  }

  // 2. Kiểm tra vai trò (Role)
  if (req.session.userRole !== 1) {
    // Nếu không phải Admin (role !== 1), chuyển hướng hoặc báo lỗi
    console.log(
      `Lỗi truy cập: User ID ${req.session.userId} cố gắng truy cập Admin.`
    );
    return res.status(403).render("error", {
      pageTitle: "Lỗi Truy Cập",
      errorMessage: "Bạn không có quyền truy cập trang quản trị.",
    });
  }

  // Nếu là Admin, cho phép đi tiếp
  next();
};
