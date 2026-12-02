/* Dữ liệu mẫu cho bản AI Agent. Khi tích hợp: thay bằng dữ liệu từ API. */
window.AGENT_DATA = {
  agent: { name: 'EZ Bot', role: 'Trợ lý CSKH của Hương Spa' },

  kpi: { conv: 132, auto: 87, booked: 24, bookedMoney: '14,600,000', speed: '8 giây' },

  feed: [
    { t: '11:18', i: 'calendar', x: 'Đặt lịch massage 19:00 tối nay cho chị Hân (2 người, phòng đôi)' },
    { t: '11:16', i: 'search', x: 'Tra gói Triệt lông body cho chị Hà: còn 10 buổi' },
    { t: '11:15', i: 'hand', x: 'Chuyển chị Lan cho KTV Hương Lan: báo đỏ rát sau Laser' },
    { t: '11:09', i: 'msg', x: 'Trả lời 3 câu hỏi giá dịch vụ trên Messenger' },
    { t: '11:02', i: 'heart', x: 'Hỏi thăm chị Vân sau 45 ngày chưa quay lại, khách hẹn cuối tuần' }
  ],
  feedQueue: [
    { i: 'msg', x: 'Tư vấn khách mới hỏi về trị mụn, mời soi da miễn phí' },
    { i: 'calendar', x: 'Đổi lịch chị Hà từ 08:30 sang 14:00 ngày 05/12' },
    { i: 'star', x: 'Gửi lời mời đánh giá Google cho chị Linh (chấm 5 sao)' },
    { i: 'shield', x: 'Hỏi ý quản lý: chị Hằng xin giảm 20%, vượt quyền 10%' },
    { i: 'search', x: 'Tra công nợ chị Thủy: còn 2,217,500' },
    { i: 'calendar', x: 'Nhắc lịch 38 khách có hẹn ngày mai' }
  ],

  proposals: [
    { id: 'p1', i: 'repeat', title: 'Nhắn 23 khách đang trễ buổi liệu trình',
      why: 'Thứ Bảy còn 14 khung giờ trống. Khách trễ trên 7 ngày có nguy cơ bỏ gói cao gấp 3 lần khách đến đều.',
      impact: 'Dự kiến 9–12 khách đặt lại' },
    { id: 'p2', i: 'phone', title: 'Nhờ quản lý gọi 4 khách VIP lâu chưa quay lại',
      why: 'Em đã nhắn 2 lần nhưng nhóm này chưa trả lời. Khách VIP thường phản hồi tốt hơn khi được gọi trực tiếp. Em đã soạn sẵn gợi ý cho từng người.',
      impact: 'Giữ nhóm khách chi tiêu trung bình 38 triệu/năm' },
    { id: 'p3', i: 'gift', title: 'Tặng mặt nạ phục hồi cho 6 khách vừa làm Laser',
      why: 'Đang mùa hanh khô, tuần này có 2 khách báo đỏ rát. Tặng kèm giúp khách yên tâm và giảm khiếu nại.',
      impact: 'Chi phí khoảng 540,000' }
  ],

  asks: ['Khách nào sắp hết gói tuần này?', 'Soạn tin chúc Giáng sinh cho khách VIP', 'Hôm qua có ai phàn nàn không?'],

  /* status: human = cần người, approve = chờ duyệt, ai = EZ Bot đang xử lý, staff = nhân viên đang trả lời, done = đã xong */
  convs: [
    { id: 'c1', name: 'Nguyễn Thị Lan', ch: 'Zalo', status: 'human', time: '09:15', tag: 'Báo đỏ rát sau Laser',
      cust: { phone: '0912 ••• 318', rank: 'Thân thiết', pkg: 'Trị nám Laser 10 buổi · còn 6 buổi', debt: '0', last: 'Hôm qua 15:30 · KTV Hương Lan', note: 'Da nhạy cảm, dị ứng tinh dầu sả' },
      why: 'Khách mô tả phản ứng sau Laser, thuộc nhóm "luôn chuyển cho người". EZ Bot chỉ trấn an và đưa hướng dẫn chuẩn trong "Chăm sóc sau Laser", không tự tư vấn y khoa.',
      used: ['Hồ sơ khách', 'Hướng dẫn chăm sóc sau Laser', 'Quy tắc chuyển người'],
      msgs: [
        { f: 'kh', t: '09:12', x: 'Em ơi da chị sau laser hôm qua vẫn còn đỏ rát, hơi nóng' },
        { f: 'act', i: 'search', x: 'Tra hồ sơ: Trị nám Laser buổi 4/10, KTV Hương Lan, hôm qua 15:30' },
        { f: 'ai', t: '09:12', x: 'Dạ em rất tiếc chị Lan đang khó chịu ạ. Chị chườm mát nhẹ bằng khăn sạch và tạm ngưng các sản phẩm treatment giúp em nhé. Em đã báo chị Hương Lan, chị ấy sẽ gọi cho chị trong vài phút ạ.' },
        { f: 'act', i: 'hand', x: 'Chuyển cho người: đã báo KTV Hương Lan và Quản lý Diệp', warn: true },
        { f: 'kh', t: '09:15', x: 'Ok em, chị chờ nhé' }
      ] },
    { id: 'c6', name: 'Vũ Thị Hằng', ch: 'Zalo', status: 'approve', time: '11:05', tag: 'Xin giảm 20% khi gia hạn',
      cust: { phone: '0915 ••• 491', rank: 'Thân thiết', pkg: 'Gội đầu dưỡng sinh 20 buổi · còn 1 buổi', debt: '0', last: '28/11 · KTV Hà Phương', note: 'Thích khung giờ trưa' },
      why: 'Khách xin giảm 20%, vượt quyền tối đa 10% bạn đã cho phép. EZ Bot giữ cuộc trò chuyện và hỏi ý bạn trước khi trả lời.',
      used: ['Hồ sơ khách', 'Bảng giá gói', 'Quyền hạn ưu đãi'],
      msgs: [
        { f: 'ai', t: '10:58', x: 'Dạ chị Hằng ơi, gói Gội đầu dưỡng sinh của chị còn 1 buổi. Nếu gia hạn gói 20 buổi trước 15/12, chị được giảm 10% ạ.' },
        { f: 'kh', t: '11:04', x: 'Chị đi đều cả năm rồi, giảm 20% được không em?' },
        { f: 'act', i: 'shield', x: 'Kiểm tra quyền hạn: tối đa 10%, yêu cầu 20% → cần quản lý duyệt', warn: true },
        { f: 'ai', t: '11:05', x: 'Dạ em hiểu ạ, chị là khách quen của bên em. Em xin phép hỏi quản lý thêm cho chị và báo lại ngay nhé!' },
        { f: 'ask', x: 'Khách xin giảm 20% (vượt quyền 10%). Khách đã dùng 2 gói, đến đều 11 tháng.', opts: ['Duyệt 15%', 'Duyệt 20%', 'Giữ 10%'] }
      ] },
    { id: 'c4', name: 'Trần Minh Tuấn', ch: 'Zalo', status: 'human', time: '10:20', tag: 'Chấm 2 sao: phòng lạnh, chờ lâu',
      cust: { phone: '0988 ••• 102', rank: 'Thân thiết', pkg: 'Massage body 10 buổi · còn 2 buổi', debt: '0', last: 'Hôm nay 10:05 · KTV Tuệ Minh', note: 'Hay đến sau giờ làm' },
      why: 'Khách không hài lòng. EZ Bot đã xin lỗi và chuyển quản lý. EZ Bot đề xuất tặng 1 buổi massage cổ vai gáy nhưng cần quản lý quyết định.',
      used: ['Hồ sơ khách', 'Chính sách xử lý khiếu nại'],
      msgs: [
        { f: 'ai', t: '10:07', x: 'Cảm ơn anh Tuấn đã ghé Hương Spa hôm nay. Anh thấy buổi massage thế nào ạ?' },
        { f: 'kh', t: '10:18', x: 'Phòng lạnh quá, anh còn phải chờ 20 phút mới được làm' },
        { f: 'ai', t: '10:19', x: 'Dạ em thành thật xin lỗi anh về trải nghiệm hôm nay ạ. Em đã chuyển góp ý của anh cho quản lý, chị Diệp sẽ liên hệ anh trong hôm nay ạ.' },
        { f: 'act', i: 'hand', x: 'Chuyển cho Quản lý Diệp · Tạm dừng tin khuyến mãi tới khách 7 ngày', warn: true }
      ] },
    { id: 'c2', name: 'Lý Gia Hân', ch: 'Messenger', status: 'ai', time: '11:18', tag: 'Đặt lịch massage tối nay',
      cust: { phone: '0901 ••• 664', rank: 'Khách mới', pkg: 'Chưa có gói', debt: '0', last: 'Hôm nay 10:05 · lần đầu', note: '—' },
      why: 'Đặt lịch nằm trong quyền "Tự làm". EZ Bot kiểm tra lịch trống của KTV và phòng trước khi đề xuất giờ.',
      used: ['Lịch trống KTV & phòng', 'Bảng giá dịch vụ'],
      msgs: [
        { f: 'kh', t: '11:14', x: 'Spa mình còn lịch massage tối nay không ạ, 2 người' },
        { f: 'act', i: 'calendar', x: 'Kiểm tra lịch trống: 19:00 (KTV Tuệ Minh + Hà Phương), 19:30' },
        { f: 'ai', t: '11:14', x: 'Dạ tối nay bên em còn 19:00 cho 2 người, phòng đôi ạ. Massage body 60 phút giá 450,000/người. Chị muốn em giữ chỗ 19:00 không ạ?' },
        { f: 'kh', t: '11:17', x: 'Ok giữ cho chị nha, chị tên Hân' },
        { f: 'act', i: 'check', x: 'Đặt lịch: 19:00 hôm nay · 2 khách · phòng đôi', ok: true },
        { f: 'ai', t: '11:18', x: 'Em đã giữ chỗ 19:00 tối nay cho chị Hân và bạn rồi ạ. Em sẽ nhắn nhắc trước 1 tiếng nha chị!' }
      ] },
    { id: 'c5', name: 'Khách mới · 0909 ••• 771', ch: 'Messenger', status: 'ai', time: '11:09', tag: 'Hỏi về trị mụn',
      cust: { phone: '0909 ••• 771', rank: 'Khách tiềm năng', pkg: 'Chưa có', debt: '0', last: 'Chưa đến spa', note: 'EZ Bot đã tạo hồ sơ tiềm năng' },
      why: 'Khách mới hỏi về tình trạng da. EZ Bot hỏi thêm để hiểu, không chẩn đoán, và mời soi da miễn phí theo chương trình của spa.',
      used: ['Bảng giá dịch vụ', 'Chương trình khách mới', 'FAQ'],
      msgs: [
        { f: 'kh', t: '11:06', x: 'Bên mình trị mụn bao nhiêu tiền vậy ạ' },
        { f: 'ai', t: '11:06', x: 'Dạ chào chị! Bên em có liệu trình Trị mụn chuyên sâu 6 buổi giá 3,600,000 ạ. Chị đang bị mụn viêm, mụn ẩn hay mụn đầu đen để em tư vấn kỹ hơn ạ?' },
        { f: 'kh', t: '11:08', x: 'Mụn ẩn nhiều ở trán với cằm' },
        { f: 'ai', t: '11:09', x: 'Dạ mụn ẩn cần soi da để chọn cách làm phù hợp ạ. Tuần này bên em đang soi da miễn phí cho khách mới, chị muốn em đặt lịch soi da không ạ?' },
        { f: 'act', i: 'userplus', x: 'Tạo hồ sơ khách tiềm năng · nguồn Messenger', ok: true }
      ] },
    { id: 'c3', name: 'Phạm Thu Hà', ch: 'Zalo', status: 'done', time: '10:52', tag: 'Đổi lịch sang 14:00',
      cust: { phone: '0904 ••• 557', rank: 'Thân thiết', pkg: 'Triệt lông body BH 2 năm · còn 10 buổi', debt: '2,217,500', last: '02/12 · KTV Hà Phương', note: '—' },
      why: 'Tra cứu gói và đổi lịch đều nằm trong quyền "Tự làm".',
      used: ['Hồ sơ khách', 'Lịch trống KTV & phòng'],
      msgs: [
        { f: 'kh', t: '10:48', x: 'Chị còn mấy buổi triệt lông em nhỉ? Thứ 6 chị bận buổi sáng' },
        { f: 'act', i: 'search', x: 'Tra gói: Triệt lông body BH 2 năm · còn 10 buổi · hẹn 05/12 08:30' },
        { f: 'ai', t: '10:49', x: 'Dạ gói của chị còn 10 buổi, bảo hành đến 01/12/2028 ạ. Thứ Sáu chị Hà Phương còn trống 14:00 và 17:00, chị muốn đổi sang giờ nào ạ?' },
        { f: 'kh', t: '10:51', x: '14h nhé' },
        { f: 'act', i: 'check', x: 'Đổi lịch: 05/12 08:30 → 14:00', ok: true },
        { f: 'ai', t: '10:52', x: 'Em đã đổi sang 14:00 thứ Sáu 05/12 cho chị rồi ạ!' }
      ] },
    { id: 'c7', name: 'Đỗ Mai Anh', ch: 'Zalo', status: 'done', time: '10:31', tag: 'Khách VIP quay lại',
      cust: { phone: '0977 ••• 263', rank: 'VIP', pkg: 'Thẻ tiền 5,000,000 · còn 1,800,000', debt: '0', last: '29/10 · KTV Hương Lan', note: 'Thích trà gừng sau buổi làm' },
      why: 'EZ Bot chủ động hỏi thăm vì khách đã quá 2 lần chu kỳ quen thuộc (thường 14 ngày, đã 34 ngày).',
      used: ['Hồ sơ khách', 'Mục tiêu: Đưa khách lâu chưa đến quay lại'],
      msgs: [
        { f: 'ai', t: '10:00', x: 'Chị Mai Anh ơi, lâu rồi Hương Spa chưa được gặp chị. Dạo này chị khỏe không ạ? Trời hanh khô rồi, bên em mới có liệu trình cấp ẩm chị Hương Lan rất muốn giới thiệu với chị ạ.' },
        { f: 'kh', t: '10:28', x: 'Chị bận quá em ơi. Thứ 7 này chị qua được' },
        { f: 'act', i: 'check', x: 'Đặt lịch: Thứ Bảy 06/12 10:00 · KTV Hương Lan · ghi chú pha trà gừng', ok: true },
        { f: 'ai', t: '10:31', x: 'Dạ em đã giữ 10:00 thứ Bảy với chị Hương Lan cho chị rồi ạ. Em dặn sẵn trà gừng cho chị nhé!' }
      ] }
  ],

  goals: [
    { id: 'g1', on: true, i: 'calendar', name: 'Giảm khách bỏ hẹn', now: 6, target: 5, unit: '%', su: '%', lower: true,
      how: ['Nhắc lịch theo thói quen từng khách: người hay quên được nhắc 2 lần', 'Khách chưa xác nhận thì nhờ lễ tân gọi', 'Đề xuất đặt cọc với khách bỏ hẹn nhiều lần (hỏi bạn trước)'], mode: 'auto' },
    { id: 'g2', on: true, i: 'repeat', name: 'Giữ khách theo đúng liệu trình', now: 79, target: 85, unit: '%', su: '%',
      how: ['Nhắc buổi tiếp theo, kèm giờ trống của KTV quen', 'Khách trễ quá lâu thì đề xuất nhân viên gọi', 'Gói sắp hết hạn mà còn nhiều buổi thì báo bạn'], mode: 'auto' },
    { id: 'g3', on: true, i: 'moon', name: 'Đưa khách lâu chưa đến quay lại', now: 14, target: 20, unit: 'khách/tháng', su: 'khách',
      how: ['Tự tính chu kỳ quen thuộc của từng khách', 'Hỏi thăm trước, chỉ tặng ưu đãi khi cần', 'Khách VIP thì đề xuất quản lý gọi'], mode: 'approve', budget: 2000000 },
    { id: 'g4', on: true, i: 'sparkle', name: 'Chăm sóc sau dịch vụ, phát hiện sớm phản ứng', now: 96, target: 100, unit: '%', su: '%',
      how: ['Hỏi thăm đúng thời điểm theo từng loại dịch vụ', 'Khách báo bất thường thì chuyển KTV ngay', 'Gửi hướng dẫn chăm sóc tại nhà'], mode: 'auto' },
    { id: 'g5', on: true, i: 'star', name: 'Tăng đánh giá tốt trên Google', now: 9, target: 30, unit: 'đánh giá/tháng', su: 'đánh giá',
      how: ['Chỉ mời khách vừa hài lòng (5 sao)', 'Không mời khách vừa phàn nàn'], mode: 'auto' },
    { id: 'g6', on: false, i: 'bag', name: 'Gia hạn gói và bán thêm sản phẩm', now: 5, target: 15, unit: 'gói/tháng', su: 'gói',
      how: ['Gợi ý gia hạn khi gói còn 1–2 buổi', 'Nhắc mua lại sản phẩm sắp dùng hết', 'Gợi ý dịch vụ hợp với lịch sử của khách'], mode: 'approve', budget: 3000000 }
  ],

  sources: [
    { i: 'list', name: 'Bảng giá dịch vụ và gói', meta: '86 mục · tự đồng bộ từ EZS', st: 'Đã đồng bộ 11:00' },
    { i: 'calendar', name: 'Lịch trống KTV, phòng, giường', meta: 'Thời gian thực từ EZS', st: 'Trực tiếp' },
    { i: 'user', name: 'Hồ sơ khách, gói, công nợ, ghi chú', meta: '4,812 khách · tự đồng bộ từ EZS', st: 'Trực tiếp' },
    { i: 'shield', name: 'Chính sách spa', meta: 'Hoàn tiền, chuyển nhượng gói, bảo hành, đặt cọc', st: 'Cập nhật 20/11' },
    { i: 'sparkle', name: 'Hướng dẫn chăm sóc sau dịch vụ', meta: '14 hướng dẫn: Laser, Peel, Lăn kim, Triệt lông…', st: 'Cập nhật 15/11' },
    { i: 'msg', name: 'Câu hỏi thường gặp', meta: '52 câu hỏi và trả lời', st: 'Cập nhật hôm nay' }
  ],
  lessons: [
    { x: 'Khi khách hỏi giá triệt lông, nói rõ giá đã gồm bảo hành 2 năm.', by: 'Lễ tân Ngọc sửa · 28/11' },
    { x: 'Khách nam gọi là "anh", không dùng "mình" như khách nữ.', by: 'Quản lý Diệp sửa · 25/11' },
    { x: 'Không hẹn khách Laser vào buổi trưa nắng; ưu tiên sáng sớm hoặc chiều muộn.', by: 'KTV Hương Lan sửa · 21/11' }
  ],
  unknown: [
    { id: 'u1', q: 'Spa có chỗ đỗ ô tô không em?', n: 4 },
    { id: 'u2', q: 'Bầu 4 tháng có massage được không?', n: 2, risky: true },
    { id: 'u3', q: 'Có xuất hóa đơn VAT cho công ty không?', n: 3 }
  ],

  perms: [
    { x: 'Trả lời câu hỏi về dịch vụ, giá, giờ mở cửa', v: 'auto' },
    { x: 'Đặt lịch, đổi lịch hẹn', v: 'auto' },
    { x: 'Hủy lịch hẹn theo yêu cầu khách', v: 'auto' },
    { x: 'Tặng ưu đãi trong mức cho phép', v: 'auto', limit: true },
    { x: 'Ưu đãi vượt mức cho phép', v: 'ask' },
    { x: 'Bán hoặc gia hạn gói liệu trình', v: 'ask' },
    { x: 'Nhắc công nợ', v: 'ask' },
    { x: 'Hoàn tiền, hủy gói, chuyển nhượng gói', v: 'no' },
    { x: 'Tư vấn khi khách báo phản ứng da hoặc vấn đề sức khỏe', v: 'no', lock: true }
  ],
  handoff: ['Khách báo phản ứng sau dịch vụ', 'Khách tức giận hoặc dọa đăng bài', 'Hỏi về bệnh lý, thai kỳ, thuốc', 'Đòi hoàn tiền, hủy gói', 'Khách muốn gặp nhân viên', 'EZ Bot không chắc câu trả lời'],

  tests: ['Chào em', 'Giá triệt lông nách bao nhiêu?', 'Tối nay còn lịch massage không em?', 'Chị còn mấy buổi nhỉ?', 'Da chị bị đỏ rát sau laser', 'Giảm cho chị 20% nhé']
};
