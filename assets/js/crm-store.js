/* CRM 3 công đoạn (V3) – dữ liệu mẫu và luật nghiệp vụ, không đụng tới giao diện.
   Theo tài liệu "Mô hình CRM xuyên suốt 3 công đoạn của Spa".
   Đối tượng: khách (cust) → ticket → lịch hẹn (booking) → deal → đơn hàng (order) → hồ sơ chăm sóc (care).
   Mỗi hàm thao tác kiểm tra điều kiện trước; sai luật thì báo lỗi bằng CrmError, giao diện chỉ việc hiện câu đó. */
(function (g) {
  const HOUR = 3600e3, DAY = 24 * HOUR;
  const at = (d, hm) => { const [h, m] = hm.split(':').map(Number); return new Date(2026, 11, 24 + d, h, m).getTime(); };

  class CrmError extends Error {}
  const must = (ok, msg) => { if (!ok) throw new CrmError(msg); };

  /* ---------- Danh mục ---------- */
  const T_STAGES = [['moi', 'Tiếp nhận mới'], ['lienhe', 'Đang liên hệ'], ['tuvan', 'Đang tư vấn'], ['chotlich', 'Đã chốt lịch'], ['xacnhan', 'Đã xác nhận lịch'], ['daden', 'Khách đã đến']];
  const D_STAGES = [['den', 'Khách đã đến'], ['tiepnhan', 'Tiếp nhận tư vấn'], ['baogia', 'Tư vấn & Báo giá'], ['chuachot', 'Chưa chốt'], ['chot', 'Chốt Deal'], ['thatbai', 'Thất bại']];
  const C_STAGES = [['moi', 'Phát sinh đơn hàng'], ['saumua', 'Chăm sóc sau mua'], ['sudung', 'Theo dõi sử dụng'], ['danhgia', 'Đánh giá hài lòng'], ['nhucau', 'Nhu cầu tiếp theo']];
  const SOURCES = ['Facebook', 'Zalo', 'TikTok', 'Website', 'App', 'Shopee', 'Hotline', 'Giới thiệu', 'Trực tiếp'];
  const CLOSE_REASONS = ['Không có nhu cầu', 'Sai số điện thoại', 'Trùng khách', 'Ở quá xa', 'Đã chọn nơi khác'];
  const HOLD_REASONS = ['Cần hỏi ý gia đình', 'Cân nhắc chi phí', 'Muốn trải nghiệm thử trước', 'Chưa sắp xếp được thời gian'];
  const LOSE_REASONS = ['Giá cao hơn dự kiến', 'Không phù hợp nhu cầu', 'Đã chọn spa khác', 'Không liên hệ được'];

  /* n: tên, p: giá, s: số buổi (0 = sản phẩm), c: chu kỳ mỗi buổi hoặc chu kỳ mua lại, tính bằng ngày */
  const PRICES = [
    { n: 'Gói chăm sóc da 10 buổi', p: 12000000, s: 10, c: 14 },
    { n: 'Trị nám Laser 10 buổi', p: 15000000, s: 10, c: 21 },
    { n: 'Trị mụn chuyên sâu 6 buổi', p: 3600000, s: 6, c: 7 },
    { n: 'Triệt lông body bảo hành 2 năm', p: 8400000, s: 12, c: 30 },
    { n: 'Massage body 10 buổi', p: 4500000, s: 10, c: 14 },
    { n: 'Gội đầu dưỡng sinh 20 buổi', p: 4000000, s: 20, c: 7 },
    { n: 'Serum dưỡng ẩm', p: 650000, s: 0, c: 45 },
    { n: 'Kem chống nắng', p: 420000, s: 0, c: 60 }
  ];

  const STAFF = {
    page: ['Mai Anh', 'Ngọc Lan'], tuvan: ['Thu Trang', 'Minh Hà'], cskh: ['Ngọc Anh', 'Bảo Vy'],
    letan: ['Khánh Linh'], ql: ['Quản lý Diệp']
  };
  const ROLES = {
    ql: { name: 'Quản lý', who: 'Quản lý Diệp' },
    page: { name: 'Page / Telesale', who: 'Mai Anh' },
    letan: { name: 'Lễ tân', who: 'Khánh Linh' },
    tuvan: { name: 'Tư vấn spa', who: 'Thu Trang' },
    cskh: { name: 'CSKH', who: 'Ngọc Anh' }
  };

  /* Bảng phân quyền trang 7–8 của tài liệu.
     y = được làm, v = chỉ xem, n = không, p = đề xuất, q = theo quyền, s = theo công đoạn.
     add = dòng/cột bổ sung ngoài tài liệu, chờ xác nhận. */
  const PERMS = [
    { k: 'conv', x: 'Tiếp nhận hội thoại mới', page: 'y', letan: 'n', tuvan: 'n', cskh: 'n' },
    { k: 'ticket', x: 'Tạo Ticket mới', page: 'y', letan: 'y', tuvan: 'y', cskh: 'y' },
    { k: 'source', x: 'Quản lý nguồn khách', page: 'v', letan: 'v', tuvan: 'v', cskh: 'v' },
    { k: 'online', x: 'Tư vấn online trước bán', page: 'y', letan: 'n', tuvan: 'n', cskh: 'n' },
    { k: 'booking', x: 'Đặt lịch khách đến', page: 'y', letan: 'y', tuvan: 'y', cskh: 'y' },
    { k: 'noshow', x: 'Theo dõi khách không đến', page: 'y', letan: 'v', tuvan: 'v', cskh: 'n' },
    { k: 'checkin', x: 'Check-in khách tại spa', page: 'n', letan: 'y', tuvan: 'n', cskh: 'n', add: true },
    { k: 'receive', x: 'Tiếp nhận khách đã đến', page: 'v', letan: 'v', tuvan: 'y', cskh: 'n' },
    { k: 'deal', x: 'Tạo Deal', page: 'n', letan: 'n', tuvan: 'y', cskh: 'p' },
    { k: 'quote', x: 'Báo giá và chốt gói', page: 'n', letan: 'n', tuvan: 'y', cskh: 'n' },
    { k: 'order', x: 'Tạo đơn hàng', page: 'q', letan: 'n', tuvan: 'y', cskh: 'q', add: 'page' },
    { k: 'unsold', x: 'Chăm sóc khách chưa mua', page: 's', letan: 'n', tuvan: 'y', cskh: 'n' },
    { k: 'care', x: 'Chăm sóc sau bán', page: 'v', letan: 'n', tuvan: 'v', cskh: 'y' },
    { k: 'course', x: 'Theo dõi liệu trình', page: 'n', letan: 'n', tuvan: 'v', cskh: 'y' },
    { k: 'rebuy', x: 'Tạo cơ hội tái mua', page: 'y', letan: 'n', tuvan: 'y', cskh: 'y' },
    { k: 'journey', x: 'Xem lịch sử hành trình', page: 'y', letan: 'y', tuvan: 'y', cskh: 'y' },
    { k: 'kpi', x: 'Xem KPI cá nhân', page: 'y', letan: 'y', tuvan: 'y', cskh: 'y' }
  ];
  const perm = (role, key) => role === 'ql' ? 'y' : (PERMS.find(p => p.k === key) || {})[role] || 'n';
  const can = (role, key) => perm(role, key) === 'y';

  /* 21 nhóm khách cần chăm sóc tự động (trang 3, 4, 6) */
  const GROUPS = {
    g11: ['01', 'Để lại thông tin, không liên hệ được', 'Tạo tương tác'], g12: ['01', 'Đang tư vấn, khách không phản hồi', 'Khôi phục tư vấn'],
    g13: ['01', 'Đã tư vấn, chưa đặt lịch', 'Chốt lịch'], g14: ['01', 'Đã đặt lịch, chưa đến ngày hẹn', 'Nhắc lịch'],
    g15: ['01', 'Đặt lịch không đến, không liên hệ được', 'Đặt lại lịch'], g16: ['01', 'Hủy lịch, chưa đặt lại', 'Khôi phục lịch hẹn'],
    g21: ['02', 'Đã đến nhưng chưa được tư vấn đầy đủ', 'Hoàn tất tư vấn'], g22: ['02', 'Đã tư vấn, chưa quyết định', 'Thúc đẩy chốt Deal'],
    g23: ['02', 'Đã gửi báo giá, chưa mua', 'Giải đáp và tư vấn lại'], g24: ['02', 'Đã trải nghiệm, chưa mua gói', 'Chuyển đổi thành đơn hàng'],
    g25: ['02', 'Đã đến chưa mua, không liên hệ được', 'Tự động nuôi dưỡng'], g26: ['02', 'Khách muốn quay lại tư vấn', 'Tạo lịch hẹn tiếp theo'],
    g31: ['03', 'Vừa mua sản phẩm', 'Hỗ trợ sử dụng'], g32: ['03', 'Vừa mua liệu trình', 'Xác nhận quyền lợi'],
    g33: ['03', 'Đã mua nhưng chưa sử dụng', 'Kích hoạt dịch vụ'], g34: ['03', 'Đang sử dụng liệu trình', 'Nhắc lịch, theo dõi'],
    g35: ['03', 'Còn buổi nhưng lâu không đến', 'Đưa khách quay lại'], g36: ['03', 'Sắp hết liệu trình', 'Đề xuất gia hạn'],
    g37: ['03', 'Đến chu kỳ mua lại', 'Tái mua sản phẩm'], g38: ['03', 'Lâu không quay lại', 'Tái kích hoạt'],
    g39: ['03', 'Khách hàng thân thiết', 'Duy trì quan hệ']
  };

  /* ---------- Tạo kho dữ liệu ---------- */
  function createStore() {
    const S = {
      now: at(0, '10:30'),
      cfg: { noReplyH: 24, noBookD: 3, lapse: 1.5, fewLeft: 2, unusedD: 7, discTv: 10, discQl: 30, onlineOrder: true },
      cust: [], tickets: [], bookings: [], deals: [], orders: [], cares: [], handovers: [], acts: [], tasks: [], feedback: [], refs: []
    };
    const seq = { KH: 0, TK: 124, LH: 0, DL: 40, DH: 255, CS: 60, BG: 0, CV: 0, PH: 0 };
    const id = (p, w = 6) => p + String(++seq[p]).padStart(w, '0');
    const tick = () => { S.now += 60e3; return S.now; };
    const byId = (list, x) => S[list].find(o => o.id === x);
    const custOf = o => byId('cust', o.cust);
    const act = (cust, stage, by, kind, text, when) => { S.acts.push({ cust, stage, by, kind, text, when: when ?? S.now }); };

    const digits = s => String(s || '').replace(/\D/g, '');
    const findByPhone = p => { const x = digits(p); return x ? S.cust.find(c => digits(c.phone) === x) : null; };
    const priceOf = n => PRICES.find(p => p.n === n);
    const dealValue = d => Math.round(d.items.reduce((a, i) => a + i.p * i.qty, 0) * (1 - (d.disc || 0) / 100));

    /* ---------- Trạng thái suy ra ---------- */
    const openBooking = f => S.bookings.filter(b => (b.status === 'cho' || b.status === 'xacnhan') && f(b)).sort((a, b) => a.when - b.when)[0];
    const flags = t => {
      const out = [];
      if (t.stage === 'dong' || t.stage === 'daden') return out;
      if (t.tag === 'khongden') out.push(['Khách không đến', 'khan']);
      if (t.tag === 'huy') out.push(['Hủy lịch, chưa đặt lại', 's-wait']);
      const h = (S.now - t.last) / HOUR;
      if ((t.stage === 'lienhe' || t.stage === 'tuvan') && !t.tag && h >= S.cfg.noReplyH) out.push([`Không phản hồi ${Math.floor(h)} giờ`, 'khan']);
      if (t.stage === 'tuvan' && !t.tag && t.consulted && (S.now - t.consulted) / DAY >= S.cfg.noBookD) out.push([`Tư vấn ${Math.floor((S.now - t.consulted) / DAY)} ngày chưa đặt lịch`, 's-wait']);
      return out;
    };
    const isQuiet = t => (S.now - t.last) / HOUR >= S.cfg.noReplyH;
    const sinceVisit = c => c.course && c.course.last ? Math.floor((S.now - c.course.last) / DAY) : null;
    const isLapsed = c => { const d = sinceVisit(c); return d !== null && c.course.used < c.course.total && d >= c.course.cycle * S.cfg.lapse; };
    const left = c => c.course ? c.course.total - c.course.used : 0;

    /* Nhóm chăm sóc tự động hiện tại. Suy ra từ trạng thái nên khi bàn giao, kịch bản cũ tự hết hiệu lực. */
    function groupsOf(custId) {
      const out = [];
      S.tickets.filter(t => t.cust === custId).forEach(t => {
        if (t.tag === 'khongden') out.push('g15');
        else if (t.tag === 'huy') out.push('g16');
        else if (t.stage === 'lienhe' && t.tries > 0) out.push('g11');
        else if (t.stage === 'tuvan') out.push(isQuiet(t) ? 'g12' : 'g13');
        else if (t.stage === 'chotlich' || t.stage === 'xacnhan') out.push('g14');
      });
      S.handovers.filter(h => h.cust === custId && h.to === '02' && h.status === 'cho' && h.kind !== 'dexuat').forEach(() => out.push('g21'));
      S.deals.filter(d => d.cust === custId).forEach(d => {
        if (d.stage === 'tiepnhan') out.push('g21');
        else if (d.stage === 'baogia') out.push('g23');
        else if (d.stage === 'chuachot') out.push(openBooking(b => b.deal === d.id) ? 'g26' : d.trial ? 'g24' : d.tries >= 2 ? 'g25' : 'g22');
      });
      S.cares.filter(c => c.cust === custId).forEach(c => {
        if (!c.course) { out.push((S.now - c.bought) / DAY >= c.cycle - 7 ? 'g37' : 'g31'); return; }
        const k = c.course;
        if (k.used >= k.total) out.push(custOf(c).rank === 'VIP' || custOf(c).rank === 'Thân thiết' ? 'g39' : (S.now - k.last) / DAY > 60 ? 'g38' : 'g36');
        else if (isLapsed(c)) out.push('g35');
        else if (left(c) <= S.cfg.fewLeft) out.push('g36');
        else if (k.used === 0) out.push((S.now - c.bought) / DAY >= S.cfg.unusedD ? 'g33' : 'g32');
        else out.push('g34');
      });
      return [...new Set(out)];
    }

    /* Công đoạn hiện tại của khách: bộ phận nào đang chịu trách nhiệm chính */
    function stageOf(custId) {
      if (S.deals.some(d => d.cust === custId && ['tiepnhan', 'baogia', 'chuachot'].includes(d.stage)) || S.handovers.some(h => h.cust === custId && h.to === '02' && h.status === 'cho')) return '02';
      if (S.tickets.some(t => t.cust === custId && !['daden', 'dong'].includes(t.stage))) return '01';
      if (S.cares.some(c => c.cust === custId) || S.handovers.some(h => h.cust === custId && h.to === '03' && h.status === 'cho')) return '03';
      return null;
    }
    /* Doanh thu cộng theo đơn hàng, nên mỗi đơn chỉ tính một lần dù nhiều nhân viên cùng đóng góp */
    const revenue = f => S.orders.filter(f || (() => true)).reduce((a, o) => ({ value: a.value + o.value, paid: a.paid + o.paid }), { value: 0, paid: 0 });
    function contributors(order) {
      const d = order.deal && byId('deals', order.deal), t = order.ticket && byId('tickets', order.ticket), c = S.cares.find(x => x.order === order.id);
      const out = [];
      if (t && t.owner) out.push(['01', t.owner]);
      if (d) out.push(['02', d.owner]);
      if (c) out.push(['03', c.owner]);
      return out;
    }

    /* ---------- Bàn giao ---------- */
    function handover(o) {
      const h = { id: id('BG'), when: S.now, status: 'cho', toStaff: null, result: '', ...o };
      S.handovers.push(h);
      return h;
    }

    /* ---------- Công đoạn 01 ---------- */
    function newTicket({ name, phone, src, need, owner }, who) {
      must(can(who.role, 'ticket'), `Vai trò ${ROLES[who.role].name} không được tạo Ticket.`);
      must(String(name || '').trim(), 'Nhập tên khách.');
      must(digits(phone).length >= 9, 'Số điện thoại cần ít nhất 9 số.');
      tick();
      let c = findByPhone(phone);
      const existed = !!c;
      if (!c) { c = { id: id('KH', 3), name: name.trim(), phone: phone.trim(), src, rank: 'Khách mới', note: '' }; S.cust.push(c); }
      const t = { id: id('TK'), cust: c.id, src, need, owner: owner || null, stage: 'moi', created: S.now, last: S.now, tries: 0 };
      S.tickets.push(t);
      act(c.id, '01', who.name, 'he-thong', `Tạo ticket ${t.id} · nguồn ${src} · nhu cầu ${need}`);
      return { ticket: t, cust: c, existed };
    }
    function assign(tid, staff, who) {
      const t = byId('tickets', tid);
      must(who.role === 'ql' || (who.role === 'page' && staff === who.name && !t.owner), 'Chỉ Quản lý được giao ticket cho người khác.');
      tick(); t.owner = staff;
      act(t.cust, '01', who.name, 'he-thong', who.role === 'ql' ? `Giao ticket ${t.id} cho ${staff}` : `${staff} nhận ticket ${t.id}`);
    }
    function logCall(tid, result, note, who) {
      const t = byId('tickets', tid);
      must(can(who.role, 'online'), `Vai trò ${ROLES[who.role].name} không tư vấn online.`);
      must(!['daden', 'dong'].includes(t.stage), 'Ticket này đã kết thúc.');
      if (!t.owner) t.owner = who.role === 'page' ? who.name : STAFF.page[0];
      tick();
      if (result === 'nghe') {
        t.last = S.now; t.tries = 0;
        if (t.stage === 'moi' || t.stage === 'lienhe') { t.stage = 'tuvan'; t.consulted = S.now; }
        act(t.cust, '01', who.name, 'goi', `Khách nghe máy${note ? ': ' + note : ''}`);
      } else {
        t.tries++;
        if (t.stage === 'moi') t.stage = 'lienhe';
        act(t.cust, '01', who.name, 'goi', `Không nghe máy, lần ${t.tries}${note ? ': ' + note : ''}`);
      }
      S.tasks.filter(k => k.ticket === tid && !k.done).forEach(k => { k.done = S.now; });
    }
    function closeTicket(tid, reason, who) {
      const t = byId('tickets', tid);
      must(can(who.role, 'online'), `Vai trò ${ROLES[who.role].name} không được đóng ticket.`);
      must(!['daden', 'dong'].includes(t.stage), 'Ticket này đã kết thúc.');
      tick();
      S.bookings.filter(b => b.ticket === tid && ['cho', 'xacnhan'].includes(b.status)).forEach(b => { b.status = 'huy'; });
      t.stage = 'dong'; t.tag = null; t.reason = reason;
      act(t.cust, '01', who.name, 'he-thong', `Đóng ticket ${t.id}: ${reason}`);
    }

    /* Đặt hoặc đổi lịch. ref: { ticket } | { deal } | { care } */
    function book(ref, when, service, who) {
      must(can(who.role, 'booking'), `Vai trò ${ROLES[who.role].name} không được đặt lịch.`);
      must(when > S.now, 'Giờ hẹn phải sau thời điểm hiện tại.');
      const o = ref.ticket ? byId('tickets', ref.ticket) : ref.deal ? byId('deals', ref.deal) : byId('cares', ref.care);
      if (ref.ticket) must(!['daden', 'dong'].includes(o.stage), 'Ticket này đã kết thúc.');
      tick();
      const old = openBooking(b => (ref.ticket && b.ticket === ref.ticket) || (ref.deal && b.deal === ref.deal) || (ref.care && b.care === ref.care));
      let b = old;
      if (old) { old.when = when; old.service = service; old.status = 'cho'; }
      else {
        b = { id: id('LH', 4), cust: o.cust, ticket: ref.ticket, deal: ref.deal, care: ref.care, when, service, status: 'cho', by: who.name };
        S.bookings.push(b);
      }
      if (ref.ticket) { o.stage = 'chotlich'; o.tag = null; if (!o.owner && who.role === 'page') o.owner = who.name; }
      act(o.cust, ref.ticket ? '01' : ref.deal ? '02' : '03', who.name, 'lich', `${old ? 'Đổi' : 'Đặt'} lịch ${service} · ${fmtWhen(when)}`);
      return b;
    }
    function confirmBooking(bid, who) {
      const b = byId('bookings', bid);
      must(can(who.role, 'booking'), `Vai trò ${ROLES[who.role].name} không được sửa lịch.`);
      must(b.status === 'cho', 'Lịch này không ở trạng thái chờ xác nhận.');
      tick(); b.status = 'xacnhan';
      if (b.ticket) byId('tickets', b.ticket).stage = 'xacnhan';
      act(b.cust, b.ticket ? '01' : b.deal ? '02' : '03', who.name, 'lich', `Khách xác nhận lịch ${fmtWhen(b.when)}`);
    }
    function cancelBooking(bid, who) {
      const b = byId('bookings', bid);
      must(can(who.role, 'booking'), `Vai trò ${ROLES[who.role].name} không được sửa lịch.`);
      must(['cho', 'xacnhan'].includes(b.status), 'Lịch này đã kết thúc.');
      tick(); b.status = 'huy';
      if (b.ticket) { const t = byId('tickets', b.ticket); t.stage = 'tuvan'; t.tag = 'huy'; }
      act(b.cust, b.ticket ? '01' : b.deal ? '02' : '03', who.name, 'lich', `Khách hủy lịch ${fmtWhen(b.when)}`);
    }
    function noShow(bid, who) {
      const b = byId('bookings', bid);
      must(can(who.role, 'noshow') || can(who.role, 'checkin'), `Vai trò ${ROLES[who.role].name} không được đánh dấu khách không đến.`);
      must(['cho', 'xacnhan'].includes(b.status), 'Lịch này đã kết thúc.');
      must(b.when < S.now, 'Chưa tới giờ hẹn, chưa thể đánh dấu khách không đến.');
      tick(); b.status = 'khongden';
      if (b.ticket) { const t = byId('tickets', b.ticket); t.stage = 'tuvan'; t.tag = 'khongden'; }
      act(b.cust, b.ticket ? '01' : b.deal ? '02' : '03', who.name, 'lich', `Khách không đến lịch ${fmtWhen(b.when)}`);
    }

    /* ---------- Check-in: mốc bàn giao 01 → 02 ---------- */
    function checkIn(bid, who) {
      const b = byId('bookings', bid);
      must(can(who.role, 'checkin'), 'Chỉ Lễ tân hoặc Quản lý được check-in.');
      must(['cho', 'xacnhan'].includes(b.status), 'Lịch này đã kết thúc.');
      must(new Date(b.when).toDateString() === new Date(S.now).toDateString(), 'Chỉ check-in được lịch của hôm nay.');
      tick(); b.status = 'den';
      if (b.care) {
        const c = byId('cares', b.care), k = c.course;
        k.used = Math.min(k.total, k.used + 1); k.last = S.now;
        c.stage = k.used >= k.total ? 'danhgia' : 'sudung';
        act(b.cust, '03', who.name, 'lich', `Check-in, làm buổi ${k.used}/${k.total} ${k.name}`);
        return { kind: 'care' };
      }
      if (b.deal) {
        const d = byId('deals', b.deal);
        d.stage = d.items.length ? 'baogia' : 'tiepnhan';
        act(b.cust, '02', who.name, 'lich', 'Check-in, khách quay lại tư vấn');
        return { kind: 'deal' };
      }
      const t = byId('tickets', b.ticket);
      t.stage = 'daden'; t.tag = null;
      act(b.cust, '01', who.name, 'lich', `Check-in lịch ${b.service}`);
      const h = handover({ cust: b.cust, from: '01', to: '02', fromStaff: t.owner, ticket: t.id, content: `Nhu cầu: ${t.need}. Nguồn ${t.src}. ${lastNote(b.cust)}` });
      act(b.cust, '01', 'Hệ thống', 'he-thong', 'Bàn giao sang Tư vấn spa, dừng các kịch bản mời đến của công đoạn 01');
      return { kind: 'ticket', handover: h };
    }
    const lastNote = cid => { const a = S.acts.filter(x => x.cust === cid && (x.kind === 'goi' || x.kind === 'ghichu')).sort((x, y) => y.when - x.when)[0]; return a ? `Trao đổi gần nhất: ${a.text}` : ''; };

    function walkIn({ name, phone, need }, who) {
      must(can(who.role, 'checkin') || can(who.role, 'receive'), `Vai trò ${ROLES[who.role].name} không tiếp nhận khách tại spa.`);
      must(String(name || '').trim(), 'Nhập tên khách.');
      must(digits(phone).length >= 9, 'Số điện thoại cần ít nhất 9 số.');
      tick();
      let c = findByPhone(phone); const existed = !!c;
      if (!c) { c = { id: id('KH', 3), name: name.trim(), phone: phone.trim(), src: 'Trực tiếp', rank: 'Khách mới', note: '' }; S.cust.push(c); }
      act(c.id, '02', who.name, 'lich', `Khách đến trực tiếp, nhu cầu ${need}`);
      const h = handover({ cust: c.id, from: 'tt', to: '02', fromStaff: who.name, content: `Khách đến trực tiếp, không qua Telesale. Nhu cầu: ${need}.` });
      return { cust: c, handover: h, existed };
    }

    /* ---------- Tiếp nhận bàn giao ---------- */
    function accept(hid, staff, who) {
      const h = byId('handovers', hid);
      must(h.status === 'cho', 'Bàn giao này đã được xử lý.');
      must(can(who.role, h.to === '02' ? 'receive' : 'care'), `Vai trò ${ROLES[who.role].name} không được tiếp nhận bàn giao này.`);
      must(who.role === 'ql' || staff === who.name, 'Chỉ Quản lý được giao cho người khác.');
      tick(); h.status = 'nhan'; h.toStaff = staff; h.accepted = S.now;
      if (h.to === '02') {
        const d = { id: id('DL'), cust: h.cust, ticket: h.ticket || null, owner: staff, stage: 'tiepnhan', items: [], disc: 0, created: S.now, tries: 0, need: h.need || (h.ticket ? byId('tickets', h.ticket).need : ''), proposedBy: h.kind === 'dexuat' ? h.fromStaff : null };
        S.deals.push(d); h.deal = d.id; h.result = `Mở ${d.id}`;
        act(h.cust, '02', staff, 'he-thong', `Tiếp nhận bàn giao, mở deal ${d.id}`);
        return d;
      }
      const o = byId('orders', h.order), it = o.items.map(i => ({ ...i, ref: priceOf(i.n) })), co = it.find(i => i.ref && i.ref.s);
      const c = { id: id('CS'), cust: h.cust, order: o.id, owner: staff, stage: 'saumua', bought: o.when, cycle: (it[0].ref || {}).c || 45,
        course: co ? { name: co.n, used: 0, total: co.ref.s * co.qty, last: null, cycle: co.ref.c } : null, product: co ? null : it[0].n, rating: null };
      S.cares.push(c); h.care = c.id; h.result = `Mở ${c.id}`;
      act(h.cust, '03', staff, 'he-thong', `Tiếp nhận khách sau bán, mở hồ sơ chăm sóc ${c.id}`);
      return c;
    }
    function decline(hid, reason, who) {
      const h = byId('handovers', hid);
      must(h.status === 'cho', 'Bàn giao này đã được xử lý.');
      must(h.kind === 'dexuat', 'Chỉ từ chối được đề xuất Deal từ CSKH.');
      must(can(who.role, 'receive'), `Vai trò ${ROLES[who.role].name} không được xử lý đề xuất.`);
      tick(); h.status = 'tralai'; h.toStaff = who.name; h.result = reason;
      act(h.cust, '02', who.name, 'he-thong', `Trả lại đề xuất Deal cho CSKH: ${reason}`);
    }

    /* ---------- Công đoạn 02 ---------- */
    const discCap = role => role === 'ql' ? S.cfg.discQl : S.cfg.discTv;
    const liveDeal = did => { const d = byId('deals', did); must(!['chot', 'thatbai'].includes(d.stage), 'Deal này đã kết thúc.'); return d; };
    function quote(did, items, disc, who) {
      const d = liveDeal(did);
      must(can(who.role, 'quote'), `Vai trò ${ROLES[who.role].name} không được báo giá.`);
      must(items.length, 'Chọn ít nhất một sản phẩm hoặc dịch vụ.');
      must(items.every(i => i.qty >= 1), 'Số lượng phải từ 1 trở lên.');
      must(disc >= 0 && disc <= discCap(who.role), `Vai trò ${ROLES[who.role].name} chỉ được giảm tối đa ${discCap(who.role)}%.`);
      tick();
      d.items = items.map(i => ({ n: i.n, p: priceOf(i.n).p, qty: i.qty })); d.disc = disc; d.stage = 'baogia'; d.quoted = S.now;
      act(d.cust, '02', who.name, 'ghichu', `Báo giá ${d.items.map(i => i.n + (i.qty > 1 ? ` × ${i.qty}` : '')).join(', ')} · ${money(dealValue(d))}${disc ? ` (giảm ${disc}%)` : ''}`);
    }
    function win(did, paid, who) {
      const d = liveDeal(did);
      must(can(who.role, 'quote') && can(who.role, 'order'), `Vai trò ${ROLES[who.role].name} không được chốt Deal.`);
      must(d.items.length, 'Cần lập báo giá trước khi chốt Deal.');
      const value = dealValue(d);
      must(paid >= 0 && paid <= value, `Số tiền thu phải từ 0 đến ${money(value)}.`);
      tick();
      S.bookings.filter(b => b.deal === did && ['cho', 'xacnhan'].includes(b.status)).forEach(b => { b.status = 'huy'; });
      const o = { id: id('DH'), cust: d.cust, deal: d.id, ticket: d.ticket, value, paid, when: S.now, items: d.items.map(i => ({ ...i })), channel: 'spa' };
      S.orders.push(o); d.stage = 'chot'; d.order = o.id; d.closed = S.now; d.next = null;
      act(d.cust, '02', who.name, 'don', `Chốt ${d.id}, tạo đơn ${o.id} · ${money(value)}${paid < value ? `, thu trước ${money(paid)}` : ''}`);
      const h = handover({ cust: d.cust, from: '02', to: '03', fromStaff: d.owner, deal: d.id, order: o.id, content: `${o.items.map(i => i.n).join(', ')}. Đơn ${money(value)}${paid < value ? `, còn nợ ${money(value - paid)}` : ', đã thu đủ'}.` });
      act(d.cust, '02', 'Hệ thống', 'he-thong', 'Bàn giao sang CSKH, dừng các kịch bản thúc đẩy chốt Deal của công đoạn 02');
      return { order: o, handover: h };
    }
    function hold(did, reason, next, who) {
      const d = liveDeal(did);
      must(can(who.role, 'unsold'), `Vai trò ${ROLES[who.role].name} không được cập nhật Deal.`);
      tick(); d.stage = 'chuachot'; d.reason = reason; d.next = next; d.trial = reason === 'Muốn trải nghiệm thử trước';
      act(d.cust, '02', who.name, 'ghichu', `Chưa chốt: ${reason}. Liên hệ lại ${fmtWhen(next)}`);
    }
    function lose(did, reason, who) {
      const d = liveDeal(did);
      must(can(who.role, 'unsold'), `Vai trò ${ROLES[who.role].name} không được cập nhật Deal.`);
      tick(); d.stage = 'thatbai'; d.reason = reason; d.closed = S.now; d.next = null;
      S.bookings.filter(b => b.deal === did && ['cho', 'xacnhan'].includes(b.status)).forEach(b => { b.status = 'huy'; });
      act(d.cust, '02', who.name, 'ghichu', `Deal ${d.id} thất bại: ${reason}`);
    }

    /* Khách mua online: không qua công đoạn 02, chuyển thẳng CSKH (trang 11) */
    function sellOnline(tid, name, qty, paid, who) {
      const t = byId('tickets', tid);
      must(who.role === 'ql' || who.role === 'page', `Vai trò ${ROLES[who.role].name} không được tạo đơn online.`);
      must(S.cfg.onlineOrder || who.role === 'ql', 'Quyền tạo đơn online của Page / Telesale đang tắt trong Cấu hình CRM.');
      must(!['daden', 'dong'].includes(t.stage), 'Ticket này đã kết thúc.');
      must(qty >= 1, 'Số lượng phải từ 1 trở lên.');
      const p = priceOf(name), value = p.p * qty;
      must(paid >= 0 && paid <= value, `Số tiền thu phải từ 0 đến ${money(value)}.`);
      tick();
      S.bookings.filter(b => b.ticket === tid && ['cho', 'xacnhan'].includes(b.status)).forEach(b => { b.status = 'huy'; });
      if (!t.owner) t.owner = who.role === 'page' ? who.name : STAFF.page[0];
      const o = { id: id('DH'), cust: t.cust, deal: null, ticket: t.id, value, paid, when: S.now, items: [{ n: name, p: p.p, qty }], channel: 'online' };
      S.orders.push(o); t.stage = 'dong'; t.tag = null; t.reason = 'Mua online'; t.order = o.id;
      act(t.cust, '01', who.name, 'don', `Bán online ${name}${qty > 1 ? ` × ${qty}` : ''}, tạo đơn ${o.id} · ${money(value)}`);
      const h = handover({ cust: t.cust, from: '01', to: '03', fromStaff: t.owner, ticket: t.id, order: o.id, content: `Khách mua online ${name}${qty > 1 ? ` × ${qty}` : ''}, đơn ${money(value)}.` });
      return { order: o, handover: h };
    }

    /* ---------- Công đoạn 03 ---------- */
    function moveCare(cid, stage, who) {
      const c = byId('cares', cid);
      must(can(who.role, 'care'), `Vai trò ${ROLES[who.role].name} chỉ được xem hồ sơ chăm sóc.`);
      must(stage !== 'moi', 'Cột này chỉ dành cho khách chờ CSKH tiếp nhận.');
      if (c.stage === stage) return;
      tick(); c.stage = stage;
      act(c.cust, '03', who.name, 'he-thong', `Chuyển sang bước "${C_STAGES.find(x => x[0] === stage)[1]}"`);
    }
    function logCare(cid, note, who) {
      const c = byId('cares', cid);
      must(can(who.role, 'care'), `Vai trò ${ROLES[who.role].name} chỉ được xem hồ sơ chăm sóc.`);
      must(String(note || '').trim(), 'Nhập nội dung chăm sóc.');
      tick(); act(c.cust, '03', who.name, 'goi', note.trim());
      S.tasks.filter(k => k.care === cid && !k.done).forEach(k => { k.done = S.now; });
    }
    function rate(cid, stars, text, who) {
      const c = byId('cares', cid);
      must(can(who.role, 'care'), `Vai trò ${ROLES[who.role].name} chỉ được xem hồ sơ chăm sóc.`);
      tick(); c.rating = stars; c.stage = 'nhucau';
      act(c.cust, '03', who.name, 'ghichu', `Khách đánh giá ${stars} sao${text ? ': ' + text : ''}`);
      const f = { id: id('PH', 4), cust: c.cust, care: cid, when: S.now, stars, text: text || '', status: stars <= 3 ? 'mo' : 'xong', owner: c.owner, result: stars <= 3 ? '' : 'Khách hài lòng' };
      S.feedback.push(f);
      return f;
    }
    function resolveFeedback(fid, result, who) {
      const f = byId('feedback', fid);
      must(can(who.role, 'care'), `Vai trò ${ROLES[who.role].name} không xử lý phản hồi.`);
      must(String(result || '').trim(), 'Nhập cách đã xử lý.');
      tick(); f.status = 'xong'; f.result = result.trim();
      act(f.cust, '03', who.name, 'ghichu', `Xử lý phản hồi: ${f.result}`);
    }
    /* Nhu cầu mới: chuyển về Page/Telesale (ticket mới) hoặc đề xuất Deal cho Tư vấn spa */
    function newNeed(custId, target, need, who) {
      must(can(who.role, 'rebuy'), `Vai trò ${ROLES[who.role].name} không tạo được cơ hội tái mua.`);
      must(String(need || '').trim(), 'Nhập nhu cầu của khách.');
      const c = byId('cust', custId);
      must(!S.handovers.some(h => h.cust === custId && h.to === '02' && h.status === 'cho'), 'Khách này đang có đề xuất chờ Tư vấn spa tiếp nhận.');
      if (target === 'page') {
        const r = newTicket({ name: c.name, phone: c.phone, src: 'Tái mua', need, owner: null }, { ...who, role: 'ql' });
        return { kind: 'ticket', ticket: r.ticket };
      }
      tick();
      const care = S.cares.filter(x => x.cust === custId).pop();
      if (care) care.stage = 'nhucau';
      const h = handover({ cust: custId, from: '03', to: '02', kind: 'dexuat', fromStaff: who.name, need, content: `Đề xuất Deal: ${need}.` });
      act(custId, '03', who.name, 'he-thong', `Đề xuất Deal cho Tư vấn spa: ${need}`);
      return { kind: 'dexuat', handover: h };
    }

    const doneTask = (kid, who) => { const k = byId('tasks', kid); tick(); k.done = S.now; act(k.cust, k.stage, who.name, 'ghichu', `Xong việc: ${k.what}`); };

    /* ---------- Định dạng ---------- */
    const p2 = n => String(n).padStart(2, '0');
    const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const dayDiff = ms => { const a = new Date(ms), b = new Date(S.now); return Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / DAY); };
    const fmtTime = ms => { const d = new Date(ms); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
    const fmtDate = ms => { const d = new Date(ms); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}`; };
    const fmtDay = ms => { const k = dayDiff(ms); return k === 0 ? 'Hôm nay' : k === 1 ? 'Ngày mai' : k === -1 ? 'Hôm qua' : `${WD[new Date(ms).getDay()]} ${fmtDate(ms)}`; };
    function fmtWhen(ms) { return `${fmtTime(ms)} ${fmtDay(ms).replace(/^[A-ZĐ]/, x => x.toLowerCase())}`; }
    function money(n) { return Math.round(n).toLocaleString('en-US') + 'đ'; }
    const today = () => { const d = new Date(S.now); return `${WD[d.getDay()]}, ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; };

    /* ---------- Dữ liệu mẫu ---------- */
    (function seed() {
      const C = (name, tail, src, rank = 'Khách mới', note = '') => { const c = { id: id('KH', 3), name, phone: `0900 000 ${tail}`, src, rank, note }; S.cust.push(c); return c.id; };
      const T = (cust, src, need, owner, stage, created, o = {}) => { const t = { id: id('TK'), cust, src, need, owner, stage, created, last: created, tries: 0, ...o }; S.tickets.push(t); act(cust, '01', 'Hệ thống', 'he-thong', `Tạo ticket ${t.id} · nguồn ${src} · nhu cầu ${need}`, created); return t.id; };
      const B = (o, when, service, status, by) => { const b = { id: id('LH', 4), when, service, status, by, ...o }; S.bookings.push(b); return b.id; };
      const item = (n, qty = 1) => ({ n, p: priceOf(n).p, qty });
      const Dl = (cust, ticket, owner, stage, created, items = [], o = {}) => { const d = { id: id('DL'), cust, ticket, owner, stage, created, items: items.map(i => item(i)), disc: 0, tries: 0, need: ticket ? byId('tickets', ticket).need : '', ...o }; S.deals.push(d); return d; };
      const O = (cust, deal, ticket, when, items, paid, o = {}) => { const its = items.map(i => item(i)), value = its.reduce((a, i) => a + i.p * i.qty, 0); const x = { id: id('DH'), cust, deal, ticket, when, items: its, value, paid: paid ?? value, channel: 'spa', ...o }; S.orders.push(x); if (deal) byId('deals', deal).order = x.id; return x.id; };
      const Ca = (cust, order, owner, stage, bought, o = {}) => { const c = { id: id('CS'), cust, order, owner, stage, bought, cycle: 45, course: null, product: null, rating: null, ...o }; S.cares.push(c); return c.id; };
      const Hd = o => { const h = { id: id('BG'), status: 'nhan', result: '', ...o }; S.handovers.push(h); return h; };
      const Tk = (cust, stage, owner, due, what, o = {}) => S.tasks.push({ id: id('CV', 4), cust, stage, owner, due, what, done: null, ...o });
      const a = (cust, stage, by, kind, text, when) => act(cust, stage, by, kind, text, when);

      /* Ví dụ trang 7 của tài liệu: đi đủ 3 công đoạn */
      const ha = C('Nguyễn Thu Hà', '125', 'Facebook', 'Thân thiết', 'Da nhạy cảm, thích khung giờ sáng');
      const tHa = T(ha, 'Facebook', 'Chăm sóc da', 'Mai Anh', 'daden', at(-52, '09:10'), { consulted: at(-52, '09:30') });
      B({ cust: ha, ticket: tHa }, at(-50, '10:00'), 'Soi da, tư vấn chăm sóc da', 'den', 'Mai Anh');
      const dHa = Dl(ha, tHa, 'Thu Trang', 'chot', at(-50, '10:05'), ['Gói chăm sóc da 10 buổi']);
      const oHa = O(ha, dHa.id, tHa, at(-50, '10:55'), ['Gói chăm sóc da 10 buổi']);
      const cHa = Ca(ha, oHa, 'Ngọc Anh', 'sudung', at(-50, '10:55'), { course: { name: 'Gói chăm sóc da 10 buổi', used: 3, total: 10, last: at(-11, '10:00'), cycle: 14 } });
      Hd({ cust: ha, from: '01', to: '02', fromStaff: 'Mai Anh', toStaff: 'Thu Trang', when: at(-50, '10:00'), accepted: at(-50, '10:05'), ticket: tHa, deal: dHa.id, content: 'Nhu cầu: Chăm sóc da. Nguồn Facebook Ads.', result: `Mở ${dHa.id}` });
      Hd({ cust: ha, from: '02', to: '03', fromStaff: 'Thu Trang', toStaff: 'Ngọc Anh', when: at(-50, '10:55'), accepted: at(-50, '14:00'), deal: dHa.id, order: oHa, care: cHa, content: 'Gói chăm sóc da 10 buổi. Đơn 12,000,000đ, đã thu đủ.', result: `Mở ${cHa}` });
      a(ha, '01', 'Mai Anh', 'goi', 'Khách nghe máy: da khô, muốn chăm sóc định kỳ', at(-52, '09:30'));
      a(ha, '01', 'Khánh Linh', 'lich', 'Check-in lịch Soi da, tư vấn chăm sóc da', at(-50, '10:00'));
      a(ha, '02', 'Thu Trang', 'don', `Chốt ${dHa.id}, tạo đơn ${oHa} · 12,000,000đ`, at(-50, '10:55'));
      a(ha, '03', 'Ngọc Anh', 'goi', 'Hỏi thăm sau buổi 3, da mềm hơn, khách hài lòng', at(-10, '09:20'));
      Tk(ha, '03', 'Ngọc Anh', at(0, '16:00'), 'Nhắc lịch buổi thứ 4', { care: cHa });

      /* Công đoạn 01 */
      const oanh = C('Trần Kim Oanh', '126', 'Facebook'); T(oanh, 'Facebook', 'Trị mụn', null, 'moi', at(0, '09:40'));
      const thao = C('Lê Phương Thảo', '127', 'TikTok'); T(thao, 'TikTok', 'Triệt lông', 'Mai Anh', 'moi', at(0, '10:05'));
      const nhung = C('Phạm Hồng Nhung', '128', 'Zalo'); const tNhung = T(nhung, 'Zalo', 'Trị nám', 'Mai Anh', 'lienhe', at(-1, '08:15'), { tries: 2 });
      a(nhung, '01', 'Mai Anh', 'goi', 'Không nghe máy, lần 2', at(-1, '17:30')); Tk(nhung, '01', 'Mai Anh', at(0, '09:00'), 'Gọi lại lần 3', { ticket: tNhung });
      const duong = C('Đặng Thùy Dương', '129', 'Website'); T(duong, 'Website', 'Giảm mỡ bụng', 'Ngọc Lan', 'lienhe', at(0, '08:20'), { tries: 1 });
      const chau = C('Vũ Minh Châu', '130', 'Facebook'); const tChau = T(chau, 'Facebook', 'Trị mụn', 'Mai Anh', 'tuvan', at(-2, '14:00'), { last: at(-1, '04:30'), consulted: at(-2, '15:00') });
      a(chau, '01', 'Mai Anh', 'tin', 'Đã gửi bảng giá trị mụn, khách xem chưa trả lời', at(-1, '04:30')); Tk(chau, '01', 'Mai Anh', at(0, '11:00'), 'Nhắn lại sau khi gửi bảng giá', { ticket: tChau });
      const ngoc = C('Hoàng Bích Ngọc', '131', 'Zalo'); T(ngoc, 'Zalo', 'Chăm sóc da', 'Mai Anh', 'tuvan', at(-5, '09:00'), { last: at(0, '08:50'), consulted: at(-4, '09:30') });
      a(ngoc, '01', 'Mai Anh', 'goi', 'Khách nghe máy: thích gói 10 buổi, chưa sắp xếp được ngày', at(0, '08:50'));
      const tam = C('Ngô Thanh Tâm', '132', 'TikTok'); const tTam = T(tam, 'TikTok', 'Triệt lông', 'Ngọc Lan', 'tuvan', at(-6, '10:00'), { last: at(-3, '10:00'), consulted: at(-5, '10:00'), tag: 'khongden' });
      B({ cust: tam, ticket: tTam }, at(-1, '15:00'), 'Tư vấn triệt lông', 'khongden', 'Ngọc Lan'); a(tam, '01', 'Khánh Linh', 'lich', 'Khách không đến lịch 15:00', at(-1, '15:45'));
      const hang = C('Kiều Thanh Hằng', '133', 'Facebook'); const tHang = T(hang, 'Facebook', 'Trị nám', 'Mai Anh', 'tuvan', at(-7, '10:00'), { last: at(-1, '09:00'), consulted: at(-6, '10:00'), tag: 'huy' });
      B({ cust: hang, ticket: tHang }, at(0, '14:00'), 'Tư vấn trị nám', 'huy', 'Mai Anh'); a(hang, '01', 'Mai Anh', 'lich', 'Khách hủy lịch, bận công tác', at(-1, '09:00'));
      const mai = C('Bùi Thị Mai', '134', 'Hotline'); const tMai = T(mai, 'Hotline', 'Massage body', 'Mai Anh', 'chotlich', at(-1, '10:00'), { consulted: at(-1, '10:10') });
      B({ cust: mai, ticket: tMai }, at(1, '14:00'), 'Tư vấn massage body', 'cho', 'Mai Anh');
      const quynh = C('Đỗ Quỳnh Anh', '135', 'Shopee'); const tQ = T(quynh, 'Shopee', 'Chăm sóc da', 'Ngọc Lan', 'chotlich', at(-2, '16:00'), { consulted: at(-1, '11:00') });
      B({ cust: quynh, ticket: tQ }, at(2, '10:00'), 'Soi da miễn phí', 'cho', 'Ngọc Lan');
      const yen = C('Phan Thị Yến', '136', 'Facebook'); const tYen = T(yen, 'Facebook', 'Trị nám', 'Mai Anh', 'xacnhan', at(-3, '09:00'), { consulted: at(-3, '09:20') });
      B({ cust: yen, ticket: tYen }, at(0, '11:00'), 'Soi da, tư vấn trị nám', 'xacnhan', 'Mai Anh'); a(yen, '01', 'Mai Anh', 'goi', 'Khách nghe máy: nám hai bên má, từng điều trị nơi khác', at(-3, '09:20'));
      const hyen = C('Trịnh Hải Yến', '137', 'Giới thiệu'); const tHy = T(hyen, 'Giới thiệu', 'Gội đầu dưỡng sinh', 'Ngọc Lan', 'xacnhan', at(-1, '13:00'), { consulted: at(-1, '13:20') });
      B({ cust: hyen, ticket: tHy }, at(0, '15:30'), 'Trải nghiệm gội đầu dưỡng sinh', 'xacnhan', 'Ngọc Lan');
      const ngan = C('Đào Thị Ngân', '138', 'Website'); const tNg = T(ngan, 'Website', 'Trị mụn', 'Ngọc Lan', 'xacnhan', at(-4, '09:00'), { consulted: at(-4, '10:00') });
      B({ cust: ngan, ticket: tNg }, at(0, '09:00'), 'Soi da, tư vấn trị mụn', 'xacnhan', 'Ngọc Lan');
      const be = C('Châu Ngọc Diễm', '139', 'Website'); T(be, 'Website', 'Trị mụn', 'Ngọc Lan', 'dong', at(-3, '11:00'), { reason: 'Sai số điện thoại' });

      /* Công đoạn 02 */
      const hanh = C('Cao Thị Hạnh', '140', 'Facebook'); const tHanh = T(hanh, 'Facebook', 'Trị nám', 'Mai Anh', 'daden', at(-4, '09:00'), { consulted: at(-4, '09:30') });
      B({ cust: hanh, ticket: tHanh }, at(0, '10:00'), 'Soi da, tư vấn trị nám', 'den', 'Mai Anh'); a(hanh, '01', 'Mai Anh', 'goi', 'Khách nghe máy: quan tâm Laser, hỏi có đau không', at(-4, '09:30'));
      a(hanh, '01', 'Khánh Linh', 'lich', 'Check-in lịch Soi da, tư vấn trị nám', at(0, '10:08'));
      Hd({ cust: hanh, from: '01', to: '02', fromStaff: 'Mai Anh', toStaff: null, when: at(0, '10:08'), status: 'cho', ticket: tHanh, content: 'Nhu cầu: Trị nám. Nguồn Facebook. Trao đổi gần nhất: quan tâm Laser, hỏi có đau không.' });
      const linh = C('Lương Mỹ Linh', '141', 'Trực tiếp'); const dLinh = Dl(linh, null, 'Thu Trang', 'baogia', at(-1, '16:00'), ['Triệt lông body bảo hành 2 năm'], { need: 'Triệt lông', quoted: at(-1, '16:40') });
      Hd({ cust: linh, from: 'tt', to: '02', fromStaff: 'Khánh Linh', toStaff: 'Thu Trang', when: at(-1, '15:55'), accepted: at(-1, '16:00'), deal: dLinh.id, content: 'Khách đến trực tiếp, không qua Telesale. Nhu cầu: Triệt lông.', result: `Mở ${dLinh.id}` });
      a(linh, '02', 'Thu Trang', 'ghichu', 'Báo giá Triệt lông body bảo hành 2 năm · 8,400,000đ', at(-1, '16:40'));
      const van = C('Dương Khánh Vân', '142', 'Website'); const tVan = T(van, 'Website', 'Chăm sóc da', 'Ngọc Lan', 'daden', at(-5, '10:00')); const dVan = Dl(van, tVan, 'Minh Hà', 'tiepnhan', at(0, '09:35'));
      Hd({ cust: van, from: '01', to: '02', fromStaff: 'Ngọc Lan', toStaff: 'Minh Hà', when: at(0, '09:30'), accepted: at(0, '09:35'), ticket: tVan, deal: dVan.id, content: 'Nhu cầu: Chăm sóc da. Nguồn Website.', result: `Mở ${dVan.id}` });
      const huyen = C('Tạ Thu Huyền', '143', 'Zalo'); const tHuy = T(huyen, 'Zalo', 'Trị nám', 'Ngọc Lan', 'daden', at(-9, '10:00')); const dHuy = Dl(huyen, tHuy, 'Thu Trang', 'chuachot', at(-3, '14:00'), ['Trị nám Laser 10 buổi'], { reason: 'Cần hỏi ý gia đình', next: at(0, '14:00'), quoted: at(-3, '14:30') });
      Hd({ cust: huyen, from: '01', to: '02', fromStaff: 'Ngọc Lan', toStaff: 'Thu Trang', when: at(-3, '13:55'), accepted: at(-3, '14:00'), ticket: tHuy, deal: dHuy.id, content: 'Nhu cầu: Trị nám. Nguồn Zalo.', result: `Mở ${dHuy.id}` });
      a(huyen, '02', 'Thu Trang', 'ghichu', 'Chưa chốt: Cần hỏi ý gia đình', at(-3, '15:00')); Tk(huyen, '02', 'Thu Trang', at(0, '14:00'), 'Gọi hỏi quyết định gói trị nám', { deal: dHuy.id });
      const lan = C('Mai Thị Lan', '144', 'TikTok'); const tLan = T(lan, 'TikTok', 'Triệt lông', 'Mai Anh', 'daden', at(-8, '10:00')); Dl(lan, tLan, 'Minh Hà', 'thatbai', at(-4, '10:00'), ['Triệt lông body bảo hành 2 năm'], { reason: 'Giá cao hơn dự kiến', closed: at(-4, '11:00') });

      /* Công đoạn 03 */
      const bngoc = C('Nguyễn Bảo Ngọc', '145', 'Facebook'); const tBn = T(bngoc, 'Facebook', 'Massage body', 'Ngọc Lan', 'daden', at(-3, '09:00')); const dBn = Dl(bngoc, tBn, 'Minh Hà', 'chot', at(0, '08:45'), ['Massage body 10 buổi'], { closed: at(0, '09:20') });
      const oBn = O(bngoc, dBn.id, tBn, at(0, '09:20'), ['Massage body 10 buổi'], 2500000);
      Hd({ cust: bngoc, from: '02', to: '03', fromStaff: 'Minh Hà', toStaff: null, status: 'cho', when: at(0, '09:20'), deal: dBn.id, order: oBn, content: 'Massage body 10 buổi. Đơn 4,500,000đ, còn nợ 2,000,000đ.' });
      const hoa = C('Đinh Thị Hoa', '146', 'App'); const tHoa = T(hoa, 'App', 'Mua Serum', 'Ngọc Lan', 'dong', at(-2, '20:00'), { reason: 'Mua online' });
      const oHoa = O(hoa, null, tHoa, at(-2, '20:15'), ['Serum dưỡng ẩm'], undefined, { channel: 'online' }); byId('tickets', tHoa).order = oHoa;
      const cHoa = Ca(hoa, oHoa, 'Bảo Vy', 'saumua', at(-2, '20:15'), { product: 'Serum dưỡng ẩm' });
      Hd({ cust: hoa, from: '01', to: '03', fromStaff: 'Ngọc Lan', toStaff: 'Bảo Vy', when: at(-2, '20:15'), accepted: at(-1, '08:30'), ticket: tHoa, order: oHoa, care: cHoa, content: 'Khách mua online Serum dưỡng ẩm, đơn 650,000đ.', result: `Mở ${cHoa}` });
      Tk(hoa, '03', 'Bảo Vy', at(0, '15:00'), 'Hướng dẫn dùng serum lần đầu', { care: cHoa });
      const old = (name, tail, src, rank, need, tele, tv, ck, days, pack, used, lastD, stage, o = {}) => {
        const c = C(name, tail, src, rank, o.note || ''), p = priceOf(pack), t = tele ? T(c, src, need, tele, 'daden', at(-days - 2, '10:00')) : null;
        const d = Dl(c, t, tv, 'chot', at(-days, '10:00'), [pack], { need, closed: at(-days, '11:00') }), od = O(c, d.id, t, at(-days, '11:00'), [pack]);
        const ca = Ca(c, od, ck, stage, at(-days, '11:00'), { course: { name: pack, used, total: p.s, last: at(-lastD, '10:00'), cycle: p.c }, rating: o.rating || null });
        if (tele) Hd({ cust: c, from: '01', to: '02', fromStaff: tele, toStaff: tv, when: at(-days, '09:55'), accepted: at(-days, '10:00'), ticket: t, deal: d.id, content: `Nhu cầu: ${need}. Nguồn ${src}.`, result: `Mở ${d.id}` });
        Hd({ cust: c, from: '02', to: '03', fromStaff: tv, toStaff: ck, when: at(-days, '11:00'), accepted: at(-days, '14:00'), deal: d.id, order: od, care: ca, content: `${pack}. Đơn ${money(p.p)}, đã thu đủ.`, result: `Mở ${ca}` });
        a(c, '02', tv, 'don', `Chốt ${d.id}, tạo đơn ${od} · ${money(p.p)}`, at(-days, '11:00'));
        return { c, ca };
      };
      const truc = old('Lý Thanh Trúc', '147', 'Giới thiệu', 'Thân thiết', 'Trị mụn', 'Mai Anh', 'Thu Trang', 'Ngọc Anh', 40, 'Trị mụn chuyên sâu 6 buổi', 5, 6, 'sudung');
      a(truc.c, '03', 'Ngọc Anh', 'goi', 'Mụn giảm rõ, khách hỏi gói dưỡng sau trị mụn', at(-5, '10:00'));
      const chi = old('Hồ Kim Chi', '148', 'Facebook', 'Khách mới', 'Trị mụn', 'Mai Anh', 'Minh Hà', 'Bảo Vy', 45, 'Trị mụn chuyên sâu 6 buổi', 6, 1, 'danhgia');
      Tk(chi.c, '03', 'Bảo Vy', at(0, '10:00'), 'Xin đánh giá sau buổi cuối', { care: chi.ca });
      const han = old('Võ Ngọc Hân', '149', 'Zalo', 'Khách mới', 'Massage body', 'Ngọc Lan', 'Thu Trang', 'Ngọc Anh', 75, 'Massage body 10 buổi', 2, 47, 'sudung');
      Tk(han.c, '03', 'Ngọc Anh', at(-1, '16:00'), 'Gọi hỏi thăm, khách còn 8 buổi', { care: han.ca });
      const duyen = old('Trương Mỹ Duyên', '150', 'Facebook', 'VIP', 'Gội đầu dưỡng sinh', null, 'Thu Trang', 'Ngọc Anh', 150, 'Gội đầu dưỡng sinh 20 buổi', 20, 4, 'nhucau', { rating: 5, note: 'Thích trà gừng sau buổi làm' });
      S.feedback.push({ id: id('PH', 4), cust: duyen.c, care: duyen.ca, when: at(-4, '11:00'), stars: 5, text: 'Các bạn làm rất nhẹ nhàng', status: 'xong', owner: 'Ngọc Anh', result: 'Khách hài lòng' });
      S.feedback.push({ id: id('PH', 4), cust: han.c, care: han.ca, when: at(-46, '18:00'), stars: 2, text: 'Phòng hơi lạnh, phải chờ 20 phút', status: 'mo', owner: 'Ngọc Anh', result: '' });
      S.refs.push({ by: duyen.c, cust: hyen, ticket: tHy });
      S.refs.push({ by: ha, cust: truc.c, ticket: S.tickets.find(t => t.cust === truc.c).id });

      /* Đánh số lại theo thứ tự thời gian, giữ đúng TK000125 và DH000256 của ví dụ trong tài liệu */
      const map = {};
      [['tickets', 'TK', 'created', tHa, 125], ['deals', 'DL', 'created', dHa.id, 41], ['orders', 'DH', 'when', oHa, 256], ['cares', 'CS', 'bought', cHa, 61], ['handovers', 'BG', 'when', S.handovers[0].id, 101]].forEach(([k, p, by, anchor, no]) => {
        S[k].sort((x, y) => x[by] - y[by]);
        const base = no - S[k].findIndex(o => o.id === anchor);
        S[k].forEach((o, i) => { map[o.id] = p + String(base + i).padStart(6, '0'); });
        seq[p] = base + S[k].length - 1;
      });
      ['tickets', 'bookings', 'deals', 'orders', 'cares', 'handovers', 'acts', 'tasks', 'feedback', 'refs'].forEach(k => { S[k] = JSON.parse(JSON.stringify(S[k]).replace(/\b(TK|DL|DH|CS|BG)\d{6}\b/g, x => map[x] || x)); });
    })();

    return {
      S, byId, custOf, flags, groupsOf, stageOf, sinceVisit, isLapsed, left, revenue, contributors, openBooking, dealValue, findByPhone, discCap,
      newTicket, assign, logCall, closeTicket, book, confirmBooking, cancelBooking, noShow, checkIn, walkIn, accept, decline,
      quote, win, hold, lose, sellOnline, moveCare, logCare, rate, resolveFeedback, newNeed, doneTask,
      fmtTime, fmtDate, fmtDay, fmtWhen, money, today, dayDiff, at
    };
  }

  g.CRM = { createStore, CrmError, T_STAGES, D_STAGES, C_STAGES, SOURCES, CLOSE_REASONS, HOLD_REASONS, LOSE_REASONS, PRICES, STAFF, ROLES, PERMS, GROUPS, perm, can, DAY, HOUR };
})(typeof window !== 'undefined' ? window : globalThis);
