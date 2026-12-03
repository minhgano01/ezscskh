/* Dữ liệu mẫu bản V2 – dựa trên dữ liệu V1 (data.js), chỉnh theo thuật ngữ và chức năng có sẵn của EZS
   (tham khảo huongdan.ezs.vn, ezs.vn/phan-mem-spa-ezs, ezs.vn/phan-mem-spa-gia-re).
   ezs: 'co-san' = EZS đã có, 'nang-cap' = có nền tảng trong EZS và bổ sung thêm, 'moi' = đề xuất mới. */
(function () {
  const V = JSON.parse(JSON.stringify(window.CSKH_DATA));

  const patch = {
    r1: { name: 'Nhắc lịch hẹn trước 1 ngày', ch: 'app', ezs: 'co-san', uses: ['Bảng lịch', 'App Go Beauty', 'Zalo'],
      note: 'EZS đã tự nhắc lịch trước 1 ngày và 1 giờ. V2 thêm nút Xác nhận / Đổi lịch và ghi kết quả vào trạng thái trên Bảng lịch.' },
    r2: { name: 'Gọi khách chưa xác nhận lịch', ezs: 'nang-cap', uses: ['Bảng lịch', 'Mục cần xử lý', 'Giao việc'],
      act: 'Đưa vào Mục cần xử lý trên Bảng lịch và giao lễ tân gọi xác nhận' },
    r3: { name: 'Đặt cọc với khách hay "không đến"', ch: 'app', ezs: 'moi', uses: ['Chỉ số booking', 'QR thanh toán', 'Ví điện tử'],
      when: ['Khách bị đánh dấu "không đến" từ', { k: 'n', v: 2, min: 1, max: 5, u: 'lần', w: -1.5 }, 'trở lên thì đặt cọc', { k: 'p', v: 20, min: 10, max: 50, step: 10, u: '%' }],
      act: 'Gửi mã QR đặt cọc, tiền cọc vào ví điện tử và trừ vào hóa đơn' },
    r4: { ch: 'app', ezs: 'moi', uses: ['Hồ sơ da', 'Nhật ký khách hàng', 'Giao việc'],
      act: 'Hỏi thăm. Khách bấm "Cần hỗ trợ" thì giao việc khẩn cho KTV và ghi vào nhật ký khách hàng' },
    r5: { ch: 'app', ezs: 'moi', uses: ['Lịch sử dịch vụ', 'Nhật ký khách hàng'] },
    r6: { name: 'Mời đánh giá trên App sau buổi làm', ch: 'app', ezs: 'nang-cap', uses: ['Ký điện tử & đánh giá (iPad)', 'Đánh giá trên App'],
      when: ['Khách chưa đánh giá trên iPad lúc ra về, sau', { k: 'h', v: 2, min: 1, max: 24, u: 'giờ' }],
      act: 'Gửi thông báo App mời đánh giá dịch vụ' },
    r7: { name: 'Nhắc đặt lại theo lịch dự kiến buổi tiếp', ch: 'app', ezs: 'nang-cap', uses: ['Thẻ liệu trình', 'Lịch dự kiến buổi tiếp theo', 'Bảng lịch'],
      when: ['Đến lịch dự kiến buổi tiếp theo mà khách chưa đặt, nhắc lúc', { k: 't', v: '10:00', type: 'time' }, 'trễ quá', { k: 'd', v: 7, min: 3, max: 14, u: 'ngày', w: -1 }, 'thì giao CSKH gọi'],
      conds: [['Thẻ liệu trình', 'còn', '≥ 1 buổi']] },
    r8: { name: 'Thẻ liệu trình sắp hết buổi', ch: 'app', ezs: 'co-san', uses: ['Thẻ liệu trình', 'Báo cáo tồn dịch vụ'],
      when: ['Thẻ liệu trình chỉ còn', { k: 'n', v: 2, min: 1, max: 4, u: 'buổi', w: 4 }],
      msg: 'Dạ {ten} ơi, thẻ {ten_goi} của mình còn {so_buoi_con} buổi. Nếu gia hạn trước ngày {han_goi}, mình được giảm 10% cho thẻ mới ạ.' },
    r9: { name: 'Thẻ sắp hết hạn nhưng còn nhiều buổi', ch: 'app', ezs: 'nang-cap', uses: ['Thẻ liệu trình', 'Gia hạn thẻ', 'Báo cáo cảnh báo sớm'],
      act: 'Nhắc khách dùng nốt buổi, báo quản lý cân nhắc gia hạn thẻ',
      msg: 'Dạ {ten} ơi, thẻ {ten_goi} của mình còn {so_buoi_con} buổi và hết hạn ngày {han_goi}. Mình sắp xếp lịch để không bị mất buổi nhé ạ!' },
    r10: { ch: 'app', ezs: 'moi', uses: ['Báo cáo tần suất sử dụng', 'Báo cáo cảnh báo sớm', 'Cấp bậc khách hàng'],
      note: 'Chu kỳ quen thuộc lấy từ báo cáo tần suất sử dụng của từng khách. Ví dụ khách thường 14 ngày đến 1 lần thì sau 21 ngày chưa đến sẽ được hỏi thăm. Khách cấp bậc VIP được giao quản lý gọi thay vì nhắn tin.',
      act: 'Gửi tin hỏi thăm. Khách VIP thì giao quản lý gọi' },
    r11: { ch: 'app', ezs: 'nang-cap', uses: ['Voucher / Coupon', 'App Go Beauty'],
      act: 'Tạo voucher riêng cho khách, gửi qua App, hạn dùng 14 ngày' },
    r12: { ch: 'app', ezs: 'nang-cap', uses: ['Quyền lợi đăng ký lần đầu', 'Voucher / Coupon'] },
    r13: { ch: 'app', ezs: 'co-san', uses: ['Quyền lợi sinh nhật ngày / tháng', 'Voucher / Coupon'],
      msg: 'Chúc mừng sinh nhật {ten}! {spa} gửi mình voucher 200,000đ trong ví App, dùng trong tháng sinh nhật ạ.' },
    r14: { name: 'Cảnh báo đánh giá thấp', ezs: 'nang-cap', uses: ['Ký điện tử & đánh giá (iPad)', 'Đánh giá trên App', 'Giao việc'],
      when: ['Khách chấm từ', { k: 's', v: 2, min: 1, max: 4, u: 'sao', w: 2 }, 'trở xuống trên iPad hoặc App'] },
    r15: { ch: 'app', ezs: 'moi', uses: ['Đánh giá trên App'] },
    r16: { name: 'Nhắc khách sắp hết sản phẩm', ch: 'app', ezs: 'co-san', uses: ['Lịch sử mua hàng', 'Lọc khách sắp sử dụng hết sản phẩm'] },
    r17: { ch: 'app', ezs: 'nang-cap', uses: ['Công nợ', 'QR thanh toán'] }
  };
  const rename = {};
  V.rules.forEach(r => {
    const p = patch[r.id];
    if (!p) return;
    if (p.name && p.name !== r.name) rename[r.name] = p.name;
    Object.assign(r, p);
  });

  V.rules.push(
    { id: 'r18', g: 'truoc', name: 'Nhắc lịch hẹn trước 1 giờ', on: true, mode: 'auto', ch: 'app', icon: 'clock', ezs: 'co-san',
      uses: ['Bảng lịch', 'App Go Beauty'],
      when: ['Trước giờ hẹn', { k: 'h', v: 1, min: 1, max: 4, u: 'giờ' }],
      conds: [['Trạng thái lịch hẹn', 'là', 'Đã xác nhận']],
      act: 'Gửi lời nhắc kèm địa chỉ và chỗ gửi xe',
      msg: 'Dạ {ten} ơi, còn 1 tiếng nữa là đến lịch {gio_hen} với {ktv} rồi ạ. {spa} đã chuẩn bị sẵn phòng cho mình nhé!',
      btn: ['Xem đường đi'], base: 12, stat: '38 lượt nhắc hôm nay' },
    { id: 'r19', g: 'truoc', name: 'Lịch đặt online chưa được xác nhận', on: true, mode: 'staff', ch: 'call', icon: 'inbox', ezs: 'nang-cap',
      uses: ['Đặt lịch online (Web / App)', 'Mục cần xử lý'],
      when: ['Khách đặt qua Web hoặc App quá', { k: 'm', v: 15, min: 5, max: 60, step: 5, u: 'phút' }, 'chưa có lễ tân xác nhận'],
      conds: [], act: 'Đưa lên đầu Mục cần xử lý và báo lễ tân xác nhận',
      msg: 'Xác nhận lịch {gio_hen} ngày {ngay_hen} của {ten} đặt qua App. Nếu khung giờ đã kín, gợi ý giờ trống gần nhất.',
      btn: [], base: 3, stat: '11 lịch online hôm nay · xác nhận trung bình 6 phút' },
    { id: 'r20', g: 'lieutrinh', name: 'Nhắc buổi bảo hành', on: true, mode: 'auto', ch: 'app', icon: 'shield', ezs: 'moi',
      uses: ['Thẻ bảo hành', 'Bảng lịch'],
      when: ['Đến hạn buổi bảo hành trên thẻ bảo hành, nhắc trước', { k: 'd', v: 3, min: 1, max: 14, u: 'ngày' }],
      conds: [['Loại thẻ', 'là', 'Thẻ bảo hành']],
      act: 'Nhắc khách đặt buổi bảo hành miễn phí',
      msg: 'Dạ {ten} ơi, thẻ bảo hành {dich_vu} của mình đã đến kỳ làm buổi bảo hành miễn phí ạ. Mình muốn em giữ lịch tuần này không ạ?',
      btn: ['Đặt lịch bảo hành'], base: 9, stat: '14 khách tháng này · 10 đã đặt lịch' },
    { id: 'r21', g: 'hetgoi', name: 'Thẻ tiền sắp hết số dư', on: true, mode: 'approve', ch: 'app', icon: 'wallet', ezs: 'moi',
      uses: ['Thẻ tiền', 'Báo cáo sử dụng thẻ tiền'],
      when: ['Số dư thẻ tiền còn dưới', { k: 'b', v: 500, min: 100, max: 2000, step: 100, u: 'nghìn đồng', w: 0.01 }],
      conds: [['Loại thẻ', 'là', 'Thẻ tiền']],
      act: 'Gửi ưu đãi nạp thêm (ví dụ nạp 5 triệu được tiêu 6 triệu)',
      msg: 'Dạ {ten} ơi, thẻ tiền của mình còn dưới 500,000đ ạ. Tuần này nạp 5 triệu mình được tiêu 6 triệu, mình có muốn em giữ ưu đãi không ạ?',
      btn: ['Giữ ưu đãi cho tôi'], base: 6, stat: '6 khách · 2 đã nạp thêm' },
    { id: 'r22', g: 'dacbiet', name: 'Chúc mừng lên cấp bậc', on: true, mode: 'auto', ch: 'app', icon: 'star', ezs: 'co-san',
      uses: ['Cấp bậc khách hàng', 'Thông báo App'],
      when: ['Khi khách đạt ngưỡng chi tiêu và tự động lên cấp bậc mới'],
      conds: [], act: 'Gửi lời chúc và quyền lợi của cấp bậc mới',
      msg: 'Chúc mừng {ten} đã lên cấp bậc VIP của {spa}! Từ hôm nay mình được giảm 10% mọi dịch vụ và ưu tiên đặt lịch giờ đẹp ạ.',
      btn: ['Xem quyền lợi'], base: 3, stat: '5 khách lên cấp tháng này' }
  );
  V.rules.forEach(r => { if (!r.btn) r.btn = []; });

  V.tasks.forEach(t => { if (rename[t.src]) t.src = rename[t.src]; });
  const tp = {
    t1: { info: 'Thẻ liệu trình Trị nám Laser · buổi 4/10 · Hồ sơ da: da nhạy cảm' },
    t2: { tag: 'Chấm 2 sao trên iPad: "phòng lạnh, chờ 20 phút"' },
    t3: { tag: 'Chưa xác nhận lịch 14:00 hôm nay · Mục cần xử lý' },
    t4: { info: 'Thẻ liệu trình Triệt lông body · còn 7 buổi', tag: 'Trễ lịch dự kiến buổi tiếp 12 ngày' },
    t5: { info: 'Cấp bậc VIP · đã chi 48,200,000', tag: 'VIP 34 ngày chưa quay lại (thường 14 ngày)' },
    t6: { info: 'Thẻ liệu trình Gội đầu dưỡng sinh · còn 1 buổi', tag: 'Thẻ liệu trình còn 1 buổi', hint: 'Tư vấn gia hạn thẻ 20 buổi, giảm 10% nếu đăng ký trước 15/12.' },
    t8: { info: 'Công nợ 2,217,500 · 10 ngày', hint: 'Nhắc nhẹ nhàng khoản còn lại, đẩy mã QR thanh toán hoặc hẹn thanh toán ở buổi tới.' }
  };
  V.tasks.forEach(t => Object.assign(t, tp[t.id] || {}));
  V.approvals.forEach(a => { if (a.why) a.why = a.why.replace('Gói', 'Thẻ'); });

  /* Team CSKH: chia khách, chiến dịch, lịch sử chăm sóc */
  V.careStaff = [
    { n: 'CSKH Thảo', total: 142, today: 9, done: 4 },
    { n: 'CSKH Vy', total: 128, today: 7, done: 5 },
    { n: 'Lễ tân Ngọc', total: 63, today: 5, done: 2 },
    { n: 'Quản lý Diệp', total: 24, today: 3, done: 1 }
  ];
  V.unassigned = 37;
  V.campaigns = [
    { id: 'cp1', name: 'Khách còn buổi nhưng hơn 30 ngày chưa đến', crit: ['Thẻ liệu trình còn buổi', 'Lần đến gần nhất > 30 ngày'], total: 48, done: 21, win: 9, winL: 'đã đặt lịch', owner: 'CSKH Thảo', st: 'Đang chạy' },
    { id: 'cp2', name: 'Khách VIP có sinh nhật tháng 12', crit: ['Cấp bậc: VIP', 'Sinh nhật: tháng 12'], total: 16, done: 6, win: 3, winL: 'đã dùng quà', owner: 'Quản lý Diệp', st: 'Đang chạy' },
    { id: 'cp3', name: 'Khách mua Serum dưỡng ẩm hơn 45 ngày', crit: ['Đã mua: Serum dưỡng ẩm', 'Ngày mua > 45 ngày'], total: 31, done: 31, win: 12, winL: 'đơn mua lại', owner: 'CSKH Vy', st: 'Đã xong' },
    { id: 'cp4', name: 'Mời khách thân thiết làm cộng tác viên', crit: ['Cấp bậc: Thân thiết trở lên', 'Đánh giá ≥ 4 sao'], total: 60, done: 0, win: 0, winL: 'người đồng ý', owner: 'CSKH Vy', st: 'Chưa bắt đầu' }
  ];
  V.careLog = [
    { t: '11:05', s: 'CSKH Thảo', c: 'Đỗ Mai Anh', how: 'Gọi điện', res: 'Hẹn thứ Bảy 10:00', note: 'Khách bận công tác, thích trà gừng sau buổi làm' },
    { t: '10:42', s: 'CSKH Vy', c: 'Lý Thu Cúc', how: 'Tin nhắn App', res: 'Mua lại Serum, giao tận nơi', note: '' },
    { t: '10:20', s: 'Quản lý Diệp', c: 'Trần Minh Tuấn', how: 'Gọi điện', res: 'Đã xin lỗi, tặng 1 buổi cổ vai gáy', note: 'Kiểm tra điều hòa phòng 2' },
    { t: '09:48', s: 'CSKH Thảo', c: 'Hồ Bảo Châu', how: 'Zalo', res: 'Đặt buổi 4 ngày 04/12', note: '' },
    { t: '09:15', s: 'KTV Hương Lan', c: 'Nguyễn Thị Lan', how: 'Gọi điện', res: 'Hẹn ghé kiểm tra da 15:00', note: 'Đỏ nhẹ, đã dặn chườm mát' },
    { t: 'Hôm qua', s: 'CSKH Vy', c: 'Trịnh Thanh Vân', how: 'Tin nhắn App', res: 'Không phản hồi', note: 'Nhắc lại sau 3 ngày' }
  ];

  /* Chức năng EZS gắn với từng nhánh (bảng thông tin, không phải kịch bản) */
  V.features = {
    'muc-can-xu-ly': { name: 'Mục cần xử lý', i: 'inbox', ezs: 'co-san', path: 'Bảng lịch › Mục cần xử lý',
      desc: 'Các lịch cần lễ tân xử lý: đặt online chưa xác nhận, khách chưa xác nhận, lịch trùng. V2 tự đẩy thêm việc từ kịch bản CSKH vào đây.',
      stats: [['6', 'lịch cần xử lý'], ['3', 'đặt online chờ xác nhận'], ['4%', 'tỉ lệ khách không đến tuần này']] },
    'ho-so-da': { name: 'Hồ sơ da', i: 'user', ezs: 'co-san', path: 'Khách hàng › Hồ sơ da',
      desc: 'Thông tin da, dị ứng, tiền sử và hình ảnh thực tế. Kịch bản hỏi thăm đọc hồ sơ da để chọn lời dặn phù hợp và tránh gợi ý sản phẩm khách bị dị ứng.',
      stats: [['1,284', 'khách có hồ sơ da'], ['217', 'khách có ghi chú dị ứng'], ['3,960', 'ảnh trước/sau']] },
    'ky-dien-tu': { name: 'Ký điện tử & đánh giá', i: 'star', ezs: 'co-san', path: 'iPad đánh giá / App Go Beauty',
      desc: 'Khách kiểm tra dịch vụ, ký xác nhận và chấm điểm trên iPad trước khi về, hoặc đánh giá trên App. Điểm thấp sẽ kích hoạt kịch bản cảnh báo.',
      stats: [['4,7', 'điểm trung bình tháng này'], ['86%', 'khách đánh giá ngay trên iPad'], ['2', 'đánh giá thấp tuần này']] },
    'canh-bao-som': { name: 'Báo cáo cảnh báo sớm', i: 'alert', ezs: 'co-san', path: 'Báo cáo › Khách hàng › Cảnh báo sớm',
      desc: 'Phát hiện khách có dấu hiệu rời bỏ: giảm tần suất, trễ lịch dự kiến, thẻ còn nhiều buổi sắp hết hạn. V2 tự chuyển danh sách này thành việc và tin nhắn.',
      stats: [['23', 'khách giảm tần suất'], ['7', 'thẻ sắp hết hạn còn nhiều buổi'], ['5', 'khách "không đến" từ 2 lần']] },
    voucher: { name: 'Voucher / Coupon', i: 'gift', ezs: 'co-san', path: 'Khuyến mại › Voucher/Coupon',
      desc: 'Mã giảm giá tiền mặt hoặc phần trăm, giới hạn theo sản phẩm dịch vụ hoặc cả đơn. Các kịch bản giữ chân, sinh nhật tự tạo voucher riêng cho từng khách.',
      stats: [['12', 'mã đang chạy'], ['86', 'lượt dùng tháng này'], ['14,2tr', 'doanh thu từ voucher']] },
    minigame: { name: 'Minigame', i: 'sparkle', ezs: 'co-san', path: 'Khuyến mại › Mini Game',
      desc: 'Khách quay thưởng ngay tại spa trên điện thoại hoặc iPad, giải thưởng vào thẳng phần mềm và App của khách.',
      stats: [['214', 'lượt quay tháng này'], ['61', 'phiếu bán hàng tạo từ game'], ['28%', 'khách quay lại dùng quà']] },
    affiliate: { name: 'Affiliate tìm khách mới', i: 'userplus', ezs: 'co-san', path: 'Quyền lợi › Chính sách affiliate',
      desc: 'Khách cũ tặng mã cho bạn bè, khách mới được giảm giá, khách cũ hưởng hoa hồng trọn đời. Chiến dịch CSKH mời khách hài lòng tham gia.',
      stats: [['42', 'cộng tác viên'], ['37', 'khách mới tháng này'], ['5,6tr', 'hoa hồng đã trả']] },
    'tich-diem': { name: 'Tích điểm đổi quà', i: 'bag', ezs: 'co-san', path: 'Quyền lợi › Tích lũy mua hàng',
      desc: 'Khách tích điểm (hoặc tích sao theo lượt dịch vụ) sau mỗi lần thanh toán và tự đổi quà trên App.',
      stats: [['1,912', 'khách đang có điểm'], ['134', 'lượt đổi quà tháng này'], ['9', 'quà trong danh mục']] },
    'tin-app': { name: 'Tin nhắn miễn phí qua App', i: 'msg', ezs: 'co-san', path: 'Web & app › Thông báo App',
      desc: 'Gửi thông báo ưu đãi, flash sale, nhắc lịch tới khách đã cài App Go Beauty, không mất phí. V2 dùng App làm kênh gửi đầu tiên, Zalo và SMS là dự phòng.',
      stats: [['2,476', 'khách đã cài App'], ['68%', 'tỉ lệ mở thông báo'], ['0đ', 'chi phí gửi']] }
  };

  V.earlyWarn = [
    ['23 khách giảm tần suất đến', 'Giữ chân khách'], ['7 thẻ sắp hết hạn còn nhiều buổi', 'Thẻ liệu trình'],
    ['5 khách "không đến" từ 2 lần', 'Bảng lịch'], ['2 đánh giá thấp tuần này', 'Đánh giá & khiếu nại']
  ];

  window.CSKH_V2 = V;
})();
