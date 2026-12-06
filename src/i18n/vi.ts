// Toàn bộ chữ trên giao diện để ở đây, để sửa câu chữ một chỗ là đổi khắp app.
export const vi = {
  appName: 'EATERNITY',
  nav: {
    tongQuan: 'Tổng quan',
    nhatKy: 'Nhật ký',
    goiYMon: 'Gợi ý món',
    hoSo: 'Hồ sơ',
  },
  estimateNote: 'Số liệu là ước tính, không thay thế tư vấn y tế.',
  inProgress: 'Màn hình đang được xây dựng',
  pages: {
    tongQuan: {
      title: 'Chào bạn',
      subtitle: 'Lựa chọn nhỏ, năng lượng tốt hơn.',
      plan: [
        'Vòng năng lượng: calo còn lại so với mục tiêu',
        'Thanh protein, carb, fat',
        'Nước đã uống, nút +250 ml',
        'Ngân sách còn lại trong ngày',
      ],
    },
    nhatKy: {
      title: 'Nhật ký hôm nay',
      subtitle: 'Ghi lại món đã ăn và nước đã uống.',
      plan: ['Danh sách món đã ghi, chia theo bữa', 'Thêm món từ bảng món', 'Chụp ảnh để ghi món (Food Scanner)'],
    },
    goiYMon: {
      title: 'Hôm nay ăn gì?',
      subtitle: 'Gợi ý dựa trên phần dinh dưỡng còn thiếu và ngân sách.',
      plan: ['Chọn ngân sách bữa này', 'Lọc Ăn ngoài / Tự nấu', '3–5 món gợi ý kèm lý do'],
    },
    hoSo: {
      title: 'Hồ sơ của bạn',
      subtitle: 'Không cần đăng ký. Nhập vài thông tin để tính mục tiêu mỗi ngày.',
      plan: ['Tuổi, giới tính, chiều cao, cân nặng', 'Mức vận động, mục tiêu, chế độ ăn', 'Ngân sách mỗi ngày'],
      outOfScope:
        'App không dành cho người có bệnh lý, phụ nữ mang thai hoặc người có tiền sử rối loạn ăn uống. Hãy hỏi ý kiến chuyên gia.',
    },
    notFound: {
      title: 'Không tìm thấy trang',
      back: 'Về Tổng quan',
    },
  },
  planHeading: 'Sẽ có ở màn hình này',
} as const
