exports.isAdmin = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.redirect("/login?error=Bạn cần đăng nhập để truy cập.");
  }

  if (req.session.userRole !== 1) {
    console.log(
      `Lỗi truy cập: User ID ${req.session.userId} cố gắng truy cập Admin.`
    );
    return res.status(403).render("error", {
      pageTitle: "Lỗi Truy Cập",
      errorMessage: "Bạn không có quyền truy cập trang quản trị.",
    });
  }
  next();
};
