module.exports = (req, res, next) => {
  if (!req.session.userId) {
    req.flash("error", "Vui lòng đăng nhập để liên hệ với chúng tôi.");

    console.log("Truy cập bị từ chối: Cần đăng nhập.");

    return res.redirect("/login?from=/contact");
  }
  next();
};
