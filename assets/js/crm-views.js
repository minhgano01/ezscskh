/* CRM 3 công đoạn (V3) – menu theo trang 12 của tài liệu và phần vẽ từng màn hình.
   Mỗi hàm vẽ nhận ctx = { m: kho dữ liệu, role, who, ui } và trả về HTML. Nút bấm dùng data-act, xử lý ở crm-actions.js. */
(function (g) {
  const X = g.CRM, { T_STAGES, D_STAGES, C_STAGES, GROUPS, PERMS, ROLES, STAFF, perm, can, DAY } = X;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => String(n).split(' ').filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
  const num = v => String(v).replace('.', ',');

  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6',
    board: 'M4 3h4v18H4zM10 3h4v12h-4zM16 3h4v8h-4z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    calx: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM10 14l4 4M14 14l-4 4',
    swap: 'M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
    pause: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM10 9v6M14 9v6',
    check: 'M20 6L9 17l-5-5',
    bag: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
    chart: 'M3 3v18h18M7 16v-5M12 16V8M17 16v-9',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    lock: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    wallet: 'M20 7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16V7M16 14h.01',
    book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM20 17v5H6.5A2.5 2.5 0 0 1 4 19.5',
    building: 'M4 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M16 9h3a1 1 0 0 1 1 1v12M2 22h20M8 6h4M8 10h4M8 14h4',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    pin: 'M12 17v5M8 3h8l-1 7 3 4H6l3-4z', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M5 12l7 7 7-7',
    left: 'M19 12H5M12 19l-7-7 7-7', right: 'M5 12h14M12 5l7 7-7 7', plus: 'M12 5v14M5 12h14', x: 'M18 6L6 18M6 6l12 12', dots: 'M5 12h.01M12 12h.01M19 12h.01'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.file}"/></svg>`;

  /* ---------- Menu (trang 12). dot = đợt làm; acc hoặc perm = quyền vào màn hình ---------- */
  const A = (page, letan, tuvan, cskh) => ({ ql: 'y', page, letan, tuvan, cskh });
  const STAGES = {
    '01': { id: 's01', no: '01', name: 'Page / Telesale', goal: 'Đưa khách đến spa', obj: 'Ticket', i: 'phone' },
    '02': { id: 's02', no: '02', name: 'Tư vấn & Bán hàng', goal: 'Chốt gói, tạo đơn hàng', obj: 'Deal', i: 'bag' },
    '03': { id: 's03', no: '03', name: 'Chăm sóc sau bán', goal: 'Giữ khách, bán lại', obj: 'Hồ sơ chăm sóc', i: 'heart' }
  };
  const GROUP = {
    s01: { ...STAGES['01'], kids: ['hoi-thoai', 'tiem-nang', 'ticket', 'lien-he', 'dat-lich', 'khong-den', 'ban-giao-1'] },
    s02: { ...STAGES['02'], kids: ['cho-tu-van', 'deal', 'bao-gia', 'chua-chot', 'thanh-cong', 'ban-giao-2'] },
    s03: { ...STAGES['03'], kids: ['can-cham-soc', 'lieu-trinh', 'lich-cham-soc', 'phan-hoi', 'tai-mua', 'lau-khong', 'gioi-thieu'] },
    ai: { id: 'ai', name: 'AI & Tự động hóa', goal: 'Dùng chung cho cả 3 công đoạn', short: 'Chung 3 công đoạn', i: 'zap', kids: ['nhom-khach', 'kich-ban', 'mau-noi-dung', 'de-xuat-ai', 'nhat-ky'] },
    bc: { id: 'bc', name: 'Báo cáo & Thống kê', goal: 'Theo dõi khách qua cả 3 công đoạn', short: 'Phễu, KPI, doanh thu', i: 'chart', kids: ['pheu', 'hq-page', 'hq-tuvan', 'hq-cskh', 'hq-nguon', 'hq-phoihop', 'hq-auto', 'doanh-thu'] }
  };
  const ITEM = {
    'tong-quan': { name: 'Tổng quan CRM', i: 'home', dot: 1, acc: A('y', 'y', 'y', 'y'), sub: 'Việc cần làm, phễu' },
    'hoi-thoai': { name: 'Hội thoại đa kênh', i: 'msg', dot: 2, perm: 'conv' },
    'tiem-nang': { name: 'Khách hàng tiềm năng', i: 'users', dot: 1, acc: A('y', 'v', 'v', 'v') },
    ticket: { name: 'Ticket của tôi', i: 'board', dot: 1, perm: 'online' },
    'lien-he': { name: 'Chăm sóc & Liên hệ', i: 'phone', dot: 1, perm: 'online' },
    'dat-lich': { name: 'Quản lý đặt lịch', i: 'calendar', dot: 1, perm: 'booking' },
    'khong-den': { name: 'Khách không đến', i: 'calx', dot: 1, perm: 'noshow' },
    'ban-giao-1': { name: 'Bàn giao khách hàng', i: 'swap', dot: 1, acc: A('v', 'v', 'v', 'n') },
    'cho-tu-van': { name: 'Khách chờ tư vấn', i: 'clock', dot: 1, perm: 'receive' },
    deal: { name: 'Deal của tôi', i: 'board', dot: 1, acc: A('n', 'n', 'y', 'n') },
    'bao-gia': { name: 'Báo giá & Phương án dịch vụ', i: 'file', dot: 1, perm: 'quote' },
    'chua-chot': { name: 'Khách chưa chốt', i: 'pause', dot: 1, acc: A('n', 'n', 'y', 'n') },
    'thanh-cong': { name: 'Deal thành công', i: 'check', dot: 1, acc: A('v', 'n', 'v', 'v') },
    'ban-giao-2': { name: 'Bàn giao sau bán', i: 'swap', dot: 1, acc: A('n', 'n', 'v', 'y') },
    'can-cham-soc': { name: 'Khách hàng cần chăm sóc', i: 'heart', dot: 1, perm: 'care' },
    'lieu-trinh': { name: 'Theo dõi liệu trình', i: 'grid', dot: 1, perm: 'course' },
    'lich-cham-soc': { name: 'Lịch chăm sóc', i: 'calendar', dot: 1, perm: 'care' },
    'phan-hoi': { name: 'Phản hồi & Khiếu nại', i: 'alert', dot: 1, perm: 'care' },
    'tai-mua': { name: 'Khách cần tái mua', i: 'repeat', dot: 1, perm: 'rebuy' },
    'lau-khong': { name: 'Khách lâu không quay lại', i: 'moon', dot: 1, perm: 'care' },
    'gioi-thieu': { name: 'Khách hàng đã giới thiệu', i: 'userplus', dot: 1, perm: 'care' },
    'nhom-khach': { name: 'Nhóm khách cần chăm sóc', i: 'users', dot: 2, acc: A('v', 'n', 'v', 'v') },
    'kich-ban': { name: 'Kịch bản tự động', i: 'zap', dot: 2, acc: A('v', 'n', 'v', 'v') },
    'mau-noi-dung': { name: 'Mẫu nội dung chăm sóc', i: 'file', dot: 2, acc: A('v', 'n', 'v', 'v') },
    'de-xuat-ai': { name: 'Đề xuất AI', i: 'zap', dot: 2, acc: A('v', 'n', 'v', 'v') },
    'nhat-ky': { name: 'Nhật ký thực thi', i: 'clock', dot: 2, acc: A('v', 'n', 'v', 'v') },
    pheu: { name: 'Phễu chuyển đổi tổng thể', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'n') },
    'hq-page': { name: 'Hiệu quả Page / Telesale', i: 'chart', dot: 3, acc: A('v', 'n', 'n', 'n') },
    'hq-tuvan': { name: 'Hiệu quả tư vấn & Deal', i: 'chart', dot: 3, acc: A('n', 'n', 'v', 'n') },
    'hq-cskh': { name: 'Hiệu quả CSKH', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'v') },
    'hq-nguon': { name: 'Hiệu quả nguồn khách', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'n') },
    'hq-phoihop': { name: 'Hiệu quả phối hợp nhân viên', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'n') },
    'hq-auto': { name: 'Hiệu quả Automation', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'n') },
    'doanh-thu': { name: 'Doanh thu & Tái mua', i: 'chart', dot: 3, acc: A('n', 'n', 'n', 'n') },
    'cau-hinh': { name: 'Cấu hình CRM', i: 'sliders', dot: 1, acc: A('n', 'n', 'n', 'n'), sub: 'Quyền, mốc thời gian' }
  };
  Object.entries(GROUP).forEach(([gid, x]) => x.kids.forEach(k => { ITEM[k].g = gid; }));
  const access = (id, role) => { const x = ITEM[id]; const v = x.acc ? x.acc[role] : perm(role, x.perm); return v === 'y' || v === 'v' ? v : 'n'; };

  /* Phần mô tả cho các màn hình thuộc đợt 2 và 3 */
  const PLAN = {
    'hoi-thoai': ['Tiếp nhận và trả lời tin nhắn từ mọi kênh ở một chỗ.', ['Gộp tin từ Facebook, Zalo, TikTok, Website, App, Shopee và Hotline', 'Chia hội thoại mới cho nhân viên Page / Telesale', 'Tạo ticket ngay từ hội thoại, tự nhận ra khách cũ theo số điện thoại', 'Lưu lại để Tư vấn spa đọc trước khi gặp khách']],
    'kich-ban': ['Mỗi nhóm khách có một kịch bản, chạy theo điều kiện và tự dừng khi khách sang công đoạn khác.', ['Đủ 21 nhóm khách trong tài liệu. V2 đang có 22 kịch bản, phủ 7 nhóm', 'Bật, tắt, chỉnh mốc thời gian như V2', 'Chặn trùng: một khách chỉ nhận tin của công đoạn đang phụ trách']],
    'mau-noi-dung': ['Kho tin nhắn mẫu cho từng nhóm khách.', ['Mẫu theo công đoạn và theo mục tiêu chăm sóc', 'Tự điền tên khách, dịch vụ, giờ hẹn, số buổi còn lại', 'Xem trước theo từng kênh gửi']],
    'de-xuat-ai': ['AI đọc hồ sơ khách rồi gợi ý. Nhân viên duyệt mới gửi.', ['Phân loại khách và đề xuất việc nên làm', 'Soạn nội dung và đề xuất ưu đãi trong mức được phép', 'Nhân viên sửa, duyệt hoặc bỏ qua từng gợi ý']],
    'nhat-ky': ['Ghi lại mọi việc hệ thống tự làm.', ['Tin nào đã gửi, cho ai, lúc nào, khách trả lời ra sao', 'Kịch bản nào bị dừng và vì sao', 'Lần nào hệ thống chuyển khách cho nhân viên']],
    pheu: ['Khách đi từ lead đến tái mua, rơi ở bước nào.', ['Lead → liên hệ được → chốt lịch → đến spa → mua → tái mua', 'Tỷ lệ chuyển đổi từng bước, so với kỳ trước']],
    'hq-page': ['Bảy chỉ số ở trang 3 của tài liệu.', ['Số ticket được giao, tỷ lệ liên hệ thành công, thời gian phản hồi', 'Tỷ lệ chốt lịch, tỷ lệ khách đến', 'Chi phí trên khách đến (nhập chi phí quảng cáo theo tháng)', 'Doanh thu từ khách được bàn giao']],
    'hq-tuvan': ['Chín chỉ số ở trang 5 của tài liệu.', ['Số khách tiếp nhận, số Deal tạo mới, số Deal thành công, tỷ lệ chốt', 'Giá trị Deal dự kiến, giá trị thành công, trung bình mỗi Deal', 'Doanh thu trên khách đến, lý do chưa chốt']],
    'hq-cskh': ['Tám chỉ số ở trang 6 của tài liệu.', ['Tỷ lệ khách được chăm sóc, hoàn thành công việc, khách quay lại', 'Tỷ lệ sử dụng liệu trình, mức độ hài lòng, tỷ lệ xử lý phản hồi', 'Số cơ hội tái mua và doanh thu tái mua']],
    'hq-nguon': ['Mỗi nguồn khách được theo dõi qua cả 3 công đoạn.', ['Lead, đặt lịch, đến, chốt, doanh thu, tái mua theo từng nguồn', 'Đủ 9 nguồn ở trang 1. Bảng mẫu ở trang 10 mới có 5 nguồn']],
    'hq-phoihop': ['Từng cặp Telesale và Tư vấn spa phối hợp ra sao.', ['Số khách bàn giao, Deal chốt, tỷ lệ chốt, doanh thu của mỗi cặp', 'Lọc theo nhu cầu và nguồn khách để đánh giá công bằng']],
    'hq-auto': ['Kịch bản nào thực sự kéo được khách.', ['Số tin gửi, tỷ lệ trả lời, số lịch và đơn phát sinh theo kịch bản']],
    'doanh-thu': ['Doanh thu bán lần đầu và tái mua.', ['Tính theo giá trị đơn, có thêm cột tiền thực thu', 'Mỗi đơn chỉ tính một lần, vẫn ghi nhận đóng góp của từng nhân viên']]
  };

  /* ---------- Mảnh ghép dùng chung ---------- */
  const pill = (t, c = '') => `<span class="pill ${c}">${t}</span>`;
  const btn = (label, act, id, cls = 'ghost', icon = '') => `<button type="button" class="btn sm ${cls}" data-act="${act}" data-id="${esc(id)}">${icon ? ic(icon) : ''}${esc(label)}</button>`;
  const more = (act, id) => `<button type="button" class="btn sm ghost sq" data-act="${act}" data-id="${esc(id)}" aria-label="Thao tác khác">${ic('dots')}</button>`;
  const empty = t => `<div class="empty">${esc(t)}</div>`;
  const clink = c => `<button type="button" class="clink" data-cust="${c.id}">${esc(c.name)}</button>`;
  const who = (c, sub) => `<div class="cw"><span class="av">${initials(c.name)}</span><div>${clink(c)}<span>${sub ?? esc(c.phone)}</span></div></div>`;
  const pairs = rows => `<dl class="kv2">${rows.filter(Boolean).map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`;
  const table = (heads, rows, none) => rows.length ? `<div class="scroll"><table class="stack"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}"><div class="v">${c}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>` : empty(none);
  const B_ST = { cho: ['Chờ xác nhận', 's-wait'], xacnhan: ['Đã xác nhận', 's-next'], den: ['Đã đến', 's-done'], khongden: ['Không đến', 'khan'], huy: ['Đã hủy', ''] };
  const STAGE_NAME = { '01': 'Page / Telesale', '02': 'Tư vấn spa', '03': 'CSKH', tt: 'Lễ tân' };

  const mineOnly = (ctx, list, f) => ctx.role === 'ql' ? (ctx.ui.staff ? list.filter(o => f(o) === ctx.ui.staff) : list) : list.filter(o => f(o) === ctx.who);
  const staffPick = (ctx, group) => ctx.role !== 'ql' ? '' : `<label class="pick"><span>Nhân viên</span><select data-ui="staff"><option value="">Tất cả</option>${STAFF[group].map(s => `<option ${ctx.ui.staff === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`;
  const recent = (ctx, ms, d = 7) => ctx.m.S.now - ms < d * DAY;

  /* ---------- Thẻ trên bảng quy trình ---------- */
  function board(cols, cards, opt) {
    return `<div class="kb" data-kb="${opt.kind}" style="--n:${cols.length}">${cols.map(([k, name]) => {
      const list = cards[k] || [];
      return `<section class="kcol" data-col="${k}"><header><b>${name}</b><em>${list.length}</em></header><div class="kcards">${list.join('') || '<p class="kno">Chưa có khách</p>'}</div></section>`;
    }).join('')}</div>`;
  }
  const kcard = (kind, id, inner, o = {}) => `<article class="kc ${o.cls || ''}" ${o.drag ? `draggable="true" data-drag="${kind}:${id}"` : ''}>${inner}</article>`;

  function ticketCard(ctx, t) {
    const { m, role } = ctx, c = m.custOf(t), b = m.openBooking(x => x.ticket === t.id), ok = can(role, 'online');
    const late = b && b.when < m.S.now, today = b && m.dayDiff(b.when) === 0;
    let main = '';
    if (t.stage === 'moi') main = t.owner ? (ok ? btn('Ghi cuộc gọi', 'call', t.id, 'primary') : '') : role === 'ql' ? btn('Giao việc', 'assign', t.id, 'primary') : ok ? btn('Nhận ticket', 'take', t.id, 'primary') : '';
    else if (t.stage === 'lienhe') main = ok ? btn('Ghi cuộc gọi', 'call', t.id, 'primary') : '';
    else if (t.stage === 'tuvan') main = ok ? btn(t.tag ? 'Đặt lại lịch' : 'Đặt lịch', 'bookTicket', t.id, 'primary') : '';
    else if (t.stage === 'chotlich') main = ok ? btn('Khách xác nhận', 'confirm', b.id, 'primary') : '';
    else if (t.stage === 'xacnhan') main = can(role, 'checkin') && today ? btn('Check-in', 'checkin', b.id, 'teal') : '';
    const h = m.S.handovers.filter(x => x.ticket === t.id && x.to === '02').pop();
    const foot = t.stage === 'daden' ? (h && h.status === 'nhan' ? `Đã bàn giao cho ${esc(h.toStaff)}` : 'Chờ Tư vấn spa tiếp nhận') : t.owner ? esc(t.owner) : '<b class="warn">Chưa giao</b>';
    return kcard('ticket', t.id, `<div class="kc-h">${clink(c)}<small>${t.id}</small></div><p>${esc(t.need)} · ${esc(t.src)}</p>
      ${b ? `<p class="kc-when ${late ? 'late' : ''}">${ic('calendar')}${m.fmtWhen(b.when)}${late ? ', quá giờ' : ''}</p>` : ''}
      ${m.flags(t).map(f => pill(f[0], f[1])).join('')}
      <div class="kc-f"><span>${foot}</span></div>${main || (ok && !['daden', 'dong'].includes(t.stage)) ? `<div class="kc-b">${main}${ok && t.stage !== 'daden' ? more('ticketMore', t.id) : ''}</div>` : ''}`,
      { drag: ok && t.stage !== 'daden', cls: late ? 'hot' : '' });
  }
  const itemsText = d => d.items.map(i => esc(i.n) + (i.qty > 1 ? ` × ${i.qty}` : '')).join(', ');
  function dealCard(ctx, d) {
    const { m, role } = ctx, c = m.custOf(d), ok = can(role, 'quote'), live = !['chot', 'thatbai'].includes(d.stage), b = m.openBooking(x => x.deal === d.id);
    const main = !ok ? '' : d.stage === 'tiepnhan' ? btn('Lập báo giá', 'quote', d.id, 'primary') : d.stage === 'baogia' ? btn('Chốt Deal', 'win', d.id, 'teal') : d.stage === 'chuachot' ? (b ? btn('Báo giá lại', 'quote', d.id, 'primary') : btn('Hẹn quay lại', 'bookDeal', d.id, 'primary')) : '';
    return kcard('deal', d.id, `<div class="kc-h">${clink(c)}<small>${d.id}</small></div><p>${d.items.length ? itemsText(d) : `Nhu cầu: ${esc(d.need)}`}</p>
      ${d.items.length ? `<p class="kc-money">${m.money(m.dealValue(d))}${d.disc ? ` <small>đã giảm ${d.disc}%</small>` : ''}</p>` : ''}
      ${b ? `<p class="kc-when">${ic('calendar')}Hẹn lại ${m.fmtWhen(b.when)}</p>` : ''}
      ${d.stage === 'chuachot' || d.stage === 'thatbai' ? pill(esc(d.reason), d.stage === 'thatbai' ? '' : 's-wait') : ''}${d.order ? pill(`Đơn ${d.order}`, 's-done') : ''}${d.proposedBy ? pill(`CSKH ${esc(d.proposedBy)} đề xuất`, 's-next') : ''}
      <div class="kc-f"><span>${esc(d.owner)}</span></div>${main ? `<div class="kc-b">${main}${more('dealMore', d.id)}</div>` : ''}`, { drag: ok && live });
  }
  function waitCard(ctx, h) {
    const { m, role } = ctx, c = m.custOf(h), mins = Math.max(0, Math.round((m.S.now - h.when) / 60e3)), ok = can(role, h.to === '02' ? 'receive' : 'care');
    const wait = mins < 60 ? `${mins} phút` : mins < 1440 ? `${Math.floor(mins / 60)} giờ` : `${Math.floor(mins / 1440)} ngày`;
    return kcard('handover', h.id, `<div class="kc-h">${clink(c)}<small>${h.id}</small></div><p>${esc(h.content)}</p>${h.kind === 'dexuat' ? pill('Đề xuất từ CSKH', 's-next') : ''}${pill(`Chờ ${wait}`, mins >= 30 ? 's-wait' : '')}
      <div class="kc-f"><span>${STAGE_NAME[h.from]}: ${esc(h.fromStaff)}</span></div>${ok ? `<div class="kc-b">${btn('Tiếp nhận', 'accept', h.id, 'primary')}${h.kind === 'dexuat' ? btn('Trả lại', 'decline', h.id) : ''}</div>` : ''}`);
  }
  const courseBar = (k, big) => `<div class="ses ${big ? 'big' : ''}" role="img" aria-label="Đã dùng ${k.used} trên ${k.total} buổi">${Array.from({ length: k.total }, (_, i) => `<i class="${i < k.used ? 'u' : ''}">${big ? i + 1 : ''}</i>`).join('')}</div>`;
  function careCard(ctx, c) {
    const { m, role } = ctx, u = m.custOf(c), k = c.course, ok = can(role, 'care'), b = m.openBooking(x => x.care === c.id);
    const main = !ok ? '' : c.stage === 'saumua' ? btn('Ghi chăm sóc', 'logCare', c.id, 'primary') : c.stage === 'sudung' ? btn(b ? 'Đổi lịch buổi' : 'Đặt buổi tiếp', 'bookCare', c.id, 'primary') : c.stage === 'danhgia' ? btn('Ghi đánh giá', 'rate', c.id, 'primary') : btn('Chuyển nhu cầu mới', 'need', c.cust, 'primary');
    return kcard('care', c.id, `<div class="kc-h">${clink(u)}<small>${c.id}</small></div><p>${esc(k ? k.name : c.product)}</p>${k ? `${courseBar(k)}<p class="kc-sub">Đã dùng ${k.used}/${k.total} buổi</p>` : ''}
      ${b ? `<p class="kc-when">${ic('calendar')}${m.fmtWhen(b.when)}</p>` : ''}
      ${m.isLapsed(c) ? pill(`${m.sinceVisit(c)} ngày chưa đến`, 'khan') : ''}${k && k.used < k.total && m.left(c) <= m.S.cfg.fewLeft ? pill(`Còn ${m.left(c)} buổi`, 's-wait') : ''}${c.rating ? pill(`${c.rating} sao`, c.rating <= 3 ? 'khan' : 's-done') : ''}
      <div class="kc-f"><span>${esc(c.owner)}</span></div>${main ? `<div class="kc-b">${main}${more('careMore', c.id)}</div>` : ''}`, { drag: ok });
  }

  /* ---------- Việc cần xử lý ---------- */
  function todo(ctx) {
    const { m, role, who: me } = ctx, S = m.S, out = [], all = role === 'ql';
    const add = (lv, cust, title, sub, go) => out.push({ lv, cust, title, sub, go });
    S.bookings.filter(b => ['cho', 'xacnhan'].includes(b.status) && b.when < S.now).forEach(b => { if (all || role === 'letan' || (role === 'page' && b.ticket && m.byId('tickets', b.ticket).owner === me)) add(0, b.cust, `Quá giờ hẹn ${m.fmtTime(b.when)}, chưa check-in`, b.service, 'dat-lich'); });
    if (role === 'letan' || all) S.bookings.filter(b => b.status === 'xacnhan' && b.when >= S.now && m.dayDiff(b.when) === 0).forEach(b => add(2, b.cust, `Khách hẹn ${m.fmtTime(b.when)} hôm nay`, b.service, 'dat-lich'));
    S.handovers.filter(h => h.status === 'cho').forEach(h => { if (all || (role === 'tuvan' && h.to === '02') || (role === 'cskh' && h.to === '03')) add(h.to === '02' ? 0 : 1, h.cust, h.kind === 'dexuat' ? 'CSKH đề xuất Deal, chờ tiếp nhận' : `Chờ ${STAGE_NAME[h.to]} tiếp nhận`, h.content, h.to === '02' ? 'cho-tu-van' : 'ban-giao-2'); });
    S.tickets.filter(t => t.stage === 'moi' && !t.owner).forEach(t => { if (all || role === 'page') add(1, t.cust, 'Ticket mới chưa có người phụ trách', `${t.need} · ${t.src}`, 'tiem-nang'); });
    S.tasks.filter(k => !k.done && m.dayDiff(k.due) <= 0 && (all || k.owner === me)).forEach(k => add(k.due < S.now ? 1 : 2, k.cust, k.what, `${k.owner} · hạn ${m.fmtWhen(k.due)}`, k.stage === '01' ? 'lien-he' : k.stage === '02' ? 'chua-chot' : 'lich-cham-soc'));
    S.feedback.filter(f => f.status === 'mo' && (all || f.owner === me)).forEach(f => add(0, f.cust, `Chấm ${f.stars} sao, chưa xử lý`, f.text, 'phan-hoi'));
    return out.sort((a, b) => a.lv - b.lv);
  }

  /* ---------- Bước tiếp theo của một khách, kèm vai trò làm được ---------- */
  function nextSteps(ctx, cid) {
    const { m } = ctx, S = m.S, out = [];
    S.handovers.filter(h => h.cust === cid && h.status === 'cho').forEach(h => out.push({ stage: h.to, text: h.kind === 'dexuat' ? 'Tư vấn spa xem đề xuất của CSKH' : `${STAGE_NAME[h.to]} tiếp nhận bàn giao`, act: 'accept', id: h.id, label: 'Tiếp nhận', role: h.to === '02' ? 'tuvan' : 'cskh' }));
    S.tickets.filter(t => t.cust === cid).forEach(t => {
      const b = m.openBooking(x => x.ticket === t.id), z = (text, act, id, label, role) => out.push({ stage: '01', text, act, id, label, role });
      if (t.stage === 'moi' || t.stage === 'lienhe') z('Gọi cho khách và ghi kết quả', 'call', t.id, 'Ghi cuộc gọi', 'page');
      if (t.stage === 'tuvan') z(t.tag ? 'Khôi phục lịch hẹn' : 'Chốt lịch đến spa', 'bookTicket', t.id, 'Đặt lịch', 'page');
      if (t.stage === 'chotlich') z('Gọi xác nhận lịch với khách', 'confirm', b.id, 'Khách xác nhận', 'page');
      if (t.stage === 'xacnhan') m.dayDiff(b.when) === 0 ? z(`Đón khách lúc ${m.fmtTime(b.when)}`, 'checkin', b.id, 'Check-in', 'letan') : out.push({ stage: '01', text: `Chờ đến lịch ${m.fmtWhen(b.when)}` });
    });
    S.deals.filter(d => d.cust === cid).forEach(d => {
      const z = (text, act, label) => out.push({ stage: '02', text, act, id: d.id, label, role: 'tuvan' });
      if (d.stage === 'tiepnhan') z('Khai thác nhu cầu, lập báo giá', 'quote', 'Lập báo giá');
      if (d.stage === 'baogia') z('Chốt gói với khách', 'win', 'Chốt Deal');
      if (d.stage === 'chuachot') z(`Liên hệ lại ${m.fmtWhen(d.next)}`, 'bookDeal', 'Hẹn quay lại');
    });
    S.cares.filter(c => c.cust === cid).forEach(c => {
      const z = (text, act, id, label) => out.push({ stage: '03', text, act, id, label, role: 'cskh' });
      if (c.stage === 'saumua') z('Hướng dẫn sử dụng, hỏi thăm sau mua', 'logCare', c.id, 'Ghi chăm sóc');
      if (c.stage === 'sudung') { const b = m.openBooking(x => x.care === c.id); b ? out.push({ stage: '03', text: `Chờ buổi ${c.course.used + 1} lúc ${m.fmtWhen(b.when)}`, ...(m.dayDiff(b.when) === 0 ? { act: 'checkin', id: b.id, label: 'Check-in', role: 'letan' } : {}) }) : z(c.course ? `Nhắc lịch buổi thứ ${c.course.used + 1}` : 'Theo dõi khách sử dụng', c.course ? 'bookCare' : 'logCare', c.id, c.course ? 'Đặt buổi tiếp' : 'Ghi chăm sóc'); }
      if (c.stage === 'danhgia') z('Hỏi mức độ hài lòng', 'rate', c.id, 'Ghi đánh giá');
      if (c.stage === 'nhucau') z('Xác định nhu cầu mua tiếp', 'need', cid, 'Chuyển nhu cầu mới');
    });
    return out;
  }
  const canAct = (role, s) => role === 'ql' || role === s.role;

  /* ---------- Bảng bàn giao ---------- */
  const handoverRows = (ctx, list) => list.sort((a, b) => b.when - a.when).map(h => {
    const c = ctx.m.custOf(h), ok = h.status === 'cho' && can(ctx.role, h.to === '02' ? 'receive' : 'care');
    return [who(c, h.id), `${esc(h.fromStaff)}<small>${STAGE_NAME[h.from]}</small>`, `${h.toStaff ? esc(h.toStaff) : 'Chưa có'}<small>${STAGE_NAME[h.to]}</small>`, `<span class="nw">${ctx.m.fmtWhen(h.when)}</span>`, esc(h.content),
      h.status === 'cho' ? pill(h.kind === 'dexuat' ? 'Chờ duyệt đề xuất' : 'Chờ tiếp nhận', 's-wait') : h.status === 'nhan' ? pill('Đã tiếp nhận', 's-done') : pill('Trả lại', 'khan'), ok ? btn('Tiếp nhận', 'accept', h.id, 'primary') : esc(h.result || '')];
  });
  const HO_HEAD = ['Khách', 'Người bàn giao', 'Người tiếp nhận', 'Thời gian', 'Nội dung', 'Trạng thái', 'Kết quả'];

  /* ---------- Các màn hình ---------- */
  const VIEW = {
    'tong-quan'(ctx) {
      const { m, role } = ctx, S = m.S, cnt = (list, k) => list.filter(x => x.stage === k).length;
      const live = {
        '01': T_STAGES.slice(0, 5).map(([k, n]) => [n, cnt(S.tickets, k)]),
        '02': [['Khách đã đến', S.handovers.filter(h => h.to === '02' && h.status === 'cho').length], ['Tiếp nhận tư vấn', cnt(S.deals, 'tiepnhan')], ['Tư vấn & Báo giá', cnt(S.deals, 'baogia')], ['Chưa chốt', cnt(S.deals, 'chuachot')]],
        '03': [['Chờ tiếp nhận', S.handovers.filter(h => h.to === '03' && h.status === 'cho').length], ...C_STAGES.slice(1).map(([k, n]) => [n, cnt(S.cares, k)])]
      };
      const max = Math.max(...Object.values(live).flat().map(x => x[1]), 1);
      const link = ['Check-in', 'Đơn hàng'];
      const list = todo(ctx), nowL = list.filter(t => t.lv < 2), later = list.filter(t => t.lv === 2);
      const row = t => { const c = m.byId('cust', t.cust); return `<div class="td lv${t.lv}"><span class="dot"></span><div>${clink(c)}<b>${esc(t.title)}</b><span>${esc(t.sub)}</span></div>${access(t.go, role) !== 'n' ? `<button type="button" class="btn sm ghost" data-go="${t.go}">Mở</button>` : ''}</div>`; };
      const F = [['Lead tiếp nhận', 1000], ['Liên hệ thành công', 800], ['Chốt lịch hẹn', 500], ['Khách đến spa', 350], ['Khách mua hàng', 180], ['Khách tái mua', 70]];
      const Fs = ['01', '01', '01', '01', '02', '03'];
      return `<div class="flow3">${Object.values(STAGES).map((s, i) => `<section class="fs c${s.no}"><button type="button" class="fs-h" data-go="${s.id}"><span class="no">${s.no}</span><span><b>${s.name}</b><small>${s.goal}</small></span><em>${live[s.no].reduce((a, x) => a + x[1], 0)}</em></button>
          ${live[s.no].map(x => `<div class="fr"><span>${x[0]}</span><i><b style="width:${x[1] / max * 100}%"></b></i><em>${x[1]}</em></div>`).join('')}</section>${i < 2 ? `<div class="fa" aria-hidden="true">${ic('right')}<small>${link[i]}</small></div>` : ''}`).join('')}</div>
        <div class="two">
          <section><h3>${role === 'ql' ? 'Cần xử lý ngay' : 'Việc của tôi'} <em class="cnt">${nowL.length}</em></h3>
            <div class="tl">${nowL.map(row).join('') || empty('Không còn việc nào gấp.')}</div>${later.length ? `<h3>Còn lại trong hôm nay <em class="cnt">${later.length}</em></h3><div class="tl">${later.map(row).join('')}</div>` : ''}</section>
          <section><h3>Từ 1.000 lead còn 180 khách mua</h3>
            <div class="fun">${F.map((f, i) => `<div class="fn c${Fs[i]}"><span>${f[0]}</span><i><b style="width:${f[1] / 10}%"></b></i><em>${f[1].toLocaleString('vi-VN')}</em><small>${i ? num((f[1] / F[i - 1][1] * 100).toFixed(1).replace('.0', '')) + '%' : ''}</small></div>`).join('')}</div>
            <p class="note">Số minh họa trong một tháng, lấy từ trang 9 của tài liệu. Cột phần trăm là tỷ lệ so với bước ngay trước. Doanh thu bán lần đầu 1,8 tỷ, tái mua 420 triệu.</p></section>
        </div>`;
    },

    'tiem-nang'(ctx) {
      const { m, role, ui } = ctx, ok = can(role, 'online');
      let list = m.S.tickets.filter(t => ['moi', 'lienhe', 'tuvan'].includes(t.stage));
      if (role === 'page') list = list.filter(t => !t.owner || t.owner === ctx.who);
      const srcs = [...new Set(list.map(t => t.src))];
      if (ui.src && srcs.includes(ui.src)) list = list.filter(t => t.src === ui.src);
      list.sort((a, b) => (a.owner ? 1 : 0) - (b.owner ? 1 : 0) || b.created - a.created);
      return `<div class="chips">${['', ...srcs].map(s => `<button type="button" class="chip ${(ui.src || '') === s || (!srcs.includes(ui.src) && !s) ? 'on' : ''}" data-ui="src" data-v="${esc(s)}">${s || 'Mọi nguồn'}</button>`).join('')}</div>` +
        table(['Khách', 'Nguồn', 'Nhu cầu', 'Trạng thái', 'Phụ trách', 'Tiếp nhận', ''], list.map(t => [who(m.custOf(t)), esc(t.src), esc(t.need), `${pill(T_STAGES.find(s => s[0] === t.stage)[1], 's-next')} ${m.flags(t).map(f => pill(f[0], f[1])).join(' ')}`, t.owner ? esc(t.owner) : '<b class="warn">Chưa giao</b>', `<span class="nw">${m.fmtWhen(t.created)}</span>`,
          !t.owner && role === 'ql' ? btn('Giao việc', 'assign', t.id, 'primary') : !t.owner && ok ? btn('Nhận ticket', 'take', t.id, 'primary') : ok ? btn('Ghi cuộc gọi', 'call', t.id) : '']), 'Không có khách tiềm năng nào đang mở.');
    },

    ticket(ctx) {
      const { m } = ctx, cards = {};
      let list = m.S.tickets.filter(t => t.stage !== 'dong' && (t.stage !== 'daden' || m.S.handovers.some(h => h.ticket === t.id && recent(ctx, h.when))));
      list = ctx.role === 'ql' ? mineOnly(ctx, list, t => t.owner) : list.filter(t => t.owner === ctx.who || !t.owner);
      list.sort((a, b) => m.flags(b).length - m.flags(a).length || a.created - b.created).forEach(t => (cards[t.stage] = cards[t.stage] || []).push(ticketCard(ctx, t)));
      return board(T_STAGES, cards, { kind: 'ticket' });
    },

    'lien-he'(ctx) {
      const { m } = ctx, S = m.S;
      const tasks = mineOnly(ctx, S.tasks.filter(k => k.stage === '01' && !k.done), k => k.owner).map(k => ({ t: m.byId('tickets', k.ticket), due: k.due, what: k.what }));
      const quiet = mineOnly(ctx, S.tickets.filter(t => ['lienhe', 'tuvan'].includes(t.stage) && m.flags(t).length && !tasks.some(k => k.t.id === t.id)), t => t.owner).map(t => ({ t, due: null, what: m.flags(t)[0][0] }));
      const row = x => { const c = m.custOf(x.t), last = S.acts.filter(a => a.cust === c.id).sort((a, b) => b.when - a.when)[0], late = x.due && x.due < S.now;
        return `<div class="li ${late ? 'hot' : ''}">${who(c, `${esc(c.phone)} · ${esc(x.t.need)}`)}<div class="li-m"><b>${esc(x.what)}</b><span>${x.due ? `${late ? 'Quá hạn từ' : 'Hạn'} ${m.fmtWhen(x.due)}` : 'Hệ thống tự phát hiện'}${last ? ` · Lần cuối: ${esc(last.text)}` : ''}</span></div><div class="li-b">${btn('Ghi cuộc gọi', 'call', x.t.id, 'primary')}${btn('Đặt lịch', 'bookTicket', x.t.id)}</div></div>`; };
      const all = [...tasks.sort((a, b) => a.due - b.due), ...quiet];
      return all.map(row).join('') || empty('Không có việc gọi lại nào.');
    },

    'dat-lich'(ctx) {
      const { m, role } = ctx;
      let list = m.S.bookings.filter(b => (['cho', 'xacnhan'].includes(b.status)) || m.dayDiff(b.when) === 0);
      if (role === 'page') list = list.filter(b => b.ticket && m.byId('tickets', b.ticket).owner === ctx.who);
      list.sort((a, b) => a.when - b.when);
      const days = [...new Set(list.map(b => m.fmtDay(b.when)))];
      return days.map(d => `<h3 class="day">${d}</h3>` + list.filter(b => m.fmtDay(b.when) === d).map(b => {
        const c = m.custOf(b), st = B_ST[b.status], live = ['cho', 'xacnhan'].includes(b.status), late = live && b.when < m.S.now, today = m.dayDiff(b.when) === 0;
        const own = b.ticket ? `Ticket của ${m.byId('tickets', b.ticket).owner || 'chưa giao'}` : b.deal ? `Khách quay lại tư vấn, ${m.byId('deals', b.deal).owner}` : `Buổi liệu trình, ${m.byId('cares', b.care).owner}`;
        return `<div class="li ${late ? 'hot' : ''} ${live ? '' : 'past'}"><time>${m.fmtTime(b.when)}</time>${who(c, `${esc(b.service)}`)}<div class="li-m"><span>${esc(own)}</span>${pill(late ? 'Quá giờ, chưa đến' : st[0], late ? 'khan' : st[1])}</div>
          <div class="li-b">${live ? `${today && can(role, 'checkin') ? btn('Check-in', 'checkin', b.id, 'teal') : ''}${late ? (can(role, 'noshow') || can(role, 'checkin') ? btn('Không đến', 'noshow', b.id) : '') : b.status === 'cho' ? btn('Khách xác nhận', 'confirm', b.id, 'primary') : ''}${more('bookingMore', b.id)}` : ''}</div></div>`;
      }).join('')).join('') || empty('Chưa có lịch hẹn nào.');
    },

    'khong-den'(ctx) {
      const { m, role } = ctx, ok = can(role, 'noshow');
      const list = mineOnly({ ...ctx, role: role === 'page' ? 'page' : 'ql' }, m.S.tickets.filter(t => t.tag), t => t.owner);
      return table(['Khách', 'Lịch đã lỡ', 'Tình trạng', 'Nhu cầu', 'Phụ trách', ''], list.map(t => { const b = m.S.bookings.filter(x => x.ticket === t.id).sort((a, b2) => b2.when - a.when)[0];
        return [who(m.custOf(t)), b ? `<span class="nw">${m.fmtWhen(b.when)}</span>` : '', pill(t.tag === 'huy' ? 'Đã hủy, chưa đặt lại' : 'Không đến', t.tag === 'huy' ? 's-wait' : 'khan'), esc(t.need), esc(t.owner), ok ? `<div class="li-b">${btn('Đặt lại lịch', 'bookTicket', t.id, 'primary')}${btn('Ghi cuộc gọi', 'call', t.id)}</div>` : '']; }), 'Không có khách nào lỡ hẹn.');
    },

    'ban-giao-1': ctx => table(HO_HEAD, handoverRows(ctx, ctx.m.S.handovers.filter(h => (h.from === '01' || h.from === 'tt') && (ctx.role !== 'page' || h.fromStaff === ctx.who))), 'Chưa có bàn giao nào.'),

    'cho-tu-van'(ctx) {
      const { m, role } = ctx, list = m.S.handovers.filter(h => h.to === '02' && h.status === 'cho').sort((a, b) => a.when - b.when);
      return list.map(h => { const c = m.custOf(h), g2 = h.ticket ? m.S.acts.filter(a => a.cust === c.id && a.stage === '01' && a.by !== 'Hệ thống').sort((a, b) => a.when - b.when) : [];
        return `<div class="wait">${who(c, `${esc(c.phone)} · ${esc(c.rank)}`)}<div class="li-m"><b>${h.kind === 'dexuat' ? 'Đề xuất Deal từ CSKH' : h.from === 'tt' ? 'Khách đến trực tiếp' : `Bàn giao từ ${esc(h.fromStaff)}, Page / Telesale`}</b><span>${esc(h.content)}</span>
          ${g2.length ? `<details><summary>Đọc trao đổi online (${g2.length})</summary>${g2.map(a => `<p><b>${m.fmtWhen(a.when)}</b> ${esc(a.by)}: ${esc(a.text)}</p>`).join('')}</details>` : ''}</div>
          <div class="li-b"><span class="muted small nw">Đến lúc ${m.fmtWhen(h.when)}</span>${can(role, 'receive') ? btn('Tiếp nhận tư vấn', 'accept', h.id, 'primary') + (h.kind === 'dexuat' ? btn('Trả lại', 'decline', h.id) : '') : ''}</div></div>`; }).join('') || empty('Không có khách nào đang chờ tư vấn.');
    },

    deal(ctx) {
      const { m } = ctx, cards = { den: m.S.handovers.filter(h => h.to === '02' && h.status === 'cho').map(h => waitCard(ctx, h)) };
      mineOnly(ctx, m.S.deals.filter(d => !d.closed || recent(ctx, d.closed)), d => d.owner).forEach(d => (cards[d.stage] = cards[d.stage] || []).push(dealCard(ctx, d)));
      return board(D_STAGES, cards, { kind: 'deal' });
    },

    'bao-gia'(ctx) {
      const { m, role } = ctx, list = mineOnly(ctx, m.S.deals.filter(d => ['tiepnhan', 'baogia', 'chuachot'].includes(d.stage)), d => d.owner);
      return `<div class="qs">${list.map(d => { const c = m.custOf(d), sum = d.items.reduce((a, i) => a + i.p * i.qty, 0);
        return `<section class="q">${who(c, `${d.id} · ${esc(d.owner)}`)}${d.items.length ? `<table class="qt"><tbody>${d.items.map(i => `<tr><td>${esc(i.n)}${i.qty > 1 ? ` × ${i.qty}` : ''}</td><td>${m.money(i.p * i.qty)}</td></tr>`).join('')}${d.disc ? `<tr><td>Giảm ${d.disc}%</td><td>-${m.money(sum * d.disc / 100)}</td></tr>` : ''}<tr class="sum"><td>Khách trả</td><td>${m.money(m.dealValue(d))}</td></tr></tbody></table>` : `<p class="muted">Chưa có báo giá. Nhu cầu của khách: ${esc(d.need)}.</p>`}
          ${can(role, 'quote') ? `<div class="kc-b">${btn(d.items.length ? 'Sửa báo giá' : 'Lập báo giá', 'quote', d.id, d.items.length ? 'ghost' : 'primary')}${d.items.length ? btn('Chốt Deal', 'win', d.id, 'teal') : ''}</div>` : ''}</section>`; }).join('') || empty('Không có Deal nào đang tư vấn.')}</div>`;
    },

    'chua-chot'(ctx) {
      const { m } = ctx, list = mineOnly(ctx, m.S.deals.filter(d => d.stage === 'chuachot'), d => d.owner);
      return table(['Khách', 'Phương án', 'Giá trị', 'Lý do', 'Liên hệ lại', 'Phụ trách', ''], list.map(d => [who(m.custOf(d), d.id), itemsText(d) || esc(d.need), d.items.length ? `<b class="nw">${m.money(m.dealValue(d))}</b>` : '', esc(d.reason), `<span class="nw">${m.fmtWhen(d.next)}</span>${d.next < m.S.now ? pill('Quá hạn', 'khan') : ''}`, esc(d.owner), `<div class="li-b">${btn('Hẹn quay lại', 'bookDeal', d.id, 'primary')}${btn('Báo giá lại', 'quote', d.id)}${more('dealMore', d.id)}</div>`]), 'Không có khách nào đang phân vân.');
    },

    'thanh-cong'(ctx) {
      const { m, role } = ctx, S = m.S;
      let list = S.orders.filter(o => o.deal || o.channel === 'online');
      if (role === 'page') list = list.filter(o => o.ticket && m.byId('tickets', o.ticket).owner === ctx.who);
      if (role === 'tuvan') list = list.filter(o => o.deal && m.byId('deals', o.deal).owner === ctx.who);
      list.sort((a, b) => b.when - a.when);
      const sum = m.revenue(o => list.includes(o));
      return `<div class="sum3"><div><b>${list.length}</b><span>đơn hàng</span></div><div><b>${m.money(sum.value)}</b><span>giá trị đơn</span></div><div><b>${m.money(sum.paid)}</b><span>thực thu</span></div></div>` +
        table(['Khách', 'Đơn hàng', 'Giá trị đơn', 'Thực thu', 'Còn nợ', 'Người đóng góp'], list.map(o => [who(m.custOf(o), `${o.id} · ${m.fmtDate(o.when)}`), `${o.items.map(i => esc(i.n) + (i.qty > 1 ? ` × ${i.qty}` : '')).join(', ')}${o.channel === 'online' ? ' ' + pill('Mua online', 's-next') : ''}`, `<b class="nw">${m.money(o.value)}</b>`, `<span class="nw">${m.money(o.paid)}</span>`, o.paid < o.value ? `<b class="warn nw">${m.money(o.value - o.paid)}</b>` : 'Đã đủ', m.contributors(o).map(x => `<span class="ct c${x[0]}">${x[0]} ${esc(x[1])}</span>`).join('')]), 'Chưa có đơn hàng nào.') +
        '<p class="note">Mỗi đơn chỉ tính doanh thu một lần. Cột cuối ghi nhận tất cả nhân viên đã góp vào đơn đó.</p>';
    },

    'ban-giao-2': ctx => table(HO_HEAD, handoverRows(ctx, ctx.m.S.handovers.filter(h => h.to === '03' || h.from === '03')), 'Chưa có bàn giao nào.'),

    'can-cham-soc'(ctx) {
      const { m, role } = ctx, cards = { moi: m.S.handovers.filter(h => h.to === '03' && h.status === 'cho').map(h => waitCard(ctx, h)) };
      (role === 'cskh' || role === 'ql' ? mineOnly(ctx, m.S.cares, c => c.owner) : m.S.cares).forEach(c => (cards[c.stage] = cards[c.stage] || []).push(careCard(ctx, c)));
      return board(C_STAGES, cards, { kind: 'care' });
    },

    'lieu-trinh'(ctx) {
      const { m, role } = ctx, list = (role === 'tuvan' ? m.S.cares : mineOnly(ctx, m.S.cares, c => c.owner)).filter(c => c.course).sort((a, b) => m.isLapsed(b) - m.isLapsed(a) || m.left(a) - m.left(b));
      return list.map(c => { const k = c.course, u = m.custOf(c), b = m.openBooking(x => x.care === c.id);
        return `<div class="lt">${who(u, `${esc(u.phone)} · ${esc(c.owner)}`)}<div class="lt-m"><b>${esc(k.name)}</b>${courseBar(k, true)}<span>Đã dùng ${k.used}/${k.total} buổi (${Math.round(k.used / k.total * 100)}%)${k.last ? ` · Lần gần nhất ${m.fmtDate(k.last)}` : ' · Chưa dùng buổi nào'}${b ? ` · Buổi tiếp theo ${m.fmtWhen(b.when)}` : ''}</span></div>
          <div class="li-b">${m.isLapsed(c) ? pill(`${m.sinceVisit(c)} ngày chưa đến`, 'khan') : m.left(c) === 0 ? pill('Đã dùng hết') : m.left(c) <= m.S.cfg.fewLeft ? pill(`Còn ${m.left(c)} buổi`, 's-wait') : pill('Đúng tiến độ', 's-done')}${can(role, 'course') ? (m.left(c) ? btn(b ? 'Đổi lịch buổi' : 'Đặt buổi tiếp', 'bookCare', c.id, 'primary') : btn('Đề xuất gia hạn', 'need', c.cust, 'primary')) : ''}</div></div>`; }).join('') || empty('Chưa có khách nào đang theo liệu trình.');
    },

    'lich-cham-soc'(ctx) {
      const { m, role } = ctx, ok = can(role, 'care'), list = (ok ? mineOnly(ctx, m.S.tasks.filter(k => k.stage === '03' && !k.done), k => k.owner) : m.S.tasks.filter(k => k.stage === '03' && !k.done)).sort((a, b) => a.due - b.due);
      return list.map(k => { const c = m.custOf(k), late = k.due < m.S.now; return `<div class="li ${late ? 'hot' : ''}"><time>${m.fmtTime(k.due)}<small>${m.fmtDay(k.due)}</small></time>${who(c)}<div class="li-m"><b>${esc(k.what)}</b><span>${esc(k.owner)}</span>${late ? pill('Quá hạn', 'khan') : ''}</div><div class="li-b">${ok ? btn('Ghi chăm sóc', 'logCare', k.care, 'primary') + btn('Đặt lịch', 'bookCare', k.care) : ''}</div></div>`; }).join('') || empty('Không có lịch chăm sóc nào.');
    },

    'phan-hoi'(ctx) {
      const { m, role } = ctx, list = [...m.S.feedback].sort((a, b) => (a.status === 'mo' ? 0 : 1) - (b.status === 'mo' ? 0 : 1) || b.when - a.when);
      return list.map(f => `<div class="li ${f.status === 'mo' ? 'hot' : ''}"><div class="stars" aria-label="${f.stars} sao"><b>${f.stars}</b>/5</div>${who(m.custOf(f), `${m.fmtDate(f.when)} · ${esc(f.owner)}`)}<div class="li-m"><b>${f.text ? `“${esc(f.text)}”` : 'Không ghi nhận xét'}</b><span>${f.status === 'mo' ? 'Chưa xử lý' : esc(f.result)}</span></div><div class="li-b">${f.status === 'mo' ? (can(role, 'care') ? btn('Ghi cách xử lý', 'resolve', f.id, 'primary') : pill('Chưa xử lý', 'khan')) : pill('Đã xử lý', 's-done')}</div></div>`).join('') || empty('Chưa có phản hồi nào.');
    },

    'tai-mua'(ctx) {
      const { m } = ctx, reason = c => { const gs = m.groupsOf(c.cust); return c.stage === 'nhucau' ? 'Đã đánh giá, đang xác định nhu cầu mới' : gs.includes('g36') ? (m.left(c) ? `Sắp hết liệu trình, còn ${m.left(c)} buổi` : 'Đã dùng hết liệu trình') : gs.includes('g37') ? 'Đến chu kỳ mua lại sản phẩm' : ''; };
      const list = m.S.cares.filter(c => reason(c));
      return table(['Khách', 'Đang dùng', 'Vì sao nên hỏi', 'Lần mua trước', 'CSKH phụ trách', ''], list.map(c => { const o = m.byId('orders', c.order), wait = m.S.handovers.some(h => h.cust === c.cust && h.to === '02' && h.status === 'cho');
        return [who(m.custOf(c)), esc(c.course ? c.course.name : c.product), reason(c), `<b class="nw">${m.money(o.value)}</b>`, esc(c.owner), wait ? pill('Đang chờ Tư vấn spa nhận', 's-wait') : btn('Chuyển nhu cầu mới', 'need', c.cust, 'primary')]; }), 'Chưa có khách nào đến lúc tái mua.');
    },

    'lau-khong'(ctx) {
      const { m, role } = ctx, list = m.S.cares.filter(c => m.isLapsed(c)).sort((a, b) => m.sinceVisit(b) - m.sinceVisit(a));
      return table(['Khách', 'Liệu trình', 'Chưa đến', 'Chu kỳ', 'Phụ trách', ''], list.map(c => [who(m.custOf(c)), `${esc(c.course.name)}<small>Còn ${m.left(c)} buổi</small>`, `<b class="warn nw">${m.sinceVisit(c)} ngày</b>`, `<span class="nw">${c.course.cycle} ngày</span>`, esc(c.owner), can(role, 'care') ? `<div class="li-b">${btn('Đặt lịch', 'bookCare', c.id, 'primary')}${btn('Ghi chăm sóc', 'logCare', c.id)}</div>` : '']), 'Không có khách nào quá chu kỳ.');
    },

    'gioi-thieu'(ctx) {
      const { m } = ctx, list = m.S.refs;
      return table(['Người giới thiệu', 'Khách được giới thiệu', 'Đang ở', 'Doanh thu mang lại'], list.map(r => { const n = m.byId('cust', r.cust), s = m.stageOf(r.cust), v = m.revenue(o => o.cust === r.cust).value; return [who(m.byId('cust', r.by)), who(n), s ? pill(`${s} ${STAGE_NAME[s]}`, 's-next') : 'Đã đóng', v ? `<b class="nw">${m.money(v)}</b>` : 'Chưa có']; }), 'Chưa ghi nhận giới thiệu nào.');
    },

    'nhom-khach'(ctx) {
      const { m } = ctx, cnt = {};
      m.S.cust.forEach(c => m.groupsOf(c.id).forEach(k => { (cnt[k] = cnt[k] || []).push(c); }));
      return `<div class="plan">${ic('clock')}<p><b>Kịch bản gửi tin cho từng nhóm sẽ làm ở đợt 2.</b> Phần xếp nhóm đã chạy: khách chuyển bước hoặc được bàn giao thì tự đổi nhóm, nên không còn nhận tin của công đoạn cũ.</p></div>
        <div class="g3">${['01', '02', '03'].map(s => `<section class="c${s}"><h3><span class="no">${s}</span>${STAGES[s].name}</h3>${Object.entries(GROUPS).filter(([, x]) => x[0] === s).map(([k, x]) => `<div class="gr"><div><b>${x[1]}</b><span>${x[2]}</span>${cnt[k] ? `<p>${cnt[k].map(clink).join('')}</p>` : ''}</div><em>${(cnt[k] || []).length}</em></div>`).join('')}</section>`).join('')}</div>`;
    },

    'cau-hinh'(ctx) {
      const { m } = ctx, c = m.S.cfg, L = { y: '✓', n: '—', v: 'Xem', p: 'Đề xuất', q: 'Theo quyền', s: 'Theo công đoạn' };
      const step = (k, u, d, lo, hi) => `<span class="stepper"><button type="button" data-cfg="${k}" data-d="${-d}" data-lo="${lo}" data-hi="${hi}" aria-label="Giảm">−</button><output>${num(c[k])}</output><span class="u">${u}</span><button type="button" data-cfg="${k}" data-d="${d}" data-lo="${lo}" data-hi="${hi}" aria-label="Tăng">+</button></span>`;
      const line = (t, s) => `<div class="cf"><span>${t}</span>${s}</div>`;
      return `<div class="two"><section><h3>Mốc thời gian</h3>
          ${line('Khách im lặng bao lâu thì coi là không phản hồi', step('noReplyH', 'giờ', 6, 6, 96))}${line('Đã tư vấn bao lâu mà chưa đặt lịch thì nhắc', step('noBookD', 'ngày', 1, 1, 14))}
          ${line('Quá mấy lần chu kỳ thì coi là lâu không đến', step('lapse', 'lần', 0.5, 1, 4))}${line('Còn mấy buổi thì coi là sắp hết liệu trình', step('fewLeft', 'buổi', 1, 1, 5))}</section>
        <section><h3>Quyền bán hàng</h3>${line('Tư vấn spa được giảm giá tối đa', step('discTv', '%', 5, 0, 30))}${line('Quản lý được giảm giá tối đa', step('discQl', '%', 5, 0, 50))}
          <label class="cf"><span>Page / Telesale được tạo đơn online</span><input type="checkbox" class="sw" data-cfgsw="onlineOrder" ${c.onlineOrder ? 'checked' : ''}></label>
          <div class="cf"><span>AI chỉ gợi ý, nhân viên duyệt rồi mới gửi</span>${pill('Luôn bật', 's-done')}</div></section></div>
        <h3>Phân quyền theo vai trò</h3><div class="scroll"><table class="pm"><thead><tr><th>Chức năng</th><th>Page / Telesale</th><th>Lễ tân *</th><th>Tư vấn spa</th><th>CSKH</th></tr></thead><tbody>${PERMS.map(p => `<tr><td>${p.x}${p.add === true ? ' *' : ''}</td>${['page', 'letan', 'tuvan', 'cskh'].map(r => `<td class="p-${p[r]}">${L[p[r]]}${p.add === r ? ' *' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <p class="note">Bảng theo trang 7 và 8 của tài liệu. Dấu * là phần bổ sung, chờ sếp chốt: vai trò Lễ tân, quyền check-in, và quyền tạo đơn online của Page / Telesale. Quản lý được làm mọi việc.</p>`;
    }
  };

  /* ---------- Hồ sơ hành trình của một khách ---------- */
  function journey(ctx, cid) {
    const { m, role } = ctx, S = m.S, c = m.byId('cust', cid), steps = nextSteps(ctx, cid), now = m.stageOf(cid), rev = m.revenue(o => o.cust === cid);
    const T = S.tickets.filter(t => t.cust === cid).reverse(), Dl = S.deals.filter(d => d.cust === cid).reverse(), K = S.cares.filter(x => x.cust === cid).reverse(), H = S.handovers.filter(h => h.cust === cid).sort((a, b) => a.when - b.when);
    const online = S.orders.some(o => o.cust === cid && o.channel === 'online'), wait = s => H.some(h => h.to === s && h.status === 'cho');
    const state = { '01': T.length ? (T.some(t => !['daden', 'dong'].includes(t.stage)) ? ['Đang xử lý', 's-next'] : T[0].stage === 'dong' && !T[0].order ? ['Đã đóng', ''] : ['Hoàn thành', 's-done']) : ['Không qua bước này', ''],
      '02': wait('02') ? ['Chờ tiếp nhận', 's-wait'] : Dl.length ? (Dl[0].stage === 'chot' ? ['Đã chốt', 's-done'] : Dl[0].stage === 'thatbai' ? ['Thất bại', 'khan'] : ['Đang xử lý', 's-next']) : online ? ['Mua online, bỏ qua bước này', ''] : ['Chưa tới', ''],
      '03': wait('03') ? ['Chờ tiếp nhận', 's-wait'] : K.length ? ['Đang xử lý', 's-next'] : ['Chưa tới', ''] };
    const rec = {
      '01': T.map(t => { const b = m.openBooking(x => x.ticket === t.id); return pairs([['Ticket', t.id], ['Nhân viên', esc(t.owner || 'Chưa giao')], ['Nhu cầu', esc(t.need)], ['Nguồn', esc(t.src)], b && ['Lịch hẹn', m.fmtWhen(b.when)], ['Kết quả', t.stage === 'dong' ? esc(t.reason) : T_STAGES.find(x => x[0] === t.stage)[1]]]); }),
      '02': Dl.map(d => pairs([['Deal', d.id], ['Nhân viên', esc(d.owner)], ['Phương án', itemsText(d) || esc(d.need)], d.items.length && ['Giá trị', `<b>${m.money(m.dealValue(d))}</b>`], d.order && ['Đơn hàng', d.order], d.reason && d.stage !== 'chot' && ['Lý do', esc(d.reason)], d.stage !== 'chot' && ['Trạng thái', D_STAGES.find(x => x[0] === d.stage)[1]]])),
      '03': K.map(k => pairs([['Hồ sơ', k.id], ['Nhân viên', esc(k.owner)], k.course ? ['Liệu trình', `Đã dùng ${k.course.used}/${k.course.total} buổi (${Math.round(k.course.used / k.course.total * 100)}%)`] : ['Sản phẩm', esc(k.product)], ['Đang ở bước', C_STAGES.find(x => x[0] === k.stage)[1]], k.rating && ['Đánh giá', `${k.rating}/5 sao`]]) + (k.course ? courseBar(k.course, true) : ''))
    };
    const stepHTML = s => `<div class="nx"><span>${ic('right')}${esc(s.text)}</span>${!s.act ? '' : canAct(role, s) ? btn(s.label, s.act, s.id, 'primary') : `<button type="button" class="btn sm ghost" data-role="${s.role}">${ic('eye')}Đổi sang ${ROLES[s.role].name}</button>`}</div>`;
    const groups = m.groupsOf(cid).map(k => GROUPS[k]);
    const acts = S.acts.filter(a => a.cust === cid).sort((a, b) => b.when - a.when);
    return `<header class="jh"><span class="av big">${initials(c.name)}</span><div><h2>${esc(c.name)}</h2><p>${esc(c.phone)} · Nguồn ${esc(c.src)} · ${esc(c.rank)}${c.note ? ` · ${esc(c.note)}` : ''}</p></div>
        <div class="jr"><b>${m.money(rev.value)}</b><span>doanh thu toàn hành trình${rev.paid < rev.value ? `, đã thu ${m.money(rev.paid)}` : ''}</span></div></header>
      <div class="j3">${Object.values(STAGES).map((s, i) => `<section class="js c${s.no} ${now === s.no ? 'now' : ''}"><div class="js-h"><span class="no">${s.no}</span><b>${s.name}</b>${pill(...state[s.no])}</div>
          ${steps.filter(x => x.stage === s.no).map(stepHTML).join('')}
          ${rec[s.no][0] || `<p class="muted small">${s.no === '01' ? 'Khách đến trực tiếp, không có ticket.' : online && s.no === '02' ? 'Khách mua online nên chuyển thẳng sang CSKH.' : 'Chưa có dữ liệu ở công đoạn này.'}</p>`}
          ${rec[s.no].length > 1 ? `<details><summary>${rec[s.no].length - 1} lần trước</summary>${rec[s.no].slice(1).join('')}</details>` : ''}</section>${i < 2 ? `<div class="fa" aria-hidden="true">${ic('right')}</div>` : ''}`).join('')}</div>
      <div class="auto">${ic('zap')}<p>${groups.length ? `Nhóm chăm sóc tự động hiện tại: ${groups.map(x => `<b>${x[1]}</b> (${x[2].toLowerCase()})`).join(', ')}.` : 'Hiện không có kịch bản tự động nào chạy cho khách này.'}</p></div>
      ${m.br ? m.br.cardsOf(cid, { role, name: ctx.who }).map(x => `<div class="auto">${ic(x.b.icon)}<p>Đang ở nhánh <b>${esc(x.b.name)}</b>, bước <b>${esc(x.step.n)}</b>.</p><button type="button" class="btn sm ghost" data-go="b:${x.b.id}:${x.k.id}">Mở</button></div>`).join('') : ''}
      <div class="two"><section><h3>Lịch sử hành trình</h3><ol class="hist">${acts.map(a => `<li class="c${a.stage}"><time>${m.fmtTime(a.when)}<small>${m.fmtDay(a.when)}</small></time><div><b>${esc(a.by)}</b><span>${esc(a.text)}</span></div></li>`).join('') || '<li>Chưa có hoạt động</li>'}</ol></section>
        <section><h3>Các lần bàn giao</h3>${H.map(h => `<div class="ho"><b>${esc(h.fromStaff)} → ${h.toStaff ? esc(h.toStaff) : `${STAGE_NAME[h.to]} (chờ nhận)`}</b><span>${m.fmtWhen(h.when)} · ${esc(h.content)}</span>${h.status === 'cho' ? pill('Chờ tiếp nhận', 's-wait') : h.status === 'nhan' ? pill(esc(h.result), 's-done') : pill(`Trả lại: ${esc(h.result)}`, 'khan')}</div>`).join('') || '<p class="muted">Chưa bàn giao lần nào.</p>'}</section></div>`;
  }

  /* Đầu trang của từng màn hình: mô tả ngắn và nút phụ bên phải */
  const HEAD = {
    'tong-quan': ['Khách đang ở đâu trong 3 công đoạn, việc gì cần làm trước.'],
    'tiem-nang': ['Khách mới để lại thông tin, chưa chốt lịch.', c => can(c.role, 'ticket') ? btn('Ticket mới', 'newTicket', '', 'primary', 'plus') : ''],
    ticket: ['Kéo thẻ sang cột kế tiếp hoặc bấm nút trên thẻ.', c => staffPick(c, 'page') + btn('Ticket mới', 'newTicket', '', 'primary', 'plus')],
    'lien-he': ['Lịch gọi lại, việc quá hạn và khách đang im lặng.', c => staffPick(c, 'page')],
    'dat-lich': ['Lịch khách đến spa. Lễ tân check-in là lúc bàn giao sang Tư vấn spa.'],
    'khong-den': ['Khách lỡ hẹn hoặc hủy lịch, vẫn do Page / Telesale chăm sóc.'],
    'ban-giao-1': ['Mỗi lần khách check-in, đến trực tiếp hoặc mua online đều được ghi lại.'],
    'cho-tu-van': ['Khách đã đến spa, đang chờ chuyên viên.', c => can(c.role, 'checkin') || can(c.role, 'receive') ? btn('Khách đến trực tiếp', 'walkIn', '', 'primary', 'plus') : ''],
    deal: ['Kéo thẻ sang cột kế tiếp hoặc bấm nút trên thẻ.', c => staffPick(c, 'tuvan')],
    'bao-gia': [c => `Vai trò của bạn được giảm giá tối đa ${c.m.discCap(c.role)}%.`, c => staffPick(c, 'tuvan')],
    'chua-chot': ['Khách đã đến nhưng chưa mua. Tư vấn spa tiếp tục phụ trách.', c => staffPick(c, 'tuvan')],
    'thanh-cong': ['Đơn hàng đã chốt, gồm cả đơn bán online.'],
    'ban-giao-2': ['Khách đã mua chuyển sang CSKH, và đề xuất Deal CSKH gửi ngược lại.'],
    'can-cham-soc': ['Từ lúc có đơn hàng đến khi xác định nhu cầu tiếp theo.', c => staffPick(c, 'cskh')],
    'lieu-trinh': ['Số buổi đã dùng, số buổi còn lại, khách nào đang chậm.', c => staffPick(c, 'cskh')],
    'lich-cham-soc': ['Việc chăm sóc đã hẹn, sắp theo hạn.', c => staffPick(c, 'cskh')],
    'phan-hoi': ['Đánh giá từ 3 sao trở xuống phải có người xử lý.'],
    'tai-mua': ['Khách sắp hết liệu trình hoặc đến lúc mua lại.'],
    'lau-khong': [c => `Khách còn buổi nhưng chưa đến quá ${num(c.m.S.cfg.lapse)} lần chu kỳ của liệu trình.`],
    'gioi-thieu': ['Khách cũ giới thiệu khách mới, theo dõi đến khi có doanh thu.'],
    'nhom-khach': ['21 nhóm khách theo tài liệu, xếp tự động theo tình trạng thật của từng khách.'],
    'cau-hinh': ['Phân quyền và các mốc thời gian dùng chung.']
  };
  function screen(id, ctx) {
    const x = ITEM[id], [desc, extra] = HEAD[id] || [PLAN[id][0]];
    const head = `<header class="wh"><div><h2>${x.name}</h2><p>${typeof desc === 'function' ? desc(ctx) : desc}</p></div><div class="wh-r">${extra ? extra(ctx) : ''}</div></header>`;
    const ro = access(id, ctx.role) === 'v' && x.dot === 1 ? `<p class="ro">${ic('eye')}Vai trò ${ROLES[ctx.role].name} chỉ xem được màn hình này.</p>` : '';
    if (VIEW[id]) return head + ro + VIEW[id](ctx);
    return head + `<div class="plan">${ic('clock')}<p><b>Màn hình này sẽ làm ở đợt ${x.dot}.</b> Nội dung dự kiến theo tài liệu:</p></div><ul class="plan-l">${PLAN[id][1].map(p => `<li>${ic('check')}<span>${p}</span></li>`).join('')}</ul>`;
  }

  /* Số hiện trên chấm đỏ của từng mục menu */
  function badge(id, ctx) {
    const { m, role, who: me } = ctx, S = m.S, own = f => o => role === 'ql' || f(o) === me;
    switch (id) {
      case 'tong-quan': return todo(ctx).filter(t => t.lv < 2).length;
      case 'tiem-nang': return S.tickets.filter(t => t.stage === 'moi' && !t.owner).length;
      case 'lien-he': return S.tasks.filter(k => k.stage === '01' && !k.done && k.due < S.now).filter(own(k => k.owner)).length;
      case 'dat-lich': return S.bookings.filter(b => ['cho', 'xacnhan'].includes(b.status) && b.when < S.now).length;
      case 'khong-den': return S.tickets.filter(t => t.tag).filter(o => role !== 'page' || o.owner === me).length;
      case 'cho-tu-van': return S.handovers.filter(h => h.to === '02' && h.status === 'cho').length;
      case 'chua-chot': return S.deals.filter(d => d.stage === 'chuachot' && d.next < S.now).filter(own(d => d.owner)).length;
      case 'ban-giao-2': return S.handovers.filter(h => h.to === '03' && h.status === 'cho').length;
      case 'lich-cham-soc': return S.tasks.filter(k => k.stage === '03' && !k.done && k.due < S.now).filter(o => role !== 'cskh' || o.owner === me).length;
      case 'phan-hoi': return S.feedback.filter(f => f.status === 'mo').length;
      case 'lau-khong': return S.cares.filter(c => m.isLapsed(c)).length;
      default: return 0;
    }
  }

  g.CRMV = { ITEM, GROUP, STAGES, access, screen, journey, badge, ic, esc, btn, itemsText, table, pill, who, clink, empty, initials, more, STAGE_NAME };
})(typeof window !== 'undefined' ? window : globalThis);
