/* Dữ liệu mẫu cho giao diện CSKH tự động.
   Khi tích hợp vào CRM: thay object này bằng dữ liệu lấy từ API (xem README.md). */
window.CSKH_DATA = {
  spa: { name: 'Hương Spa', branch: 'Cơ sở Hà Nội' },

  groups: [
    { id: 'moi', name: 'Khách mới' },
    { id: 'truoc', name: 'Sắp đến hẹn' },
    { id: 'sau', name: 'Vừa làm dịch vụ' },
    { id: 'lieutrinh', name: 'Đang theo liệu trình' },
    { id: 'hetgoi', name: 'Sắp hết gói' },
    { id: 'ngudong', name: 'Lâu chưa quay lại' },
    { id: 'dacbiet', name: 'Dịp đặc biệt' },
    { id: 'danhgia', name: 'Đánh giá & khiếu nại' },
    { id: 'mualai', name: 'Mua lại & công nợ' }
  ],

  stages: [
    { id: 'moi', name: 'Khách mới', desc: 'Đến lần đầu trong 7 ngày', count: 18, icon: 'userplus' },
    { id: 'truoc', name: 'Sắp đến hẹn', desc: 'Có lịch trong 2 ngày tới', count: 42, icon: 'calendar' },
    { id: 'sau', name: 'Vừa làm dịch vụ', desc: 'Trong 3 ngày qua', count: 27, icon: 'sparkle' },
    { id: 'lieutrinh', name: 'Đang theo liệu trình', desc: 'Gói còn buổi, đến đều', count: 96, icon: 'repeat' },
    { id: 'hetgoi', name: 'Sắp hết gói', desc: 'Còn ít buổi hoặc sắp hết hạn', count: 23, icon: 'package' },
    { id: 'ngudong', name: 'Lâu chưa quay lại', desc: 'Quá chu kỳ quen thuộc', count: 61, icon: 'moon' }
  ],

  stageCust: {
    moi: [
      { n: 'Bùi Ngọc Ánh', i: 'Soi da lần đầu · 28/11', next: 'Đã gửi cảm ơn · chờ đặt lần 2' },
      { n: 'Đinh Thu Trang', i: 'Gội đầu dưỡng sinh · 01/12', next: 'Gửi ưu đãi lần 2 lúc 15:00' },
      { n: 'Lý Gia Hân', i: 'Massage body · hôm nay 10:05', next: 'Gửi cảm ơn lúc 13:05' }
    ],
    truoc: [
      { n: 'Phạm Thu Hà', i: 'Hẹn 14:00 hôm nay · KTV Hà Phương', next: 'Chưa xác nhận · lễ tân gọi lúc 12:00' },
      { n: 'Trần Minh Tuấn', i: 'Hẹn 18:00 ngày 03/12', next: 'Đã bấm Xác nhận' },
      { n: 'Nguyễn Thị Lan', i: 'Hẹn 08:30 ngày 05/12', next: 'Nhắc lịch lúc 09:00 ngày 04/12' }
    ],
    sau: [
      { n: 'Nguyễn Thị Lan', i: 'Trị nám Laser · hôm qua 15:30', next: 'Báo đỏ rát · đã báo KTV Hương Lan' },
      { n: 'Võ Kim Ngân', i: 'Peel da · hôm qua 17:00', next: 'Hỏi thăm lúc 14:00' },
      { n: 'Trần Minh Tuấn', i: 'Massage body · hôm nay 10:05', next: 'Chấm 2 sao · đã báo quản lý' }
    ],
    lieutrinh: [
      { n: 'Lê Hoàng Yến', i: 'Triệt lông body · buổi 6/12', next: 'Trễ 12 ngày · lễ tân gọi hôm nay' },
      { n: 'Phạm Thu Hà', i: 'Triệt lông body BH 2 năm · buổi 2/12', next: 'Buổi tiếp dự kiến 05/12' },
      { n: 'Hồ Bảo Châu', i: 'Trị mụn chuyên sâu · buổi 3/6', next: 'Nhắc buổi 4 lúc 10:00 ngày 04/12' }
    ],
    hetgoi: [
      { n: 'Vũ Thị Hằng', i: 'Gội đầu dưỡng sinh · còn 1 buổi', next: 'Tin gia hạn đang chờ duyệt' },
      { n: 'Trần Minh Tuấn', i: 'Massage body · còn 2 buổi', next: 'KTV tư vấn gia hạn ở buổi tới' },
      { n: 'Mai Phương Thảo', i: 'Trị nám · hết hạn 31/12, còn 4 buổi', next: 'Đã nhắc · báo quản lý' }
    ],
    ngudong: [
      { n: 'Đỗ Mai Anh', i: 'VIP · 34 ngày chưa đến (thường 14 ngày)', next: 'Quản lý gọi hôm nay' },
      { n: 'Trịnh Thanh Vân', i: '45 ngày chưa đến (thường 30 ngày)', next: 'Đã hỏi thăm · khách đã trả lời' },
      { n: 'Cao Minh Thư', i: '96 ngày chưa đến', next: 'Ưu đãi 15% đang chờ duyệt' }
    ]
  },

  /* Mỗi kịch bản: when = câu mô tả thời điểm, phần tử object là tham số chủ spa chỉnh được.
     w = mỗi đơn vị thay đổi làm số khách khớp thay đổi bao nhiêu (chỉ để minh họa). */
  rules: [
    { id: 'r1', g: 'truoc', name: 'Nhắc lịch hẹn', on: true, mode: 'auto', ch: 'zalo', icon: 'calendar',
      when: ['Trước giờ hẹn', { k: 'd', v: 1, min: 0, max: 7, u: 'ngày', w: -6 }, 'gửi lúc', { k: 't', v: '09:00', type: 'time' }],
      conds: [['Trạng thái lịch hẹn', 'là', 'Đã đặt']],
      act: 'Gửi tin nhắc kèm nút Xác nhận / Đổi lịch',
      msg: 'Dạ {ten} ơi, {spa} xin nhắc lịch hẹn của mình lúc {gio_hen} ngày {ngay_hen} với {ktv} ạ. Mình bấm Xác nhận giúp em nhé!',
      btn: ['Xác nhận', 'Đổi lịch'], base: 38, stat: '126 khách tuần này · 92% đã xác nhận' },

    { id: 'r2', g: 'truoc', name: 'Gọi khách chưa xác nhận lịch', on: true, mode: 'staff', ch: 'call', icon: 'phone',
      when: ['Còn', { k: 'h', v: 2, min: 1, max: 12, u: 'giờ', w: 2 }, 'đến giờ hẹn mà khách chưa xác nhận'],
      conds: [['Trạng thái lịch hẹn', 'là', 'Chưa xác nhận']],
      act: 'Giao lễ tân gọi điện xác nhận',
      msg: 'Chào {ten}, em gọi từ {spa} để xác nhận lịch {gio_hen} ngày {ngay_hen} với {ktv}. Nếu bận, mời khách dời sang khung giờ trống gần nhất.',
      btn: [], base: 6, stat: '9 cuộc gọi tuần này · giữ được 7 lịch' },

    { id: 'r3', g: 'truoc', name: 'Đặt cọc với khách hay bỏ hẹn', on: false, mode: 'approve', ch: 'zalo', icon: 'wallet',
      when: ['Khách đã bỏ hẹn từ', { k: 'n', v: 2, min: 1, max: 5, u: 'lần', w: -1.5 }, 'trở lên thì đặt cọc', { k: 'p', v: 20, min: 10, max: 50, step: 10, u: '%' }],
      conds: [['Dịch vụ', 'là', 'Dịch vụ trên 1 triệu']],
      act: 'Gửi link đặt cọc để giữ lịch',
      msg: 'Dạ {ten} ơi, để giữ chỗ cho lịch {gio_hen} ngày {ngay_hen}, mình đặt cọc giúp em ạ. Tiền cọc được trừ thẳng vào hóa đơn.',
      btn: ['Đặt cọc ngay'], base: 4, stat: '' },

    { id: 'r4', g: 'sau', name: 'Hỏi thăm sau dịch vụ xâm lấn', on: true, mode: 'auto', ch: 'zalo', icon: 'sparkle',
      when: ['Sau khi làm xong', { k: 'h', v: 24, min: 6, max: 72, step: 6, u: 'giờ' }],
      conds: [['Nhóm dịch vụ', 'là', 'Laser, Peel, Lăn kim']],
      act: 'Hỏi thăm. Khách bấm "Cần hỗ trợ" thì báo khẩn cho KTV và quản lý',
      msg: 'Dạ {ten} ơi, em là {spa}. Da mình sau buổi {dich_vu} thế nào rồi ạ? Mình nhớ thoa kem phục hồi và tránh nắng giúp em nhé.',
      btn: ['Da bình thường', 'Hơi đỏ rát', 'Cần hỗ trợ'], base: 11, stat: '31 khách tuần này · 2 ca cần hỗ trợ' },

    { id: 'r5', g: 'sau', name: 'Hỏi thăm sau massage, trị liệu', on: true, mode: 'auto', ch: 'zalo', icon: 'heart',
      when: ['Sau buổi làm', { k: 'd', v: 3, min: 1, max: 7, u: 'ngày' }],
      conds: [['Nhóm dịch vụ', 'là', 'Massage, Trị liệu cổ vai gáy']],
      act: 'Gửi tin hỏi thăm và lời dặn chăm sóc tại nhà',
      msg: 'Dạ {ten} ơi, sau buổi {dich_vu} mình thấy người nhẹ nhõm hơn chưa ạ? Mình nhớ uống đủ nước và giữ ấm vùng vai gáy nhé.',
      btn: ['Đỡ nhiều rồi', 'Vẫn còn mỏi'], base: 14, stat: '42 khách tuần này · 30 đã trả lời' },

    { id: 'r6', g: 'sau', name: 'Xin chấm điểm dịch vụ', on: true, mode: 'auto', ch: 'zalo', icon: 'star',
      when: ['Sau khi thanh toán', { k: 'h', v: 2, min: 1, max: 24, u: 'giờ' }],
      conds: [['Hóa đơn', 'có', 'Dịch vụ']],
      act: 'Gửi tin xin chấm điểm 3 mức',
      msg: 'Cảm ơn {ten} đã ghé {spa} hôm nay. Mình thấy buổi làm với {ktv} thế nào ạ?',
      btn: ['5 sao · Rất hài lòng', '3–4 sao · Tạm được', '1–2 sao · Chưa hài lòng'], base: 19, stat: '84 lượt chấm · trung bình 4,7 sao' },

    { id: 'r7', g: 'lieutrinh', name: 'Nhắc buổi liệu trình tiếp theo', on: true, mode: 'auto', ch: 'zalo', icon: 'repeat',
      when: ['Đến ngày dự kiến buổi tiếp mà chưa đặt lịch thì nhắc lúc', { k: 't', v: '10:00', type: 'time' }, 'trễ quá', { k: 'd', v: 7, min: 3, max: 14, u: 'ngày', w: -1 }, 'thì giao nhân viên gọi'],
      conds: [['Số buổi còn lại', '≥', '1']],
      act: 'Gửi tin nhắc kèm giờ trống của KTV quen',
      msg: 'Dạ {ten} ơi, đã đến {buoi_tiep} của gói {ten_goi} rồi ạ. {ktv} còn trống sáng thứ Bảy, mình muốn em giữ chỗ không ạ?',
      btn: ['Giữ chỗ giúp tôi', 'Chọn giờ khác'], base: 17, stat: '58 khách tuần này · 41 đã đặt lại' },

    { id: 'r8', g: 'hetgoi', name: 'Gói sắp hết buổi', on: true, mode: 'approve', ch: 'zalo', icon: 'package',
      when: ['Gói chỉ còn', { k: 'n', v: 2, min: 1, max: 4, u: 'buổi', w: 4 }],
      conds: [['Hạng khách', 'không phải', 'Khách vãng lai']],
      act: 'Báo KTV tư vấn gia hạn ở buổi tới, gửi ưu đãi gia hạn',
      msg: 'Dạ {ten} ơi, gói {ten_goi} của mình còn {so_buoi_con} buổi. Nếu gia hạn trước ngày {han_goi}, mình được giảm 10% cho gói mới ạ.',
      btn: ['Tư vấn cho tôi'], base: 9, stat: '12 khách tuần này · 5 đã gia hạn' },

    { id: 'r9', g: 'hetgoi', name: 'Gói sắp hết hạn nhưng còn nhiều buổi', on: true, mode: 'auto', ch: 'zalo', icon: 'clock',
      when: ['Hạn gói còn', { k: 'd', v: 30, min: 10, max: 60, step: 5, u: 'ngày', w: 0.2 }, 'mà vẫn còn từ', { k: 'n', v: 3, min: 2, max: 10, u: 'buổi', w: -1 }],
      conds: [],
      act: 'Nhắc khách dùng nốt buổi, báo quản lý theo dõi',
      msg: 'Dạ {ten} ơi, gói {ten_goi} của mình còn {so_buoi_con} buổi và hết hạn ngày {han_goi}. Mình sắp xếp lịch để không bị mất buổi nhé ạ!',
      btn: ['Đặt lịch ngay'], base: 7, stat: '7 khách · 3 đã đặt lịch' },

    { id: 'r10', g: 'ngudong', name: 'Hỏi thăm khách lâu chưa quay lại', on: true, mode: 'auto', ch: 'zalo', icon: 'moon',
      when: ['Chưa quay lại quá', { k: 'x', v: 1.5, min: 1, max: 3, step: 0.5, u: 'lần chu kỳ', w: -12 }, 'quen thuộc của chính khách đó'],
      conds: [['Số lần đã đến', '≥', '2']],
      note: 'Chu kỳ quen thuộc là khoảng cách trung bình giữa các lần đến của từng khách. Ví dụ khách thường 14 ngày đến 1 lần thì sau 21 ngày chưa đến sẽ được hỏi thăm. Khách VIP được giao quản lý gọi thay vì nhắn tin.',
      act: 'Gửi tin hỏi thăm. Khách VIP thì giao quản lý gọi',
      msg: 'Dạ {ten} ơi, lâu rồi {spa} chưa được gặp mình. Dạo này mình khỏe không ạ? Tuần này {ktv} có vài khung giờ đẹp, mình ghé chơi nhé!',
      btn: ['Đặt lịch', 'Để sau'], base: 22, stat: '61 khách · 14 đã quay lại' },

    { id: 'r11', g: 'ngudong', name: 'Ưu đãi giữ chân khách sắp mất', on: true, mode: 'approve', ch: 'zalo', icon: 'gift',
      when: ['Chưa quay lại quá', { k: 'd', v: 90, min: 45, max: 180, step: 15, u: 'ngày', w: -0.15 }, 'thì tặng mã giảm', { k: 'p', v: 15, min: 5, max: 30, step: 5, u: '%' }],
      conds: [['Số lần đã đến', '≥', '2']],
      act: 'Gửi mã giảm giá có hạn 14 ngày',
      msg: 'Dạ {ten} ơi, {spa} nhớ mình lắm! Em gửi mình mã {voucher} giảm 15% cho lần ghé tới, dùng trong 14 ngày ạ.',
      btn: ['Đặt lịch dùng mã'], base: 33, stat: '20 mã đã gửi · 6 khách quay lại' },

    { id: 'r12', g: 'moi', name: 'Cảm ơn khách lần đầu', on: true, mode: 'auto', ch: 'zalo', icon: 'userplus',
      when: ['Sau buổi đầu tiên', { k: 'h', v: 3, min: 1, max: 24, u: 'giờ' }],
      conds: [['Số lần đã đến', 'là', '1']],
      act: 'Gửi lời cảm ơn kèm ưu đãi cho lần ghé thứ 2',
      msg: 'Cảm ơn {ten} đã chọn {spa}! Lần ghé thứ 2 trong 30 ngày, mình được tặng 1 lần đắp mặt nạ phục hồi ạ.',
      btn: ['Đặt lịch lần 2'], base: 5, stat: '18 khách mới · 7 đã quay lại lần 2' },

    { id: 'r13', g: 'dacbiet', name: 'Chúc mừng sinh nhật', on: true, mode: 'auto', ch: 'zalo', icon: 'gift',
      when: ['Trước sinh nhật', { k: 'd', v: 3, min: 0, max: 14, u: 'ngày', w: 1 }, 'gửi quà, đúng ngày gửi lời chúc lúc', { k: 't', v: '08:30', type: 'time' }],
      conds: [['Ngày sinh', 'có', 'Đã khai báo']],
      act: 'Gửi voucher sinh nhật và lời chúc',
      msg: 'Chúc mừng sinh nhật {ten}! {spa} gửi mình voucher 200,000đ, dùng trong tháng sinh nhật ạ.',
      btn: ['Nhận quà'], base: 4, stat: '11 khách tháng này · 6 đã dùng quà' },

    { id: 'r14', g: 'danhgia', name: 'Cảnh báo đánh giá thấp', on: true, mode: 'staff', ch: 'call', icon: 'alert',
      when: ['Khách chấm từ', { k: 's', v: 2, min: 1, max: 4, u: 'sao', w: 2 }, 'trở xuống'],
      conds: [],
      act: 'Báo ngay cho quản lý, tạo việc gọi xin lỗi, tạm dừng tin khuyến mãi tới khách',
      msg: 'Gọi xin lỗi {ten}, hỏi rõ điều chưa hài lòng ở buổi {dich_vu} với {ktv}. Đề xuất làm lại hoặc tặng 1 buổi nếu lỗi từ spa.',
      btn: [], base: 2, stat: '2 phiếu đang mở' },

    { id: 'r15', g: 'danhgia', name: 'Mời đánh giá trên Google Maps', on: true, mode: 'auto', ch: 'zalo', icon: 'star',
      when: ['Khách chấm từ', { k: 's', v: 5, min: 4, max: 5, u: 'sao', w: 8 }, 'trở lên'],
      conds: [['Đã đánh giá Google', 'là', 'Chưa']],
      act: 'Gửi link đánh giá Google Maps',
      msg: 'Cảm ơn {ten} đã yêu quý {spa}! Mình dành 1 phút đánh giá giúp em trên Google Maps nhé, em cảm ơn nhiều ạ.',
      btn: ['Viết đánh giá'], base: 16, stat: '23 lời mời · 9 đánh giá mới' },

    { id: 'r16', g: 'mualai', name: 'Nhắc mua lại sản phẩm', on: true, mode: 'auto', ch: 'zalo', icon: 'bag',
      when: ['Trước ngày sản phẩm dự kiến dùng hết', { k: 'd', v: 7, min: 3, max: 14, u: 'ngày' }],
      conds: [['Sản phẩm', 'là', 'Serum, Kem dưỡng, Sữa rửa mặt']],
      note: 'Ngày dùng hết được tính tự động: ngày mua + dung tích ÷ lượng dùng mỗi ngày (khai báo trong mục Sản phẩm).',
      act: 'Nhắc mua lại, hỏi giao tận nơi hay lấy ở spa',
      msg: 'Dạ {ten} ơi, lọ Serum dưỡng ẩm mình mua chắc sắp hết rồi ạ. Mình cần em giao thêm hay để sẵn ở quầy lần tới ạ?',
      btn: ['Giao tận nơi', 'Lấy ở spa'], base: 8, stat: '15 lời nhắc · 6 đơn mua lại' },

    { id: 'r17', g: 'mualai', name: 'Nhắc công nợ', on: true, mode: 'approve', ch: 'zalo', icon: 'wallet',
      when: ['Khách còn nợ quá', { k: 'd', v: 7, min: 3, max: 30, u: 'ngày', w: -0.2 }],
      conds: [['Công nợ', '≥', '500,000']],
      act: 'Gửi tin nhắc kèm mã QR thanh toán',
      msg: 'Dạ {ten} ơi, {spa} gửi mình thông tin khoản còn lại {cong_no}đ. Mình quét mã QR để thanh toán nhanh giúp em nhé ạ.',
      btn: ['Xem mã QR'], base: 6, stat: '4 khách · thu được 5,400,000' }
  ],

  vars: [
    { k: 'ten', l: 'Tên khách' }, { k: 'dich_vu', l: 'Dịch vụ' }, { k: 'ten_goi', l: 'Tên gói' },
    { k: 'so_buoi_con', l: 'Số buổi còn' }, { k: 'buoi_tiep', l: 'Buổi tiếp theo' }, { k: 'ngay_hen', l: 'Ngày hẹn' },
    { k: 'gio_hen', l: 'Giờ hẹn' }, { k: 'ktv', l: 'Kỹ thuật viên' }, { k: 'han_goi', l: 'Hạn gói' },
    { k: 'voucher', l: 'Mã ưu đãi' }, { k: 'cong_no', l: 'Công nợ' }, { k: 'spa', l: 'Tên spa' }
  ],

  samples: [
    { label: 'Nguyễn Thị Lan · Trị nám Laser', vars: { ten: 'chị Lan', ho_ten: 'Nguyễn Thị Lan', dich_vu: 'Trị nám Laser', ten_goi: 'Trị nám Laser 10 buổi', so_buoi_con: '6', buoi_tiep: 'buổi 5', ngay_hen: '05/12', gio_hen: '08:30', ktv: 'chị Hương Lan', han_goi: '31/12/2026', voucher: 'GIAM15', cong_no: '1,200,000', spa: 'Hương Spa' } },
    { label: 'Trần Minh Tuấn · Massage body', vars: { ten: 'anh Tuấn', ho_ten: 'Trần Minh Tuấn', dich_vu: 'Massage body', ten_goi: 'Massage body 10 buổi', so_buoi_con: '2', buoi_tiep: 'buổi 9', ngay_hen: '03/12', gio_hen: '18:00', ktv: 'chị Tuệ Minh', han_goi: '15/01/2027', voucher: 'QUAYLAI15', cong_no: '0', spa: 'Hương Spa' } },
    { label: 'Phạm Thu Hà · Triệt lông body', vars: { ten: 'chị Hà', ho_ten: 'Phạm Thu Hà', dich_vu: 'Triệt lông body', ten_goi: 'Triệt lông body BH 2 năm', so_buoi_con: '10', buoi_tiep: 'buổi 3', ngay_hen: '05/12', gio_hen: '14:00', ktv: 'chị Hà Phương', han_goi: '01/12/2028', voucher: 'SINHNHAT', cong_no: '2,217,500', spa: 'Hương Spa' } }
  ],

  schedule: [
    { t: '08:30', rule: 'r13', n: 2, st: 'done' },
    { t: '09:00', rule: 'r1', n: 38, st: 'done' },
    { t: '10:00', rule: 'r7', n: 17, st: 'done' },
    { t: '10:00', rule: 'r10', n: 9, st: 'done' },
    { t: '12:00', rule: 'r2', n: 3, st: 'next' },
    { t: '14:00', rule: 'r4', n: 11, st: 'later' },
    { t: '15:00', rule: 'r12', n: 5, st: 'later' },
    { t: '17:00', rule: 'r6', n: 19, st: 'later' },
    { t: '19:00', rule: 'r16', n: 4, st: 'later' }
  ],

  kpi: { back: 64, money: '38,500,000', avg: '601,600' },
  results: [
    { l: 'Tỉ lệ khách bỏ hẹn', b: 14, a: 6 },
    { l: 'Khách quay lại trong 60 ngày', b: 52, a: 68 },
    { l: 'Hoàn thành liệu trình đúng hạn', b: 61, a: 79 }
  ],

  tasks: [
    { id: 't1', pri: 'khan', name: 'Nguyễn Thị Lan', phone: '0912 ••• 318', info: 'Trị nám Laser · buổi 4/10 · hôm qua 15:30', tag: 'Khách báo đỏ rát sau Laser', src: 'Hỏi thăm sau dịch vụ xâm lấn', hint: 'Hỏi tình trạng da, dặn chườm mát và tạm ngưng kem treatment. Mời ghé spa trong hôm nay để KTV kiểm tra miễn phí.', staff: 'KTV Hương Lan' },
    { id: 't2', pri: 'khan', name: 'Trần Minh Tuấn', phone: '0988 ••• 102', info: 'Massage body · hôm nay 10:05', tag: 'Chấm 2 sao: "phòng lạnh, chờ 20 phút"', src: 'Cảnh báo đánh giá thấp', hint: 'Xin lỗi anh, ghi nhận góp ý về phòng và thời gian chờ. Đề xuất tặng 1 buổi massage cổ vai gáy ở lần tới.', staff: 'Quản lý Diệp' },
    { id: 't3', pri: 'cao', name: 'Phạm Thu Hà', phone: '0904 ••• 557', info: 'Triệt lông body · hẹn 14:00 hôm nay', tag: 'Chưa xác nhận lịch 14:00 hôm nay', src: 'Gọi khách chưa xác nhận lịch', hint: 'Xác nhận lịch 14:00 với KTV Hà Phương. Nếu chị bận, mời dời sang 17:00 cùng ngày.', staff: 'Lễ tân Ngọc' },
    { id: 't4', pri: 'cao', name: 'Lê Hoàng Yến', phone: '0936 ••• 840', info: 'Triệt lông body · còn 7 buổi', tag: 'Trễ buổi liệu trình 12 ngày', src: 'Nhắc buổi liệu trình tiếp theo', hint: 'Hỏi thăm, nhắc buổi 6 để không ảnh hưởng hiệu quả. KTV Tuệ Minh còn trống thứ Sáu 09:00.', staff: 'Lễ tân Ngọc' },
    { id: 't5', pri: 'thuong', name: 'Đỗ Mai Anh', phone: '0977 ••• 263', info: 'Khách VIP · đã chi 48,200,000', tag: 'VIP 34 ngày chưa quay lại (thường 14 ngày)', src: 'Hỏi thăm khách lâu chưa quay lại', hint: 'Hỏi thăm sức khỏe, giới thiệu liệu trình cấp ẩm mùa đông. Chưa cần nhắc ưu đãi.', staff: 'Quản lý Diệp' },
    { id: 't6', pri: 'thuong', name: 'Vũ Thị Hằng', phone: '0915 ••• 491', info: 'Gội đầu dưỡng sinh · còn 1 buổi', tag: 'Gói còn 1 buổi', src: 'Gói sắp hết buổi', hint: 'Tư vấn gia hạn gói 20 buổi, giảm 10% nếu đăng ký trước 15/12.', staff: 'KTV Hà Phương' },
    { id: 't7', pri: 'thuong', name: 'Bùi Ngọc Ánh', phone: '0868 ••• 125', info: 'Khách mới · soi da 28/11', tag: 'Hẹn gọi lại sau 17:00', src: 'Ghi chú của lễ tân', hint: 'Chị Ánh đang cân nhắc gói Trị mụn 6 buổi. Nhắc lại ưu đãi khách mới còn đến 05/12.', staff: 'Lễ tân Ngọc' },
    { id: 't8', pri: 'thuong', name: 'Hoàng Thanh Thủy', phone: '0983 ••• 736', info: 'Công nợ 2,217,500 · 10 ngày', tag: 'Đã nhắc qua Zalo nhưng chưa thanh toán', src: 'Nhắc công nợ', hint: 'Nhắc nhẹ nhàng khoản còn lại, gửi mã QR qua Zalo hoặc hẹn thanh toán ở buổi tới.', staff: 'Lễ tân Ngọc' }
  ],

  approvals: [
    { id: 'a1', rule: 'r8', cust: 'Vũ Thị Hằng', why: 'Gói Gội đầu dưỡng sinh còn 1 buổi', vars: { ten: 'chị Hằng', ten_goi: 'Gội đầu dưỡng sinh 20 buổi', so_buoi_con: '1', han_goi: '15/12/2026' } },
    { id: 'a2', rule: 'r11', cust: 'Cao Minh Thư', why: '96 ngày chưa quay lại', vars: { ten: 'chị Thư', voucher: 'NHOCHI15' } },
    { id: 'a3', rule: 'r17', cust: 'Hoàng Thanh Thủy', why: 'Còn nợ 2,217,500 quá 10 ngày', vars: { ten: 'chị Thủy', cong_no: '2,217,500' } },
    { id: 'a4', rule: 'r8', cust: 'Trần Minh Tuấn', why: 'Gói Massage body còn 2 buổi', vars: { ten: 'anh Tuấn', ten_goi: 'Massage body 10 buổi', so_buoi_con: '2', han_goi: '15/01/2027' } },
    { id: 'a5', rule: 'r11', cust: 'Ngô Thị Huyền', why: '102 ngày chưa quay lại', vars: { ten: 'chị Huyền', voucher: 'NHOCHI15' } }
  ],

  logStatus: { sent: ['Đã gửi', ''], seen: ['Đã xem', 's-next'], reply: ['Khách đã trả lời', 's-reply'], err: ['Lỗi Zalo · đã gửi SMS', 's-err'] },
  logs: [
    { t: '11:02', c: 'Trịnh Thanh Vân', rule: 'r10', s: 'reply', rep: 'Cuối tuần chị qua nhé em' },
    { t: '10:41', c: 'Nguyễn Thị Lan', rule: 'r4', s: 'reply', rep: 'Bấm "Hơi đỏ rát"' },
    { t: '10:05', c: 'Hồ Bảo Châu', rule: 'r7', s: 'seen' },
    { t: '10:00', c: 'Lê Hoàng Yến', rule: 'r7', s: 'sent' },
    { t: '09:00', c: 'Phạm Thu Hà', rule: 'r1', s: 'sent' },
    { t: '09:00', c: 'Trần Minh Tuấn', rule: 'r1', s: 'reply', rep: 'Bấm "Xác nhận"' },
    { t: '09:00', c: 'Nguyễn Văn Khoa', rule: 'r1', s: 'err', ch: 'Zalo → SMS' },
    { t: '08:30', c: 'Đặng Thùy Linh', rule: 'r13', s: 'reply', rep: 'Cảm ơn spa nhiều ạ' },
    { t: '08:30', c: 'Phan Quỳnh Như', rule: 'r13', s: 'seen' },
    { t: 'Hôm qua 19:00', c: 'Lý Thu Cúc', rule: 'r16', s: 'reply', rep: 'Bấm "Giao tận nơi"' }
  ],

  prio: [
    'Cảnh báo khẩn (phản ứng sau dịch vụ, đánh giá thấp)',
    'Lịch hẹn (nhắc lịch, xác nhận)',
    'Chăm sóc sau dịch vụ và liệu trình',
    'Sinh nhật, dịp đặc biệt',
    'Ưu đãi, khuyến mãi'
  ]
};
