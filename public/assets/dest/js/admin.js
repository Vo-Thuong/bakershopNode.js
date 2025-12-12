$(document).ready(function () {
  const sortButton = $("#sortButton");

  // Lấy trạng thái sắp xếp hiện tại từ URL query parameter
  // Hàm này sẽ trích xuất giá trị của tham số 'orderBy' từ URL
  function getCurrentOrder() {
    const urlParams = new URLSearchParams(window.location.search);
    // Trả về giá trị của orderBy, nếu không có thì trả về 'date_desc' (mặc định)
    return urlParams.get("orderBy") || "date_desc";
  }

  let currentOrder = getCurrentOrder();

  // Hàm cập nhật nội dung nút
  function updateButtonText() {
    if (currentOrder === "name_asc") {
      sortButton.text("Sắp xếp theo Tên: A-Z");
    } else if (currentOrder === "price_asc") {
      sortButton.text("Sắp xếp theo Giá: Thấp-Cao");
    } else {
      sortButton.text("Sắp xếp theo Ngày: Mới nhất"); // Mặc định
    }
  }

  // Khởi tạo nội dung nút
  updateButtonText();

  // Xử lý sự kiện nhấn nút
  sortButton.on("click", function () {
    let nextOrder;

    // Logic chuyển đổi luân phiên: Mới nhất -> Tên -> Giá -> Mới nhất
    if (currentOrder === "date_desc" || currentOrder === "") {
      nextOrder = "name_asc";
    } else if (currentOrder === "name_asc") {
      nextOrder = "price_asc";
    } else if (currentOrder === "price_asc") {
      nextOrder = "date_desc";
    }

    // Chuyển hướng với tham số mới và reset về trang 1
    window.location.href = `/admin?page=1&orderBy=${nextOrder}`;
  });

  // Cập nhật link phân trang để luôn giữ lại tham số sắp xếp hiện tại
  // Đây là bước quan trọng vì JS không thể đọc biến EJS sau khi render
  $(".pagination .page-link").each(function () {
    let href = $(this).attr("href");

    // Xóa tham số orderBy cũ (nếu có)
    href = href.replace(/&orderBy=[^&]*/g, "");

    // Thêm tham số orderBy hiện tại vào link
    if (currentOrder !== "date_desc") {
      $(this).attr("href", href + `&orderBy=${currentOrder}`);
    } else {
      // Nếu là mặc định, vẫn sử dụng href ban đầu từ EJS (không cần thêm orderBy)
      $(this).attr("href", href);
    }
  });
});
