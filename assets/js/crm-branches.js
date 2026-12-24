/* CRM 3 công đoạn (V3) – nhánh mở: nhân viên tự ghép nhánh mới từ các khối, không cần lập trình.
   Nhánh mới chỉ đọc dữ liệu khách của 3 công đoạn; không sửa được công đoạn, bàn giao, doanh thu hay phân quyền gốc.
   Vòng đời: chờ duyệt (nhân viên tạo) → chạy thử (Quản lý duyệt hoặc tự tạo) → chính thức → lưu làm mẫu chung. */
(function (g) {
  const X = g.CRM, { CrmError, SOURCES, GROUPS, DAY } = X;
  const must = (ok, msg) => { if (!ok) throw new CrmError(msg); };
  const clone = o => JSON.parse(JSON.stringify(o));
  const STAGE = [['01', '01 Page / Telesale'], ['02', '02 Tư vấn spa'], ['03', '03 CSKH']];

  X.BLOCKS = {
    loc: { n: 'Danh sách khách', d: 'Lọc khách theo điều kiện, tự cập nhật', i: 'users' },
    buoc: { n: 'Quy trình', d: 'Các bước xử lý do spa tự đặt', i: 'board' },
    viec: { n: 'Việc cần làm', d: 'Giao việc, đặt hạn, đánh dấu xong', i: 'check' },
    tin: { n: 'Tin nhắn tự động', d: 'Soạn sẵn, nhân viên duyệt rồi mới gửi', i: 'msg' },
    so: { n: 'Chi phí theo nguồn', d: 'Nhập chi phí, tự tính tiền trên mỗi khách đến', i: 'chart' }
  };
  X.BRANCH_ICONS = ['megaphone', 'shield', 'userplus', 'wallet', 'book', 'building', 'heart', 'star', 'calendar', 'bag', 'zap', 'users'];
  X.B_STATUS = { cho: ['Chờ duyệt', 's-wait'], thu: ['Đang chạy thử', 's-next'], chinhthuc: ['Chính thức', 's-done'] };
  X.MAX_PIN = 3;

  /* Trường dùng để lọc. num: so sánh số, pick: chọn trong danh sách, text: chứa chữ */
  X.FIELDS = [
    { k: 'days', n: 'Số ngày chưa đến', t: 'num', u: 'ngày', v: 30 },
    { k: 'left', n: 'Số buổi còn lại', t: 'num', u: 'buổi', v: 2 },
    { k: 'debt', n: 'Số tiền còn nợ', t: 'num', u: 'đ', v: 100000 },
    { k: 'spent', n: 'Tổng tiền đã mua', t: 'num', u: 'đ', v: 5000000 },
    { k: 'stars', n: 'Lần đánh giá gần nhất', t: 'num', u: 'sao', v: 3 },
    { k: 'refs', n: 'Số khách đã giới thiệu', t: 'num', u: 'khách', v: 1 },
    { k: 'src', n: 'Nguồn khách', t: 'pick', o: SOURCES.map(s => [s, s]) },
    { k: 'stage', n: 'Đang ở công đoạn', t: 'pick', o: STAGE },
    { k: 'rank', n: 'Hạng khách', t: 'pick', o: ['Khách mới', 'Thân thiết', 'VIP'].map(s => [s, s]) },
    { k: 'group', n: 'Nhóm chăm sóc', t: 'pick', o: Object.entries(GROUPS).map(([k, x]) => [k, x[1]]) },
    { k: 'need', n: 'Nhu cầu, dịch vụ', t: 'text', v: 'trị nám' }
  ];
  X.OPS = { num: [['>=', 'từ mức này trở lên'], ['<=', 'từ mức này trở xuống']], pick: [['is', 'là'], ['not', 'không phải']], text: [['has', 'có chữ']] };
  const FIELD = k => X.FIELDS.find(f => f.k === k);

  const S4 = names => names.map((n, i) => ({ k: 's' + (i + 1), n }));
  X.TEMPLATES = [
    { id: 'mkt', name: 'Marketing & Ưu đãi', icon: 'megaphone', goal: 'Biết tốn bao nhiêu tiền cho một khách đến', use: 'Spa chạy quảng cáo, làm chương trình ưu đãi', roles: ['page', 'cskh'], blocks: [
      { id: 'k1', t: 'so', name: 'Chi phí quảng cáo', cost: { Facebook: 2400000, Zalo: 600000, TikTok: 1200000, Website: 500000 } },
      { id: 'k2', t: 'buoc', name: 'Chương trình ưu đãi', of: 'muc', steps: S4(['Ý tưởng', 'Chờ duyệt', 'Đang chạy', 'Đã kết thúc']), cards: [{ title: 'Giáng sinh tặng đắp mặt nạ', step: 's3' }, { title: 'Voucher 15% cho khách lâu chưa đến', step: 's2' }] },
      { id: 'k3', t: 'loc', name: 'Khách nên gửi ưu đãi', conds: [{ f: 'days', op: '>=', v: 30 }] },
      { id: 'k4', t: 'tin', name: 'Tin gửi ưu đãi', when: 'loc:k3', text: 'Chào {ten}, lâu rồi {spa} chưa được gặp bạn. Tuần này spa tặng bạn 15% cho lần ghé tới, bạn muốn đặt lịch hôm nào ạ?' }] },
    { id: 'bh', name: 'Bảo hành & Khiếu nại', icon: 'shield', goal: 'Khách không hài lòng được xử lý đến cùng', use: 'Làm triệt lông, laser, khách quay lại kiểm tra hoặc làm lại', roles: ['cskh', 'letan'], blocks: [
      { id: 'k1', t: 'loc', name: 'Khách đánh giá thấp', conds: [{ f: 'stars', op: '<=', v: 3 }] },
      { id: 'k2', t: 'buoc', name: 'Xử lý bảo hành', of: 'khach', steps: S4(['Tiếp nhận', 'Hẹn kiểm tra', 'Làm lại', 'Khách hài lòng']) },
      { id: 'k3', t: 'viec', name: 'Việc bảo hành' },
      { id: 'k4', t: 'tin', name: 'Hỏi lại sau xử lý', when: 'buoc:k2:s4', text: 'Chào {ten}, {spa} cảm ơn bạn đã góp ý. Lần làm lại vừa rồi bạn thấy ổn hơn chưa ạ?' }] },
    { id: 'ctv', name: 'Cộng tác viên', icon: 'userplus', goal: 'Khách cũ giới thiệu khách mới và nhận hoa hồng', use: 'Có người giới thiệu khách, cần theo dõi và trả hoa hồng', roles: ['cskh'], blocks: [
      { id: 'k1', t: 'loc', name: 'Khách đã giới thiệu', conds: [{ f: 'refs', op: '>=', v: 1 }] },
      { id: 'k2', t: 'buoc', name: 'Theo dõi cộng tác viên', of: 'khach', steps: S4(['Mời tham gia', 'Đã đồng ý', 'Đang giới thiệu', 'Chờ trả hoa hồng']) },
      { id: 'k3', t: 'viec', name: 'Việc với cộng tác viên' },
      { id: 'k4', t: 'tin', name: 'Mời làm cộng tác viên', when: 'buoc:k2:s1', text: 'Chào {ten}, cảm ơn bạn đã giới thiệu bạn bè đến {spa}. Bạn có muốn làm cộng tác viên để nhận hoa hồng cho mỗi khách mới không ạ?' }] },
    { id: 'no', name: 'Công nợ & Trả góp', icon: 'wallet', goal: 'Thu đủ tiền gói mà không làm khách khó chịu', use: 'Bán gói lớn, khách trả nhiều lần', roles: ['cskh', 'tuvan'], blocks: [
      { id: 'k1', t: 'loc', name: 'Khách còn nợ', conds: [{ f: 'debt', op: '>=', v: 100000 }] },
      { id: 'k2', t: 'buoc', name: 'Theo dõi thu nợ', of: 'khach', steps: S4(['Nhắc lần đầu', 'Đã hẹn trả', 'Trả một phần', 'Đã trả đủ']) },
      { id: 'k3', t: 'tin', name: 'Tin nhắc nợ', when: 'loc:k1', text: 'Chào {ten}, khoản còn lại của gói {dichvu} là {no}. Bạn thanh toán ở lần đến tới hoặc chuyển khoản giúp {spa} nhé ạ.' }] },
    { id: 'dt', name: 'Đào tạo học viên', icon: 'book', goal: 'Tuyển và theo dõi học viên học nghề', use: 'Spa mở lớp dạy nghề, tuyển học viên như bán hàng', roles: ['page', 'tuvan'], blocks: [
      { id: 'k1', t: 'buoc', name: 'Tuyển học viên', of: 'muc', steps: S4(['Hỏi khóa học', 'Học thử', 'Đã đóng phí', 'Đang học', 'Tốt nghiệp']) },
      { id: 'k2', t: 'viec', name: 'Việc của lớp học' }] },
    { id: 'dn', name: 'Khách doanh nghiệp', icon: 'building', goal: 'Bán voucher số lượng lớn cho công ty, khách sạn', use: 'Có công ty, khách sạn mua cho nhân viên hoặc khách của họ', roles: ['tuvan'], blocks: [
      { id: 'k1', t: 'buoc', name: 'Hợp đồng doanh nghiệp', of: 'muc', steps: S4(['Liên hệ', 'Gửi báo giá', 'Ký hợp đồng', 'Giao voucher']) },
      { id: 'k2', t: 'viec', name: 'Việc với doanh nghiệp' }] }
  ];
  const blank = () => ({ name: '', icon: 'star', goal: '', roles: ['page', 'letan', 'tuvan', 'cskh'], blocks: [] });

  X.extendBranches = function (m) {
    const S = m.S;
    S.branches = []; S.myTemplates = [];
    let no = 0;
    const nid = p => p + (++no);
    const tick = () => { S.now += 60e3; return S.now; };
    const act = (cust, by, text, kind = 'ghichu') => { if (cust) S.acts.push({ cust, stage: '', by, kind, text, when: S.now }); };
    const branch = id => { const b = S.branches.find(x => x.id === id); must(b, 'Nhánh này không còn nữa.'); return b; };
    const block = (bid, kid) => { const k = branch(bid).blocks.find(x => x.id === kid); must(k, 'Khối này không còn nữa.'); return k; };

    /* ---------- Quyền ---------- */
    const canSee = (b, w) => w.role === 'ql' || b.by === w.name || (b.status !== 'cho' && b.roles.includes(w.role));
    const canEdit = (b, w) => w.role === 'ql' || (b.by === w.name && b.status === 'cho');
    const visible = w => S.branches.filter(b => canSee(b, w));
    const pinned = w => visible(w).filter(b => b.pin).slice(0, X.MAX_PIN);

    /* ---------- Lọc khách ---------- */
    const GET = {
      days: c => { const xs = S.cares.filter(k => k.cust === c && k.course && k.course.last).map(k => k.course.last); return xs.length ? Math.floor((S.now - Math.max(...xs)) / DAY) : null; },
      left: c => { const xs = S.cares.filter(k => k.cust === c && k.course); return xs.length ? xs.reduce((a, k) => a + m.left(k), 0) : null; },
      debt: c => { const r = m.revenue(o => o.cust === c); return r.value - r.paid; },
      spent: c => m.revenue(o => o.cust === c).value,
      stars: c => { const f = S.feedback.filter(x => x.cust === c).sort((a, b) => b.when - a.when)[0]; return f ? f.stars : null; },
      refs: c => S.refs.filter(r => r.by === c).length,
      src: c => m.byId('cust', c).src, stage: c => m.stageOf(c), rank: c => m.byId('cust', c).rank, group: c => m.groupsOf(c),
      need: c => [...S.tickets.filter(t => t.cust === c).map(t => t.need), ...S.deals.filter(d => d.cust === c).map(d => d.need), ...S.orders.filter(o => o.cust === c).flatMap(o => o.items.map(i => i.n))].join(' ').toLowerCase()
    };
    function test(cid, { f, op, v }) {
      const x = GET[f](cid);
      if (op === '>=') return x !== null && x >= +v;
      if (op === '<=') return x !== null && x <= +v;
      if (op === 'has') return x.includes(String(v).trim().toLowerCase());
      const hit = Array.isArray(x) ? x.includes(v) : x === v;
      return op === 'is' ? hit : !hit;
    }
    const match = conds => S.cust.filter(c => conds.every(k => test(c.id, k)));
    const showVal = (cid, f) => { const x = GET[f](cid), F = FIELD(f); if (x === null || x === undefined) return 'Chưa có'; if (F.t === 'num') return F.u === 'đ' ? m.money(x) : `${x} ${F.u}`; if (f === 'group') return x.map(k => GROUPS[k][1]).join(', ') || 'Chưa có'; if (F.t === 'pick') return (F.o.find(o => o[0] === x) || [0, x])[1]; return ''; };
    const condText = k => { const F = FIELD(k.f), v = F.t === 'num' ? (F.u === 'đ' ? m.money(+k.v) : `${k.v} ${F.u}`) : F.t === 'pick' ? (F.o.find(o => o[0] === k.v) || [0, '…'])[1] : `“${k.v}”`; return `${F.n} ${{ '>=': 'từ', '<=': 'tối đa', is: 'là', not: 'không phải', has: 'có chữ' }[k.op]} ${v}${k.op === '>=' ? ' trở lên' : ''}`; };

    /* ---------- Tạo, sửa, duyệt ---------- */
    function check(d, id) {
      const name = String(d.name || '').trim();
      must(name, 'Đặt tên cho nhánh.');
      must(name.length <= 32, 'Tên nhánh dài quá 32 chữ.');
      must(!S.branches.some(b => b.id !== id && b.name.toLowerCase() === name.toLowerCase()), `Đã có nhánh tên "${name}".`);
      must(d.roles.length, 'Chọn ít nhất một vai trò được dùng nhánh.');
      must(d.blocks.length, 'Thêm ít nhất một khối chức năng.');
      must(d.blocks.length <= 6, 'Một nhánh có tối đa 6 khối.');
      d.blocks.forEach(k => {
        const at = `Khối "${k.name || X.BLOCKS[k.t].n}"`;
        must(String(k.name || '').trim(), `Đặt tên cho khối ${X.BLOCKS[k.t].n}.`);
        if (k.t === 'loc') { must(k.conds.length, `${at}: thêm ít nhất một điều kiện.`); must(k.conds.every(c => String(c.v ?? '').trim() !== '' && (FIELD(c.f).t !== 'num' || (Number.isFinite(+c.v) && +c.v >= 0))), `${at}: điền giá trị cho từng điều kiện.`); }
        if (k.t === 'buoc') { must(k.steps.length >= 2, `${at}: cần ít nhất 2 bước.`); must(k.steps.every(s => s.n.trim()), `${at}: đặt tên cho từng bước.`); }
        if (k.t === 'tin') { must(String(k.text || '').trim(), `${at}: soạn nội dung tin.`); must(triggers(d).some(x => x[0] === k.when), `${at}: chọn lúc nào thì soạn tin.`); }
      });
      return name;
    }
    /* Các lúc có thể soạn tin: khách nằm trong danh sách lọc, hoặc khách đang ở một bước của quy trình */
    function triggers(d) {
      return d.blocks.flatMap(k => k.t === 'loc' ? [[`loc:${k.id}`, `Khách nằm trong "${k.name}"`]] : k.t === 'buoc' && k.of === 'khach' ? k.steps.map(s => [`buoc:${k.id}:${s.k}`, `Khách ở bước "${s.n}"`]) : []);
    }
    function save(d, who, id) {
      const name = check(d, id), old = id && branch(id);
      if (old) must(canEdit(old, who), 'Bạn không được sửa nhánh này.');
      tick();
      const bid = old ? old.id : nid('nb');
      const blocks = clone(d.blocks).map(k => {
        const p = old && old.blocks.find(x => x.id === k.id);
        k.name = k.name.trim();
        if (k.t === 'loc') k.conds.forEach(c => { if (FIELD(c.f).t === 'num') c.v = +c.v; });
        if (k.t === 'buoc') {
          k.cards = clone((p && p.cards) || k.cards || []);
          if (p && p.of !== k.of) must(!k.cards.length, `Khối "${k.name}" đang có thẻ, không đổi được loại thẻ.`);
          k.cards.forEach(c => { c.id = c.id || nid('the'); c.since = c.since || S.now; c.cust = c.cust || null; if (!k.steps.some(s => s.k === c.step)) c.step = k.steps[0].k; });
        }
        if (k.t === 'viec') k.tasks = clone((p && p.tasks) || []);
        if (k.t === 'tin') k.sent = clone((p && p.sent) || {});
        if (k.t === 'so') k.cost = clone((p && p.cost) || k.cost || {});
        return k;
      });
      const base = { name, icon: d.icon, goal: String(d.goal || '').trim(), roles: [...d.roles], blocks };
      if (old) return Object.assign(old, base);
      const b = { id: bid, ...base, by: who.name, byRole: who.role, created: S.now, status: who.role === 'ql' ? 'thu' : 'cho', pin: S.branches.filter(x => x.pin).length < X.MAX_PIN };
      S.branches.push(b);
      return b;
    }
    const boss = w => must(w.role === 'ql', 'Chỉ Quản lý được làm việc này.');
    function approve(id, who) { boss(who); const b = branch(id); must(b.status === 'cho', 'Nhánh này đã được duyệt.'); tick(); b.status = 'thu'; b.approved = S.now; return b; }
    function official(id, who) { boss(who); const b = branch(id); must(b.status === 'thu', 'Chỉ nhánh đang chạy thử mới đưa lên chính thức.'); tick(); b.status = 'chinhthuc'; return b; }
    function remove(id, who) { const b = branch(id); must(canEdit(b, who), 'Bạn không được xóa nhánh này.'); S.branches.splice(S.branches.indexOf(b), 1); return b; }
    function setPin(id, on, who) { boss(who); const b = branch(id); if (on) must(S.branches.filter(x => x.pin).length < X.MAX_PIN, `Trung tâm chỉ hiện ${X.MAX_PIN} nhánh. Bỏ ghim một nhánh khác trước.`); b.pin = on; return b; }
    /* Lưu làm mẫu chung: giữ cách ghép, bỏ dữ liệu khách của spa này */
    function toTemplate(id, who) {
      boss(who); const b = branch(id); must(b.status === 'chinhthuc', 'Nhánh cần lên chính thức trước khi thành mẫu chung.');
      must(!S.myTemplates.some(t => t.name === b.name), 'Mẫu này đã có.');
      const blocks = clone(b.blocks); blocks.forEach(k => { delete k.cards; delete k.tasks; delete k.sent; delete k.cost; });
      const t = { id: nid('mau'), name: b.name, icon: b.icon, goal: b.goal, use: `Mẫu chung, ${b.by} đề xuất`, roles: [...b.roles], blocks, mine: true };
      S.myTemplates.push(t); return t;
    }
    const templates = () => [...X.TEMPLATES, ...S.myTemplates];
    const fromTemplate = tid => { const t = templates().find(x => x.id === tid); if (!t) return blank(); const d = clone(t); return { name: d.name, icon: d.icon, goal: d.goal, roles: d.roles, blocks: d.blocks }; };

    /* ---------- Dùng nhánh ---------- */
    const guard = (bid, who) => { const b = branch(bid); must(canSee(b, who), 'Vai trò này không được dùng nhánh.'); return b; };
    function addCard(bid, kid, { cust, title, note, step }, who) {
      guard(bid, who); const k = block(bid, kid);
      if (k.of === 'khach') { must(cust && m.byId('cust', cust), 'Chọn khách.'); must(!k.cards.some(c => c.cust === cust), `${m.byId('cust', cust).name} đã có trong quy trình này.`); }
      else must(String(title || '').trim(), 'Nhập tên thẻ.');
      tick();
      const c = { id: nid('the'), cust: k.of === 'khach' ? cust : null, title: k.of === 'khach' ? '' : title.trim(), note: String(note || '').trim(), step: step || k.steps[0].k, since: S.now };
      k.cards.push(c); act(c.cust, who.name, `Vào nhánh ${branch(bid).name}, bước "${k.steps.find(s => s.k === c.step).n}"`);
      return c;
    }
    const cardOf = (bid, kid, cid) => { const c = block(bid, kid).cards.find(x => x.id === cid); must(c, 'Thẻ này không còn nữa.'); return c; };
    function moveCard(bid, kid, cid, step, who) {
      guard(bid, who); const k = block(bid, kid), c = cardOf(bid, kid, cid), s = k.steps.find(x => x.k === step); must(s, 'Bước này không còn nữa.');
      if (c.step === step) return s;
      tick(); c.step = step; c.since = S.now; act(c.cust, who.name, `Nhánh ${branch(bid).name}: sang bước "${s.n}"`); return s;
    }
    const noteCard = (bid, kid, cid, note, who) => { guard(bid, who); cardOf(bid, kid, cid).note = String(note || '').trim(); };
    function dropCard(bid, kid, cid, who) { guard(bid, who); const k = block(bid, kid), c = cardOf(bid, kid, cid); tick(); k.cards.splice(k.cards.indexOf(c), 1); act(c.cust, who.name, `Gỡ khỏi nhánh ${branch(bid).name}`); }
    function addTask(bid, kid, { what, owner, due, cust }, who) { guard(bid, who); must(String(what || '').trim(), 'Nhập việc cần làm.'); must(Number.isFinite(due), 'Chọn hạn làm việc.'); const k = block(bid, kid); tick(); const t = { id: nid('viec'), what: what.trim(), owner, due, cust: cust || null, done: null }; k.tasks.push(t); return t; }
    function doneTask(bid, kid, tid, who) { guard(bid, who); const t = block(bid, kid).tasks.find(x => x.id === tid); must(t, 'Việc này không còn nữa.'); tick(); t.done = t.done ? null : S.now; if (t.done) act(t.cust, who.name, `Xong việc: ${t.what}`); return t; }

    /* Tin chờ duyệt. Khách đã nhận tin trong ngày thì giữ lại, tránh nhiều nhánh cùng nhắn một người */
    const gotToday = c => S.acts.some(a => a.cust === c && a.kind === 'tin' && m.dayDiff(a.when) === 0);
    function targets(b, k) {
      const [t, kid, step] = String(k.when).split(':'), src = b.blocks.find(x => x.id === kid);
      if (!src) return [];
      return t === 'loc' ? match(src.conds).map(c => c.id) : (src.cards || []).filter(c => c.cust && c.step === step).map(c => c.cust);
    }
    const queue = (b, k) => targets(b, k).filter(c => !(k.sent || {})[c]).map(c => ({ cust: c, held: gotToday(c) }));
    function fillText(text, cid) {
      const c = m.byId('cust', cid), o = S.orders.filter(x => x.cust === cid).sort((a, b) => a.when - b.when).pop(), t = S.tickets.filter(x => x.cust === cid).pop();
      const v = { ten: c.name.split(' ').pop(), spa: 'Hương Spa', dichvu: o ? o.items[0].n : t ? t.need : 'dịch vụ', sobuoi: String(GET.left(cid) ?? 0), no: m.money(GET.debt(cid)) };
      return String(text).replace(/\{(\w+)\}/g, (x, n) => v[n] ?? x);
    }
    function sendMsg(bid, kid, cid, who) { const b = guard(bid, who), k = block(bid, kid); must(!k.sent[cid], 'Tin này đã xử lý rồi.'); must(!gotToday(cid), `${m.byId('cust', cid).name} đã nhận một tin trong hôm nay.`); tick(); k.sent[cid] = { when: S.now, by: who.name, ok: true }; act(cid, who.name, `Nhánh ${b.name}, duyệt gửi: ${fillText(k.text, cid)}`, 'tin'); }
    function skipMsg(bid, kid, cid, who) { guard(bid, who); const k = block(bid, kid); tick(); k.sent[cid] = { when: S.now, by: who.name, ok: false }; }

    /* Chi phí theo nguồn, tính trong 30 ngày gần nhất */
    function setCost(bid, kid, src, v, who) { guard(bid, who); must(Number.isFinite(v) && v >= 0, 'Chi phí phải là số từ 0 trở lên.'); block(bid, kid).cost[src] = v; }
    function costRows(k) {
      const near = t => S.now - t < 30 * DAY;
      const rows = SOURCES.map(src => {
        const tk = S.tickets.filter(t => t.src === src && near(t.created)), came = src === 'Trực tiếp' ? S.handovers.filter(h => h.from === 'tt' && near(h.when)).length : tk.filter(t => t.stage === 'daden').length;
        const od = S.orders.filter(o => near(o.when) && (o.ticket ? m.byId('tickets', o.ticket).src : m.custOf(o).src) === src), rev = od.reduce((a, o) => a + o.value, 0), cost = +(k.cost || {})[src] || 0;
        return { src, cost, lead: tk.length, came, orders: od.length, rev };
      });
      const sum = rows.reduce((a, r) => ({ src: 'Tổng', cost: a.cost + r.cost, lead: a.lead + r.lead, came: a.came + r.came, orders: a.orders + r.orders, rev: a.rev + r.rev }), { cost: 0, lead: 0, came: 0, orders: 0, rev: 0 });
      return { rows: rows.filter(r => r.cost || r.lead || r.came || r.orders), sum };
    }

    const count = (b, k) => k.t === 'loc' ? match(k.conds).length : k.t === 'buoc' ? k.cards.length : k.t === 'viec' ? k.tasks.filter(t => !t.done).length : k.t === 'tin' ? queue(b, k).filter(q => !q.held).length : null;
    const urgent = (b, k) => k.t === 'tin' ? count(b, k) : k.t === 'viec' ? k.tasks.filter(t => !t.done && t.due < S.now).length : 0;
    const badge = (b, w) => (w.role === 'ql' && b.status === 'cho' ? 1 : 0) + b.blocks.reduce((a, k) => a + urgent(b, k), 0);
    const cardsOf = (cid, w) => visible(w).flatMap(b => b.blocks.filter(k => k.t === 'buoc').flatMap(k => k.cards.filter(c => c.cust === cid).map(c => ({ b, k, c, step: k.steps.find(s => s.k === c.step) }))));

    /* ---------- Lưu và nạp lại (trình duyệt của người dùng) ---------- */
    const dump = () => JSON.stringify({ v: 1, no, branches: S.branches, mine: S.myTemplates });
    function load(json) {
      const d = JSON.parse(json);
      if (!d || d.v !== 1 || !Array.isArray(d.branches)) return false;
      const has = c => !c || !!m.byId('cust', c);
      d.branches.forEach(b => b.blocks.forEach(k => { if (k.cards) k.cards = k.cards.filter(c => has(c.cust)); if (k.tasks) k.tasks = k.tasks.filter(t => has(t.cust)); if (k.sent) Object.keys(k.sent).forEach(c => { if (!has(c)) delete k.sent[c]; }); }));
      S.branches = d.branches; S.myTemplates = d.mine || []; no = d.no || 0;
      return true;
    }

    m.br = { branch, block, canSee, canEdit, visible, pinned, match, condText, showVal, check, triggers, save, approve, official, remove, setPin, toTemplate, templates, fromTemplate, blank,
      addCard, moveCard, noteCard, dropCard, addTask, doneTask, queue, sendMsg, skipMsg, fillText, setCost, costRows, count, urgent, badge, cardsOf, dump, load };
    return m;
  };
})(typeof window !== 'undefined' ? window : globalThis);
