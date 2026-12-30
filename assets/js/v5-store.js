/* V5 – dữ liệu mẫu và luật nghiệp vụ, không đụng tới giao diện. Kế thừa V4, nối đủ 3 công đoạn theo mô hình CRM xuyên suốt:
   khách → ticket (Page/Telesales) → Deal (Tư vấn tại cơ sở) → hồ sơ chăm sóc (CSKH) → nhu cầu mới thì quay lại đầu.
   Ba loại hồ sơ dùng chung một khuôn (rec): khác nhau ở k = page | spa | cskh. next trỏ tới hồ sơ của công đoạn sau.
   Khi nối máy chủ: thay phần dữ liệu mẫu và thân các hàm trong createStore, giữ nguyên tên hàm. */
(function (g) {
  const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const BASE = new Date(2026, 11, 24, 10, 30).getTime();
  class V5Error extends Error {}
  const must = (ok, msg) => { if (!ok) throw new V5Error(msg); };

  /* ---------- Danh mục ---------- */
  /* dm: từ bình luận có mở được tin nhắn riêng không */
  const CHANNELS = {
    fb: { n: 'Facebook', cmt: 'Bình luận', dm: true },
    tiktok: { n: 'TikTok', cmt: 'Bình luận', dm: false },
    zalo: { n: 'Zalo', cmt: 'Bình luận', dm: false },
    shopee: { n: 'Shopee', cmt: 'Đánh giá', dm: true }
  };
  const BRANCHES = { hn: 'Cơ sở Hà Nội', sg: 'Cơ sở Sài Gòn' };
  const PAGES = {
    fb1: { ch: 'fb', n: 'Spa Demo Hà Nội', b: 'hn' }, fb2: { ch: 'fb', n: 'Spa Demo Sài Gòn', b: 'sg' },
    tt1: { ch: 'tiktok', n: '@spademo.official', b: 'hn' }, zl1: { ch: 'zalo', n: 'Zalo OA Spa Demo', b: 'hn' },
    sp1: { ch: 'shopee', n: 'Spa Demo Official', b: 'sg' }
  };
  const SOURCES = ['Facebook', 'TikTok', 'Zalo', 'Shopee', 'Website', 'Hotline', 'Giới thiệu', 'Trực tiếp'];
  /* r: nhóm nhân sự (ql là quản lý, yk là người hành nghề của phòng khám, chỉ dùng menu Bệnh án), b: chỉ làm ở một cơ sở, job: chức danh y khoa */
  const USERS = {
    Administrator: { r: 'ql' }, 'Mai Anh': { r: 'page' }, 'Ngọc Lan': { r: 'page' }, 'Hải Yến': { r: 'page' },
    'Thu Trang': { r: 'spa', b: 'hn' }, 'Minh Hà': { r: 'spa', b: 'sg' }, 'Ngọc Anh': { r: 'cskh' }, 'Thanh Vy': { r: 'cskh' },
    'BS. Quốc Huy': { r: 'yk', b: 'hn', job: 'bs' }, 'Bích Liên': { r: 'yk', b: 'hn', job: 'dd' }, 'BS. Lan Chi': { r: 'yk', b: 'sg', job: 'bs' }
  };
  const team = r => Object.keys(USERS).filter(n => USERS[n].r === r), TEAM = { page: team('page'), spa: team('spa'), cskh: team('cskh') }, STAFF = [...TEAM.page, ...TEAM.spa, ...TEAM.cskh];
  /* Nhãn dùng chung lúc đầu: nhóm, rồi [tên, màu, hệ thống tự gắn khi nào]. Quản lý sửa ở Cài đặt */
  const LABELS = [
    ['Đánh dấu khách', [['Cần gọi gấp', 7], ['Hỏi giá', 3], ['Khách cũ', 0, 'order'], ['Khách VIP', 8]]],
    ['Nhu cầu', [['Trị nám', 6], ['Trị mụn', 5], ['Triệt lông', 2], ['Giảm béo', 4]]],
    ['Chiến dịch', [['Ưu đãi Giáng sinh', 7], ['Tri ân khách cũ', 1]]]
  ];
  /* Kỹ thuật viên trực tiếp làm dịch vụ, giường và phòng của từng cơ sở */
  const TECHS = { hn: ['Bích Liên', 'Thanh Mai', 'Kim Chi', 'Thúy Vy'], sg: ['Hồng Đào', 'Mỹ Hạnh', 'Tuyết Nhi'] };
  const BEDS = { hn: ['Phòng soi da', 'Giường 1', 'Giường 2', 'Giường 3', 'Giường 4'], sg: ['Phòng soi da', 'Giường 1', 'Giường 2', 'Giường 3'] };
  /* p: giá, n: số buổi, step: số ngày giữa hai buổi, days: sản phẩm dùng trong bao nhiêu ngày, m: số phút một lần làm, laser: gói làm bằng máy laser, trừ buổi qua phiếu laser */
  const CATALOG = {
    'Trị nám Laser 10 buổi': { m: 60, p: 15000000, n: 10, step: 14, laser: 'nam' }, 'Trị mụn chuyên sâu 6 buổi': { m: 75, p: 3600000, n: 6, step: 14 },
    'Triệt lông body bảo hành 2 năm': { m: 90, p: 8400000, n: 8, step: 40, w: 'Có bảo hành 2 năm', laser: 'long' }, 'Giảm béo 30 ngày': { m: 60, p: 5000000, n: 8, step: 4, w: 'Có bảo hành, chưa kích hoạt' },
    'Chăm sóc da cơ bản 5 buổi': { m: 60, p: 2500000, n: 5, step: 14 }, 'Gội đầu dưỡng sinh 20 buổi': { m: 60, p: 4000000, n: 20, step: 7 }, 'Tư vấn và soi da': { m: 30, p: 0, n: 0 },
    'Chăm sóc da chuyên sâu 10 buổi': { m: 90, p: 12000000, n: 10, step: 7 }, 'Kem chống nắng dịu nhẹ SPF50+ 50ml': { p: 390000, days: 60 }, 'Serum phục hồi da 30ml': { p: 650000, days: 60 }
  };
  const SERVICES = Object.keys(CATALOG).filter(x => !CATALOG[x].days), GOODS = Object.keys(CATALOG).filter(x => CATALOG[x].p), SOI = 'Tư vấn và soi da';
  const CALLS = ['Khách nghe máy', 'Không nghe máy', 'Hẹn gọi lại', 'Sai số'], RESULTS = ['Đã làm xong', ...CALLS];
  /* Các loại lần chăm sóc hiện ở danh sách Lịch sử chăm sóc chung */
  const CARES = { call: 'Gọi điện', talk: 'Tư vấn', msg: 'Nhắn tin', note: 'Ghi chú', task: 'Làm theo lịch nhắc', survey: 'Đánh giá', issue: 'Phản hồi' };
  /* Kết quả một buổi tư vấn và trạng thái đi kèm */
  const TALKS = [['Khách đang cân nhắc', 'cqd'], ['Khách làm thử một buổi', 'tn'], ['Khách hẹn quay lại', 'ql'], ['Tư vấn dở, khách phải về', 'dtv']];
  const ISSUES = ['Phản ứng sau khi làm', 'Chất lượng dịch vụ', 'Thái độ nhân viên', 'Cần hỗ trợ khác'], EXPERTS = ['Kỹ thuật viên', 'Tư vấn tại cơ sở', 'Kế toán', 'Quản lý'];
  const COLORS = ['#8A8178', '#3B82C4', '#7C6BD6', '#EA9420', '#2AA7AF', '#3C9A5F', '#D6568C', '#D9483B', '#8C7A1E'];
  /* d: mẫu dành cho khách đang ở bộ phận nào */
  const QUICK = [
    { d: 'page', n: 'Chào khách', x: 'Dạ em chào chị ạ. Chị đang quan tâm dịch vụ nào để em tư vấn kỹ hơn cho mình ạ?' },
    { d: 'page', n: 'Xin số điện thoại', x: 'Chị cho em xin số điện thoại, chuyên viên bên em gọi tư vấn miễn phí cho mình ngay ạ.' },
    { d: 'page', n: 'Mời đặt lịch', x: 'Hôm nay bên em còn lịch 15:00 và 17:30. Chị tiện khung giờ nào để em giữ chỗ cho mình ạ?' },
    { d: 'spa', n: 'Gửi lại báo giá', x: 'Dạ em gửi lại chị báo giá hôm trước. Chị cần em giải thích thêm phần nào không ạ?' },
    { d: 'spa', n: 'Mời quay lại tư vấn', x: 'Dạ chuyên viên hôm trước còn lịch trong tuần này. Chị tiện ngày nào để em giữ chỗ ạ?' },
    { d: 'cskh', n: 'Hỏi thăm sau buổi làm', x: 'Dạ em chào chị. Sau buổi vừa rồi da mình thấy ổn không ạ?' },
    { d: 'cskh', n: 'Nhắc buổi tiếp theo', x: 'Dạ đến lịch buổi tiếp theo của mình rồi ạ. Chị tiện ngày nào để em giữ chỗ?' },
    { d: '', n: 'Địa chỉ', x: 'Dạ spa mở cửa 9:00 đến 20:00 tất cả các ngày trong tuần. Chị ở khu vực nào để em gửi cơ sở gần nhất ạ?' },
    { d: '', n: 'Cảm ơn', x: 'Dạ em cảm ơn chị. Cần hỗ trợ thêm chị cứ nhắn em nhé ạ.' }
  ];

  /* ---------- Phân quyền: 18 chức năng, 3 nhóm nhân sự. Quản lý được làm mọi việc ---------- */
  const LEVELS = { 1: 'Được làm', x: 'Chỉ xem', d: 'Đề xuất', q: 'Theo quyền', c: 'Theo công đoạn', 0: 'Không' };
  const FNS = [
    ['chat', 'Tiếp nhận hội thoại mới', '1', '0', '0'], ['ticket', 'Tạo ticket mới', '1', '1', '1'], ['src', 'Quản lý nguồn khách', 'x', 'x', 'x'], ['online', 'Tư vấn online trước bán', '1', '0', '0'],
    ['book', 'Đặt lịch khách đến', '1', '1', '1'], ['noshow', 'Theo dõi khách không đến', '1', 'x', '0'], ['receive', 'Tiếp nhận khách đã đến', 'x', '1', '0'], ['deal', 'Tạo Deal', '0', '1', 'd'],
    ['quote', 'Báo giá và chốt gói', '0', '1', '0'], ['order', 'Tạo đơn hàng', '0', '1', 'q'], ['unsold', 'Chăm sóc khách chưa mua', 'c', '1', '0'], ['after', 'Chăm sóc sau bán', 'x', 'x', '1'],
    ['plan', 'Theo dõi liệu trình', '0', 'x', '1'], ['rebuy', 'Tạo cơ hội tái mua', '1', '1', '1'], ['trip', 'Xem lịch sử hành trình', '1', '1', '1'], ['kpi', 'Xem KPI cá nhân', '1', '1', '1'],
    ['emr', 'Xem tóm tắt buổi laser', '0', 'x', 'x'], ['bulk', 'Chuyển, nhập, xuất nhiều khách', '0', '0', '0']
  ];

  /* p: loại ô nhập đi kèm, u: đơn vị, d: bộ phận dùng kịch bản (all là dùng chung) */
  const TRIGGERS = {
    newmsg: { n: 'Khách nhắn tin lần đầu', d: 'chat' }, cmt: { n: 'Có bình luận mới', d: 'chat' },
    phone: { n: 'Khách để lại số điện thoại', d: 'chat' }, noreply: { n: 'Tin nhắn chưa được trả lời sau', d: 'chat', p: 'num', u: 'phút', v: 10 },
    book: { n: 'Khách đặt lịch hẹn', d: 'all' }, before: { n: 'Trước giờ hẹn', d: 'all', p: 'num', u: 'giờ', v: 24 }, noshow: { n: 'Khách không đến theo lịch', d: 'all' }, birth: { n: 'Đến sinh nhật khách', d: 'all' },
    ticket: { n: 'Có ticket mới', d: 'page' }, stage: { n: 'Ticket chuyển sang trạng thái', d: 'page', p: 'stage' }, stuck: { n: 'Ticket giữ một trạng thái quá', d: 'page', p: 'num', u: 'giờ', v: 24 }, cancel: { n: 'Khách hủy lịch hẹn', d: 'page' },
    checkin: { n: 'Khách check-in tại cơ sở', d: 'spa' }, dstage: { n: 'Deal chuyển sang trạng thái', d: 'spa', p: 'stage' }, quote: { n: 'Đã gửi báo giá', d: 'spa' },
    order: { n: 'Khách phát sinh đơn hàng', d: 'cskh' }, cstage: { n: 'Khách sau bán chuyển sang trạng thái', d: 'cskh', p: 'stage' }, session: { n: 'Khách làm xong một buổi', d: 'cskh' }, low: { n: 'Khách chấm từ 3 điểm trở xuống', d: 'cskh' }, after: { n: 'Sau khi khách mua', d: 'cskh', p: 'num', u: 'ngày', v: 1 }
  };
  const ONSTAGE = { page: 'stage', spa: 'dstage', cskh: 'cstage' };
  const CONDS = {
    ch: { n: 'Kênh là', p: 'ch', v: ['fb'] }, kw: { n: 'Nội dung có một trong các từ', p: 'text', v: 'giá, bao nhiêu' },
    hour: { n: 'Thời điểm', p: 'hour', v: 'in' }, tag: { n: 'Khách có nhãn', p: 'tag', v: 'Hỏi giá' }, hasphone: { n: 'Đã có số điện thoại' }
  };
  const HOURS = { in: 'Trong giờ làm việc (9:00 đến 20:00)', out: 'Ngoài giờ làm việc' };
  const ACTS = {
    msg: { n: 'Gửi tin nhắn cho khách', p: 'area', v: 'Dạ em chào {tên khách} ạ.' }, reply: { n: 'Trả lời bình luận', p: 'area', v: 'Dạ em đã nhắn riêng cho mình rồi ạ.' },
    dm: { n: 'Nhắn riêng từ bình luận', p: 'area', v: 'Dạ em gửi chị bảng giá ạ.' }, hide: { n: 'Ẩn bình luận' },
    ticket: { n: 'Tạo ticket cho Page/Telesales' }, assign: { n: 'Giao cho', p: 'staff', v: 'Chia đều' },
    tag: { n: 'Gắn nhãn', p: 'tag', v: 'Cần gọi gấp' }, task: { n: 'Tạo việc cần làm', p: 'text', v: 'Gọi tư vấn cho khách' },
    stage: { n: 'Chuyển sang trạng thái', p: 'stage' }, notify: { n: 'Báo cho', p: 'who', v: 'Người phụ trách' },
    wait: { n: 'Chờ', p: 'wait', v: { n: 1, u: 'giờ' } }
  };
  const DEPTS = { chat: 'Chat đa kênh', all: 'Mọi bộ phận', page: 'Page/Telesales', spa: 'Tư vấn tại cơ sở', cskh: 'CSKH' };
  const KIND = { page: 'Ticket', spa: 'Deal', cskh: 'Hồ sơ chăm sóc' };
  const WAIT = { phút: MIN, giờ: HOUR, ngày: DAY };

  /* ---------- Tiện ích ---------- */
  const pad = n => String(n).padStart(2, '0');
  const money = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ';
  const hm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const dm = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
  const day0 = t => new Date(t).setHours(0, 0, 0, 0);
  const digits = s => { const d = String(s || '').replace(/\D/g, ''); return d.startsWith('84') && d.length === 11 ? '0' + d.slice(2) : d; };
  const phoneOk = s => /^0\d{9}$/.test(digits(s));
  const phoneFmt = s => { const d = digits(s); return d.length === 10 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : String(s || ''); };
  const findPhone = s => { const m = String(s || '').match(/(?:\+?84|0)(?:[ .-]?\d){9}(?!\d)/); return m && phoneOk(m[0]) ? digits(m[0]) : null; };
  const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  function createStore(clock) {
    const t0 = Date.now(), now = clock || (() => BASE + (Date.now() - t0));
    let seq = 1000; const uid = p => p + (++seq);
    /* mốc trong quá khứ; rơi vào ban đêm thì lùi về giờ làm việc hôm trước */
    const work = t => { const x = new Date(t).getHours(); return x < 8 || x > 20 ? t - 12 * HOUR : t; }, h = n => work(BASE - n * HOUR);

    /* ---------- Cài đặt ---------- */
    /* goal: mục tiêu chăm sóc, tip: việc nên làm tiếp, msg: mẫu tin gửi khách */
    const st = (id, n, c, limit, goal, tip, msg) => ({ id, n, color: COLORS[c], limit, goal, tip, msg });
    const pipes = {
      /* Nhóm khách cần chăm sóc tự động của từng công đoạn. Nhóm nào hệ thống tự chuyển thì ghi ở AUTO */
      page: { n: 'Page/Telesales', stages: [
        st('klh', 'Để lại thông tin, không liên hệ được', 1, 24, 'Tạo tương tác', 'Gọi lại vào khung giờ khác, nhắn trước một câu hỏi ngắn.', 'Dạ em gọi {tên khách} chưa được. Chị tiện nghe máy lúc nào để em tư vấn {dịch vụ} cho mình ạ?'),
        st('kph', 'Đang tư vấn, khách không phản hồi', 2, 72, 'Khôi phục tư vấn', 'Nhắc lại điều khách đang hỏi, gửi thêm hình thật tại spa.', 'Dạ hôm trước {tên khách} có hỏi về {dịch vụ}. Em gửi thêm hình khách đã làm tại spa để chị tham khảo ạ.'),
        st('cdl', 'Đã tư vấn, chưa đặt lịch', 3, 72, 'Chốt lịch', 'Đưa sẵn hai khung giờ để khách chọn.', 'Dạ tuần này bên em còn lịch 15:00 và 17:30. {tên khách} tiện khung nào để em giữ chỗ ạ?'),
        st('cdn', 'Đã đặt lịch, chưa đến ngày hẹn', 5, 0, 'Nhắc lịch', 'Gọi xác nhận trước giờ hẹn, gửi địa chỉ và chỗ gửi xe.', 'Dạ em nhắc {tên khách} lịch hẹn {giờ hẹn} tại {cơ sở} ạ.'),
        st('kden', 'Đặt lịch không đến, không liên hệ được', 7, 24, 'Đặt lại lịch', 'Nhắn hỏi thăm trước, mời đổi sang ngày khác.', 'Dạ hôm qua em chưa đón được {tên khách}. Chị bận đột xuất ạ? Em đổi lịch sang ngày khác cho mình nhé.'),
        st('huy', 'Hủy lịch, chưa đặt lại', 6, 72, 'Khôi phục lịch hẹn', 'Hỏi lý do hủy, đề xuất ngày gần nhất phù hợp.', 'Dạ em đã hủy lịch giúp {tên khách}. Khi nào chị sắp xếp được, em giữ chỗ lại cho mình nhé ạ.')],
        reasons: ['Không có nhu cầu', 'Sai số điện thoại', 'Ở quá xa', 'Giá chưa phù hợp', 'Đã chọn nơi khác'] },
      spa: { n: 'Tư vấn tại cơ sở', stages: [
        st('dtv', 'Đã đến nhưng chưa được tư vấn đầy đủ', 1, 4, 'Hoàn tất tư vấn', 'Hỏi rõ nhu cầu thực tế, ghi lại rồi mới lập báo giá.', 'Dạ hôm nay {tên khách} ghé mà em chưa kịp tư vấn kỹ. Em gọi chị vài phút được không ạ?'),
        st('cqd', 'Đã tư vấn, chưa quyết định', 2, 48, 'Thúc đẩy chốt Deal', 'Hỏi điều khách còn băn khoăn, đưa phương án vừa ngân sách.', 'Dạ {tên khách} còn băn khoăn điều gì về {dịch vụ} để em giải đáp thêm ạ?'),
        st('bgm', 'Đã gửi báo giá, chưa mua', 3, 48, 'Giải đáp và tư vấn lại', 'Gọi lại trong 2 ngày, giải thích từng mục trong báo giá.', 'Dạ em gửi lại báo giá {dịch vụ}. {tên khách} cần em giải thích thêm mục nào không ạ?'),
        st('tn', 'Đã trải nghiệm, chưa mua gói', 4, 48, 'Chuyển đổi thành đơn hàng', 'Hỏi cảm nhận sau buổi làm thử, so sánh giá lẻ với giá gói.', 'Dạ sau buổi làm thử {tên khách} thấy da mình thế nào ạ? Làm theo gói mỗi buổi sẽ nhẹ hơn nhiều đó chị.'),
        st('kll', 'Đã đến chưa mua, không liên hệ được', 7, 72, 'Tự động nuôi dưỡng', 'Để tin tự động nuôi dưỡng, gọi lại sau một tuần.', 'Dạ spa có bài chăm sóc da mùa hanh khô, em gửi {tên khách} đọc thử ạ.'),
        st('ql', 'Khách muốn quay lại tư vấn', 5, 24, 'Tạo lịch hẹn tiếp theo', 'Đặt lịch quay lại ngay khi khách còn nhớ buổi tư vấn.', 'Dạ em giữ lịch cho {tên khách} quay lại gặp chuyên viên nhé. Chị tiện ngày nào ạ?')],
        reasons: ['Vượt ngân sách', 'Đã chọn nơi khác', 'Không còn nhu cầu', 'Không phù hợp để làm'], whys: ['Cần hỏi ý gia đình', 'Cân nhắc chi phí', 'Muốn trải nghiệm thử trước', 'Đang so sánh nơi khác', 'Chưa sắp xếp được thời gian'] },
      cskh: { n: 'CSKH', stages: [
        st('vmsp', 'Vừa mua sản phẩm', 1, 24, 'Hỗ trợ sử dụng', 'Hướng dẫn cách dùng, hỏi thăm sau 3 ngày.', 'Dạ em gửi {tên khách} cách dùng {dịch vụ}. Chị dùng mấy hôm nay thấy hợp không ạ?'),
        st('vmlt', 'Vừa mua liệu trình', 2, 24, 'Xác nhận quyền lợi', 'Gửi quyền lợi gói và đặt luôn buổi đầu tiên.', 'Dạ em xác nhận {tên khách} đã có {dịch vụ}, {còn lại}. Chị muốn bắt đầu buổi đầu ngày nào ạ?'),
        st('chua', 'Đã mua nhưng chưa sử dụng', 3, 72, 'Kích hoạt dịch vụ', 'Gọi mời buổi đầu, hỏi vướng mắc khiến khách chưa đến.', 'Dạ gói {dịch vụ} của {tên khách} chưa dùng buổi nào. Em giữ lịch buổi đầu cho mình trong tuần này nhé ạ.'),
        st('dang', 'Đang sử dụng liệu trình', 5, 0, 'Nhắc lịch, theo dõi', 'Nhắc buổi tiếp theo đúng chu kỳ, hỏi thăm sau mỗi buổi.', 'Dạ đến lịch buổi tiếp theo của gói {dịch vụ} rồi ạ. {tên khách} tiện ngày nào để em giữ chỗ?'),
        st('lau', 'Còn buổi nhưng lâu không đến', 7, 24, 'Đưa khách quay lại', 'Gọi hỏi lý do nghỉ trước khi mời đặt lịch.', 'Dạ lâu rồi em chưa gặp {tên khách}. Gói {dịch vụ} của mình {còn lại}, em giữ lịch cho chị nhé ạ?'),
        st('saphet', 'Sắp hết liệu trình', 6, 48, 'Đề xuất gia hạn', 'Xem kết quả các buổi đã làm rồi đề xuất gói tiếp theo.', 'Dạ gói {dịch vụ} của {tên khách} {còn lại}. Chuyên viên bên em xem lại da và tư vấn bước tiếp theo cho mình nhé ạ.'),
        st('chuky', 'Đến chu kỳ mua lại', 4, 72, 'Tái mua sản phẩm', 'Nhắn trước khi khách dùng hết khoảng một tuần.', 'Dạ {dịch vụ} của {tên khách} chắc sắp hết rồi ạ. Chị cần em gửi thêm không?'),
        st('vang', 'Lâu không quay lại', 0, 168, 'Tái kích hoạt', 'Hỏi thăm tình trạng hiện tại, mời soi da miễn phí.', 'Dạ lâu rồi {tên khách} chưa ghé spa. Em mời chị qua soi da kiểm tra lại miễn phí ạ.'),
        st('vip', 'Khách hàng thân thiết', 8, 0, 'Duy trì quan hệ', 'Tri ân theo dịp, mời khách giới thiệu bạn bè.', 'Dạ cảm ơn {tên khách} đã đồng hành cùng spa. Em có phần quà nhỏ dành cho chị lần ghé tới ạ.')],
        reasons: ['Ngừng liệu trình', 'Chuyển nơi ở', 'Không liên hệ được'] }
    };
    const perms = {}, limits = { off: 10 }; ['page', 'spa', 'cskh'].forEach((r, i) => { perms[r] = Object.fromEntries(FNS.map(f => [f[0], f[i + 2]])); });
    const rules = [
      { id: 'r1', n: 'Chào khách nhắn lần đầu', on: true, runs: 214, ok: 121, tr: { k: 'newmsg' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ Spa Demo chào {tên khách} ạ. Chị đang quan tâm dịch vụ nào để em tư vấn kỹ hơn cho mình ạ?' }] },
      { id: 'r2', n: 'Bình luận hỏi giá thì nhắn riêng', on: true, runs: 96, ok: 52, tr: { k: 'cmt' }, ifs: [{ k: 'ch', v: ['fb'] }, { k: 'kw', v: 'giá, bao nhiêu, ib' }], acts: [{ k: 'reply', v: 'Dạ em đã nhắn riêng cho {tên khách} rồi ạ.' }, { k: 'dm', v: 'Dạ em chào {tên khách}. Em gửi chị bảng giá, chị cho em xin số điện thoại để chuyên viên tư vấn kỹ hơn ạ.' }, { k: 'tag', v: 'Hỏi giá' }] },
      { id: 'r3', n: 'Ẩn bình luận có số điện thoại', on: false, runs: 0, ok: 0, tr: { k: 'cmt' }, ifs: [{ k: 'hasphone' }], acts: [{ k: 'hide' }] },
      { id: 'r4', n: 'Có số điện thoại thì tạo ticket', on: true, runs: 71, ok: 71, tr: { k: 'phone' }, ifs: [], acts: [{ k: 'ticket' }, { k: 'assign', v: 'Chia đều' }, { k: 'task', v: 'Gọi khách trong 15 phút' }] },
      { id: 'r5', n: 'Nhắc khi trả lời chậm', on: true, runs: 38, ok: 31, tr: { k: 'noreply', v: 10 }, ifs: [{ k: 'hour', v: 'in' }], acts: [{ k: 'notify', v: 'Người phụ trách' }, { k: 'wait', v: { n: 20, u: 'phút' } }, { k: 'notify', v: 'Quản lý' }] },
      { id: 'r6', n: 'Xác nhận sau khi đặt lịch', on: true, runs: 52, ok: 49, tr: { k: 'book' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em đã giữ lịch {giờ hẹn} cho {tên khách} tại {cơ sở}. Hẹn gặp chị ạ.' }, { k: 'task', v: 'Gọi xác nhận lịch hẹn' }] },
      { id: 'r7', n: 'Nhắc lịch trước 1 ngày', on: true, runs: 47, ok: 41, tr: { k: 'before', v: 24 }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em nhắc {tên khách} lịch hẹn {giờ hẹn} tại {cơ sở} ạ. Chị cần đổi giờ thì nhắn em nhé.' }] },
      { id: 'r8', n: 'Khách không đến thì hẹn lại', on: true, runs: 12, ok: 7, tr: { k: 'noshow' }, ifs: [], acts: [{ k: 'tag', v: 'Cần gọi gấp' }, { k: 'task', v: 'Gọi hẹn lại lịch' }] },
      { id: 'r9', n: 'Báo tư vấn viên khi khách đến', on: true, runs: 29, ok: 29, tr: { k: 'checkin' }, ifs: [], acts: [{ k: 'notify', v: 'Tư vấn tại cơ sở' }] },
      { id: 'r10', n: 'Hỏi thăm sau khi mua', on: true, runs: 33, ok: 21, tr: { k: 'after', v: 1 }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em chào {tên khách}. Hôm qua chị làm {dịch vụ} thấy ổn không ạ?' }, { k: 'wait', v: { n: 3, u: 'ngày' } }, { k: 'task', v: 'Gọi hỏi thăm sau dịch vụ' }] },
      { id: 'r11', n: 'Chúc mừng sinh nhật', on: true, runs: 19, ok: 11, tr: { k: 'birth' }, ifs: [], acts: [{ k: 'msg', v: 'Spa Demo chúc mừng sinh nhật {tên khách} ạ.' }] },
      { id: 'r12', n: 'Khách hủy lịch thì giữ liên hệ', on: true, runs: 14, ok: 6, tr: { k: 'cancel' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em đã hủy lịch giúp {tên khách}. Khi nào chị sắp xếp được, em giữ chỗ lại cho mình nhé ạ.' }, { k: 'task', v: 'Gọi mời chọn ngày khác' }] },
      { id: 'r13', n: 'Khôi phục tư vấn khi khách im lặng', on: true, runs: 41, ok: 15, tr: { k: 'stage', v: 'kph' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ hôm trước {tên khách} có hỏi về {dịch vụ}. Em gửi thêm hình khách đã làm tại spa để chị tham khảo ạ.' }, { k: 'wait', v: { n: 2, u: 'ngày' } }, { k: 'task', v: 'Gọi lại khách chưa phản hồi' }] },
      { id: 'r14', n: 'Theo sát sau khi gửi báo giá', on: true, runs: 58, ok: 27, tr: { k: 'quote' }, ifs: [], acts: [{ k: 'task', v: 'Gọi hỏi lại về báo giá' }, { k: 'wait', v: { n: 2, u: 'ngày' } }, { k: 'msg', v: 'Dạ em gửi lại báo giá {dịch vụ}. {tên khách} cần em giải thích thêm mục nào không ạ?' }] },
      { id: 'r15', n: 'Nuôi dưỡng khách đến chưa mua', on: true, runs: 23, ok: 5, tr: { k: 'dstage', v: 'kll' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ spa có bài chăm sóc da mùa hanh khô, em gửi {tên khách} đọc thử ạ.' }, { k: 'wait', v: { n: 7, u: 'ngày' } }, { k: 'task', v: 'Gọi lại khách đã đến chưa mua' }] },
      { id: 'r16', n: 'Xác nhận quyền lợi khi khách mua', on: true, runs: 61, ok: 44, tr: { k: 'order' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em cảm ơn {tên khách} đã chọn {dịch vụ}. Em là người chăm sóc của mình sau khi mua, chị cần gì cứ nhắn em ạ.' }, { k: 'task', v: 'Gọi xác nhận quyền lợi và hướng dẫn' }] },
      { id: 'r17', n: 'Theo dõi sau mỗi buổi làm', on: true, runs: 132, ok: 88, tr: { k: 'session' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ hôm nay {tên khách} làm {dịch vụ} thấy ổn không ạ? Gói của mình {còn lại}.' }, { k: 'wait', v: { n: 5, u: 'ngày' } }, { k: 'task', v: 'Nhắc khách đặt buổi tiếp theo' }] },
      { id: 'r18', n: 'Đưa khách lâu không đến quay lại', on: true, runs: 17, ok: 7, tr: { k: 'cstage', v: 'lau' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ lâu rồi em chưa gặp {tên khách}. Gói {dịch vụ} của mình {còn lại}, em giữ lịch cho chị nhé ạ?' }, { k: 'task', v: 'Gọi hỏi lý do khách nghỉ giữa chừng' }] },
      { id: 'r19', n: 'Sắp hết liệu trình thì đề xuất gia hạn', on: true, runs: 26, ok: 12, tr: { k: 'cstage', v: 'saphet' }, ifs: [], acts: [{ k: 'task', v: 'Gọi tư vấn gói tiếp theo' }] },
      { id: 'r20', n: 'Khách chấm điểm thấp thì báo quản lý', on: true, runs: 4, ok: 3, tr: { k: 'low' }, ifs: [], acts: [{ k: 'notify', v: 'Quản lý' }, { k: 'task', v: 'Gọi xin lỗi và hỏi rõ vấn đề' }] }
    ];

    /* ---------- Khách và ticket mẫu ---------- */
    const custs = [], tickets = [];
    const labels = LABELS.map(([n, L]) => ({ id: uid('ln'), n, items: L.map(([x, c, auto]) => ({ id: uid('lb'), n: x, color: COLORS[c], auto: auto || '' })) }));
    const mkCard = (n, q, d, used, last) => { const g = CATALOG[n], uses = Array.from({ length: used }, (_, i) => d + (i + 1) * g.step * DAY); return { n, used, total: g.n * q, w: g.w || 'Không có bảo hành', d, step: g.step, uses }; };
    const addCust = (name, phone, tags = [], note = '') => { const c = { id: 46100 + custs.length, name, phone: phone ? digits(phone) : '', tags: [...tags], note, notes: [], pf: { type: 'Khách mới', birth: '', wallet: 0, card: 0, point: 0, interest: [], cards: [], low: [], orders: [], refs: [] } }; custs.push(c); return c; };
    /* [tên, số cuối điện thoại, nhãn, nguồn, nhu cầu, giá trị, bước, số giờ ở bước, phụ trách, việc [nội dung, giờ tính từ bây giờ], cuộc gọi [giờ trước, kết quả, ghi chú], lịch hẹn giờ tính từ bây giờ, cơ sở] */
    const D = [
      ['Trần Kim Oanh', '101', ['Hỏi giá', 'Trị mụn'], 'Facebook', 'Trị mụn ẩn vùng trán', 3600000, 'moi', 1.2, 'Mai Anh', [['Gọi khách trong 15 phút', -1]], [], null, 'hn'],
      ['Lê Phương Thảo', '102', ['Triệt lông'], 'TikTok', 'Triệt lông chân', 8400000, 'moi', 4.5, '', [], [], null, 'hn'],
      ['Phạm Hồng Nhung', '103', ['Trị mụn'], 'Zalo', 'Trị mụn lưng', 3600000, 'lienhe', 26, 'Mai Anh', [['Gọi lại lần 2', -2]], [[26, 'Không nghe máy', 'Gọi 2 lần không nghe']], null, 'hn'],
      ['Đỗ Hải Yến', '104', ['Giảm béo'], 'Facebook', 'Giảm mỡ bụng sau sinh', 5000000, 'lienhe', 5, 'Ngọc Lan', [['Gọi lại theo hẹn', 4.5]], [[5, 'Hẹn gọi lại', 'Khách đang họp, gọi sau 15:00']], null, 'sg'],
      ['Vương Bảo Trâm', '105', ['Hỏi giá'], 'Website', 'Soi da, tư vấn lộ trình', 0, 'lienhe', 9, 'Hải Yến', [['Gửi bảng giá qua Zalo', 1]], [[9, 'Khách nghe máy', 'Muốn xem bảng giá trước']], null, 'hn'],
      ['Kiều Thanh Hằng', '106', ['Trị nám', 'Khách cũ'], 'Facebook', 'Trị nám hai bên má', 15000000, 'tuvan', 20, 'Mai Anh', [['Mời đặt lịch soi da', 2]], [[44, 'Khách nghe máy', 'Đã trị nơi khác, chưa đỡ'], [20, 'Khách nghe máy', 'Hỏi kỹ về số buổi']], null, 'hn'],
      ['Hoàng Bích Ngọc', '107', ['Trị nám'], 'Zalo', 'Chăm sóc da, có nám nhẹ', 12000000, 'tuvan', 96, 'Mai Anh', [['Gọi chốt lịch hẹn', -20]], [[96, 'Khách nghe máy', 'Hẹn cuối tuần trả lời']], null, 'hn'],
      ['Vũ Minh Châu', '108', ['Trị mụn'], 'Facebook', 'Trị mụn tuổi dậy thì cho con', 3600000, 'tuvan', 30, 'Ngọc Lan', [['Gửi ảnh trước và sau', 6]], [[30, 'Khách nghe máy', 'Đi cùng con gái 15 tuổi']], null, 'sg'],
      ['Ngô Diệu Linh', '109', ['Giảm béo', 'Hỏi giá'], 'TikTok', 'Giảm béo 30 ngày', 5000000, 'tuvan', 12, 'Hải Yến', [['Mời đặt lịch đo chỉ số', 24]], [[12, 'Khách nghe máy', 'So sánh giá hai nơi']], null, 'hn'],
      ['Bùi Thị Mai', '110', [], 'Hotline', 'Gội đầu dưỡng sinh', 4000000, 'datlich', 8, 'Ngọc Lan', [['Gọi xác nhận lịch hẹn', 5]], [[8, 'Khách nghe máy', 'Muốn đi cùng mẹ']], 27.5, 'sg'],
      ['Hồ Ngọc Vy', '111', ['Trị nám', 'Cần gọi gấp'], 'Facebook', 'Trị nám Laser', 15000000, 'datlich', 3, 'Mai Anh', [['Gọi xác nhận lịch hẹn', .5]], [[3, 'Khách nghe máy', 'Khách hỏi có đau không']], 4.5, 'hn'],
      ['Tạ Thu Huyền', '112', ['Triệt lông'], 'Shopee', 'Đổi voucher triệt lông nách', 850000, 'datlich', 18, 'Hải Yến', [], [[18, 'Khách nghe máy', 'Đã có mã voucher']], 51, 'sg'],
      ['Phan Thị Yến', '113', ['Khách cũ'], 'Zalo', 'Chăm sóc da cơ bản', 2500000, 'xacnhan', 2, 'Mai Anh', [], [[2, 'Khách nghe máy', 'Xác nhận đến đúng giờ']], 2.5, 'hn'],
      ['Trịnh Hải Yến', '114', [], 'Giới thiệu', 'Soi da và tư vấn', 0, 'xacnhan', 15, 'Ngọc Lan', [], [[15, 'Khách nghe máy', 'Bạn của chị Thu Hà']], 5, 'sg'],
      ['Cao Thị Hạnh', '115', ['Trị nám'], 'Facebook', 'Trị nám lâu năm', 15000000, 'daden', 1, 'Mai Anh', [], [[25, 'Khách nghe máy', 'Đã xác nhận']], -.5, 'hn'],
      ['Lương Mỹ Linh', '116', ['Triệt lông'], 'TikTok', 'Triệt lông body', 8400000, 'daden', 22, 'Hải Yến', [], [[40, 'Khách nghe máy', 'Đã xác nhận']], -22, 'hn'],
      ['Đinh Thu Phương', '117', [], 'Facebook', 'Massage body', 4500000, 'lienhe', 70, 'Ngọc Lan', [], [[70, 'Khách nghe máy', 'Khách đã chuyển vào Đà Nẵng']], null, 'sg', 'Ở quá xa'],
      ['Mai Thanh Tâm', '118', ['Trị nám'], 'Zalo', 'Trị nám sau sinh', 0, 'moi', 2, '', [], [], null, 'hn'],
      ['Dương Khánh Ly', '119', [], 'Facebook', 'Chăm sóc da mặt', 0, 'moi', 3, '', [], [], null, 'sg'],
      ['Lâm Bảo Ngân', '120', ['Trị mụn'], 'TikTok', 'Trị mụn lưng', 3600000, 'lienhe', 21, 'Mai Anh', [['Gọi hẹn lại lịch', 3]], [[21, 'Không nghe máy', 'Không đến lịch hẹn 22/12']], null, 'hn'],
      ['Tô Hoài An', '121', ['Triệt lông'], 'Facebook', 'Triệt lông tay', 2400000, 'tuvan', 23, 'Ngọc Lan', [['Mời khách chọn ngày khác', 7]], [[23, 'Khách nghe máy', 'Bận việc nên hủy lịch 23/12']], null, 'sg']
    ];
    let tkNo = 140;
    D.forEach(([name, ph, tags, src, need, value, stage, hrs, owner, tasks, calls, bk, b, closed], i) => {
      const c = addCust(name, '0900000' + ph, tags), created = h(Math.max(hrs, ...calls.map(x => x[0])) + 1.5 + (i % 4) * 3);
      const t = { id: 'TK' + String(++tkNo).padStart(5, '0'), k: 'page', past: [], next: '', cust: c.id, src, need, value, stage: '', arrived: stage === 'daden', stageAt: h(hrs), owner, created, b, closed: closed || null, tasks: tasks.map(([x, d]) => ({ id: uid('v'), x, due: BASE + d * HOUR, done: false })), log: [], booking: bk === null ? null : { at: roundHalf(BASE + bk * HOUR), sv: SERVICES[[/nám/i, /mụn/i, /triệt lông/i, /giảm béo/i, /chăm sóc da/i, /gội/i, /./].findIndex(r => r.test(need))], st: stage === 'daden' ? 'den' : 'cho' }, sched: [] };
      t.log.push({ t: created, k: 'create', x: `Tạo ticket từ ${src}`, who: i % 3 ? 'Tự động' : owner || 'Tự động' });
      calls.forEach(([a, r, n]) => t.log.push({ t: h(a) - 4 * MIN, k: 'call', x: r, note: n, who: owner }));
      if (t.booking) t.log.push({ t: h(hrs) - 2 * MIN, k: 'book', x: `Đặt lịch ${hm(t.booking.at)} ngày ${dm(t.booking.at)}`, note: t.booking.sv, who: owner });
      if (closed) t.log.push({ t: h(hrs - 1), k: 'close', x: `Đóng ticket: ${closed}`, who: owner });
      if (t.booking && t.booking.st === 'cho' && t.booking.at - 24 * HOUR > BASE) t.sched.push({ id: uid('q'), k: 'before', at: t.booking.at - 24 * HOUR, x: 'Gửi tin nhắc lịch hẹn', rule: 'Nhắc lịch trước 1 ngày' });
      t.created = t.log[0].t = Math.min(t.created, ...t.log.slice(1).map(x => x.t - 10 * MIN));
      tickets.push(t);
    });
    function roundHalf(t) { return Math.round(t / (30 * MIN)) * 30 * MIN; }
    const cid = n => custs.find(c => c.name === n).id;

    /* Hồ sơ mẫu của khách cũ: cards [tên, đã dùng, tổng buổi, bảo hành, số ngày từ khi mua, số ngày giữa hai buổi], low [tên, đã mua, còn mấy ngày], orders [mã, nội dung, số ngày trước, tổng, đã trả] */
    const NW = 'Không có bảo hành', ago = n => work(BASE - n * DAY);
    Object.entries({
      'Hoàng Bích Ngọc': { birth: '14/02/1991', wallet: 500000, card: 2000000, point: 118, interest: ['Trị nám Laser 10 buổi'], cards: [['Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 4, 6, NW, 62, 14], ['Gội đầu dưỡng sinh 10 buổi tặng 3 buổi', 0, 13, NW, 20, 7], ['Triệt lông body bảo hành 2 năm', 8, 8, 'Có bảo hành đến 12/2027', 380, 40]], low: [['Kem chống nắng dịu nhẹ SPF50+ 50ml', 55, 5]], orders: [['DH000258', 'Gội đầu dưỡng sinh 10 buổi tặng 3 buổi', 20, 2500000, 1500000], ['DH000204', 'Kem chống nắng dịu nhẹ SPF50+ 50ml', 55, 390000, 390000], ['DH000198', 'Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 62, 2500000, 2500000], ['DH000057', 'Triệt lông body bảo hành 2 năm', 380, 8400000, 8400000]] },
      'Kiều Thanh Hằng': { birth: '09/08/1987', point: 36, interest: ['Trị nám Laser 10 buổi'], cards: [['Trị mụn chuyên sâu 6 buổi', 6, 6, NW, 210, 14]], orders: [['DH000122', 'Trị mụn chuyên sâu 6 buổi', 210, 3600000, 3600000]] },
      'Phan Thị Yến': { birth: '21/11/1994', point: 25, cards: [['Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 2, 6, NW, 34, 14], ['Giảm béo 30 ngày', 0, 8, 'Có bảo hành, chưa kích hoạt', 6, 7]], orders: [['DH000271', 'Giảm béo 30 ngày', 6, 5000000, 5000000], ['DH000243', 'Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 34, 2500000, 2500000]] }
    }).forEach(([n, o]) => Object.assign(custs.find(c => c.name === n).pf, o, { type: 'Khách cũ', cards: o.cards.map(([n, used, total, w, d, step]) => ({ n, used, total, w, d: ago(d), step, uses: Array.from({ length: used }, (_, i) => ago(d) + (i + 1) * step * DAY) })), low: (o.low || []).map(([n, d, e]) => ({ n, d: ago(d), end: BASE + e * DAY })), orders: o.orders.map(([id, x, d, total, paid]) => ({ id, x, d: ago(d), total, paid })) }));

    /* ---------- Hội thoại mẫu ---------- */
    const convs = [], m = (f, mins, x, o = {}) => ({ id: uid('m'), f, t: work(BASE - mins * MIN), x, ...o });
    const conv = (kind, page, name, msgs, o = {}) => { convs.push({ id: 'c' + (convs.length + 1), kind, page, name, cust: null, owner: '', unread: 0, done: false, tags: [], post: null, msgs, ...o }); };
    const ma = { who: 'Mai Anh', st: 'Đã xem' }, nl = { who: 'Ngọc Lan', st: 'Đã xem' }, au = { who: 'Tự động', st: 'Đã xem' };
    conv('msg', 'fb1', 'Nguyễn Hà My', [m('in', 16, 'Shop ơi cho mình hỏi trị nám bao nhiêu tiền ạ?'), m('out', 16, 'Dạ Spa Demo chào chị Hà My ạ. Chị đang quan tâm dịch vụ nào để em tư vấn kỹ hơn cho mình ạ?', au), m('in', 9, 'Mình bị nám hai bên má, khoảng 3 năm rồi'), m('in', 7, 'Mình ở Cầu Giấy, có gì gọi mình số 0900 000 221 nhé')], { unread: 2, owner: 'Mai Anh', tags: ['Hỏi giá'] });
    conv('cmt', 'fb1', 'Đặng Thu Trang', [m('in', 12, 'Giá bao nhiêu vậy shop?')], { unread: 1, post: { k: 'Bài viết', x: 'Ưu đãi tháng 12: Trị nám Laser 10 buổi, tặng 2 buổi chăm sóc da cho 20 khách đăng ký sớm nhất.', t: BASE - 2 * DAY, like: 186, cmt: 42 } });
    conv('msg', 'fb1', 'Hồ Ngọc Vy', [m('in', 260, 'Chị ơi laser có đau không ạ?'), m('out', 252, 'Dạ chỉ hơi châm chích nhẹ thôi chị, bên em có ủ tê trước khi làm ạ.', ma), m('in', 200, 'Vậy chiều mai em qua được không?'), m('out', 190, 'Dạ được ạ. Em giữ lịch 15:00 ngày mai cho mình nhé.', ma), m('note', 188, 'Khách sợ đau, nhắc chuyên viên ủ tê kỹ.', { who: 'Mai Anh' }), m('in', 34, 'Dạ vâng. Em đi xe máy thì gửi xe ở đâu ạ?')], { unread: 1, cust: cid('Hồ Ngọc Vy'), owner: 'Mai Anh', tags: ['Trị nám'] });
    conv('cmt', 'tt1', 'bong.bong.98', [m('in', 25, 'Triệt lông nách có bị thâm không shop'), m('in', 21, 'Mình ở Hà Đông thì cơ sở nào gần nhất ạ')], { unread: 2, post: { k: 'Video', x: 'Quy trình triệt lông tại spa trong 60 giây', t: BASE - 26 * HOUR, like: 2140, cmt: 187 } });
    conv('msg', 'zl1', 'Kiều Thanh Hằng', [m('in', 1500, 'Em gửi chị bảng giá trị nám nhé'), m('out', 1490, 'Dạ em gửi chị ạ: gói Laser 10 buổi là 15.000.000đ, có thể chia làm 2 đợt thanh toán.', ma), m('in', 55, 'Một buổi làm trong bao lâu vậy em?')], { unread: 1, cust: cid('Kiều Thanh Hằng'), owner: 'Mai Anh' });
    conv('msg', 'sp1', 'thuylinh_shop92', [m('in', 80, 'Mình mua voucher triệt lông rồi thì dùng ở cơ sở nào ạ?'), m('out', 74, 'Dạ voucher dùng được ở cả hai cơ sở Hà Nội và Sài Gòn ạ. Chị muốn đặt lịch ngày nào để em giữ chỗ?', nl), m('in', 70, 'Để mình xem lịch đã')], { owner: 'Ngọc Lan' });
    conv('cmt', 'sp1', 'mai.phuong2001', [m('in', 130, 'Kem chống nắng dùng thích, thấm nhanh nhưng giao hơi lâu.', { stars: 4 })], { unread: 1, post: { k: 'Sản phẩm', x: 'Kem chống nắng dịu nhẹ SPF50+ 50ml', t: BASE - 40 * DAY, like: 0, cmt: 312 } });
    conv('msg', 'tt1', 'Ngô Diệu Linh', [m('in', 760, 'Gói giảm béo 30 ngày có cam kết không ạ'), m('out', 750, 'Dạ bên em đo chỉ số trước và sau từng tuần để chị theo dõi ạ.', { who: 'Hải Yến', st: 'Đã xem' }), m('in', 150, 'Ok để mình suy nghĩ thêm')], { cust: cid('Ngô Diệu Linh'), owner: 'Hải Yến', tags: ['Giảm béo'] });
    conv('cmt', 'fb2', 'Phạm Quỳnh Anh', [m('in', 190, 'Mình làm ở đây rồi, nhân viên nhẹ nhàng lắm', { liked: true }), m('out', 180, 'Dạ em cảm ơn chị Quỳnh Anh nhiều ạ.', nl)], { owner: 'Ngọc Lan', done: true, post: { k: 'Bài viết', x: 'Gội đầu dưỡng sinh 60 phút, thư giãn cuối tuần cùng người thân.', t: BASE - 4 * DAY, like: 94, cmt: 18 } });
    conv('msg', 'fb2', 'Đỗ Hải Yến', [m('in', 330, 'Em sinh mổ 8 tháng thì giảm mỡ bụng được chưa ạ?'), m('out', 322, 'Dạ chị cho em gọi tư vấn kỹ hơn nhé, vì cần xem vết mổ đã lành hẳn chưa ạ.', nl), m('in', 318, 'Chiều mai sau 3 giờ em rảnh')], { cust: cid('Đỗ Hải Yến'), owner: 'Ngọc Lan' });
    conv('cmt', 'zl1', 'Lan Hương', [m('in', 400, 'Bài viết hữu ích quá, spa có soi da miễn phí không?')], { unread: 1, post: { k: 'Bài viết', x: '5 thói quen khiến da dễ nám trở lại sau khi điều trị', t: BASE - 3 * DAY, like: 57, cmt: 9 } });
    conv('msg', 'fb1', 'Hoàng Bích Ngọc', [m('in', 5900, 'Cuối tuần chị trả lời em nhé'), m('out', 5890, 'Dạ vâng ạ, em chờ tin chị.', ma)], { cust: cid('Hoàng Bích Ngọc'), owner: 'Mai Anh' });
    conv('cmt', 'fb1', 'Trần Vân Khánh', [m('in', 1460, 'Mình cần tư vấn, gọi mình 0900000238')], { unread: 1, post: { k: 'Bài viết', x: 'Ưu đãi tháng 12: Trị nám Laser 10 buổi, tặng 2 buổi chăm sóc da cho 20 khách đăng ký sớm nhất.', t: BASE - 2 * DAY, like: 186, cmt: 42 } });

    /* Tag riêng: mỗi nhân viên có bộ tag của mình, gắn trên từng ticket. Khác với nhãn chung của khách. */
    const tg = (id, n, color) => ({ id, n, color }), tagSets = {
      'Mai Anh': [tg('g1', 'Dễ chốt', COLORS[5]), tg('g2', 'Hay hỏi giá', COLORS[3]), tg('g3', 'Gọi sau 18:00', COLORS[2]), tg('g7', 'Tiềm năng', COLORS[1])],
      'Ngọc Lan': [tg('g4', 'Đi cùng người nhà', COLORS[1]), tg('g5', 'Cần gửi ảnh', COLORS[6]), tg('g8', 'Tiềm năng', COLORS[5])], 'Hải Yến': [tg('g6', 'Đang so sánh giá', COLORS[7])], 'Thu Trang': [tg('g9', 'Quyết nhanh', COLORS[5]), tg('g10', 'Cần hỏi người nhà', COLORS[2])], 'Minh Hà': [tg('g11', 'Thích trả góp', COLORS[3])], 'Ngọc Anh': [tg('g12', 'Dễ bán thêm', COLORS[5]), tg('g13', 'Khó tính', COLORS[7])], 'Thanh Vy': [tg('g14', 'Chỉ nhắn Zalo', COLORS[1])], Administrator: []
    };
    tickets.forEach(t => { t.tags = []; });
    [['Phạm Hồng Nhung', 'klh'], ['Hoàng Bích Ngọc', 'kph'], ['Kiều Thanh Hằng', 'cdl'], ['Vũ Minh Châu', 'cdl'], ['Ngô Diệu Linh', 'cdl'], ['Bùi Thị Mai', 'cdn'], ['Hồ Ngọc Vy', 'cdn'], ['Tạ Thu Huyền', 'cdn'], ['Phan Thị Yến', 'cdn'], ['Trịnh Hải Yến', 'cdn'], ['Lâm Bảo Ngân', 'kden'], ['Tô Hoài An', 'huy']].forEach(([n, k]) => { tickets.find(t => t.cust === cid(n)).stage = k; });
    [['Hoàng Bích Ngọc', 'g7'], ['Hoàng Bích Ngọc', 'g3'], ['Phạm Hồng Nhung', 'g7'], ['Đỗ Hải Yến', 'g8'], ['Hồ Ngọc Vy', 'g1'], ['Kiều Thanh Hằng', 'g1'], ['Kiều Thanh Hằng', 'g2'], ['Vũ Minh Châu', 'g4'], ['Vũ Minh Châu', 'g5'], ['Ngô Diệu Linh', 'g6']].forEach(([n, g]) => tickets.find(t => t.cust === cid(n)).tags.push(g));

    /* ---------- Mẫu cho công đoạn 02 và 03 ---------- */
    const deals = [], cases = [], gives = [], runs = [], ev = [], by = n => custs.find(c => c.name === n), tk = n => tickets.find(t => t.cust === by(n).id);
    const at = (d, hh = 10, mm = 0) => { const x = new Date(BASE - d * DAY); x.setHours(hh, mm, 0, 0); return x.getTime(); };
    const base = (k, id, c, o) => ({ id, k, cust: c.id, src: 'Facebook', need: '', value: 0, stage: '', stageAt: BASE, owner: '', created: BASE, b: 'hn', closed: null, tasks: [], log: [], booking: null, past: [], sched: [], tags: [], next: '', ...o });
    const LG = (t, k, x, who, note) => ({ t, k, x, who, ...(note ? { note } : {}) }), todo = (x, d) => ({ id: uid('v'), x, due: BASE + d * HOUR, done: false });
    const pass = (k, a, z, by, who, t, x, res) => gives.push({ id: uid('bg'), k, cust: z.cust, a: a ? a.id : '', z: z.id, from: a ? a.k : '', to: z.k, by, who, at: t, x, st: res ? 'nhan' : 'cho', gotBy: res ? who : '', gotAt: res ? t + 6 * MIN : 0, res: res || '' });
    /* ticket đã hoàn thành: khách đến cơ sở d ngày trước */
    const oldTk = (id, c, src, need, owner, b, d, hh, sv, talk) => { const w = at(d, hh), t = base('page', id, c, { src, need, owner, b, created: at(d + 4, 9, 20), stageAt: w, arrived: true, booking: { at: w, sv, st: 'den' } }); t.log = [LG(t.created, 'create', `Tạo ticket từ ${src}`, 'Tự động'), LG(at(d + 3, 11), 'call', 'Khách nghe máy', owner, talk), LG(at(d + 3, 11, 4), 'book', `Đặt lịch ${hm(w)} ngày ${dm(w)}`, owner, sv), LG(w, 'book', 'Khách đã đến', owner)]; tickets.push(t); return t; };
    const deal = (id, c, o, a) => { const t = base('spa', id, c, { got: true, real: '', quote: null, order: '', ...o }); t.stageAt = o.stageAt || t.created; t.log.unshift(LG(t.created, 'create', a ? `Nhận từ Page/Telesales, ticket ${a.id}` : 'Khách đến trực tiếp', a ? a.owner : t.owner)); if (a) a.next = id; deals.push(t); return t; };
    const quoteOf = (items, off, t) => ({ items: items.map(([n, q]) => ({ n, q })), off, total: items.reduce((s, [n, q]) => s + CATALOG[n].p * q, 0) * (100 - off) / 100, at: t, st: 'ok', by: '' });
    const kase = (id, c, o, a) => { const t = base('cskh', id, c, { got: true, orders: [], survey: null, issues: [], ...o }); t.stageAt = o.stageAt || t.created; t.log.unshift(LG(t.created, 'create', a ? `Nhận từ Tư vấn tại cơ sở, đơn ${a.order}` : `Nhận từ đơn hàng ${t.orders.at(-1)}`, a ? a.owner : 'Tự động')); if (a) a.next = id; cases.push(t); return t; };
    const pf = (c, o) => Object.assign(c.pf, o, { type: 'Khách cũ', cards: (o.cards || []).map(([n, used, d, last]) => mkCard(n, 1, at(d, 15), used, last)), low: (o.low || []).map(([n, d, e]) => ({ n, d: at(d), end: BASE + e * DAY })), orders: o.orders.map(([id, x, d, total, paid]) => ({ id, x, d: at(d, 15), total, paid: paid ?? total })) });
    let TV = 40, CS = 60, DH = 275;

    /* Hành trình đủ 3 công đoạn, đúng ví dụ trong tài liệu: Mai Anh → Thu Trang → Ngọc Anh */
    { const c = addCust('Nguyễn Thu Hà', '0900000131', ['Khách cũ']), a = oldTk('TK00125', c, 'Facebook', 'Chăm sóc da', 'Mai Anh', 'hn', 24, 14, SOI, 'Da khô, xỉn màu, muốn làm lâu dài');
      const t = deal('TV00028', c, { src: 'Facebook', need: 'Chăm sóc da', real: 'Da khô, muốn sáng da trước Tết', owner: 'Thu Trang', created: a.booking.at, value: 12000000, quote: quoteOf([['Chăm sóc da chuyên sâu 10 buổi', 1]], 0, at(24, 14, 40)), order: 'DH000256', won: true, log: [LG(at(24, 14, 30), 'talk', 'Khách đang cân nhắc', 'Thu Trang', 'Da khô, muốn sáng da trước Tết'), LG(at(24, 14, 40), 'quote', 'Báo giá 12.000.000đ', 'Thu Trang'), LG(at(24, 15), 'order', 'Chốt Deal, tạo đơn DH000256', 'Thu Trang')] }, a);
      pf(c, { birth: '18/05/1990', point: 60, cards: [['Chăm sóc da chuyên sâu 10 buổi', 3, 24]], orders: [['DH000256', 'Chăm sóc da chuyên sâu 10 buổi', 24, 12000000]] });
      const k = kase('CS00042', c, { src: 'Facebook', need: 'Chăm sóc da chuyên sâu 10 buổi', owner: 'Ngọc Anh', created: at(24, 15), stage: 'dang', stageAt: at(17, 15), orders: ['DH000256'], survey: { score: 5, note: 'Nhân viên nhẹ tay, da đỡ khô', at: at(10, 17) }, tasks: [todo('Nhắc lịch buổi thứ 4', 3)], log: [LG(at(17, 16), 'session', 'Làm buổi 1/10', 'Ngọc Anh'), LG(at(10, 16), 'session', 'Làm buổi 2/10', 'Ngọc Anh'), LG(at(10, 17), 'survey', 'Khách chấm 5/5 điểm', 'Ngọc Anh', 'Nhân viên nhẹ tay, da đỡ khô'), LG(at(3, 16), 'session', 'Làm buổi 3/10', 'Ngọc Anh')] }, t);
      pass('den', a, t, 'Mai Anh', 'Thu Trang', a.booking.at, 'Nhu cầu: Chăm sóc da. Da khô, xỉn màu, muốn làm lâu dài', 'Đủ thông tin'); pass('mua', t, k, 'Thu Trang', 'Ngọc Anh', at(24, 15), 'Gói chăm sóc da 10 buổi, khách muốn sáng da trước Tết', 'Đã gọi chào khách');
      c.pf.refs = [by('Trịnh Hải Yến').id]; }

    /* Công đoạn 02. [tên, số, nguồn, nhu cầu, ticket, page, chuyên viên, cơ sở, số ngày trước, giờ, trạng thái, nhật ký] */
    { const c = by('Cao Thị Hạnh'), a = tk('Cao Thị Hạnh'), t = deal('TV00039', c, { src: a.src, need: a.need, b: a.b, created: a.booking.at, got: false, owner: '' }, a); pass('den', a, t, 'Mai Anh', '', a.booking.at, 'Nhu cầu: Trị nám lâu năm. Khách đã trị nơi khác, muốn xem kỹ liệu trình'); }
    { const c = addCust('Nguyễn Thị Lụa', '0900000132'); deal('TV00038', c, { src: 'Trực tiếp', need: 'Gội đầu dưỡng sinh cho mẹ', b: 'sg', created: BASE - 25 * MIN, got: false, owner: '' }); }
    { const c = addCust('Đinh Phương Anh', '0900000144'), q = { ...quoteOf([['Trị nám Laser 10 buổi', 1]], 15, h(1.2)), st: 'cho' }; deal('TV00040', c, { src: 'Trực tiếp', need: 'Trị nám hai má', real: 'Nám mảng hai má, đã trị nơi khác hai lần', b: 'hn', owner: 'Thu Trang', created: h(2), stage: 'bgm', stageAt: h(1.2), value: q.total, quote: q, tasks: [todo('Báo khách ngay khi quản lý duyệt ưu đãi', 1)], log: [LG(h(1.5), 'talk', 'Khách đang cân nhắc', 'Thu Trang', 'Muốn giảm 15% nếu mua trong hôm nay'), LG(h(1.2), 'quote', `Báo giá ${money(q.total)}`, 'Thu Trang', 'Ưu đãi 15%, chờ quản lý duyệt')] }); }
    { const c = by('Lương Mỹ Linh'), a = tk('Lương Mỹ Linh'), t = deal('TV00037', c, { src: a.src, need: a.need, real: 'Triệt lông toàn thân, hay đi công tác nên cần linh hoạt lịch', b: a.b, owner: 'Thu Trang', created: a.booking.at, stage: 'bgm', stageAt: h(21), value: 8400000, quote: quoteOf([['Triệt lông body bảo hành 2 năm', 1]], 0, h(21)), tasks: [todo('Gọi hỏi lại về báo giá', 5)], log: [LG(h(21.5), 'talk', 'Khách đang cân nhắc', 'Thu Trang', 'Hay đi công tác, cần linh hoạt lịch'), LG(h(21), 'quote', 'Báo giá 8.400.000đ', 'Thu Trang')] }, a); pass('den', a, t, 'Hải Yến', 'Thu Trang', a.booking.at, 'Nhu cầu: Triệt lông body', 'Đủ thông tin'); }
    [['Trương Mỹ Duyên', '133', 'Facebook', 'Trị mụn chuyên sâu', 'TK00137', 'Ngọc Lan', 'Minh Hà', 'sg', 1, 16, 'dtv', [['talk', 'Tư vấn dở, khách phải về', 'Con nhỏ quấy, mới soi da xong']], [['Gọi tư vấn tiếp phần còn dở', 2]]],
      ['Hà Thanh Vân', '134', 'Zalo', 'Giảm mỡ bụng', 'TK00135', 'Mai Anh', 'Thu Trang', 'hn', 2, 10, 'cqd', [['talk', 'Khách đang cân nhắc', 'Muốn hỏi ý chồng, để tuần sau trả lời']], [['Gọi hỏi quyết định của khách', 6]]],
      ['Lý Kim Ngân', '135', 'TikTok', 'Chăm sóc da cơ bản', 'TK00133', 'Hải Yến', 'Minh Hà', 'sg', 4, 14, 'tn', [['talk', 'Khách làm thử một buổi', 'Thích mùi tinh dầu, da hợp sản phẩm']], [['Gọi hỏi cảm nhận sau buổi làm thử', -3]]],
      ['Đoàn Thu Thủy', '136', 'Facebook', 'Trị nám hai má', 'TK00130', 'Ngọc Lan', 'Thu Trang', 'hn', 8, 11, 'kll', [['talk', 'Khách đang cân nhắc', 'Thấy giá cao hơn dự tính'], ['call', 'Không nghe máy', 'Gọi 3 lần trong tuần']], []],
      ['Võ Thanh Trúc', '137', 'Website', 'Chăm sóc da chuyên sâu', 'TK00134', 'Mai Anh', 'Minh Hà', 'sg', 3, 15, 'ql', [['talk', 'Khách hẹn quay lại', 'Muốn đi cùng chị gái']], [['Nhắc khách lịch quay lại', 20]]],
      ['Châu Ngọc Diệp', '138', 'Facebook', 'Trị mụn lưng', 'TK00128', 'Hải Yến', 'Thu Trang', 'hn', 12, 9, 'cqd', [['talk', 'Khách đang cân nhắc', 'So sánh giá hai nơi']], [], 'Đã chọn nơi khác']
    ].forEach(([n, ph, src, need, id, page, owner, b, d, hh, stage, L, J, lost], i) => {
      const c = addCust(n, '0900000' + ph), a = oldTk(id, c, src, need, page, b, d, hh, SOI, 'Hỏi kỹ về ' + need.toLowerCase()), t = deal(['TV00036', 'TV00034', 'TV00032', 'TV00030', 'TV00033', 'TV00029'][i], c, { src, need, real: need, b, owner, created: a.booking.at, stage, stageAt: a.booking.at + 40 * MIN, closed: lost || null, tasks: J.map(([x, q]) => todo(x, q)), log: L.map(([k, x, m], j) => LG(j ? at(d - 4, 10) : a.booking.at + 40 * MIN, k, x, owner, m)) }, a);
      pass('den', a, t, page, owner, a.booking.at, 'Nhu cầu: ' + need, 'Đủ thông tin'); if (stage === 'ql') { t.booking = { at: at(-1, 14), sv: SOI, st: 'cho' }; t.log.push(LG(a.booking.at + 50 * MIN, 'book', `Đặt lịch ${hm(t.booking.at)} ngày ${dm(t.booking.at)}`, owner, SOI)); } if (lost) t.log.push(LG(at(d - 5, 17), 'close', `Deal thất bại: ${lost}`, owner));
    });

    /* Công đoạn 03 */
    { const c = addCust('Trần Thị Thanh', '0900000139', ['Trị nám']), a = oldTk('TK00138', c, 'Facebook', 'Trị nám hai má', 'Ngọc Lan', 'sg', 1, 9, SOI, 'Nám sau sinh, chưa trị ở đâu'), t = deal('TV00035', c, { src: 'Facebook', need: 'Trị nám hai má', real: 'Nám nông, làm được Laser', b: 'sg', owner: 'Minh Hà', created: a.booking.at, value: 14250000, quote: quoteOf([['Trị nám Laser 10 buổi', 1]], 5, at(1, 9, 50)), order: 'DH000275', won: true, log: [LG(at(1, 9, 40), 'talk', 'Khách đang cân nhắc', 'Minh Hà', 'Nám nông, làm được Laser'), LG(at(1, 9, 50), 'quote', 'Báo giá 14.250.000đ, ưu đãi 5%', 'Minh Hà'), LG(at(1, 15), 'order', 'Chốt Deal, tạo đơn DH000275', 'Minh Hà')] }, a);
      pf(c, { cards: [['Trị nám Laser 10 buổi', 0, 1]], orders: [['DH000275', 'Trị nám Laser 10 buổi', 1, 14250000, 7000000]] }); const k = kase('CS00060', c, { b: 'sg', src: 'Facebook', need: 'Trị nám Laser 10 buổi', owner: '', got: false, created: at(1, 15), stage: 'vmlt', orders: ['DH000275'], tasks: [todo('Gọi xác nhận quyền lợi và hướng dẫn', 1)] }, t);
      pass('den', a, t, 'Ngọc Lan', 'Minh Hà', a.booking.at, 'Nhu cầu: Trị nám hai má', 'Đủ thông tin'); pass('mua', t, k, 'Minh Hà', '', at(1, 15), 'Gói Laser 10 buổi, còn nợ 7.250.000đ, hẹn trả ở buổi 3'); }
    /* mua online: đi thẳng vào CSKH, không qua ticket và Deal */
    { const c = addCust('Mai Phương', '0900000140'); pf(c, { low: [['Kem chống nắng dịu nhẹ SPF50+ 50ml', 2, 58]], orders: [['DH000274', 'Kem chống nắng dịu nhẹ SPF50+ 50ml', 2, 390000]] }); const k = kase('CS00059', c, { b: 'sg', src: 'Shopee', need: 'Kem chống nắng dịu nhẹ SPF50+ 50ml', owner: 'Thanh Vy', created: at(2, 15), stage: 'vmsp', orders: ['DH000274'], tasks: [todo('Hỏi thăm sau 3 ngày sử dụng', 22)] }); const v = convs.find(x => x.name === 'mai.phuong2001'); v.cust = c.id; v.owner = 'Thanh Vy'; }
    const cs = (id, n, o) => kase(id, by(n), { need: by(n).pf.cards[0]?.n || by(n).pf.orders[0].x, ...o });
    cs('CS00055', 'Phan Thị Yến', { src: 'Zalo', need: 'Giảm béo 30 ngày', owner: 'Ngọc Anh', created: at(34, 15), stage: 'chua', stageAt: at(3), orders: ['DH000271', 'DH000243'], tasks: [todo('Gọi mời làm buổi đầu gói giảm béo', 4)], log: [LG(at(6, 16), 'session', 'Làm buổi 2/6', 'Ngọc Anh', 'Chăm sóc da cơ bản 5 buổi tặng 1 buổi'), LG(at(6, 16, 30), 'order', 'Khách mua thêm, đơn DH000271', 'Ngọc Anh', 'Giảm béo 30 ngày')] });
    cs('CS00047', 'Hoàng Bích Ngọc', { src: 'Zalo', owner: 'Thanh Vy', created: at(62, 15), stage: 'saphet', stageAt: at(6), orders: ['DH000258', 'DH000204', 'DH000198'], survey: { score: 4, note: 'Hài lòng, muốn đổi khung giờ tối', at: at(6, 18) }, booking: { at: at(-3, 9, 30), sv: 'Chăm sóc da cơ bản 5 buổi', st: 'cho' }, tasks: [todo('Gọi tư vấn gói tiếp theo', 7)], log: [LG(at(6, 16), 'session', 'Làm buổi 4/6', 'Thanh Vy'), LG(at(6, 18), 'survey', 'Khách chấm 4/5 điểm', 'Thanh Vy', 'Hài lòng, muốn đổi khung giờ tối')] });
    cs('CS00031', 'Kiều Thanh Hằng', { src: 'Facebook', owner: 'Ngọc Anh', created: at(210, 15), stage: 'vang', stageAt: at(60), orders: ['DH000122'], log: [LG(at(120, 10), 'call', 'Khách nghe máy', 'Ngọc Anh', 'Da ổn, chưa có nhu cầu thêm')] });
    { const c = addCust('Phùng Ngọc Hân', '0900000141', ['Trị nám']); pf(c, { point: 75, cards: [['Trị nám Laser 10 buổi', 2, 75]], orders: [['DH000191', 'Trị nám Laser 10 buổi', 75, 15000000]] }); kase('CS00039', c, { src: 'TikTok', need: 'Trị nám Laser 10 buổi', owner: 'Ngọc Anh', created: at(75, 15), stage: 'lau', stageAt: at(12), orders: ['DH000191'], survey: { score: 3, note: 'Đỏ da hai ngày sau buổi 2', at: at(45, 9) }, issues: [{ id: uid('ph'), kind: ISSUES[0], x: 'Đỏ da hai ngày sau buổi 2, khách lo nên nghỉ', to: 'Kỹ thuật viên', st: 'mo', res: '', at: at(12, 10), by: 'Ngọc Anh' }], tasks: [todo('Gọi hỏi lý do khách nghỉ giữa chừng', -4)], log: [LG(at(47, 16), 'session', 'Làm buổi 2/10', 'Ngọc Anh'), LG(at(45, 9), 'survey', 'Khách chấm 3/5 điểm', 'Ngọc Anh', 'Đỏ da hai ngày sau buổi 2'), LG(at(12, 10), 'issue', 'Chuyển Kỹ thuật viên hỗ trợ: Phản ứng sau khi làm', 'Ngọc Anh', 'Đỏ da hai ngày sau buổi 2, khách lo nên nghỉ')] }); }
    { const c = addCust('Quách Thu Nga', '0900000142'); pf(c, { low: [['Serum phục hồi da 30ml', 56, 4]], orders: [['DH000203', 'Serum phục hồi da 30ml', 56, 650000]] }); kase('CS00044', c, { b: 'sg', src: 'Website', need: 'Serum phục hồi da 30ml', owner: 'Thanh Vy', created: at(56, 15), stage: 'chuky', stageAt: at(3), orders: ['DH000203'], tasks: [todo('Hỏi khách có cần gửi thêm serum', 5)] }); }
    { const c = addCust('Lưu Hồng Vân', '0900000143', ['Khách VIP', 'Khách cũ']); pf(c, { birth: '27/12/1985', wallet: 1500000, point: 420, cards: [['Trị nám Laser 10 buổi', 10, 230], ['Triệt lông body bảo hành 2 năm', 8, 400], ['Chăm sóc da chuyên sâu 10 buổi', 10, 110]], orders: [['DH000166', 'Chăm sóc da chuyên sâu 10 buổi', 110, 12000000], ['DH000110', 'Trị nám Laser 10 buổi', 230, 15000000], ['DH000049', 'Triệt lông body bảo hành 2 năm', 400, 8400000]] }); kase('CS00018', c, { src: 'Giới thiệu', need: 'Chăm sóc da chuyên sâu 10 buổi', owner: 'Ngọc Anh', created: at(400, 15), stage: 'vip', stageAt: at(30), orders: ['DH000166', 'DH000110', 'DH000049'], survey: { score: 5, note: 'Rất hài lòng, sẽ giới thiệu bạn', at: at(40, 17) }, tasks: [todo('Gửi quà sinh nhật 27/12', 26)], log: [LG(at(40, 17), 'survey', 'Khách chấm 5/5 điểm', 'Ngọc Anh', 'Rất hài lòng, sẽ giới thiệu bạn')] }); }

    conv('msg', 'zl1', 'Nguyễn Thu Hà', [m('in', 48, 'Em ơi buổi 4 chị qua thứ mấy được?')], { unread: 1, cust: cid('Nguyễn Thu Hà'), owner: 'Ngọc Anh' });
    conv('msg', 'tt1', 'Lương Mỹ Linh', [m('out', 1250, 'Dạ em gửi chị báo giá triệt lông body 8.400.000đ, bảo hành 2 năm ạ.', { who: 'Thu Trang', st: 'Đã xem' }), m('in', 95, 'Có trả góp không em?')], { unread: 1, cust: cid('Lương Mỹ Linh'), owner: 'Thu Trang' });
    [[31, 'r14', 'Lương Mỹ Linh', 'TV00037', 'Tạo việc: Gọi hỏi lại về báo giá', 'ok'], [22, 'r16', 'Trần Thị Thanh', 'CS00060', 'Tạo việc: Gọi xác nhận quyền lợi và hướng dẫn', 'ok'], [22.2, '', 'Trần Thị Thanh', 'TV00035', 'Dừng 1 tin tự động của Tư vấn tại cơ sở vì khách đã mua', 'dung'], [20, 'r7', 'Phan Thị Yến', tk('Phan Thị Yến').id, 'Gửi tin nhắn cho khách', 'ok'], [66, 'r17', 'Nguyễn Thu Hà', 'CS00042', 'Gửi tin nhắn cho khách', 'ok'], [47, 'r12', 'Tô Hoài An', tk('Tô Hoài An').id, 'Chưa gửi được: khách chưa có hội thoại', 'loi'], [5, 'r7', 'Hồ Ngọc Vy', tk('Hồ Ngọc Vy').id, 'Gửi tin nhắn cho khách', 'ok']].forEach(([a, r, n, id, x, s]) => runs.push({ t: h(a), rule: rules.find(z => z.id === r)?.n || 'Bàn giao khách', cust: cid(n), rec: id, x, st: s }));
    runs.sort((a, b) => b.t - a.t);
    [['Lương Mỹ Linh', deals, 'g9'], ['Hà Thanh Vân', deals, 'g10'], ['Lý Kim Ngân', deals, 'g11'], ['Lưu Hồng Vân', cases, 'g12'], ['Phùng Ngọc Hân', cases, 'g13'], ['Mai Phương', cases, 'g14']].forEach(([n, L, g]) => L.find(t => t.cust === cid(n)).tags.push(g));

    /* Lịch mẫu: [khách, [dịch vụ, nhân viên làm, giường]…]. Khách đi cùng khai ở extra */
    { const one = (n, L, items, extra = [], x = '') => { const t = L.find(z => z.booking && z.cust === cid(n)), b = t.booking; b.guests = [{ n: '', items }, ...extra].map(g => ({ n: g.n, items: g.items.map(([sv, who, bed]) => ({ sv, who, bed })) })); b.sv = b.guests[0].items.map(z => z.sv).join(', '); b.note = x; };
      one('Cao Thị Hạnh', tickets, [['Trị nám Laser 10 buổi', 'Bích Liên', 'Giường 1']]); one('Hồ Ngọc Vy', tickets, [[SOI, 'Bích Liên', 'Phòng soi da'], ['Trị nám Laser 10 buổi', 'Bích Liên', 'Giường 1']], [], 'Khách sợ đau, ủ tê kỹ'); one('Phan Thị Yến', tickets, [['Chăm sóc da cơ bản 5 buổi', 'Kim Chi', 'Giường 2']]);
      one('Bùi Thị Mai', tickets, [['Gội đầu dưỡng sinh 20 buổi', 'Hồng Đào', 'Giường 1']], [{ n: 'Mẹ chị Mai', items: [['Gội đầu dưỡng sinh 20 buổi', 'Mỹ Hạnh', 'Giường 2']] }], 'Hai mẹ con đi cùng nhau'); one('Tạ Thu Huyền', tickets, [['Triệt lông body bảo hành 2 năm', 'Tuyết Nhi', '']]); one('Hoàng Bích Ngọc', cases, [['Chăm sóc da cơ bản 5 buổi', 'Thanh Mai', 'Giường 3']]);
      one('Lương Mỹ Linh', tickets, [['Triệt lông body bảo hành 2 năm', 'Thúy Vy', 'Giường 4']]); }
    [['Hồ Ngọc Vy', 0], ['Kiều Thanh Hằng', 0], ['Mai Thanh Tâm', 0], ['Lưu Hồng Vân', 1], ['Phan Thị Yến', 1]].forEach(([n, i]) => by(n).tags.push(LABELS[2][1][i][0])); convs.find(x => x.name === 'Đặng Thu Trang').tags.push(LABELS[2][1][0][0]);

    const S = { labels, pipes, rules, custs, tickets, deals, cases, gives, runs, convs, tagSets, perms, limits, ev };

    /* ---------- Tra cứu ---------- */
    const LISTS = { page: tickets, spa: deals, cskh: cases }, recs = () => [...tickets, ...deals, ...cases];
    const get = {
      cust: id => custs.find(c => c.id === id), conv: id => convs.find(c => c.id === id), byPhone: p => custs.find(c => c.phone && c.phone === digits(p)),
      rec: id => recs().find(t => t.id === id), ticket: id => tickets.find(t => t.id === id), deal: id => deals.find(t => t.id === id), kase: id => cases.find(t => t.id === id)
    };
    const stages = (k = 'page') => S.pipes[k].stages, stageOf = t => stages(t.k).find(s => s.id === t.stage) || null; /* null: chưa chọn trạng thái */
    const isActive = t => !t.closed && !t.arrived && !t.won;
    const nextTask = t => t.tasks.filter(x => !x.done).sort((a, b) => a.due - b.due)[0] || null;
    const stuck = t => { const s = stageOf(t), hrs = (now() - t.stageAt) / HOUR; return s && isActive(t) && s.limit > 0 && hrs > s.limit ? Math.floor(hrs) : 0; };
    const lastMsg = c => c.msgs.filter(x => x.f === 'in' || x.f === 'out').at(-1);
    const waiting = c => { const l = lastMsg(c); return !c.done && !!l && l.f === 'in'; };
    const openOf = (k, cust) => LISTS[k].find(t => t.cust === cust && isActive(t)), openTicket = c => openOf('page', c), openRecs = c => ['page', 'spa', 'cskh'].map(k => openOf(k, c)).filter(Boolean);
    const convsOf = custId => custId ? convs.filter(c => c.cust === custId) : [], recsOf = custId => recs().filter(t => t.cust === custId).sort((a, b) => a.created - b.created);
    const giveTo = t => gives.findLast(x => x.z === t.id), orderOf = (c, id) => c.pf.orders.find(o => o.id === id);

    /* ---------- Người dùng và quyền ---------- */
    let me = 'Administrator'; const setMe = n => { must(USERS[n], 'Không tìm thấy nhân viên này.'); me = n; };
    const role = (w = me) => USERS[w]?.r || 'ql', lv = (fn, w = me) => role(w) === 'ql' ? '1' : S.perms[role(w)]?.[fn] || '0', can = (fn, w = me) => !['0', 'x'].includes(lv(fn, w));
    const near = (cust, w = me) => recs().some(t => t.cust === cust && t.owner === w);
    /* phạm vi dữ liệu: khách mình phụ trách, và khách chưa giao thuộc bộ phận, cơ sở của mình */
    const inScope = (t, w = me) => role(w) === 'ql' || t.owner === w || (role(w) === t.k && !t.owner && (!USERS[w].b || USERS[w].b === t.b)) || near(t.cust, w);
    const canEdit = (t, w = me) => role(w) === 'ql' || (role(w) === t.k && inScope(t, w) && can({ page: 'online', spa: 'unsold', cskh: 'after' }[t.k], w));
    const seeConv = (c, w = me) => role(w) === 'ql' || c.owner === w || (!!c.cust && near(c.cust, w)) || (!c.owner && can('chat', w));
    const need = (fn, msg) => must(depth || can(fn), msg || `Tài khoản của bạn chưa có quyền “${FNS.find(f => f[0] === fn)[1]}”.`);
    const W = id => { const t = get.rec(id); must(t, 'Không tìm thấy hồ sơ này.'); must(depth || canEdit(t), `${DEPTS[t.k]} đang phụ trách khách này, bạn chỉ xem được.`); return t; };

    /* ---------- Automation: một bộ máy chung, mỗi kịch bản chỉ chạy cho hồ sơ của đúng bộ phận ---------- */
    let depth = 0, rr = 0;
    const cardOf = t => { const L = get.cust(t.cust).pf.cards; return L.find(x => x.n === t.need && x.used < x.total) || L.find(x => x.used && x.used < x.total) || L.find(x => x.used < x.total) || L[0]; };
    const itemOf = t => t.k === 'cskh' ? t.need || cardOf(t)?.n : t.quote ? t.quote.items[0].n : t.booking && t.booking.sv !== SOI ? t.booking.sv : t.need;
    const fill = (x, o) => { const c = o.cust || {}, t = o.ticket, k = t && t.k === 'cskh' ? cardOf(t) : null; return String(x || '').replace(/\{tên khách\}/g, c.name || o.conv?.name || 'chị').replace(/\{dịch vụ\}/g, (t && itemOf(t)) || 'dịch vụ').replace(/\{giờ hẹn\}/g, t?.booking ? `${hm(t.booking.at)} ngày ${dm(t.booking.at)}` : 'đã đặt').replace(/\{cơ sở\}/g, t ? BRANCHES[t.b] : 'spa').replace(/\{còn lại\}/g, k ? `còn ${k.total - k.used} buổi` : 'còn hạn sử dụng'); };
    function match(r, o) {
      return r.ifs.every(({ k, v }) => {
        if (k === 'ch') return !!o.conv && v.includes(PAGES[o.conv.page].ch);
        if (k === 'kw') return String(v).split(',').map(s => plain(s.trim())).filter(Boolean).some(w => plain(o.text).includes(w));
        if (k === 'hour') { const x = new Date(now()).getHours(), i = x >= 9 && x < 20; return v === 'in' ? i : !i; }
        if (k === 'tag') return !!o.cust && o.cust.tags.includes(v);
        if (k === 'hasphone') return !!(o.cust && o.cust.phone) || !!findPhone(o.text);
        return true;
      });
    }
    const note = (rule, o, x, s = 'ok') => S.runs.unshift({ t: now(), rule, cust: o.cust?.id ?? null, rec: o.ticket?.id || '', x, st: s });
    function fire(k, o, v) {
      if (depth > 2) return [];
      depth++; const ran = [];
      try {
        S.rules.filter(r => r.on && r.tr.k === k && (TRIGGERS[k].p !== 'stage' || r.tr.v === v) && match(r, o)).forEach(r => {
          let off = 0; r.runs++; ran.push(r.n);
          r.acts.forEach(a => {
            const t = o.ticket, say = x => { if (t) t.log.push({ t: now(), k: 'auto', x, who: r.n }); if (o.conv) o.conv.msgs.push({ id: uid('m'), f: 'sys', t: now(), x }); note(r.n, o, x); };
            if (a.k === 'wait') { off += a.v.n * WAIT[a.v.u]; return; }
            if (off > 0) { if (t) { t.sched.push({ id: uid('q'), at: now() + off, x: actText(a), rule: r.n }); note(r.n, o, `${actText(a)}, sau ${off >= DAY ? Math.round(off / DAY) + ' ngày' : off >= HOUR ? Math.round(off / HOUR) + ' giờ' : Math.round(off / MIN) + ' phút'}`, 'cho'); } return; }
            if (a.k === 'ticket') { if (!o.ticket && o.cust) { o.ticket = openTicket(o.cust.id) || makeTicket(o.cust, { src: o.conv ? CHANNELS[PAGES[o.conv.page].ch].n : 'Hotline', b: o.conv ? PAGES[o.conv.page].b : 'hn', need: '', owner: TEAM.page.includes(o.conv?.owner) ? o.conv.owner : '' }, 'Tự động'); if (o.conv) o.conv.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: `Đã tạo ticket ${o.ticket.id}` }); note(r.n, o, `Tạo ticket ${o.ticket.id}`); } }
            else if (a.k === 'assign') { if (t && !t.owner) { const L = TEAM[t.k]; t.owner = a.v === 'Chia đều' ? L[rr++ % L.length] : a.v; if (o.conv && !o.conv.owner) o.conv.owner = t.owner; say(`Giao cho ${t.owner}`); } }
            else if (a.k === 'tag') { if (o.cust && !o.cust.tags.includes(a.v)) { o.cust.tags.push(a.v); say(`Gắn nhãn ${a.v}`); } }
            else if (a.k === 'task') { if (t && !t.tasks.some(z => !z.done && z.x === a.v)) { t.tasks.push({ id: uid('v'), x: a.v, due: now() + (/^gọi hỏi lại|gói tiếp/i.test(a.v) ? DAY : 15 * MIN), done: false }); say(`Tạo việc: ${a.v}`); } }
            else if (a.k === 'stage') { if (t && stages(t.k).some(s => s.id === a.v) && t.stage !== a.v) { try { moveStage(t.id, a.v, r.n); } catch (e) { say(`Chưa chuyển trạng thái được: ${e.message}`); } } }
            else if (a.k === 'msg') { const c = o.conv || convsOf(o.cust?.id).find(x => x.kind === 'msg'); if (c) c.msgs.push({ id: uid('m'), f: 'out', t: now(), x: fill(a.v, o), who: 'Tự động', st: 'Đã gửi' }); if (t) t.log.push({ t: now(), k: 'auto', x: c ? 'Gửi tin nhắn cho khách' : 'Chưa gửi được tin: khách chưa có hội thoại', note: fill(a.v, o), who: r.n }); note(r.n, o, c ? 'Gửi tin nhắn cho khách' : 'Chưa gửi được: khách chưa có hội thoại', c ? 'ok' : 'loi'); }
            else if (a.k === 'notify') say(`Báo cho ${a.v.toLowerCase()}`);
          });
        });
      } finally { depth--; }
      return ran;
    }
    const actText = a => a.k === 'task' ? `Tạo việc: ${a.v}` : a.k === 'tag' ? `Gắn nhãn ${a.v}` : a.k === 'assign' ? `Giao cho ${a.v}` : a.k === 'notify' ? `Báo cho ${a.v.toLowerCase()}` : ACTS[a.k].n;
    const quiet = fn => { depth++; try { return fn(); } finally { depth--; } }; /* việc hệ thống tự làm, không xét quyền người đang đăng nhập */

    /* ---------- Hội thoại ---------- */
    function send(id, text, { note: priv, img, who = me } = {}) {
      const c = get.conv(id), x = String(text || '').trim(); must(x || img, 'Nhập nội dung trước khi gửi.');
      c.msgs.push({ id: uid('m'), f: priv ? 'note' : 'out', t: now(), x, img: img || null, who, st: priv ? '' : 'Đã gửi' });
      if (!priv) { c.unread = 0; if (!c.owner) c.owner = STAFF.includes(who) ? who : ''; }
      return c;
    }
    function privateReply(id, text, who = me) {
      const c = get.conv(id), ch = CHANNELS[PAGES[c.page].ch]; must(c.kind === 'cmt', 'Chỉ dùng cho bình luận.'); must(ch.dm, `${ch.n} chưa mở nhắn riêng từ bình luận.`); must(String(text || '').trim(), 'Nhập nội dung trước khi gửi.');
      let p = convs.find(x => x.kind === 'msg' && x.page === c.page && (c.cust ? x.cust === c.cust : x.name === c.name));
      if (!p) { p = { id: 'c' + (convs.length + 1), kind: 'msg', page: c.page, name: c.name, cust: c.cust, owner: c.owner, unread: 0, done: false, tags: [...c.tags], post: null, msgs: [] }; convs.push(p); }
      p.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: `Nhắn riêng từ ${ch.cmt.toLowerCase()}: “${c.msgs[0].x.slice(0, 60)}”` }); send(p.id, text, { who }); c.unread = 0; c.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: 'Đã nhắn riêng cho khách' });
      return p;
    }
    function savePhone(id, phone) {
      const c = get.conv(id); must(phoneOk(phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      let k = get.byPhone(phone); const existed = !!k;
      if (!k) { k = c.cust ? get.cust(c.cust) : null; if (k) k.phone = digits(phone); else k = addCust(c.name, phone, c.tags); }
      /* khách đang ở cơ sở hoặc đang được CSKH chăm sóc thì gắn vào hồ sơ đó, không mở thêm ticket mời tư vấn */
      c.cust = k.id; const cur = openRecs(k.id)[0] || null, ran = fire('phone', { conv: c, cust: k, ticket: cur, text: c.msgs.map(x => x.x).join(' ') });
      return { cust: k, existed, ran, ticket: openRecs(k.id)[0] || null };
    }
    /* Gửi tin mẫu của trạng thái từ màn hình hồ sơ */
    function sendTip(id, text) { const t = W(id), c = convsOf(t.cust).find(x => x.kind === 'msg'); must(c, 'Khách chưa có hội thoại nhắn tin. Bạn gọi điện cho khách giúp nhé.'); send(c.id, text); t.log.push({ t: now(), k: 'msg', x: 'Gửi tin nhắn cho khách', note: String(text).trim(), who: me }); return c; }

    /* ---------- Bàn giao giữa ba bộ phận ---------- */
    /* Sang bộ phận mới thì dừng các tin tự động đang chờ của bộ phận cũ, hội thoại đi theo người nhận */
    function give(k, a, z, x, who = '') {
      const c = get.cust(z.cust), b = { id: uid('bg'), k, cust: z.cust, a: a ? a.id : '', z: z.id, from: a ? a.k : '', to: z.k, by: depth ? 'Tự động' : me, who, at: now(), x: String(x || '').trim(), st: 'cho', gotBy: '', gotAt: 0, res: '' }; gives.push(b);
      if (a && a.sched.length && k !== 'moi') { const n = a.sched.length; a.sched = []; a.log.push({ t: now(), k: 'auto', x: `Dừng ${n} việc tự động đang chờ`, note: `Khách đã chuyển sang ${DEPTS[z.k]}`, who: 'Tự động' }); note('Bàn giao khách', { cust: c, ticket: a }, `Dừng ${n} việc tự động của ${DEPTS[a.k]}`, 'dung'); }
      if (who) convsOf(z.cust).forEach(v => { v.owner = who; }); return b;
    }
    function receive(id, { owner, res } = {}) {
      const t = get.rec(id); must(!t.got, 'Khách này đã được tiếp nhận.'); need(t.k === 'spa' ? 'receive' : 'after'); must(role() === 'ql' || inScope(t), 'Khách này thuộc cơ sở khác.');
      const w = owner || t.owner || (role() === t.k ? me : ''); must(w, 'Chọn người tiếp nhận.'); t.got = true; t.owner = w; const b = giveTo(t); if (b) Object.assign(b, { st: 'nhan', gotBy: w, gotAt: now(), res: String(res || '').trim() || 'Đủ thông tin' });
      t.log.push({ t: now(), k: 'give', x: `${w} tiếp nhận khách`, note: String(res || '').trim(), who: me }); convsOf(t.cust).forEach(v => { v.owner = w; });
      if (t.k === 'spa' && !t.stage) quiet(() => autoStage(t, 'dtv')); return t;
    }

    /* ---------- Công đoạn 01: ticket ---------- */
    const blank = (k, id, cust, o) => ({ id, k, cust: cust.id, src: o.src || 'Trực tiếp', need: String(o.need || '').trim(), value: +o.value || 0, stage: '', stageAt: now(), owner: o.owner || '', created: now(), b: o.b || 'hn', closed: null, tasks: [], log: [], booking: null, past: [], sched: [], tags: [], next: '' });
    const track = (k, t, v = 0) => ev.push({ k, src: t.src, who: t.owner, v, id: t.id });
    function makeTicket(cust, o, who) {
      const t = { ...blank('page', 'TK' + String(++tkNo).padStart(5, '0'), cust, o), arrived: false }; t.log.push({ t: now(), k: 'create', x: `Tạo ticket từ ${t.src}`, who });
      tickets.push(t); track('lead', t); fire('ticket', { ticket: t, cust }); return t;
    }
    function findCust(o) { const name = String(o.name || '').trim(); must(name, 'Nhập tên khách.'); must(phoneOk(o.phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.'); const c = get.byPhone(o.phone); return { cust: c || addCust(name, o.phone), existed: !!c }; }
    const free = (c, L) => L.forEach(k => { const cur = openOf(k, c.id); must(!cur, cur ? `${c.name} đang có ${KIND[k].toLowerCase()} ${cur.id}. Mở hồ sơ đó để làm tiếp.` : ''); });
    function newTicket(o) { need('ticket'); const dup = get.byPhone(o.phone); if (dup) free(dup, ['page', 'spa']); const r = findCust(o); return { ticket: makeTicket(r.cust, o, me), ...r }; }
    /* stage rỗng là bỏ trạng thái */
    function moveStage(id, stage, who = me) {
      const t = W(id), s = stages(t.k).find(x => x.id === stage); must(s || !stage, 'Không tìm thấy trạng thái này.'); must(!t.closed, 'Hồ sơ đã đóng. Mở lại trước khi chuyển trạng thái.');
      if (t.stage === stage) return t; t.stage = stage; t.stageAt = now(); t.log.push({ t: now(), k: 'stage', x: s ? `Chuyển trạng thái: ${s.n}` : 'Bỏ trạng thái', who });
      if (s) fire(ONSTAGE[t.k], { ticket: t, cust: get.cust(t.cust) }, stage); return t;
    }
    const autoStage = (t, id) => { if (stages(t.k).some(s => s.id === id) && isActive(t)) moveStage(t.id, id, 'Tự động'); }; /* người dùng đã xóa trạng thái đó thì giữ nguyên */
    function logCall(id, { result, note: x, stage, again }) {
      const t = W(id); must(CALLS.includes(result), 'Chọn kết quả cuộc gọi.'); must(!again || again > now(), 'Giờ gọi lại phải sau thời điểm hiện tại.');
      if (t.k === 'page' && result === 'Khách nghe máy' && !t.log.some(z => z.k === 'call' && z.x === result)) track('lh', t);
      t.log.push({ t: now(), k: 'call', x: result, note: String(x || '').trim(), who: me });
      t.tasks.filter(z => !z.done && /^gọi/i.test(z.x) && z.due < now() + HOUR).forEach(z => { z.done = true; });
      if (again) t.tasks.push({ id: uid('v'), x: 'Gọi lại theo hẹn', due: again, done: false });
      if (stage !== undefined) moveStage(id, stage); return t;
    }
    function addNote(id, x) { must(String(x || '').trim(), 'Nhập nội dung ghi chú.'); W(id).log.push({ t: now(), k: 'note', x: 'Ghi chú', note: x.trim(), who: me }); }
    function addCusNote(cid, x) { must(String(x || '').trim(), 'Nhập nội dung ghi chú.'); get.cust(cid).notes.push({ t: now(), x: x.trim(), who: me }); }
    function addInterest(cid, x) { const L = get.cust(cid).pf.interest; must(GOODS.includes(x), 'Chọn sản phẩm, dịch vụ.'); must(!L.includes(x), 'Sản phẩm này đã có trong danh sách.'); L.push(x); }
    const usesOf = c => c.pf.cards.flatMap(x => x.uses.map((d, i) => ({ n: x.n, no: `${i + 1}/${x.total}`, d, b: recsOf(c.id)[0].b }))).sort((a, b) => b.d - a.d); /* mới nhất lên trước */
    function addTask(id, x, due) { must(String(x || '').trim(), 'Nhập nội dung việc cần làm.'); must(due, 'Chọn thời hạn.'); W(id).tasks.push({ id: uid('v'), x: x.trim(), due, done: false }); }
    function toggleTask(id, tid) { const x = W(id).tasks.find(v => v.id === tid); x.done = !x.done; Object.assign(x, { res: '', by: x.done ? me : '', at: x.done ? now() : 0 }); return x; }
    /* Một lịch hẹn có một hoặc nhiều khách, mỗi khách một hoặc nhiều dịch vụ. Dịch vụ của cùng một khách làm nối tiếp nhau, các khách làm song song */
    const minsOf = n => (CATALOG[n] || CATALOG[Object.keys(CATALOG).find(k => n.startsWith(k))])?.m || 60;
    const guestsOf = b => b.guests || [{ n: '', items: [{ sv: b.sv, who: '', bed: '' }] }];
    const slotsOf = b => guestsOf(b).flatMap((g, i) => { let from = b.at; return g.items.map(x => { const z = { ...x, g: i, n: g.n, at: from, end: from + minsOf(x.sv) * MIN }; from = z.end; return z; }); });
    const meet = (a, z) => a.at < z.end && z.at < a.end;
    /* Lịch đang chờ của các khách khác ở cùng cơ sở, để biết nhân viên nào, giường nào đã có người */
    const taken = (b, but = '') => recs().filter(t => t.id !== but && t.b === b && !t.closed && t.booking?.st === 'cho').flatMap(t => slotsOf(t.booking).map(z => ({ ...z, cust: t.cust })));
    function clash(b, at, guests, but = '') {
      const mine = slotsOf({ at, guests }), out = [], span = z => `${hm(z.at)} đến ${hm(z.end)}`;
      mine.forEach((a, i) => mine.slice(i + 1).forEach(z => { if (meet(a, z)) { if (a.who && a.who === z.who) out.push(`${a.who} đang được xếp cho hai khách cùng lúc`); if (a.bed && a.bed === z.bed) out.push(`${a.bed} đang được xếp cho hai khách cùng lúc`); } }));
      taken(b, but).forEach(z => mine.forEach(a => { if (!meet(a, z)) return; const x = `đã có khách ${get.cust(z.cust).name} từ ${span(z)}`; if (a.who && a.who === z.who) out.push(`${a.who} ${x}`); if (a.bed && a.bed === z.bed) out.push(`${a.bed} ${x}`); }));
      return [...new Set(out)];
    }
    /* Đổi cơ sở của hồ sơ, ghi lại để người sau biết */
    function setBranch(t, b) { must(BRANCHES[b], 'Chọn cơ sở.'); if (t.b === b) return; t.b = b; t.log.push({ t: now(), k: 'own', x: `Đổi sang ${BRANCHES[b]}`, who: me }); }
    /* Một hồ sơ có nhiều lịch hẹn: lịch đang chờ ở booking, các lần trước ở past. sv là tên dịch vụ, hoặc truyền guests để chọn chi tiết */
    function book(id, at, sv, { b, guests, note: memo = '' } = {}) {
      need('book'); const t = W(id); must(!t.closed, 'Hồ sơ đã đóng.'); must(at && at > now(), 'Giờ hẹn phải sau thời điểm hiện tại.');
      const G = (guests || [{ items: [{ sv }] }]).map((g, i) => ({ n: i ? String(g.n || '').trim() || `Khách đi cùng ${i}` : '', items: g.items.map(z => ({ sv: z.sv || '', who: z.who || '', bed: z.bed || '' })) })), B = b || t.b;
      must(G.every(g => g.items.length && g.items.every(z => z.sv)), 'Chọn dịch vụ.'); must(G.every(g => g.items.every(z => (!z.who || TECHS[B].includes(z.who)) && (!z.bed || BEDS[B].includes(z.bed)))), `Nhân viên hoặc giường không thuộc ${BRANCHES[B]}.`);
      const bad = clash(B, at, G, id); must(!bad.length, `${bad[0]}. Chọn người, giường hoặc giờ khác.`);
      setBranch(t, B); const re = !!t.booking && t.booking.st === 'cho', who = [...new Set(G.flatMap(g => g.items.map(z => z.who)).filter(Boolean))]; if (t.booking && !re) t.past.push(t.booking);
      t.booking = { at, sv: G[0].items.map(z => z.sv).join(', '), st: 'cho', guests: G, note: String(memo).trim() }; t.sched = t.sched.filter(q => q.k !== 'before');
      t.log.push({ t: now(), k: 'book', x: `${re ? 'Đổi lịch sang' : 'Đặt lịch'} ${hm(at)} ngày ${dm(at)}`, note: [t.booking.sv, G.length > 1 ? `${G.length} khách` : '', who.length ? `${who.join(', ')} làm` : '', t.booking.note].filter(Boolean).join('. '), who: me });
      const r = S.rules.find(x => x.on && x.tr.k === 'before'); if (r && at - r.tr.v * HOUR > now()) t.sched.push({ id: uid('q'), k: 'before', at: at - r.tr.v * HOUR, x: 'Gửi tin nhắc lịch hẹn', rule: r.n });
      t.tasks.filter(x => !x.done && /((đặt|chốt|hẹn lại) lịch|chọn ngày khác|buổi tiếp theo|nhắc lịch buổi)/i.test(x.x)).forEach(x => { x.done = true; });
      if (!re && t.k === 'page' && !t.past.length) track('book', t);
      if (t.k !== 'cskh') autoStage(t, t.k === 'page' ? 'cdn' : 'ql'); if (!re) fire('book', { ticket: t, cust: get.cust(t.cust) });
      return t;
    }
    const held = id => { const t = W(id); must(t.booking && t.booking.st === 'cho', 'Chưa có lịch hẹn đang chờ.'); return t; };
    function noShow(id) { need('noshow', 'Chỉ người phụ trách lịch hẹn ghi nhận được khách không đến.'); return missed(id); }
    function missed(id) { const t = held(id); t.booking.st = 'vang'; t.log.push({ t: now(), k: 'book', x: 'Khách không đến', who: me }); t.sched = []; if (t.k === 'page') autoStage(t, 'kden'); fire('noshow', { ticket: t, cust: get.cust(t.cust) }); return t; }
    function cancelBook(id, why) {
      const t = held(id); t.booking.st = 'huy'; t.log.push({ t: now(), k: 'book', x: 'Khách hủy lịch hẹn', note: String(why || '').trim(), who: me }); t.sched = [];
      if (t.k === 'page') autoStage(t, 'huy'); fire('cancel', { ticket: t, cust: get.cust(t.cust) }); return t;
    }
    /* Khách check-in: ticket hoàn thành, mở Deal và bàn giao kèm nội dung cho Tư vấn tại cơ sở */
    function arrive(id, { owner = '', x } = {}) {
      const t = held(id), c = get.cust(t.cust); must(t.k === 'page', 'Chỉ dùng cho ticket.'); t.booking.st = 'den'; t.arrived = true; t.stageAt = now(); t.tasks = t.tasks.filter(z => z.done); t.log.push({ t: now(), k: 'book', x: 'Khách đã đến', who: me }); track('den', t);
      const d = openOf('spa', c.id) || makeDeal(c, { src: t.src, need: t.need, value: 0, b: t.b, owner }, `Nhận từ Page/Telesales, ticket ${t.id}`); t.next = d.id;
      t.log.push({ t: now(), k: 'give', x: `Bàn giao cho Tư vấn tại cơ sở${owner ? ', ' + owner : ''}`, note: String(x || '').trim(), who: me }); give('den', t, d, x || `Nhu cầu: ${t.need || 'chưa ghi'}`, owner); fire('checkin', { ticket: d, cust: c }); return d;
    }

    /* ---------- Công đoạn 02: Deal ---------- */
    let tvNo = TV, csNo = CS, dhNo = DH;
    function makeDeal(cust, o, x) { const t = { ...blank('spa', 'TV' + String(++tvNo).padStart(5, '0'), cust, o), got: false, real: '', quote: null, order: '', won: false }; t.log.push({ t: now(), k: 'create', x, who: me }); deals.push(t); return t; }
    /* Khách đến thẳng cơ sở, không qua ticket */
    function walkIn(o) { need('deal'); const dup = get.byPhone(o.phone); if (dup) { const w = openTicket(dup.id); must(!w, w ? `${dup.name} đang có ticket ${w.id}. Bấm “Đã đến” trong ticket để bàn giao.` : ''); free(dup, ['spa']); } const r = findCust(o); return { deal: makeDeal(r.cust, { ...o, src: 'Trực tiếp' }, 'Khách đến trực tiếp'), ...r }; }
    function talk(id, { real, result, note: x }) {
      const t = W(id); must(t.got, 'Tiếp nhận khách trước khi ghi kết quả tư vấn.'); const k = TALKS.find(z => z[0] === result); must(k, 'Chọn kết quả buổi tư vấn.'); must(String(real || '').trim(), 'Nhập nhu cầu thực tế của khách.');
      t.real = real.trim(); t.log.push({ t: now(), k: 'talk', x: result, note: String(x || '').trim(), who: me }); autoStage(t, k[1]); return t;
    }
    const sumOf = (items, off) => Math.round(items.reduce((s, z) => s + CATALOG[z.n].p * z.q, 0) * (100 - off) / 100);
    function quote(id, { items, off = 0 }) {
      need('quote'); const t = W(id); must(t.got, 'Tiếp nhận khách trước khi báo giá.'); const L = items.filter(z => z.n && z.q > 0); must(L.length, 'Chọn ít nhất một gói hoặc sản phẩm.'); must(L.every(z => CATALOG[z.n]?.p), 'Có mục không bán được.'); must(new Set(L.map(z => z.n)).size === L.length, 'Một mục đang được chọn hai lần.'); must(off >= 0 && off <= 100, 'Ưu đãi từ 0 đến 100%.');
      const wait = off > S.limits.off && role() !== 'ql'; t.quote = { items: L, off, total: sumOf(L, off), at: now(), st: wait ? 'cho' : 'ok', by: '' }; t.value = t.quote.total;
      t.log.push({ t: now(), k: 'quote', x: `Báo giá ${money(t.quote.total)}${off ? `, ưu đãi ${off}%` : ''}`, note: wait ? `Vượt mức ${S.limits.off}%, chờ quản lý duyệt` : L.map(z => z.n + (z.q > 1 ? ` x${z.q}` : '')).join(', '), who: me });
      if (!wait) { autoStage(t, 'bgm'); fire('quote', { ticket: t, cust: get.cust(t.cust) }); } return t;
    }
    function approve(id, yes) {
      must(role() === 'ql', 'Chỉ quản lý duyệt được ưu đãi vượt mức.'); const t = get.rec(id); must(t.quote?.st === 'cho', 'Báo giá này không cần duyệt.'); t.quote.by = me;
      if (yes) { t.quote.st = 'ok'; t.log.push({ t: now(), k: 'quote', x: `Duyệt ưu đãi ${t.quote.off}%`, who: me }); autoStage(t, 'bgm'); fire('quote', { ticket: t, cust: get.cust(t.cust) }); }
      else { t.quote.off = S.limits.off; t.quote.total = t.value = sumOf(t.quote.items, S.limits.off); t.quote.st = 'ok'; t.log.push({ t: now(), k: 'quote', x: `Không duyệt, áp dụng mức ${S.limits.off}%: ${money(t.value)}`, who: me }); autoStage(t, 'bgm'); } return t;
    }
    /* Ghi đơn vào hồ sơ khách: gói thành thẻ liệu trình, sản phẩm vào danh sách theo dõi ngày hết */
    function addOrder(c, items, total, paid) {
      const o = { id: 'DH' + String(++dhNo).padStart(6, '0'), x: items.map(z => z.n + (z.q > 1 ? ` x${z.q}` : '')).join(', '), d: now(), total, paid }; c.pf.orders.unshift(o); c.pf.type = 'Khách cũ'; const old = labelAll().find(x => x.auto === 'order'); if (!c.tags.includes(old.n)) c.tags.push(old.n);
      items.forEach(z => { const g = CATALOG[z.n]; if (g.days) c.pf.low.unshift({ n: z.n, d: now(), end: now() + g.days * z.q * DAY }); else c.pf.cards.unshift(mkCard(z.n, z.q, now(), 0)); }); return o;
    }
    /* Mỗi khách một hồ sơ chăm sóc đang mở, mua thêm thì gộp vào hồ sơ đó */
    function toCase(c, a, o, items, who, x) {
      const cur = openOf('cskh', c.id), t = cur || { ...blank('cskh', 'CS' + String(++csNo).padStart(5, '0'), c, { src: a?.src, b: a?.b, owner: who }), got: false, orders: [], survey: null, issues: [] };
      if (!cur) { t.log.push({ t: now(), k: 'create', x: `Nhận từ đơn hàng ${o.id}`, who: 'Tự động' }); cases.push(t); } else t.log.push({ t: now(), k: 'order', x: `Khách mua thêm, đơn ${o.id}`, note: o.x, who: me });
      t.orders.unshift(o.id); t.need = items[0].n; if (a) { a.next = t.id; if (!cur || cur.got) give('mua', a, t, x, who || (cur ? cur.owner : '')); if (cur) { const b = giveTo(t); Object.assign(b, { st: 'nhan', gotBy: cur.owner, gotAt: now(), res: 'Gộp vào hồ sơ đang chăm sóc' }); } }
      quiet(() => autoStage(t, items.some(z => !CATALOG[z.n].days) ? 'vmlt' : 'vmsp')); fire('order', { ticket: t, cust: c }); return t;
    }
    function win(id, { paid, who = '', x }) {
      need('order'); need('quote'); const t = W(id), c = get.cust(t.cust); must(isActive(t), 'Deal này đã kết thúc.'); must(t.quote, 'Lập báo giá trước khi chốt.'); must(t.quote.st === 'ok', 'Báo giá đang chờ quản lý duyệt ưu đãi.'); must(paid >= 0 && paid <= t.quote.total, 'Số tiền thu phải từ 0 đến tổng báo giá.');
      const o = addOrder(c, t.quote.items, t.quote.total, paid); t.order = o.id; t.won = true; t.stageAt = now(); if (t.booking?.st === 'cho') t.booking.st = 'den'; t.tasks.forEach(z => { z.done = true; });
      t.log.push({ t: now(), k: 'order', x: `Chốt Deal, tạo đơn ${o.id}`, note: `${o.x}, thu ${money(paid)}${paid < o.total ? `, còn nợ ${money(o.total - paid)}` : ''}`, who: me }); track('mua', t, o.total);
      return { order: o, kase: toCase(c, t, o, t.quote.items, who, x || o.x) };
    }
    function hold(id, { why, stage, again }) { const t = W(id); must(why, 'Chọn lý do chưa chốt.'); must(!again || again > now(), 'Giờ liên hệ lại phải sau thời điểm hiện tại.'); t.why = why; t.log.push({ t: now(), k: 'talk', x: `Chưa chốt: ${why}`, who: me }); if (again) t.tasks.push({ id: uid('v'), x: 'Liên hệ lại khách chưa chốt', due: again, done: false }); if (stage) moveStage(id, stage); return t; }

    /* ---------- Công đoạn 03: hồ sơ chăm sóc ---------- */
    const lastUse = x => x.uses.at(-1) || x.d;
    /* Hệ thống tự xếp nhóm theo đơn hàng, số buổi và ngày sử dụng */
    function groupOf(t) {
      const p = get.cust(t.cust).pf, o = p.orders[0], left = p.cards.filter(x => x.used < x.total), act = left.filter(x => x.used), idle = left.filter(x => !x.used), age = x => (now() - x) / DAY, last = Math.max(0, ...p.cards.map(lastUse), ...p.orders.map(x => x.d));
      if (o && age(o.d) < 3) return p.cards.some(x => Math.abs(x.d - o.d) < MIN) ? 'vmlt' : 'vmsp';
      if (act.some(x => age(lastUse(x)) > 2.5 * x.step)) return 'lau'; if (act.some(x => x.total - x.used <= 2)) return 'saphet'; if (idle.length) return 'chua'; if (act.length) return 'dang';
      if (p.low.some(x => (x.end - now()) / DAY < 10)) return 'chuky'; if (p.orders.reduce((s, x) => s + x.paid, 0) >= 30e6) return 'vip'; return age(last) > 60 ? 'vang' : 'vmsp';
    }
    /* Bệnh án điện tử đặt luật này: gói laser ở phòng khám đủ điều kiện chỉ trừ buổi qua phiếu laser */
    let sheetOnly = () => false; const setSheetRule = f => { sheetOnly = f; }, bySheet = (t, x) => sheetOnly(t, x);
    function session(id, i = 0, sheet = '') {
      need('plan'); const t = W(id), x = get.cust(t.cust).pf.cards[i]; must(x && x.used < x.total, 'Gói này đã dùng hết số buổi.'); must(sheet || !sheetOnly(t, x), 'Gói laser chỉ trừ buổi khi kỹ thuật viên lưu phiếu laser ở menu Bệnh án.'); x.uses.push(now()); x.used++; t.need = x.n;
      t.log.push({ t: now(), k: 'session', x: `Làm buổi ${x.used}/${x.total}`, note: sheet ? `${x.n}, phiếu laser ${sheet}` : x.n, who: me }); if (t.booking?.st === 'cho' && day0(t.booking.at) <= day0(now())) t.booking.st = 'den';
      quiet(() => autoStage(t, groupOf(t))); fire('session', { ticket: t, cust: get.cust(t.cust) }); return x;
    }
    /* Khách đến theo lịch ở công đoạn 02 và 03 */
    function came(id) {
      const t = held(id); t.booking.st = 'den'; t.sched = t.sched.filter(q => q.k !== 'before'); if (t.k === 'spa') { t.log.push({ t: now(), k: 'book', x: 'Khách quay lại tư vấn', who: me }); autoStage(t, 'dtv'); return t; }
      /* mỗi dịch vụ khách đặt mà có thẻ thì trừ một buổi */
      const L = get.cust(t.cust).pf.cards; let n = 0, wait = 0; guestsOf(t.booking)[0].items.forEach(({ sv }) => { const i = Math.max(L.findIndex(x => x.n.startsWith(sv) && x.used < x.total), L.findIndex(x => x.n === sv && x.used < x.total)); if (i >= 0 && sheetOnly(t, L[i])) wait++; else if (i >= 0) { session(id, i); n++; } });
      if (!n || wait) t.log.push({ t: now(), k: 'book', x: wait ? 'Khách đã đến, chờ kỹ thuật viên lưu phiếu laser' : 'Khách đã đến', note: t.booking.sv, who: me }); return t;
    }
    /* Phiếu laser vừa lưu: trừ một buổi (i là vị trí thẻ, null là buổi lẻ) và nhắc CSKH gọi nếu da phản ứng */
    const caseOf = (cust, b) => cases.find(t => t.cust === cust && !t.closed && t.b === b) || cases.find(t => t.cust === cust && !t.closed);
    function laserCall(cust, b, [hrs, x]) { const t = caseOf(cust, b) || openRecs(cust).at(-1); if (t) t.tasks.push({ id: uid('v'), x, due: now() + hrs * HOUR, done: false }); return t; }
    function laserDone(cust, b, i, { sheet, late }) {
      quiet(() => { const t = caseOf(cust, b), x = i === null ? null : get.cust(cust).pf.cards[i]; if (t && x) session(t.id, i, sheet); else if (x) { x.uses.push(now()); x.used++; } if (t && !x) t.log.push({ t: now(), k: 'session', x: 'Làm một buổi laser lẻ', note: `Phiếu laser ${sheet}`, who: me }); }); if (late) laserCall(cust, b, late);
    }
    function survey(id, { score, note: x }) { need('after'); const t = W(id); must(score >= 1 && score <= 5, 'Chọn số điểm khách chấm.'); t.survey = { score, note: String(x || '').trim(), at: now() }; t.log.push({ t: now(), k: 'survey', x: `Khách chấm ${score}/5 điểm`, note: t.survey.note, who: me }); if (score <= 3) fire('low', { ticket: t, cust: get.cust(t.cust) }); return t; }
    function issue(id, { kind, x, to }) { need('after'); const t = W(id); must(ISSUES.includes(kind), 'Chọn loại phản hồi.'); must(String(x || '').trim(), 'Nhập nội dung khách phản hồi.'); const p = { id: uid('ph'), kind, x: x.trim(), to: to || '', st: 'mo', res: '', at: now(), by: me }; t.issues.push(p); t.log.push({ t: now(), k: 'issue', x: to ? `Chuyển ${to} hỗ trợ: ${kind}` : `Ghi nhận phản hồi: ${kind}`, note: p.x, who: me }); return p; }
    function solve(id, pid, res) { const t = W(id), p = t.issues.find(z => z.id === pid); must(String(res || '').trim(), 'Nhập kết quả xử lý.'); p.st = 'xong'; p.res = res.trim(); t.log.push({ t: now(), k: 'issue', x: `Đã xử lý phản hồi: ${p.kind}`, note: p.res, who: me }); return p; }
    /* Khách có nhu cầu mới: mở ticket hoặc Deal mới, hồ sơ chăm sóc vẫn giữ nguyên */
    function wants(id, { to, need: x, owner = '' }) {
      need('rebuy'); const t = W(id), c = get.cust(t.cust); must(String(x || '').trim(), 'Nhập nhu cầu của khách.'); free(c, ['page', 'spa']); const src = t.src;
      const z = to === 'spa' ? makeDeal(c, { src, need: x, b: t.b, owner }, 'CSKH chuyển nhu cầu mới') : makeTicket(c, { src, need: x, b: t.b, owner }, 'CSKH chuyển'); z.again = true;
      t.log.push({ t: now(), k: 'give', x: `Chuyển nhu cầu mới cho ${DEPTS[z.k]}`, note: x.trim(), who: me }); const b = give('moi', t, z, x, ''); if (z.k === 'page') Object.assign(b, { st: 'nhan', gotBy: z.owner, gotAt: now(), res: 'Đã mở ticket' }); track('lai', t); return z;
    }
    function refer(id, o) { need('ticket'); const t = W(id), c = get.cust(t.cust); const r = newTicket({ ...o, src: 'Giới thiệu', b: t.b }); (c.pf.refs = c.pf.refs || []).push(r.cust.id); r.ticket.log.push({ t: now(), k: 'note', x: 'Ghi chú', note: `Khách ${c.name} giới thiệu`, who: me }); t.log.push({ t: now(), k: 'give', x: `Giới thiệu khách ${r.cust.name}`, note: `Ticket ${r.ticket.id}`, who: me }); return r; }
    /* Khách mua lại ngay với CSKH: đúng giá niêm yết, không ưu đãi */
    function resell(id, { items, paid }) { need('order'); const t = W(id), c = get.cust(t.cust), L = items.filter(z => z.n && z.q > 0); must(L.length, 'Chọn ít nhất một gói hoặc sản phẩm.'); const total = sumOf(L, 0); must(paid >= 0 && paid <= total, 'Số tiền thu phải từ 0 đến tổng đơn.'); const o = addOrder(c, L, total, paid); toCase(c, null, o, L); track('ban', t, total); return o; }
    /* Đơn mua online: vào thẳng CSKH, không qua ticket và Deal */
    function online(o) { need('after'); need('order'); const L = (o.items || []).filter(z => z.n && z.q > 0); must(L.length, 'Chọn ít nhất một gói hoặc sản phẩm.'); const r = findCust(o), total = sumOf(L, 0), ord = addOrder(r.cust, L, total, total), t = toCase(r.cust, null, ord, L, o.owner || ''); if (!t.got) { t.got = !!t.owner; t.src = o.src || t.src; t.b = o.b || t.b; } track('ban', t, total); return { kase: t, order: ord, ...r }; }

    /* ---------- Dùng chung cho cả ba loại hồ sơ ---------- */
    function close(id, reason) { const t = W(id); must(reason, 'Chọn lý do.'); t.closed = reason; t.sched = []; t.log.push({ t: now(), k: 'close', x: `${{ page: 'Đóng ticket', spa: 'Deal thất bại', cskh: 'Ngừng chăm sóc' }[t.k]}: ${reason}`, who: me }); return t; }
    function reopen(id) { const t = W(id), cur = openOf(t.k, t.cust); must(!cur, cur ? `Khách đang có ${KIND[t.k].toLowerCase()} ${cur.id}.` : ''); t.closed = null; t.stageAt = now(); t.log.push({ t: now(), k: 'stage', x: 'Mở lại hồ sơ', who: me }); return t; }
    function setOwner(id, owner) { const t = W(id); if (t.owner === owner) return t; t.owner = owner; t.log.push({ t: now(), k: 'own', x: owner ? `Giao cho ${owner}` : 'Bỏ người phụ trách', who: me }); return t; }
    function editTicket(id, o) {
      const t = W(id), c = get.cust(t.cust); must(String(o.name || '').trim(), 'Nhập tên khách.'); must(phoneOk(o.phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      const dup = get.byPhone(o.phone); must(!dup || dup.id === c.id, `Số này đang thuộc về khách ${dup ? dup.name : ''}.`);
      c.name = o.name.trim(); c.phone = digits(o.phone); t.need = String(o.need || '').trim(); if (can('src')) t.src = o.src; c.tags = o.tags || c.tags; if (o.b) setBranch(t, o.b); return t;
    }

    /* Hành trình: mỗi lượt là một chuỗi ticket → Deal → hồ sơ chăm sóc nối bằng next. Doanh thu chỉ cộng theo đơn hàng nên mỗi đơn tính một lần */
    function trip(cust) {
      const L = recsOf(cust), O = get.cust(cust).pf.orders, sold = L.map(t => t.order).filter(Boolean), turns = [];
      L.filter(t => !L.some(z => z.next === t.id)).forEach(h => { const r = { at: h.created, page: null, spa: null, cskh: null, orders: [] }; for (let t = h; t; t = t.next ? get.rec(t.next) : null) r[t.k] = t; if (h.k !== 'cskh') { if (r.spa?.order) r.orders = [r.spa.order]; turns.push(r); } });
      /* đơn mua thẳng, không qua Deal nào: mỗi hồ sơ chăm sóc một lượt */
      L.filter(t => t.k === 'cskh').forEach(t => { const x = t.orders.filter(o => !sold.includes(o)); if (x.length) turns.push({ at: Math.min(...x.map(o => orderOf(get.cust(cust), o)?.d ?? t.created)), page: null, spa: null, cskh: t, orders: x }); });
      return { turns: turns.sort((a, b) => a.at - b.at), sum: O.reduce((s, o) => s + o.total, 0), n: O.length, who: [...new Set(L.map(t => t.owner).filter(Boolean))] };
    }

    /* ---------- Tag riêng của nhân viên ---------- */
    const setOf = who => S.tagSets[who] || (S.tagSets[who] = []), tagsOn = (t, who) => setOf(who).filter(g => t.tags.includes(g.id));
    function saveTags(who, list) {
      const L = list.map(g => ({ ...g, n: String(g.n || '').trim() })); must(L.every(g => g.n), 'Có tag chưa đặt tên.'); must(L.every(g => g.n.length <= 30), 'Tên tag dài tối đa 30 ký tự.');
      must(new Set(L.map(g => g.n.toLowerCase())).size === L.length, 'Bạn đã có tag trùng tên này.');
      const gone = setOf(who).filter(g => !L.some(x => x.id === g.id)).map(g => g.id); recs().forEach(t => { t.tags = t.tags.filter(x => !gone.includes(x)); }); S.tagSets[who] = L;
    }
    function addTag(who, n, tid) { const L = setOf(who), g = { id: uid('g'), n, color: COLORS[(L.length + 1) % COLORS.length] }; saveTags(who, [...L, g]); if (tid) get.rec(tid).tags.push(g.id); return g; }
    function toggleTag(tid, id) { const T = get.rec(tid).tags, i = T.indexOf(id); if (i < 0) T.push(id); else T.splice(i, 1); }

    /* ---------- Bộ lọc nâng cao. x là các ô người dùng nhập, ô trống thì bỏ qua; ngày ở dạng yyyy-mm-dd ---------- */
    const dayIn = x => x ? new Date(x + 'T00:00').getTime() : 0, md = t => { const d = new Date(t); return d.getMonth() * 100 + d.getDate(); };
    /* Lần gần nhất khách đến hoặc mua: buổi đã làm, lịch đã đến, đơn hàng */
    const lastCome = cid => { const p = get.cust(cid).pf; return Math.max(0, ...[...p.cards.flatMap(x => x.uses), ...recsOf(cid).flatMap(t => [...t.past, t.booking]).filter(b => b && b.st === 'den').map(b => b.at), ...p.orders.map(o => o.d)].filter(d => d <= now())); };
    const away = cid => { const d = lastCome(cid); return d ? Math.round((day0(now()) - day0(d)) / DAY) : null; };
    const RANGES = ['cr', 'ap', 'rm', 'or', 'sv'];
    const checkFilter = x => RANGES.forEach(k => must(!x[k + 1] || !x[k + 2] || x[k + 1] <= x[k + 2], 'Ngày bắt đầu phải trước ngày kết thúc.'));
    function fits(t, x) {
      const c = get.cust(t.cust), p = c.pf, has = k => !!(x[k + 1] || x[k + 2]), inR = (d, k) => d >= dayIn(x[k + 1]) && (!x[k + 2] || d < dayIn(x[k + 2]) + DAY), num = k => x[k] !== undefined && x[k] !== '', gone = num('away') ? away(c.id) : 0;
      if (has('cr') && !inR(t.created, 'cr')) return false;
      if (has('ap') && ![...t.past, t.booking].some(b => b && inR(b.at, 'ap'))) return false;
      if (has('rm') && !t.tasks.some(z => !z.done && inR(z.due, 'rm'))) return false;
      if (has('or') && !p.orders.some(o => inR(o.d, 'or'))) return false;
      if ((has('sv') || x.svn) && !p.cards.some(k => (!x.svn || k.n === x.svn) && k.uses.some(d => d <= now() && inR(d, 'sv')))) return false;
      if (has('bd')) { if (!p.birth) return false; const [d, m] = p.birth.split('/').map(Number), v = (m - 1) * 100 + d, a = x.bd1 ? md(dayIn(x.bd1)) : 0, z = x.bd2 ? md(dayIn(x.bd2)) : 9999; if (a <= z ? v < a || v > z : v < a && v > z) return false; } /* chỉ so ngày và tháng, khoảng qua năm mới vẫn đúng */
      if (num('away') && (gone === null || (x.eq ? gone !== +x.away : gone < +x.away))) return false;
      if (num('left') && !p.cards.some(k => k.used < k.total && k.total - k.used <= +x.left)) return false;
      if (num('low') && !p.low.some(z => z.end >= day0(now()) && z.end <= now() + x.low * DAY)) return false;
      if (x.card && !p.cards.some(k => k.n === x.card && k.used < k.total)) return false;
      if (x.want && !p.interest.includes(x.want)) return false;
      if (x.rate && !(x.rate === '0' ? !t.survey : t.survey && t.survey.score === +x.rate)) return false;
      return !x.label || c.tags.includes(x.label);
    }

    /* ---------- Danh sách chung: lịch nhắc và lịch sử chăm sóc của mọi khách trong bộ phận ---------- */
    const reminders = k => LISTS[k].filter(t => inScope(t)).flatMap(t => t.tasks.filter(x => x.done || isActive(t)).map(x => ({ t, x }))).sort((a, b) => a.x.done - b.x.done || a.x.due - b.x.due);
    const careLog = k => LISTS[k].filter(t => inScope(t)).flatMap(t => t.log.filter(g => CARES[g.k]).map(g => ({ t, g }))).sort((a, b) => b.g.t - a.g.t);
    /* Làm một lịch nhắc: ghi kết quả vào lịch sử chăm sóc rồi đánh dấu đã làm */
    function doTask(id, tid, { result, note: x, again }) {
      const t = W(id), z = t.tasks.find(v => v.id === tid); must(z && !z.done, 'Lịch nhắc này đã làm rồi.'); must(RESULTS.includes(result), 'Chọn kết quả.');
      if (result === RESULTS[0]) t.log.push({ t: now(), k: 'task', x: `Đã làm: ${z.x}`, note: String(x || '').trim(), who: me }); else logCall(id, { result, note: x, again });
      return Object.assign(z, { done: true, res: result, by: me, at: now() });
    }

    /* ---------- Làm với nhiều khách một lúc ---------- */
    const bulk = k => { need('bulk'); must(role() === 'ql' || role() === k, `Bạn chỉ làm được với khách của ${DEPTS[role()]}.`); };
    /* Khách, việc, hội thoại đang thuộc về một nhân viên. Hồ sơ đã kết thúc giữ tên người cũ để tính KPI */
    function heldBy(k, who, b = '') { const L = LISTS[k].filter(t => isActive(t) && t.owner === who && (!b || t.b === b)); return { recs: L, tasks: L.reduce((n, t) => n + t.tasks.filter(x => !x.done).length, 0), convs: convs.filter(v => v.owner === who && (!b || L.some(t => t.cust === v.cust))) }; }
    function moveAll(k, from, to, { b = '', why = '' } = {}) {
      bulk(k); must(TEAM[k].includes(from) && TEAM[k].includes(to), 'Chọn nhân viên nhận khách.'); must(from !== to, 'Chọn hai nhân viên khác nhau.'); const r = heldBy(k, from, b); must(r.recs.length + r.convs.length, `${from} không phụ trách khách nào${b ? ' ở ' + BRANCHES[b] : ''}.`);
      r.recs.forEach(t => { t.owner = to; const g = giveTo(t); if (g && g.st === 'cho') g.who = to; t.log.push({ t: now(), k: 'own', x: `Chuyển từ ${from} sang ${to}`, note: String(why).trim(), who: me }); }); r.convs.forEach(v => { v.owner = to; }); return r;
    }
    /* Đọc danh sách dán vào: mỗi dòng một khách, có số điện thoại, có thể kèm tên và nhu cầu. Nhận cả +84 và số bị Excel bỏ mất số 0 đầu */
    function readList(text) {
      return String(text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).map((raw, i) => {
        const row = raw.replace(/^\d{1,4}(?:[.)]\s+|\t+|\s*[,;]\s*)/, ''), m = row.match(/\+?\d[\d .()-]{6,}\d/); let p = m ? digits(m[0]) : ''; if (/^84\d{9}$/.test(p)) p = '0' + p.slice(2); else if (/^[1-9]\d{8}$/.test(p)) p = '0' + p;
        const rest = (m ? row.replace(m[0], '\t') : row).split(/[\t,;|]+/).map(x => x.replace(/^[\s:–-]+|[\s:–-]+$/g, '')).filter(Boolean); return { i: i + 1, raw, phone: phoneOk(p) ? p : '', name: rest[0] || '', need: rest.slice(1).join(', ') };
      });
    }
    /* Page/Telesales: số mới thì mở ticket. CSKH: chỉ nhận khách đã mua hàng, giao cho nhân viên chăm sóc */
    function importPlan(k, text) {
      const seen = new Set();
      return readList(text).map(r => {
        const c = r.phone && get.byPhone(r.phone), out = (ok, x) => ({ ...r, ok, x, cust: c || null, name: c ? c.name : r.name });
        if (!r.phone) return out(false, 'Không đọc được số điện thoại'); if (seen.has(r.phone)) return out(false, 'Số bị lặp trong danh sách'); seen.add(r.phone);
        if (k === 'cskh') { const t = c && openOf('cskh', c.id); return t ? out(true, t.owner ? `Đang do ${t.owner} chăm sóc` : 'Chưa giao nhân viên') : out(false, c ? 'Khách chưa có hồ sơ sau bán' : 'Số này chưa có trong hệ thống'); }
        const t = c && (openOf('page', c.id) || openOf('spa', c.id)); return t ? out(false, `Đang có ${KIND[t.k]} ${t.id}${t.owner ? ', ' + t.owner : ''}`) : out(true, c ? 'Khách đã có, mở ticket mới' : 'Khách mới');
      });
    }
    function importRun(k, text, { src = 'Facebook', b = 'hn', owners = [], label = '' } = {}) {
      bulk(k); must(k !== 'spa', 'Tư vấn tại cơ sở nhận khách từ bàn giao, không nhập danh sách.'); const all = importPlan(k, text), L = all.filter(r => r.ok); must(all.length, 'Dán danh sách số điện thoại trước.'); must(L.length, 'Không có số nào nhập được.'); must(L.length <= 500, 'Mỗi lần nhập tối đa 500 khách.');
      must(owners.every(w => TEAM[k].includes(w)), 'Nhân viên nhận khách không thuộc bộ phận này.'); must(k === 'page' || owners.length, 'Chọn nhân viên nhận khách.');
      const out = L.map((r, i) => {
        const w = owners.length ? owners[i % owners.length] : '', c = r.cust || addCust(r.name || `Khách ${phoneFmt(r.phone)}`, r.phone); let t;
        if (k === 'page') { t = makeTicket(c, { src, need: r.need, owner: w, b }, me); t.log[0].note = 'Nhập từ danh sách số điện thoại'; }
        else { t = openOf('cskh', c.id); if (t.got === false) receive(t.id, { owner: w }); else setOwner(t.id, w); convsOf(c.id).filter(v => !v.owner || TEAM.cskh.includes(v.owner)).forEach(v => { v.owner = w; }); }
        if (label && !c.tags.includes(label)) c.tags.push(label); return t;
      });
      return { recs: out, skip: all.length - L.length };
    }

    /* ---------- Nhãn dùng chung ---------- */
    const labelAll = () => S.labels.flatMap(g => g.items), labelOf = n => labelAll().find(x => x.n === n), usedBy = n => custs.filter(c => c.tags.includes(n)).length + convs.filter(c => !c.cust && c.tags.includes(n)).length;
    /* Đổi tên hoặc xóa nhãn thì khách, hội thoại và automation đổi theo. Automation dùng nhãn vừa xóa sẽ tắt để người dùng chọn lại */
    function saveLabels(draft) {
      must(role() === 'ql', 'Chỉ quản lý sửa được cài đặt.'); const G = draft.map(g => ({ ...g, n: g.n.trim(), items: g.items.map(x => ({ ...x, n: x.n.trim() })) })), L = G.flatMap(g => g.items), dup = X => new Set(X.map(x => plain(x.n))).size !== X.length;
      must(G.every(g => g.n), 'Có nhóm chưa đặt tên.'); must(!dup(G), 'Có hai nhóm trùng tên.'); must(L.every(x => x.n), 'Có nhãn chưa đặt tên.'); must(L.every(x => x.n.length <= 30), 'Tên nhãn dài tối đa 30 ký tự.'); must(!dup(L), 'Có hai nhãn trùng tên.');
      must(labelAll().every(x => !x.auto || L.some(y => y.id === x.id)), 'Có nhãn hệ thống tự gắn, không xóa được.');
      const to = new Map(labelAll().map(x => [x.n, L.find(y => y.id === x.id)?.n || ''])), off = [];
      [...custs, ...convs].forEach(c => { c.tags = c.tags.map(n => to.has(n) ? to.get(n) : n).filter(Boolean); });
      S.rules.forEach(r => [...r.ifs, ...r.acts].filter(a => a.k === 'tag' && to.has(a.v)).forEach(a => { a.v = to.get(a.v); if (!a.v && r.on) { r.on = false; off.push(r.n); } }));
      S.labels = G; return { off };
    }

    /* ---------- Cài đặt ---------- */
    const countIn = (key, sid) => LISTS[key].filter(t => isActive(t) && t.stage === sid).length;
    function savePipe(key, draft, moves = {}) {
      must(role() === 'ql', 'Chỉ quản lý sửa được cài đặt.'); const L = draft.stages.map(s => ({ ...s, n: s.n.trim() })); must(L.length >= 2, 'Tiến trình cần ít nhất 2 trạng thái.'); must(L.every(s => s.n), 'Có trạng thái chưa đặt tên.');
      must(new Set(L.map(s => plain(s.n))).size === L.length, 'Có hai trạng thái trùng tên.'); must(L.every(s => s.limit >= 0), 'Thời gian nhắc không được âm.');
      const gone = S.pipes[key].stages.filter(s => !L.some(x => x.id === s.id));
      gone.forEach(s => must(!countIn(key, s.id) || L.some(x => x.id === moves[s.id]), `“${s.n}” đang có khách. Chọn trạng thái nhận các khách đó.`));
      gone.forEach(s => LISTS[key].filter(t => t.stage === s.id).forEach(t => { t.stage = moves[s.id] || ''; if (isActive(t)) t.log.push({ t: now(), k: 'stage', x: `Chuyển trạng thái: ${L.find(x => x.id === t.stage).n}, do tiến trình thay đổi`, who: me }); }));
      /* automation trỏ tới trạng thái đã xóa thì tắt, để người dùng chọn lại */
      const off = S.rules.filter(r => r.on && gone.some(s => (TRIGGERS[r.tr.k].p === 'stage' && r.tr.v === s.id) || r.acts.some(a => a.k === 'stage' && a.v === s.id))); off.forEach(r => { r.on = false; });
      const tidy = x => (x || []).map(z => z.trim()).filter(Boolean); S.pipes[key] = { ...S.pipes[key], stages: L, reasons: tidy(draft.reasons), ...(draft.whys ? { whys: tidy(draft.whys) } : {}) }; return { off: off.map(r => r.n) };
    }
    const deptOf = r => TRIGGERS[r.tr.k].d, pipeOf = r => S.pipes[deptOf(r)] ? deptOf(r) : 'page';
    function checkRule(r) {
      must(r.n.trim(), 'Đặt tên cho kịch bản.'); must(r.acts.some(a => a.k !== 'wait'), 'Thêm ít nhất một việc ở phần Thì.'); const T = TRIGGERS[r.tr.k];
      const okStage = v => stages(pipeOf(r)).some(s => s.id === v); must(T.p !== 'stage' || okStage(r.tr.v), 'Chọn trạng thái ở phần Khi.'); must(T.p !== 'num' || r.tr.v > 0, 'Thời gian ở phần Khi phải lớn hơn 0.');
      r.ifs.forEach(c => { must(c.k !== 'ch' || c.v.length, 'Chọn ít nhất một kênh.'); must(c.k !== 'kw' || String(c.v).trim(), 'Nhập từ khóa cần tìm.'); must(c.k !== 'tag' || labelOf(c.v), 'Chọn nhãn ở phần Nếu.'); });
      r.acts.forEach(a => { must(!['msg', 'reply', 'dm', 'task'].includes(a.k) || String(a.v || '').trim(), `Nhập nội dung cho việc “${ACTS[a.k].n}”.`); must(a.k !== 'stage' || okStage(a.v), 'Chọn trạng thái cần chuyển tới.'); must(a.k !== 'tag' || labelOf(a.v), 'Chọn nhãn cần gắn.'); must(a.k !== 'wait' || a.v.n > 0, 'Thời gian chờ phải lớn hơn 0.'); });
    }
    function saveRule(d) { checkRule(d); const r = { ...d, n: d.n.trim() }, i = S.rules.findIndex(x => x.id === r.id); if (i >= 0) S.rules[i] = { ...r, runs: S.rules[i].runs }; else S.rules.push(r); return r; }
    function toggleRule(id) { const r = S.rules.find(x => x.id === id); if (!r.on) checkRule(r); r.on = !r.on; return r; }
    function removeRule(id) { const i = S.rules.findIndex(x => x.id === id); return S.rules.splice(i, 1)[0]; }
    const blankRule = () => ({ id: uid('r'), n: 'Kịch bản mới', on: false, runs: 0, ok: 0, tr: { k: 'newmsg' }, ifs: [], acts: [{ k: 'msg', v: ACTS.msg.v }] });
    function savePerms(p, off) { must(role() === 'ql', 'Chỉ quản lý sửa được phân quyền.'); must(off >= 0 && off <= 100, 'Mức ưu đãi từ 0 đến 100%.'); S.perms = p; S.limits.off = off; }

    return { S, now, get, recs, recsOf, stages, stageOf, isActive, nextTask, stuck, lastMsg, waiting, openOf, openTicket, openRecs, convsOf, giveTo, orderOf, who: () => me, setMe, role, lv, can, inScope, canEdit, seeConv, send, sendTip, privateReply, savePhone, newTicket, moveStage, arrive, receive, logCall, addNote, addTask, toggleTask, book, noShow, missed, cancelBook, came, close, reopen, setOwner, editTicket, walkIn, talk, quote, sumOf, approve, win, hold, groupOf, session, survey, issue, solve, wants, refer, resell, online, trip, cardOf, itemOf, tagsOn, saveTags, addTag, toggleTag, setOf, addCusNote, addInterest, usesOf, countIn, savePipe, deptOf, pipeOf, saveRule, toggleRule, removeRule, blankRule, savePerms, fill, uid,
      minsOf, guestsOf, slotsOf, taken, clash, away, lastCome, checkFilter, fits, reminders, careLog, setSheetRule, bySheet, laserDone, laserCall, doTask, heldBy, moveAll, importPlan, importRun, labelAll, labelOf, usedBy, saveLabels };
  }

  g.V5 = { createStore, V5Error, CHANNELS, PAGES, BRANCHES, SOURCES, USERS, TEAM, STAFF, TECHS, BEDS, CATALOG, SERVICES, GOODS, SOI, CALLS, RESULTS, CARES, TALKS, ISSUES, EXPERTS, COLORS, QUICK, LEVELS, FNS, TRIGGERS, CONDS, HOURS, ACTS, DEPTS, KIND, MIN, HOUR, DAY, money, hm, dm, day0, digits, phoneOk, phoneFmt, findPhone, plain, views: {}, A: {}, C: {}, I: {}, F: {} };
})(globalThis);
