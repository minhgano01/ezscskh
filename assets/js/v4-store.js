/* V4 – dữ liệu mẫu và luật nghiệp vụ, không đụng tới giao diện.
   Hội thoại (tin nhắn, bình luận) → khách → ticket; tiến trình và automation lấy từ phần Cài đặt.
   Khi nối máy chủ: thay phần dữ liệu mẫu và thân các hàm trong createStore, giữ nguyên tên hàm. */
(function (g) {
  const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const BASE = new Date(2026, 11, 24, 10, 30).getTime();
  class V4Error extends Error {}
  const must = (ok, msg) => { if (!ok) throw new V4Error(msg); };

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
  const SOURCES = ['Facebook', 'TikTok', 'Zalo', 'Shopee', 'Website', 'Hotline', 'Giới thiệu'];
  const STAFF = ['Mai Anh', 'Ngọc Lan', 'Hải Yến'];
  const TAGS = ['Hỏi giá', 'Cần gọi gấp', 'Trị nám', 'Trị mụn', 'Triệt lông', 'Giảm béo', 'Khách cũ', 'Khách VIP'];
  const SERVICES = ['Trị nám Laser 10 buổi', 'Trị mụn chuyên sâu 6 buổi', 'Triệt lông body bảo hành 2 năm', 'Giảm béo 30 ngày', 'Chăm sóc da cơ bản 5 buổi', 'Gội đầu dưỡng sinh 20 buổi', 'Tư vấn và soi da'];
  const CALLS = ['Khách nghe máy', 'Không nghe máy', 'Hẹn gọi lại', 'Sai số'];
  const COLORS = ['#8A8178', '#3B82C4', '#7C6BD6', '#EA9420', '#2AA7AF', '#3C9A5F', '#D6568C', '#D9483B'];
  const REQS = { phone: 'Có số điện thoại', need: 'Đã ghi nhu cầu', call: 'Đã ghi cuộc gọi', booking: 'Đã có lịch hẹn' };
  const QUICK = [
    { n: 'Chào khách', x: 'Dạ em chào chị ạ. Chị đang quan tâm dịch vụ nào để em tư vấn kỹ hơn cho mình ạ?' },
    { n: 'Xin số điện thoại', x: 'Chị cho em xin số điện thoại, chuyên viên bên em gọi tư vấn miễn phí cho mình ngay ạ.' },
    { n: 'Mời đặt lịch', x: 'Hôm nay bên em còn lịch 15:00 và 17:30. Chị tiện khung giờ nào để em giữ chỗ cho mình ạ?' },
    { n: 'Địa chỉ', x: 'Dạ spa mở cửa 9:00 đến 20:00 tất cả các ngày trong tuần. Chị ở khu vực nào để em gửi cơ sở gần nhất ạ?' },
    { n: 'Cảm ơn', x: 'Dạ em cảm ơn chị. Cần hỗ trợ thêm chị cứ nhắn em nhé ạ.' }
  ];

  /* p: loại ô nhập đi kèm, u: đơn vị */
  const TRIGGERS = {
    newmsg: { n: 'Khách nhắn tin lần đầu', d: 'chat' }, cmt: { n: 'Có bình luận mới', d: 'chat' },
    phone: { n: 'Khách để lại số điện thoại', d: 'chat' }, noreply: { n: 'Tin nhắn chưa được trả lời sau', d: 'chat', p: 'num', u: 'phút', v: 10 },
    ticket: { n: 'Có ticket mới', d: 'page' }, stage: { n: 'Ticket vào bước', d: 'page', p: 'stage' },
    stuck: { n: 'Ticket đứng yên một bước quá', d: 'page', p: 'num', u: 'giờ', v: 24 }, before: { n: 'Trước giờ hẹn', d: 'page', p: 'num', u: 'giờ', v: 24 },
    noshow: { n: 'Khách không đến theo lịch', d: 'page' }, checkin: { n: 'Khách check-in tại cơ sở', d: 'spa' },
    after: { n: 'Sau khi khách mua', d: 'cskh', p: 'num', u: 'ngày', v: 1 }, birth: { n: 'Đến sinh nhật khách', d: 'cskh' }
  };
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
    stage: { n: 'Chuyển ticket sang bước', p: 'stage' }, notify: { n: 'Báo cho', p: 'who', v: 'Người phụ trách' },
    wait: { n: 'Chờ', p: 'wait', v: { n: 1, u: 'giờ' } }
  };
  /* Nhóm khách cần chăm sóc tự động của Page/Telesales: [mã, tên nhóm, mục tiêu chăm sóc, màu] */
  const CARE = [['klh', 'Để lại thông tin, không liên hệ được', 'Tạo tương tác', COLORS[1]], ['kph', 'Đang tư vấn, khách không phản hồi', 'Khôi phục tư vấn', COLORS[2]], ['cdl', 'Đã tư vấn, chưa đặt lịch', 'Chốt lịch', COLORS[3]], ['cdn', 'Đã đặt lịch, chưa đến ngày hẹn', 'Nhắc lịch', COLORS[5]], ['kden', 'Đặt lịch không đến, không liên hệ được', 'Đặt lại lịch', COLORS[7]], ['huy', 'Hủy lịch, chưa đặt lại', 'Khôi phục lịch hẹn', COLORS[6]]].map(([id, n, goal, color]) => ({ id, n, goal, color }));
  const DEPTS = { chat: 'Chat đa kênh', page: 'Page/Telesales', spa: 'Tư vấn tại cơ sở', cskh: 'CSKH' };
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
    const st = (id, n, color, limit, req = []) => ({ id, n, color, limit, req });
    const pipes = {
      page: { n: 'Page/Telesales', stages: [st('moi', 'Tiếp nhận mới', COLORS[0], 2), st('lienhe', 'Đang liên hệ', COLORS[1], 24, ['phone']), st('tuvan', 'Đang tư vấn', COLORS[2], 72, ['phone', 'need']), st('datlich', 'Đã đặt lịch', COLORS[3], 0, ['booking']), st('xacnhan', 'Đã xác nhận lịch', COLORS[4], 0, ['booking']), st('daden', 'Khách đã đến', COLORS[5], 0, ['booking'])], reasons: ['Không có nhu cầu', 'Sai số điện thoại', 'Ở quá xa', 'Giá chưa phù hợp', 'Đã chọn nơi khác'] },
      spa: { n: 'Tư vấn tại cơ sở', stages: [st('den', 'Khách đã đến', COLORS[0], 1), st('tiepnhan', 'Tiếp nhận tư vấn', COLORS[1], 2), st('baogia', 'Báo giá', COLORS[3], 24), st('chot', 'Chốt gói', COLORS[5], 0)], reasons: ['Cần hỏi ý gia đình', 'Cân nhắc chi phí', 'Muốn trải nghiệm thử trước'] },
      cskh: { n: 'CSKH', stages: [st('moi', 'Khách vừa mua', COLORS[0], 24), st('saumua', 'Chăm sóc sau mua', COLORS[1], 72), st('sudung', 'Theo dõi liệu trình', COLORS[4], 0), st('danhgia', 'Đánh giá hài lòng', COLORS[3], 72), st('tailap', 'Khách quay lại mua', COLORS[5], 0)], reasons: ['Ngừng liệu trình', 'Chuyển nơi ở', 'Không liên hệ được'] }
    };
    const rules = [
      { id: 'r1', n: 'Chào khách nhắn lần đầu', on: true, runs: 214, tr: { k: 'newmsg' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ Spa Demo chào {tên khách} ạ. Chị đang quan tâm dịch vụ nào để em tư vấn kỹ hơn cho mình ạ?' }] },
      { id: 'r2', n: 'Bình luận hỏi giá thì nhắn riêng', on: true, runs: 96, tr: { k: 'cmt' }, ifs: [{ k: 'ch', v: ['fb'] }, { k: 'kw', v: 'giá, bao nhiêu, ib' }], acts: [{ k: 'reply', v: 'Dạ em đã nhắn riêng cho {tên khách} rồi ạ.' }, { k: 'dm', v: 'Dạ em chào {tên khách}. Em gửi chị bảng giá, chị cho em xin số điện thoại để chuyên viên tư vấn kỹ hơn ạ.' }, { k: 'tag', v: 'Hỏi giá' }] },
      { id: 'r3', n: 'Ẩn bình luận có số điện thoại', on: false, runs: 0, tr: { k: 'cmt' }, ifs: [{ k: 'hasphone' }], acts: [{ k: 'hide' }] },
      { id: 'r4', n: 'Có số điện thoại thì tạo ticket', on: true, runs: 71, tr: { k: 'phone' }, ifs: [], acts: [{ k: 'ticket' }, { k: 'assign', v: 'Chia đều' }, { k: 'task', v: 'Gọi khách trong 15 phút' }] },
      { id: 'r5', n: 'Nhắc khi trả lời chậm', on: true, runs: 38, tr: { k: 'noreply', v: 10 }, ifs: [{ k: 'hour', v: 'in' }], acts: [{ k: 'notify', v: 'Người phụ trách' }, { k: 'wait', v: { n: 20, u: 'phút' } }, { k: 'notify', v: 'Quản lý' }] },
      { id: 'r6', n: 'Xác nhận sau khi đặt lịch', on: true, runs: 52, tr: { k: 'stage', v: 'datlich' }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em đã giữ lịch {giờ hẹn} cho {tên khách} tại {cơ sở}. Hẹn gặp chị ạ.' }, { k: 'task', v: 'Gọi xác nhận lịch hẹn' }] },
      { id: 'r7', n: 'Nhắc lịch trước 1 ngày', on: true, runs: 47, tr: { k: 'before', v: 24 }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em nhắc {tên khách} lịch hẹn {giờ hẹn} tại {cơ sở} ạ. Chị cần đổi giờ thì nhắn em nhé.' }] },
      { id: 'r8', n: 'Khách không đến thì hẹn lại', on: true, runs: 12, tr: { k: 'noshow' }, ifs: [], acts: [{ k: 'tag', v: 'Cần gọi gấp' }, { k: 'task', v: 'Gọi hẹn lại lịch' }] },
      { id: 'r9', n: 'Báo tư vấn viên khi khách đến', on: false, runs: 0, tr: { k: 'checkin' }, ifs: [], acts: [{ k: 'notify', v: 'Tư vấn tại cơ sở' }] },
      { id: 'r10', n: 'Hỏi thăm sau khi mua', on: true, runs: 33, tr: { k: 'after', v: 1 }, ifs: [], acts: [{ k: 'msg', v: 'Dạ em chào {tên khách}. Hôm qua chị làm {dịch vụ} thấy ổn không ạ?' }, { k: 'wait', v: { n: 3, u: 'ngày' } }, { k: 'task', v: 'Gọi hỏi thăm sau dịch vụ' }] },
      { id: 'r11', n: 'Chúc mừng sinh nhật', on: false, runs: 0, tr: { k: 'birth' }, ifs: [], acts: [{ k: 'msg', v: 'Spa Demo chúc mừng sinh nhật {tên khách} ạ.' }] }
    ];

    /* ---------- Khách và ticket mẫu ---------- */
    const custs = [], tickets = [];
    const addCust = (name, phone, tags = [], note = '') => { const c = { id: 46100 + custs.length, name, phone: phone ? digits(phone) : '', tags: [...tags], note, notes: [], pf: { type: 'Khách mới', birth: '', wallet: 0, card: 0, point: 0, interest: [], cards: [], low: [], orders: [] } }; custs.push(c); return c; };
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
    let tkNo = 130;
    D.forEach(([name, ph, tags, src, need, value, stage, hrs, owner, tasks, calls, bk, b, closed], i) => {
      const c = addCust(name, '0900000' + ph, tags), created = h(Math.max(hrs, ...calls.map(x => x[0])) + 1.5 + (i % 4) * 3), P = pipes.page.stages;
      const t = { id: 'TK' + String(++tkNo).padStart(5, '0'), cust: c.id, src, need, value, stage, stageAt: h(hrs), owner, created, b, closed: closed || null, tasks: tasks.map(([x, d]) => ({ id: uid('v'), x, due: BASE + d * HOUR, done: false })), log: [], booking: bk === null ? null : { at: roundHalf(BASE + bk * HOUR), sv: SERVICES[[/nám/i, /mụn/i, /triệt lông/i, /giảm béo/i, /chăm sóc da/i, /gội/i, /./].findIndex(r => r.test(need))], st: stage === 'daden' ? 'den' : 'cho' }, sched: [] };
      t.log.push({ t: created, k: 'create', x: `Tạo ticket từ ${src}`, who: i % 3 ? 'Tự động' : owner || 'Tự động' });
      calls.forEach(([a, r, n]) => t.log.push({ t: h(a) - 4 * MIN, k: 'call', x: r, note: n, who: owner }));
      if (t.booking) t.log.push({ t: h(hrs) - 2 * MIN, k: 'book', x: `Đặt lịch ${hm(t.booking.at)} ngày ${dm(t.booking.at)}`, note: t.booking.sv, who: owner });
      const at = P.findIndex(s => s.id === stage);
      if (at > 0) t.log.push({ t: h(hrs), k: 'stage', x: `Chuyển sang ${P[at].n}`, who: owner });
      if (closed) t.log.push({ t: h(hrs - 1), k: 'close', x: `Đóng ticket: ${closed}`, who: owner });
      if (t.booking && t.booking.st === 'cho' && t.booking.at - 24 * HOUR > BASE) t.sched.push({ id: uid('q'), at: t.booking.at - 24 * HOUR, x: 'Gửi tin nhắc lịch hẹn', rule: 'Nhắc lịch trước 1 ngày' });
      t.created = t.log[0].t = Math.min(t.created, ...t.log.slice(1).map(x => x.t - 10 * MIN));
      tickets.push(t);
    });
    function roundHalf(t) { return Math.round(t / (30 * MIN)) * 30 * MIN; }
    const cid = n => custs.find(c => c.name === n).id;

    /* Hồ sơ mẫu của khách cũ: cards [tên, đã dùng, tổng buổi, bảo hành, số ngày từ khi mua, số ngày giữa hai buổi], low [tên, đã mua, còn mấy ngày], orders [mã, nội dung, số ngày trước, tổng, đã trả] */
    const NW = 'Không có bảo hành', ago = n => work(BASE - n * DAY);
    Object.entries({
      'Hoàng Bích Ngọc': { birth: '14/02/1991', wallet: 500000, card: 2000000, point: 118, interest: ['Trị nám Laser 10 buổi'], cards: [['Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 4, 6, NW, 62, 14], ['Gội đầu dưỡng sinh 10 buổi tặng 3 buổi', 0, 13, NW, 20, 7], ['Triệt lông body bảo hành 2 năm', 8, 8, 'Có bảo hành đến 12/2027', 380, 40]], low: [['Kem chống nắng dịu nhẹ SPF50+ 50ml', 55, 5]], orders: [['DH000231', 'Gội đầu dưỡng sinh 10 buổi tặng 3 buổi', 20, 2500000, 1500000], ['DH000204', 'Kem chống nắng dịu nhẹ SPF50+ 50ml', 55, 390000, 390000], ['DH000198', 'Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 62, 2500000, 2500000], ['DH000057', 'Triệt lông body bảo hành 2 năm', 380, 8400000, 8400000]] },
      'Kiều Thanh Hằng': { birth: '09/08/1987', point: 36, interest: ['Trị nám Laser 10 buổi'], cards: [['Trị mụn chuyên sâu 6 buổi', 6, 6, NW, 210, 14]], orders: [['DH000122', 'Trị mụn chuyên sâu 6 buổi', 210, 3600000, 3600000]] },
      'Phan Thị Yến': { birth: '21/11/1994', point: 25, cards: [['Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 2, 6, NW, 34, 14], ['Giảm béo 30 ngày', 0, 1, 'Có bảo hành, chưa kích hoạt', 6, 7]], orders: [['DH000240', 'Giảm béo 30 ngày', 6, 5000000, 5000000], ['DH000219', 'Chăm sóc da cơ bản 5 buổi tặng 1 buổi', 34, 2500000, 2500000]] }
    }).forEach(([n, o]) => Object.assign(custs.find(c => c.name === n).pf, o, { type: 'Khách cũ', cards: o.cards.map(([n, used, total, w, d, step]) => ({ n, used, total, w, d: ago(d), step })), low: (o.low || []).map(([n, d, e]) => ({ n, d: ago(d), end: BASE + e * DAY })), orders: o.orders.map(([id, x, d, total, paid]) => ({ id, x, d: ago(d), total, paid })) }));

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
      'Ngọc Lan': [tg('g4', 'Đi cùng người nhà', COLORS[1]), tg('g5', 'Cần gửi ảnh', COLORS[6]), tg('g8', 'Tiềm năng', COLORS[5])], 'Hải Yến': [tg('g6', 'Đang so sánh giá', COLORS[7])], Administrator: []
    };
    tickets.forEach(t => { t.tags = []; });
    [['Phạm Hồng Nhung', 'klh'], ['Hoàng Bích Ngọc', 'kph'], ['Kiều Thanh Hằng', 'cdl'], ['Vũ Minh Châu', 'cdl'], ['Ngô Diệu Linh', 'cdl'], ['Bùi Thị Mai', 'cdn'], ['Hồ Ngọc Vy', 'cdn'], ['Tạ Thu Huyền', 'cdn'], ['Lâm Bảo Ngân', 'kden'], ['Tô Hoài An', 'huy']].forEach(([n, k]) => { tickets.find(t => t.cust === cid(n)).care = k; });
    [['Hoàng Bích Ngọc', 'g7'], ['Hoàng Bích Ngọc', 'g3'], ['Phạm Hồng Nhung', 'g7'], ['Đỗ Hải Yến', 'g8'], ['Hồ Ngọc Vy', 'g1'], ['Kiều Thanh Hằng', 'g1'], ['Kiều Thanh Hằng', 'g2'], ['Vũ Minh Châu', 'g4'], ['Vũ Minh Châu', 'g5'], ['Ngô Diệu Linh', 'g6']].forEach(([n, g]) => tickets.find(t => t.cust === cid(n)).tags.push(g));

    const S = { pipes, rules, custs, tickets, convs, tagSets };

    /* ---------- Tra cứu ---------- */
    const get = {
      cust: id => custs.find(c => c.id === id), ticket: id => tickets.find(t => t.id === id), conv: id => convs.find(c => c.id === id),
      byPhone: p => custs.find(c => c.phone && c.phone === digits(p))
    };
    const stages = () => S.pipes.page.stages;
    const stageIx = t => Math.max(0, stages().findIndex(s => s.id === t.stage));
    const stageOf = t => stages()[stageIx(t)];
    const isActive = t => !t.closed && stageIx(t) < stages().length - 1;
    const nextTask = t => t.tasks.filter(x => !x.done).sort((a, b) => a.due - b.due)[0] || null;
    const stuck = t => { const s = stageOf(t), hrs = (now() - t.stageAt) / HOUR; return isActive(t) && s.limit > 0 && hrs > s.limit ? Math.floor(hrs) : 0; };
    const lastMsg = c => c.msgs.filter(x => x.f === 'in' || x.f === 'out').at(-1);
    const waiting = c => { const l = lastMsg(c); return !c.done && !!l && l.f === 'in'; };
    const openTicket = custId => tickets.find(t => t.cust === custId && isActive(t));
    const convsOf = custId => custId ? convs.filter(c => c.cust === custId) : [];

    /* ---------- Automation: chạy thật với 4 điểm kích hoạt phát sinh trên giao diện ---------- */
    let depth = 0, rr = 0;
    const fill = (x, o) => { const c = o.cust || {}, t = o.ticket; return String(x || '').replace(/\{tên khách\}/g, c.name || o.conv?.name || 'chị').replace(/\{dịch vụ\}/g, t?.booking?.sv || t?.need || 'dịch vụ').replace(/\{giờ hẹn\}/g, t?.booking ? `${hm(t.booking.at)} ngày ${dm(t.booking.at)}` : 'đã đặt').replace(/\{cơ sở\}/g, t ? BRANCHES[t.b] : 'spa'); };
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
    function fire(k, o, v) {
      if (depth > 2) return [];
      depth++; const ran = [];
      try {
        S.rules.filter(r => r.on && r.tr.k === k && (k !== 'stage' || r.tr.v === v) && match(r, o)).forEach(r => {
          let off = 0; r.runs++; ran.push(r.n);
          r.acts.forEach(a => {
            const t = o.ticket, say = x => { if (t) t.log.push({ t: now(), k: 'auto', x, who: r.n }); if (o.conv) o.conv.msgs.push({ id: uid('m'), f: 'sys', t: now(), x }); };
            if (a.k === 'wait') { off += a.v.n * WAIT[a.v.u]; return; }
            if (off > 0) { if (t) t.sched.push({ id: uid('q'), at: now() + off, x: actText(a), rule: r.n }); return; }
            if (a.k === 'ticket') { if (!o.ticket && o.cust) { o.ticket = openTicket(o.cust.id) || makeTicket(o.cust, { src: o.conv ? CHANNELS[PAGES[o.conv.page].ch].n : 'Hotline', b: o.conv ? PAGES[o.conv.page].b : 'hn', need: '', owner: o.conv?.owner || '' }, 'Tự động'); if (o.conv) o.conv.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: `Đã tạo ticket ${o.ticket.id}` }); } }
            else if (a.k === 'assign') { if (t && !t.owner) { t.owner = a.v === 'Chia đều' ? STAFF[rr++ % STAFF.length] : a.v; if (o.conv && !o.conv.owner) o.conv.owner = t.owner; say(`Giao cho ${t.owner}`); } }
            else if (a.k === 'tag') { if (o.cust && !o.cust.tags.includes(a.v)) { o.cust.tags.push(a.v); say(`Gắn nhãn ${a.v}`); } }
            else if (a.k === 'task') { if (t && !t.tasks.some(z => !z.done && z.x === a.v)) { t.tasks.push({ id: uid('v'), x: a.v, due: now() + 15 * MIN, done: false }); say(`Tạo việc: ${a.v}`); } }
            else if (a.k === 'stage') { if (t && stages().some(s => s.id === a.v) && t.stage !== a.v) { try { moveStage(t.id, a.v, r.n); } catch (e) { say(`Chưa chuyển bước được: ${e.message}`); } } }
            else if (a.k === 'msg') { const c = o.conv || convsOf(o.cust?.id).find(x => x.kind === 'msg'); if (c) c.msgs.push({ id: uid('m'), f: 'out', t: now(), x: fill(a.v, o), who: 'Tự động', st: 'Đã gửi' }); if (t) t.log.push({ t: now(), k: 'auto', x: c ? 'Gửi tin nhắn cho khách' : 'Chưa gửi được tin: khách chưa có hội thoại', note: fill(a.v, o), who: r.n }); }
            else if (a.k === 'notify') say(`Báo cho ${a.v.toLowerCase()}`);
          });
        });
      } finally { depth--; }
      return ran;
    }
    const actText = a => a.k === 'task' ? `Tạo việc: ${a.v}` : a.k === 'tag' ? `Gắn nhãn ${a.v}` : a.k === 'assign' ? `Giao cho ${a.v}` : a.k === 'notify' ? `Báo cho ${a.v.toLowerCase()}` : ACTS[a.k].n;

    /* ---------- Hội thoại ---------- */
    function send(id, text, { note, img, who = 'Administrator' } = {}) {
      const c = get.conv(id), x = String(text || '').trim(); must(x || img, 'Nhập nội dung trước khi gửi.');
      c.msgs.push({ id: uid('m'), f: note ? 'note' : 'out', t: now(), x, img: img || null, who, st: note ? '' : 'Đã gửi' });
      if (!note) { c.unread = 0; if (!c.owner) c.owner = STAFF.includes(who) ? who : ''; }
      return c;
    }
    function privateReply(id, text, who = 'Administrator') {
      const c = get.conv(id), ch = CHANNELS[PAGES[c.page].ch]; must(c.kind === 'cmt', 'Chỉ dùng cho bình luận.'); must(ch.dm, `${ch.n} chưa mở nhắn riêng từ bình luận.`); must(String(text || '').trim(), 'Nhập nội dung trước khi gửi.');
      let p = convs.find(x => x.kind === 'msg' && x.page === c.page && (c.cust ? x.cust === c.cust : x.name === c.name));
      if (!p) { p = { id: 'c' + (convs.length + 1), kind: 'msg', page: c.page, name: c.name, cust: c.cust, owner: c.owner, unread: 0, done: false, tags: [...c.tags], post: null, msgs: [] }; convs.push(p); }
      p.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: `Nhắn riêng từ ${ch.cmt.toLowerCase()}: “${c.msgs[0].x.slice(0, 60)}”` }); send(p.id, text, { who }); c.unread = 0; c.msgs.push({ id: uid('m'), f: 'sys', t: now(), x: 'Đã nhắn riêng cho khách' });
      return p;
    }
    function savePhone(id, phone, who = 'Administrator') {
      const c = get.conv(id); must(phoneOk(phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      let k = get.byPhone(phone); const existed = !!k;
      if (!k) { k = c.cust ? get.cust(c.cust) : null; if (k) k.phone = digits(phone); else k = addCust(c.name, phone, c.tags); }
      c.cust = k.id; const ran = fire('phone', { conv: c, cust: k, ticket: openTicket(k.id) || null, text: c.msgs.map(x => x.x).join(' ') });
      return { cust: k, existed, ran, ticket: openTicket(k.id) || null };
    }

    /* ---------- Ticket ---------- */
    function makeTicket(cust, o, who) {
      const t = { id: 'TK' + String(++tkNo).padStart(5, '0'), cust: cust.id, src: o.src, need: o.need || '', value: +o.value || 0, stage: stages()[0].id, stageAt: now(), owner: o.owner || '', created: now(), b: o.b || 'hn', closed: null, tasks: [], log: [{ t: now(), k: 'create', x: `Tạo ticket từ ${o.src}`, who }], booking: null, sched: [], tags: [] };
      tickets.push(t); fire('ticket', { ticket: t, cust }); return t;
    }
    function newTicket(o, who = 'Administrator') {
      const name = String(o.name || '').trim(); must(name, 'Nhập tên khách.'); must(phoneOk(o.phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      let c = get.byPhone(o.phone); const existed = !!c; if (!c) c = addCust(name, o.phone);
      const cur = openTicket(c.id); must(!cur, cur ? `${c.name} đang có ticket ${cur.id}. Mở ticket đó để làm tiếp.` : '');
      return { ticket: makeTicket(c, o, who), cust: c, existed };
    }
    const missing = (t, s) => s.req.filter(r => r === 'phone' ? !get.cust(t.cust).phone : r === 'need' ? !t.need : r === 'call' ? !t.log.some(x => x.k === 'call') : r === 'booking' ? !(t.booking && t.booking.st !== 'huy' && t.booking.st !== 'vang') : false);
    function moveStage(id, stage, who = 'Administrator') {
      const t = get.ticket(id), L = stages(), from = stageIx(t), to = L.findIndex(s => s.id === stage); must(to >= 0, 'Không tìm thấy bước này.'); must(!t.closed, 'Ticket đã đóng. Mở lại trước khi chuyển bước.');
      if (to === from) return t;
      if (to > from) { const miss = [...new Set(L.slice(from + 1, to + 1).flatMap(s => missing(t, s)))]; must(!miss.length, `Chưa chuyển được sang ${L[to].n}. Còn thiếu: ${miss.map(r => REQS[r].toLowerCase()).join(', ')}.`); }
      t.stage = stage; t.stageAt = now(); t.log.push({ t: now(), k: 'stage', x: `Chuyển sang ${L[to].n}`, who });
      if (to === L.length - 1 && t.booking) t.booking.st = 'den';
      fire('stage', { ticket: t, cust: get.cust(t.cust) }, stage); return t;
    }
    function logCall(id, { result, note, stage, care, again }, who = 'Administrator') {
      const t = get.ticket(id); must(CALLS.includes(result), 'Chọn kết quả cuộc gọi.'); must(!again || again > now(), 'Giờ gọi lại phải sau thời điểm hiện tại.');
      if (stage && stage !== t.stage) { const L = stages(), a = stageIx(t), b = L.findIndex(s => s.id === stage); const miss = b > a ? [...new Set(L.slice(a + 1, b + 1).flatMap(s => missing(t, s)))].filter(r => r !== 'call') : []; must(!miss.length, `Chưa chuyển được sang ${L[b].n}. Còn thiếu: ${miss.map(r => REQS[r].toLowerCase()).join(', ')}.`); }
      t.log.push({ t: now(), k: 'call', x: result, note: String(note || '').trim(), who });
      t.tasks.filter(x => !x.done && /^gọi/i.test(x.x) && x.due < now() + HOUR).forEach(x => { x.done = true; });
      if (again) t.tasks.push({ id: uid('v'), x: 'Gọi lại theo hẹn', due: again, done: false });
      if (stage && stage !== t.stage) moveStage(id, stage, who); if (care !== undefined && care !== (t.care || '')) setCare(id, care, who); return t;
    }
    function addNote(id, x, who = 'Administrator') { must(String(x || '').trim(), 'Nhập nội dung ghi chú.'); get.ticket(id).log.push({ t: now(), k: 'note', x: 'Ghi chú', note: x.trim(), who }); }
    function addCusNote(cid, x, who = 'Administrator') { must(String(x || '').trim(), 'Nhập nội dung ghi chú.'); get.cust(cid).notes.push({ t: now(), x: x.trim(), who }); }
    function addInterest(cid, x) { const L = get.cust(cid).pf.interest; must(SERVICES.includes(x), 'Chọn sản phẩm, dịch vụ.'); must(!L.includes(x), 'Sản phẩm này đã có trong danh sách.'); L.push(x); }
    /* các buổi đã làm, suy ra từ số buổi đã dùng của từng thẻ, mới nhất lên trước */
    const usesOf = c => c.pf.cards.flatMap(x => Array.from({ length: x.used }, (_, i) => ({ n: x.n, no: `${i + 1}/${x.total}`, d: x.d + (i + 1) * x.step * DAY, b: tickets.find(t => t.cust === c.id).b }))).sort((a, b) => b.d - a.d);
    function addTask(id, x, due) { must(String(x || '').trim(), 'Nhập nội dung việc cần làm.'); must(due, 'Chọn thời hạn.'); get.ticket(id).tasks.push({ id: uid('v'), x: x.trim(), due, done: false }); }
    function toggleTask(id, tid) { const x = get.ticket(id).tasks.find(v => v.id === tid); x.done = !x.done; return x; }
    function book(id, at, sv, who = 'Administrator') {
      const t = get.ticket(id); must(!t.closed, 'Ticket đã đóng.'); must(at && at > now(), 'Giờ hẹn phải sau thời điểm hiện tại.'); must(sv, 'Chọn dịch vụ.');
      const re = !!t.booking; t.booking = { at, sv, st: 'cho' }; t.care = 'cdn'; /* trạng thái đi theo lịch hẹn */ t.sched = t.sched.filter(q => q.rule !== 'Nhắc lịch trước 1 ngày');
      t.log.push({ t: now(), k: 'book', x: `${re ? 'Đổi lịch sang' : 'Đặt lịch'} ${hm(at)} ngày ${dm(at)}`, note: sv, who });
      const r = S.rules.find(x => x.on && x.tr.k === 'before'); if (r && at - r.tr.v * HOUR > now()) t.sched.push({ id: uid('q'), at: at - r.tr.v * HOUR, x: 'Gửi tin nhắc lịch hẹn', rule: r.n });
      t.tasks.filter(x => !x.done && /(đặt|chốt|hẹn lại) lịch/i.test(x.x)).forEach(x => { x.done = true; });
      const L = stages(), b = L.findIndex(s => s.req.includes('booking')); if (b > stageIx(t)) moveStage(id, L[b].id, who);
      return t;
    }
    function noShow(id, who = 'Administrator') {
      const t = get.ticket(id); must(t.booking && t.booking.st === 'cho', 'Ticket chưa có lịch hẹn đang chờ.'); t.booking.st = 'vang'; t.log.push({ t: now(), k: 'book', x: 'Khách không đến', who }); t.sched = [];
      const L = stages(), b = L.findIndex(s => s.req.includes('booking')); if (b > 0 && stageIx(t) >= b) { t.stage = L[b - 1].id; t.stageAt = now(); t.log.push({ t: now(), k: 'stage', x: `Quay lại ${L[b - 1].n}`, who }); }
      t.care = 'kden'; fire('noshow', { ticket: t, cust: get.cust(t.cust) }); return t;
    }
    function close(id, reason, who = 'Administrator') { const t = get.ticket(id); must(reason, 'Chọn lý do đóng ticket.'); t.closed = reason; t.sched = []; t.log.push({ t: now(), k: 'close', x: `Đóng ticket: ${reason}`, who }); return t; }
    function reopen(id, who = 'Administrator') { const t = get.ticket(id); const cur = openTicket(t.cust); must(!cur, cur ? `Khách đang có ticket ${cur.id}.` : ''); t.closed = null; t.stageAt = now(); t.log.push({ t: now(), k: 'stage', x: 'Mở lại ticket', who }); return t; }
    function setOwner(id, owner, who = 'Administrator') { const t = get.ticket(id); if (t.owner === owner) return t; t.owner = owner; t.log.push({ t: now(), k: 'own', x: owner ? `Giao cho ${owner}` : 'Bỏ người phụ trách', who }); return t; }
    function editTicket(id, o) {
      const t = get.ticket(id), c = get.cust(t.cust); must(String(o.name || '').trim(), 'Nhập tên khách.'); must(phoneOk(o.phone), 'Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
      const dup = get.byPhone(o.phone); must(!dup || dup.id === c.id, `Số này đang thuộc về khách ${dup ? dup.name : ''}.`);
      c.name = o.name.trim(); c.phone = digits(o.phone); t.need = String(o.need || '').trim(); t.src = o.src; t.value = Math.max(0, +o.value || 0); c.tags = o.tags || c.tags; return t;
    }

    /* ---------- Tag riêng của nhân viên ---------- */
    const tagsOn = (t, who) => S.tagSets[who].filter(g => t.tags.includes(g.id));
    function saveTags(who, list) {
      const L = list.map(g => ({ ...g, n: String(g.n || '').trim() })); must(L.every(g => g.n), 'Có tag chưa đặt tên.'); must(L.every(g => g.n.length <= 30), 'Tên tag dài tối đa 30 ký tự.');
      must(new Set(L.map(g => g.n.toLowerCase())).size === L.length, 'Bạn đã có tag trùng tên này.');
      const gone = S.tagSets[who].filter(g => !L.some(x => x.id === g.id)).map(g => g.id); tickets.forEach(t => { t.tags = t.tags.filter(x => !gone.includes(x)); }); S.tagSets[who] = L;
    }
    function addTag(who, n, tid) { const L = S.tagSets[who], g = { id: uid('g'), n, color: COLORS[(L.length + 1) % COLORS.length] }; saveTags(who, [...L, g]); if (tid) get.ticket(tid).tags.push(g.id); return g; }
    /* mỗi ticket thuộc tối đa một nhóm chăm sóc; chọn lại nhóm đang có thì bỏ */
    function setCare(tid, id, who = 'Administrator') { const t = get.ticket(tid); t.care = t.care === id ? '' : id; t.log.push({ t: now(), k: 'care', x: t.care ? `Xếp nhóm chăm sóc: ${CARE.find(g => g.id === id).n}` : 'Bỏ nhóm chăm sóc', who }); return t; }
    function toggleTag(tid, id) { const T = get.ticket(tid).tags, i = T.indexOf(id); if (i < 0) T.push(id); else T.splice(i, 1); }

    /* ---------- Cài đặt ---------- */
    const countIn = (key, sid) => key === 'page' ? tickets.filter(t => !t.closed && t.stage === sid).length : 0;
    function savePipe(key, draft, moves = {}) {
      const L = draft.stages.map(s => ({ ...s, n: s.n.trim() })); must(L.length >= 2, 'Tiến trình cần ít nhất 2 bước.'); must(L.every(s => s.n), 'Có bước chưa đặt tên.');
      must(new Set(L.map(s => plain(s.n))).size === L.length, 'Có hai bước trùng tên.'); must(L.every(s => s.limit >= 0), 'Thời gian nhắc không được âm.');
      const gone = S.pipes[key].stages.filter(s => !L.some(x => x.id === s.id));
      gone.forEach(s => must(!countIn(key, s.id) || L.some(x => x.id === moves[s.id]), `Bước ${s.n} đang có ticket. Chọn bước nhận các ticket đó.`));
      gone.forEach(s => tickets.forEach(t => { if (key === 'page' && t.stage === s.id && t.closed) t.stage = moves[s.id] || L[0].id; else if (key === 'page' && t.stage === s.id) { t.stage = moves[s.id]; t.log.push({ t: now(), k: 'stage', x: `Chuyển sang ${L.find(x => x.id === moves[s.id]).n}, do tiến trình thay đổi`, who: 'Administrator' }); } }));
      /* automation trỏ tới bước đã xóa thì tắt, để người dùng chọn lại */
      const off = key !== 'page' ? [] : S.rules.filter(r => gone.some(s => (r.tr.k === 'stage' && r.tr.v === s.id) || r.acts.some(a => a.k === 'stage' && a.v === s.id))); off.forEach(r => { r.on = false; });
      S.pipes[key] = { ...S.pipes[key], stages: L, reasons: draft.reasons.map(x => x.trim()).filter(Boolean) }; return { off: off.map(r => r.n) };
    }
    const deptOf = r => TRIGGERS[r.tr.k].d;
    function checkRule(r) {
      must(r.n.trim(), 'Đặt tên cho kịch bản.'); must(r.acts.some(a => a.k !== 'wait'), 'Thêm ít nhất một việc ở phần Thì.');
      const okStage = v => stages().some(s => s.id === v); must(r.tr.k !== 'stage' || okStage(r.tr.v), 'Chọn bước ở phần Khi.'); must(TRIGGERS[r.tr.k].p !== 'num' || r.tr.v > 0, 'Thời gian ở phần Khi phải lớn hơn 0.');
      r.ifs.forEach(c => { must(c.k !== 'ch' || c.v.length, 'Chọn ít nhất một kênh.'); must(c.k !== 'kw' || String(c.v).trim(), 'Nhập từ khóa cần tìm.'); });
      r.acts.forEach(a => { must(!['msg', 'reply', 'dm', 'task'].includes(a.k) || String(a.v || '').trim(), `Nhập nội dung cho việc “${ACTS[a.k].n}”.`); must(a.k !== 'stage' || okStage(a.v), 'Chọn bước cần chuyển tới.'); must(a.k !== 'wait' || a.v.n > 0, 'Thời gian chờ phải lớn hơn 0.'); });
    }
    function saveRule(d) { checkRule(d); const r = { ...d, n: d.n.trim() }, i = S.rules.findIndex(x => x.id === r.id); if (i >= 0) S.rules[i] = { ...r, runs: S.rules[i].runs }; else S.rules.push(r); return r; }
    function toggleRule(id) { const r = S.rules.find(x => x.id === id); if (!r.on) checkRule(r); r.on = !r.on; return r; }
    function removeRule(id) { const i = S.rules.findIndex(x => x.id === id); return S.rules.splice(i, 1)[0]; }
    const blankRule = () => ({ id: uid('r'), n: 'Kịch bản mới', on: false, runs: 0, tr: { k: 'newmsg' }, ifs: [], acts: [{ k: 'msg', v: ACTS.msg.v }] });

    return { S, now, get, stages, stageIx, stageOf, isActive, nextTask, stuck, lastMsg, waiting, openTicket, convsOf, send, privateReply, savePhone, newTicket, moveStage, logCall, addNote, addTask, toggleTask, book, noShow, close, reopen, setOwner, editTicket, tagsOn, saveTags, addTag, toggleTag, setCare, addCusNote, addInterest, usesOf, missing, countIn, savePipe, deptOf, saveRule, toggleRule, removeRule, blankRule, fill, uid };
  }

  g.V4 = { createStore, V4Error, CHANNELS, PAGES, BRANCHES, SOURCES, STAFF, TAGS, SERVICES, CALLS, COLORS, REQS, QUICK, TRIGGERS, CONDS, HOURS, ACTS, CARE, DEPTS, MIN, HOUR, DAY, money, hm, dm, day0, digits, phoneOk, phoneFmt, findPhone, plain, views: {}, A: {}, C: {}, I: {}, F: {} };
})(globalThis);
