// app.js (ĐÃ CẬP NHẬT THÊM ADMIN ROUTES)

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");

const pageRoutes = require("./routes/pageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const flash = require("connect-flash");
const flashMessagesMiddleware = require("./middleware/flashMessagesMiddleware");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();
const PORT = 3000;

app.use(
  session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: true,
  })
);
app.use(flash());

app.use(flashMessagesMiddleware);
// Kết nối MongoDB (OK)
mongoose
  .connect("mongodb://127.0.0.1:27017/banhang")
  .then(() => console.log("MongoDB Connected!"))
  .catch((err) => console.log(err));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cấu hình Session
app.use(
  session({
    secret: "DAY_LA_CHUOI_BI_MAT_CHO_SESSION_CUA_BAN",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 ngày
    },
  })
);

app.use(express.static(path.join(__dirname, "public")));

// Cấu hình EJS (OK)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// =========================================================
// 2. SỬ DỤNG ROUTES ADMIN (PHẢI ĐẶT TRƯỚC ROUTES CHUNG)
// =========================================================
app.use("/admin", adminRoutes);

// Sử dụng routes chung (Page Routes)
app.use("/", pageRoutes);

app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
