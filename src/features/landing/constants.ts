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

export const LIFT_STEPS = [
  {
    title: "Đưa xe lên cầu",
    description: "Xe kêu dưới gầm, chảy dầu hay lệch lái thì phải nhìn từ bên dưới mới rõ.",
  },
  {
    title: "Nâng khỏi mặt sàn",
    description: "Bốn bánh treo tự do để kiểm tra phanh, lốp và độ rơ của từng bánh.",
  },
  {
    title: "Soi kỹ dưới gầm",
    description: "Xem giảm xóc, đường ống và các vết rò rỉ. Xe đang có dấu hiệu lạ thì gọi xưởng.",
  },
] as const;

/** Ghi nguồn bắt buộc theo giấy phép CC BY 4.0 của mô hình xe. */
export const MODEL_CREDIT = {
  sourceUrl:
    "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
} as const;

/** Nhãn gắn vào chi tiết xe trong cảnh 3D: tọa độ theo xe (m), khoảng hiện theo tiến độ cuộn. */
export const LIFT_HOTSPOTS = [
  { label: "Tay nâng", position: [0.95, 0.05, 0.75], from: 0.2, to: 0.4 },
  { label: "Phanh", position: [1.12, 0.42, 1.4], from: 0.5, to: 0.72 },
  { label: "Lốp", position: [-1.14, 0.22, 1.5], from: 0.5, to: 0.72 },
  { label: "Cácte dầu", position: [0, 0, 1.1], from: 0.86, to: 1.1 },
  { label: "Giảm xóc", position: [-0.68, 0.35, 1.55], from: 0.86, to: 1.1 },
  { label: "Ống xả", position: [0.3, 0.02, -0.5], from: 0.86, to: 1.1 },
] as const;
