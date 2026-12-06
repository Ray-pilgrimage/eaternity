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
      form: {
        gioiTinh: 'Giới tính',
        gioiTinhLuaChon: { nam: 'Nam', nu: 'Nữ' },
        tuoi: 'Tuổi',
        chieuCao: 'Cao (cm)',
        canNang: 'Nặng (kg)',
        mucVanDong: 'Mức vận động',
        mucVanDongLuaChon: {
          it: { ten: 'Ít', moTa: 'Ngồi học, ít đi lại' },
          nhe: { ten: 'Nhẹ', moTa: 'Tập 1–3 buổi/tuần' },
          vua: { ten: 'Vừa', moTa: 'Tập 3–5 buổi/tuần' },
          nhieu: { ten: 'Nhiều', moTa: 'Tập 6–7 buổi/tuần' },
          rat_nhieu: { ten: 'Rất nhiều', moTa: 'Tập nặng mỗi ngày hoặc làm việc chân tay' },
        },
        mucTieu: 'Mục tiêu',
        mucTieuLuaChon: { giam_can: 'Giảm cân', giu_can: 'Giữ cân', tang_can: 'Tăng cân', tang_co: 'Tăng cơ' },
        cheDoAn: 'Chế độ ăn',
        cheDoAnLuaChon: { binh_thuong: 'Bình thường', chay: 'Ăn chay' },
        nganSach: 'Ngân sách ăn uống mỗi ngày (đ)',
        nganSachGoiY: 'Ví dụ: 100.000',
        luu: 'Lưu hồ sơ',
        daLuu: 'Đã lưu hồ sơ trên trình duyệt này.',
        conLoi: 'Còn thông tin chưa đúng, xem các ô báo đỏ.',
        mucTieuNgay: 'Mục tiêu mỗi ngày',
        choCongThuc: 'Mục tiêu kcal, protein, carb, fat và nước sẽ hiện ở đây khi ghép công thức dinh dưỡng.',
        luuTam: 'Hồ sơ đang lưu trên trình duyệt này; đổi máy hoặc xóa dữ liệu trình duyệt sẽ mất.',
      },
    },
    notFound: {
      title: 'Không tìm thấy trang',
      back: 'Về Tổng quan',
    },
  },
  planHeading: 'Sẽ có ở màn hình này',
} as const
