// app.js (ĐÃ TỐI ƯU VÀ SỬA THỨ TỰ)

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");

const pageRoutes = require("./routes/pageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const flashMessagesMiddleware = require("./middleware/flashMessagesMiddleware");

const app = express();
const PORT = 3000;

// 1. Kết nối MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/banhang")
  .then(() => console.log("MongoDB Connected!"))
  .catch((err) => console.log(err));

// 2. Middleware cơ bản
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// 3. Cấu hình Session (CHỈ GIỮ LẠI 1 KHỐI)
app.use(
  session({
    secret: "DAY_LA_CHUOI_BI_MAT_CHO_SESSION_CUA_BAN",
    resave: false,
    saveUninitialized: false, // Để false giúp tránh tạo session rỗng cho khách vãng lai
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 ngày
    },
  })
);

// 4. Flash messages
app.use(flash());
app.use(flashMessagesMiddleware);

// 5. QUAN TRỌNG: Middleware gán session cho EJS (Phải đặt TRƯỚC Routes)
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

// 6. Cấu hình EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 7. Routes
app.use("/admin", adminRoutes);
app.use("/", pageRoutes);

app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
