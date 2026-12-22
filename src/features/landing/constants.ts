/** Thông tin công khai, lấy từ hồ sơ Google Maps của xưởng (22/12/2026). */
export const GARAGE_CONTACT = {
  name: "Gara ô tô Cường Đạt",
  address: "Dãn Dân Thổ Hoàng, Ân Thi, Hưng Yên",
  phoneDisplay: "0386 829 366",
  phoneHref: "tel:+84386829366",
  latitude: "20.8108089",
  longitude: "106.0785961",
  mapsUrl: "https://maps.app.goo.gl/6vjvDYUyKJDQ2rkb7",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=20.8108089%2C106.0785961",
  // Ghim theo tọa độ: nhúng theo mã địa điểm làm ghim lệch khoảng 700 m, ra ngoài khung.
  mapsEmbedUrl:
    "https://www.google.com/maps?q=20.8108089,106.0785961&hl=vi&z=16&output=embed",
} as const;

export const OPENING_HOURS = [
  { day: "Chủ nhật đến thứ Sáu", hours: "7:00 – 17:30" },
  { day: "Thứ Bảy", hours: "Nghỉ" },
] as const;

export const SERVICES = [
  {
    name: "Bảo dưỡng",
    description: "Thay dầu, lọc và kiểm tra các hạng mục định kỳ theo số km xe đã chạy.",
  },
  {
    name: "Máy và điện",
    description: "Tìm nguyên nhân xe khó nổ, hao xăng, báo lỗi trên táp-lô và sửa đúng chỗ hỏng.",
  },
  {
    name: "Thay phụ tùng",
    description: "Kiểm tra và thay chi tiết đã mòn, hỏng khi xe kêu, rung hoặc lệch lái.",
  },
  {
    name: "Đồng sơn",
    description: "Gò hàn, nắn vết móp, xử lý trầy xước và sơn lại theo màu xe.",
  },
] as const;

export const NAV_LINKS = [
  { label: "Dịch vụ", href: "#dich-vu" },
  { label: "Giờ mở cửa", href: "#gio-mo-cua" },
  { label: "Bản đồ", href: "#ban-do" },
] as const;
