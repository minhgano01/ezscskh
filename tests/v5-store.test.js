/* Kiểm tra luật nghiệp vụ V5 (ba công đoạn). Chạy: node --test */
const test = require('node:test');
const assert = require('node:assert/strict');
require('../assets/js/v5-store.js');
require('../assets/js/v5-report.js');
const V5S = globalThis.V5, { createStore, report, HOUR, DAY } = V5S;
const mk = () => createStore(() => new Date(2026, 11, 24, 10, 30).getTime());
const by = (m, n, k) => m.recs().find(t => t.k === k && m.isActive(t) && m.get.cust(t.cust).name === n), conv = (m, n) => m.S.convs.find(c => c.name === n);
const LASER = [{ n: 'Trị nám Laser 10 buổi', q: 1 }];
const SERUM = [{ n: 'Serum phục hồi da 30ml', q: 1 }];
/* đi nhanh tới một Deal đã tiếp nhận */
const deal = (m, n = 'Hồ Ngọc Vy', owner = 'Thu Trang') => { const d = m.arrive(by(m, n, 'page').id, { owner, x: 'Khách hỏi kỹ giá' }); m.receive(d.id); return d; };

test('khách đi đủ ba công đoạn: ticket, Deal, đơn hàng, hồ sơ chăm sóc', () => {
  const m = mk(), t = by(m, 'Hồ Ngọc Vy', 'page'); m.book(t.id, m.now() + 48 * HOUR, 'Trị nám Laser 10 buổi'); assert.ok(t.sched.length, 'có tin nhắc lịch đang chờ'); m.addTask(t.id, 'Gọi xác nhận', m.now() + HOUR);
  const d = m.arrive(t.id, { owner: 'Thu Trang', x: 'Khách hỏi kỹ giá' }); assert.equal(m.isActive(t), false); assert.equal(t.next, d.id); assert.equal(d.src, t.src); assert.equal(d.got, false);
  assert.equal(t.sched.length, 0, 'dừng tin nhắc của công đoạn cũ'); assert.ok(t.tasks.every(z => z.done), 'bỏ việc chưa làm của công đoạn cũ'); assert.ok(m.S.runs.some(x => x.st === 'dung' && x.rec === t.id));
  const b = m.giveTo(d); assert.equal(b.x, 'Khách hỏi kỹ giá'); assert.equal(b.st, 'cho'); assert.equal(conv(m, 'Hồ Ngọc Vy').owner, 'Thu Trang', 'hội thoại đi theo người nhận');
  assert.throws(() => m.quote(d.id, { items: LASER, off: 0 }), /Tiếp nhận khách trước/); m.receive(d.id, { res: 'Đủ thông tin' }); assert.equal(b.st, 'nhan'); assert.equal(b.gotBy, 'Thu Trang'); assert.equal(d.stage, 'dtv'); assert.throws(() => m.receive(d.id), /đã được tiếp nhận/);
  m.talk(d.id, { real: 'Nám hai má', result: 'Khách đang cân nhắc', note: '' }); assert.equal(d.stage, 'cqd'); assert.throws(() => m.win(d.id, { paid: 0 }), /Lập báo giá/);
  m.quote(d.id, { items: LASER, off: 0 }); assert.equal(d.stage, 'bgm'); assert.throws(() => m.win(d.id, { paid: d.quote.total + 1 }), /Số tiền thu/);
  const r = m.win(d.id, { paid: 5e6, who: 'Ngọc Anh', x: 'Hẹn buổi đầu trong tuần' }), c = m.get.cust(d.cust); assert.equal(r.order.total, d.quote.total); assert.equal(c.pf.orders[0].id, r.order.id); assert.equal(c.pf.cards[0].total, 10); assert.ok(c.tags.includes('Khách cũ'));
  assert.equal(r.kase.got, false); assert.equal(r.kase.stage, 'vmlt'); m.receive(r.kase.id); assert.equal(m.giveTo(r.kase).gotBy, 'Ngọc Anh');
  const p = m.trip(d.cust); assert.equal(p.turns.length, 1); assert.deepEqual([p.turns[0].page.id, p.turns[0].spa.id, p.turns[0].cskh.id], [t.id, d.id, r.kase.id]); assert.equal(p.sum, r.order.total, 'mỗi đơn chỉ tính một lần'); assert.deepEqual(p.who, ['Mai Anh', 'Thu Trang', 'Ngọc Anh']);
});
test('chỉ ticket có lịch hẹn mới bàn giao được', () => { const m = mk(); assert.throws(() => m.arrive(by(m, 'Trần Kim Oanh', 'page').id), /Chưa có lịch hẹn/); });
test('ưu đãi vượt mức phải chờ quản lý duyệt', () => {
  const m = mk(), d = deal(m); m.setMe('Thu Trang'); m.quote(d.id, { items: LASER, off: 10 }); assert.equal(d.quote.st, 'ok');
  m.quote(d.id, { items: LASER, off: 20 }); assert.equal(d.quote.st, 'cho'); assert.throws(() => m.win(d.id, { paid: 0 }), /chờ quản lý duyệt/); assert.throws(() => m.approve(d.id, true), /Chỉ quản lý/);
  m.setMe('Administrator'); m.approve(d.id, false); assert.equal(d.quote.off, 10); assert.equal(d.quote.total, 13500000); m.setMe('Thu Trang'); m.quote(d.id, { items: LASER, off: 20 }); m.setMe('Administrator'); m.approve(d.id, true); assert.equal(d.quote.total, 12000000); m.setMe('Thu Trang'); assert.ok(m.win(d.id, { paid: 0 }).order);
});
test('khách chưa chốt: lưu lý do, hẹn liên hệ lại, vào báo cáo', () => {
  const m = mk(), d = deal(m), n = report(m).why['Cân nhắc chi phí']; assert.throws(() => m.hold(d.id, {}), /lý do chưa chốt/);
  m.hold(d.id, { why: 'Cân nhắc chi phí', stage: 'cqd', again: m.now() + DAY }); assert.equal(m.nextTask(d).x, 'Liên hệ lại khách chưa chốt'); assert.equal(m.isActive(d), true); assert.equal(report(m).why['Cân nhắc chi phí'], n + 1);
});
test('phân quyền: thấy đúng khách, làm đúng việc của bộ phận mình', () => {
  const m = mk(), t = by(m, 'Đỗ Hải Yến', 'page'); assert.equal(t.owner, 'Ngọc Lan'); m.setMe('Mai Anh'); assert.equal(m.inScope(t), false); assert.throws(() => m.addNote(t.id, 'x'), /chỉ xem được/);
  const mine = by(m, 'Hồ Ngọc Vy', 'page'), d = m.arrive(mine.id, {}); assert.equal(m.inScope(d), true, 'vẫn theo dõi được khách mình bàn giao'); assert.equal(m.canEdit(d), false); assert.throws(() => m.receive(d.id, { owner: 'Mai Anh' }), /chưa có quyền/);
  m.setMe('Minh Hà'); assert.equal(m.inScope(d), false, 'khác cơ sở'); m.setMe('Thu Trang'); assert.equal(m.inScope(d), true); m.receive(d.id); assert.equal(d.owner, 'Thu Trang');
  m.setMe('Ngọc Anh'); assert.throws(() => m.walkIn({ name: 'A', phone: '0900000999' }) && 0 || m.quote(d.id, { items: LASER }), /quyền|chỉ xem/); assert.throws(() => m.savePerms({}, 10), /Chỉ quản lý/);
});
test('đổi quyền thì áp dụng ngay', () => {
  const m = mk(), p = structuredClone(m.S.perms); p.page.online = 'x'; m.savePerms(p, 25); m.setMe('Mai Anh'); assert.equal(m.canEdit(by(m, 'Hồ Ngọc Vy', 'page')), false);
  m.setMe('Administrator'); p.page.online = '1'; m.savePerms(p, 25); const d = deal(m); m.setMe('Thu Trang'); m.quote(d.id, { items: LASER, off: 25 }); assert.equal(d.quote.st, 'ok');
});
test('CSKH: ghi buổi thì nhóm tự đổi, hết buổi thì không ghi thêm', () => {
  const m = mk(), t = by(m, 'Nguyễn Thu Hà', 'cskh'), x = m.get.cust(t.cust).pf.cards[0]; assert.equal(x.used, 3); assert.equal(t.stage, 'dang');
  for (let i = 0; i < 5; i++) m.session(t.id, 0); assert.equal(x.used, 8); assert.equal(t.stage, 'saphet'); m.session(t.id, 0); m.session(t.id, 0); assert.throws(() => m.session(t.id, 0), /hết số buổi/);
});
test('khách đến theo lịch ở CSKH thì tự ghi một buổi', () => { const m = mk(), t = by(m, 'Nguyễn Thu Hà', 'cskh'), x = m.get.cust(t.cust).pf.cards[0]; m.book(t.id, m.now() + HOUR, x.n); m.came(t.id); assert.equal(x.used, 4); assert.equal(t.booking.st, 'den'); });
test('đánh giá thấp thì báo quản lý, phản hồi có kết quả xử lý', () => {
  const m = mk(), t = by(m, 'Nguyễn Thu Hà', 'cskh'); m.survey(t.id, { score: 5 }); const n = m.S.runs.length; m.survey(t.id, { score: 2, note: 'Đợi lâu' }); assert.ok(m.S.runs.length > n); assert.equal(t.survey.score, 2);
  const p = m.issue(t.id, { kind: 'Phản ứng sau khi làm', x: 'Da hơi đỏ', to: 'Kỹ thuật viên' }); assert.throws(() => m.solve(t.id, p.id, ' '), /kết quả/); m.solve(t.id, p.id, 'Đã kiểm tra da'); assert.equal(p.st, 'xong');
});
test('nhu cầu mới quay lại công đoạn 01 hoặc 02, hồ sơ chăm sóc giữ nguyên', () => {
  const m = mk(), t = by(m, 'Nguyễn Thu Hà', 'cskh'), z = m.wants(t.id, { to: 'page', need: 'Trị mụn lưng' }); assert.equal(z.k, 'page'); assert.equal(m.isActive(t), true); assert.throws(() => m.wants(t.id, { to: 'spa', need: 'Khác' }), /đang có ticket/); assert.equal(m.trip(t.cust).turns.length, 2);
  const m2 = mk(), u = by(m2, 'Nguyễn Thu Hà', 'cskh'), d = m2.wants(u.id, { to: 'spa', need: 'Trị nám' }); m2.receive(d.id, { owner: 'Thu Trang' }); m2.quote(d.id, { items: LASER }); const r = m2.win(d.id, { paid: 0 });
  assert.equal(r.kase.id, u.id, 'gộp vào hồ sơ đang mở'); assert.equal(m2.trip(u.cust).sum, 27000000); assert.equal(m2.giveTo(u).st, 'nhan');
});
test('khách giới thiệu bạn thành ticket nguồn Giới thiệu', () => { const m = mk(), t = by(m, 'Nguyễn Thu Hà', 'cskh'), n = m.get.cust(t.cust).pf.refs.length, r = m.refer(t.id, { name: 'Bạn mới', phone: '0900000888', need: 'Soi da' }); assert.equal(r.ticket.src, 'Giới thiệu'); assert.equal(m.get.cust(t.cust).pf.refs.length, n + 1); });
test('bỏ qua bước: khách đến thẳng cơ sở, đơn mua online', () => {
  const m = mk(), w = m.walkIn({ name: 'Khách lạ', phone: '0900000901', need: 'Gội đầu', b: 'hn', owner: 'Thu Trang' }); assert.equal(w.deal.src, 'Trực tiếp'); assert.equal(m.trip(w.cust.id).turns[0].page, null);
  assert.throws(() => m.walkIn({ name: 'x', phone: m.get.cust(by(m, 'Hồ Ngọc Vy', 'page').cust).phone }), /Đã đến/);
  const o = m.online({ name: 'Mua online', phone: '0900000902', src: 'Shopee', items: SERUM, owner: 'Thanh Vy', b: 'sg' }); assert.equal(o.kase.stage, 'vmsp'); assert.equal(o.kase.got, true); assert.equal(o.kase.src, 'Shopee'); const p = m.trip(o.cust.id); assert.equal(p.turns.length, 1); assert.equal(p.sum, o.order.total);
});
test('lưu số từ chat: khách đang ở cơ sở thì gắn vào Deal, không mở ticket mới', () => {
  const m = mk(), r = m.savePhone(conv(m, 'Nguyễn Hà My').id, '0900 000 221'); assert.equal(r.ticket.k, 'page'); const n = m.S.tickets.length, phone = m.get.cust(by(m, 'Trương Mỹ Duyên', 'spa').cust).phone; const z = m.savePhone(conv(m, 'Đặng Thu Trang').id, phone); assert.equal(z.ticket.k, 'spa'); assert.equal(m.S.tickets.length, n);
});
test('automation chỉ chạy cho đúng bộ phận', () => { const m = mk(); m.S.rules.forEach(r => { const d = m.deptOf(r); assert.ok(['chat', 'all', 'page', 'spa', 'cskh'].includes(d), r.n); if (r.tr.v && ['stage', 'dstage', 'cstage'].includes(r.tr.k)) assert.ok(m.stages(m.pipeOf(r)).some(s => s.id === r.tr.v), r.n); }); });
test('báo cáo: số nền khớp nhau, thao tác mới được cộng thêm', () => {
  const m = mk(), a = report(m), base = a.all.slice(); assert.equal(a.sum(() => 1, 2), base[3]); assert.equal(a.sum(() => 1, 3), base[4]); assert.equal(a.sum(() => 1, 4), base[5]); for (const i of [0, 1, 2]) assert.equal(Object.values(a.page).reduce((s, x) => s + x[i], 0), base[i]);
  assert.equal(Object.values(a.care).reduce((s, x) => s + x[11], 0), base[6]); assert.equal(Object.values(a.care).reduce((s, x) => s + x[12], 0), base[7]); assert.equal(Object.values(a.care).reduce((s, x) => s + x[0], 0), base[4]);
  const d = deal(m); m.quote(d.id, { items: LASER }); m.win(d.id, { paid: 0, who: 'Ngọc Anh' }); const b = report(m); assert.equal(b.all[3], base[3] + 1); assert.equal(b.all[4], base[4] + 1); assert.equal(b.all[5], base[5] + 15); assert.equal(b.sum(x => x[0] === 'Mai Anh' && x[1] === 'Thu Trang', 3), 55);
  const k = by(m, 'Nguyễn Thu Hà', 'cskh'); m.resell(k.id, { items: SERUM, paid: 0 }); assert.equal(report(m).all[6], base[6] + 1);
});
test('dữ liệu mẫu nhất quán', () => {
  const m = mk(), ids = m.recs().map(t => t.id), phones = m.S.custs.map(c => c.phone).filter(Boolean); assert.equal(new Set(ids).size, ids.length); assert.equal(new Set(phones).size, phones.length);
  m.recs().forEach(t => { assert.ok(m.get.cust(t.cust), t.id); assert.ok(t.log.every(x => x.t >= t.created && x.t <= m.now()), t.id); assert.ok(!t.stage || m.stageOf(t), t.id); if (t.next) assert.ok(m.get.rec(t.next), t.id); if (t.owner) assert.equal(globalThis.V5.USERS[t.owner].r, t.k, t.id); });
  m.S.gives.forEach(b => { assert.ok(m.get.rec(b.z), b.id); if (b.st === 'nhan') assert.ok(b.gotBy && b.gotAt >= b.at, b.id); }); m.S.cases.filter(t => m.isActive(t)).forEach(t => assert.equal(t.stage, m.groupOf(t), t.id));
  m.S.deals.filter(t => t.won).forEach(t => assert.equal(m.orderOf(m.get.cust(t.cust), t.order).total, t.quote.total, t.id));
});
test('xóa trạng thái của bộ phận nào thì chỉ khách bộ phận đó bị chuyển', () => {
  const m = mk(), d = structuredClone(m.S.pipes.spa); d.stages = d.stages.filter(s => s.id !== 'bgm'); assert.throws(() => m.savePipe('spa', d), /đang có/); const n = m.countIn('spa', 'bgm') + m.countIn('spa', 'cqd'); m.savePipe('spa', d, { bgm: 'cqd' }); assert.equal(m.countIn('spa', 'cqd'), n); const x = deal(m); m.quote(x.id, { items: LASER }); assert.equal(x.stage, 'dtv', 'trạng thái đã xóa thì giữ nguyên');
});

/* ---------- 8 phần bổ sung theo bản đang chạy ---------- */
const iso = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const names = (m, k, x) => m.recs().filter(t => t.k === k && m.isActive(t) && m.fits(t, x)).map(t => m.get.cust(t.cust).name).sort();

test('bộ lọc Page: ngày tạo, ngày hẹn, ngày nhắc', () => {
  const m = mk(), d = iso(m.now()), all = m.recs().filter(t => t.k === 'page' && m.isActive(t));
  assert.deepEqual(names(m, 'page', {}).length, all.length, 'không nhập gì thì giữ đủ khách');
  assert.deepEqual(names(m, 'page', { ap1: d, ap2: d }), ['Hồ Ngọc Vy', 'Phan Thị Yến', 'Trịnh Hải Yến']); assert.deepEqual(names(m, 'page', { ap1: iso(m.now() + 2 * DAY) }), ['Tạ Thu Huyền']);
  const a = names(m, 'page', { cr1: iso(m.now() - DAY) }), z = names(m, 'page', { cr2: iso(m.now() - 2 * DAY) }); assert.ok(a.length && z.length); assert.equal(a.length + z.length, all.length, 'hai khoảng liền nhau không sót, không trùng');
  const r = names(m, 'page', { rm1: iso(m.now() + DAY) }); assert.ok(r.includes('Ngô Diệu Linh')); assert.ok(!r.includes('Trần Kim Oanh'));
  assert.throws(() => m.checkFilter({ ap1: '2026-12-25', ap2: '2026-12-24' }), /trước ngày kết thúc/); m.checkFilter({ bd1: '2026-12-25', bd2: '2026-01-05' });
});
test('bộ lọc CSKH: số ngày chưa đến, sinh nhật, đơn hàng, dịch vụ, đánh giá, sản phẩm sắp hết', () => {
  const m = mk(), at = n => m.get.cust(by(m, n, 'cskh').cust).id;
  assert.equal(m.away(at('Phùng Ngọc Hân')) >= 45, true); const L = names(m, 'cskh', { away: '45' }); assert.ok(L.includes('Phùng Ngọc Hân')); assert.ok(!L.includes('Nguyễn Thu Hà'));
  const n = m.away(at('Nguyễn Thu Hà')); assert.ok(names(m, 'cskh', { away: String(n), eq: true }).includes('Nguyễn Thu Hà')); assert.ok(!names(m, 'cskh', { away: String(n - 1), eq: true }).includes('Nguyễn Thu Hà'));
  assert.deepEqual(names(m, 'cskh', { bd1: '2026-12-24', bd2: '2027-01-07' }), ['Lưu Hồng Vân'], 'khoảng qua năm mới'); assert.deepEqual(names(m, 'cskh', { bd1: '2026-02-01', bd2: '2026-02-28' }), ['Hoàng Bích Ngọc']);
  assert.deepEqual(names(m, 'cskh', { rate: '3' }), ['Phùng Ngọc Hân']); assert.ok(names(m, 'cskh', { rate: '0' }).includes('Mai Phương')); assert.ok(names(m, 'cskh', { low: '7' }).includes('Quách Thu Nga')); assert.ok(!names(m, 'cskh', { low: '7' }).includes('Mai Phương'));
  assert.ok(names(m, 'cskh', { or1: iso(m.now() - 3 * DAY) }).includes('Trần Thị Thanh')); assert.ok(names(m, 'cskh', { svn: 'Chăm sóc da chuyên sâu 10 buổi', sv1: iso(m.now() - 30 * DAY) }).includes('Nguyễn Thu Hà')); assert.deepEqual(names(m, 'cskh', { left: '2' }), ['Hoàng Bích Ngọc']);
  assert.deepEqual(names(m, 'cskh', { label: 'Tri ân khách cũ' }), ['Lưu Hồng Vân', 'Phan Thị Yến']);
});
test('lịch nhắc chung: làm xong thì ghi vào lịch sử chăm sóc', () => {
  const m = mk(), L = m.reminders('page'), late = L.filter(r => !r.x.done && r.x.due < m.now()); assert.ok(late.length); assert.ok(L[0].x.due <= L[1].x.due, 'gần hạn lên trước');
  const { t, x } = late[0], n = m.careLog('page').length; m.doTask(t.id, x.id, { result: 'Khách nghe máy', note: 'Hẹn cuối tuần' }); assert.equal(x.done, true); assert.equal(x.res, 'Khách nghe máy'); assert.equal(m.careLog('page').length, n + 1); assert.equal(m.careLog('page')[0].g.note, 'Hẹn cuối tuần'); assert.throws(() => m.doTask(t.id, x.id, { result: 'Đã làm xong' }), /đã làm rồi/);
  const o = m.reminders('page').find(r => !r.x.done); m.doTask(o.t.id, o.x.id, { result: 'Đã làm xong' }); assert.equal(m.careLog('page')[0].g.x, `Đã làm: ${o.x.x}`);
  const p = m.reminders('page').find(r => !r.x.done && m.isActive(r.t)); assert.throws(() => m.doTask(p.t.id, p.x.id, { result: 'Hẹn gọi lại', again: m.now() - 1 }), /Giờ gọi lại/); assert.equal(p.x.done, false); m.doTask(p.t.id, p.x.id, { result: 'Hẹn gọi lại', again: m.now() + DAY }); assert.ok(p.t.tasks.some(z => !z.done && z.x === 'Gọi lại theo hẹn'));
  m.setMe('Mai Anh'); assert.ok(m.reminders('page').every(r => m.inScope(r.t))); assert.ok(m.careLog('page').every(r => m.inScope(r.t)));
});
test('chuyển hết khách sang nhân viên khác', () => {
  const m = mk(), r = m.heldBy('page', 'Mai Anh'), n = r.recs.length, d = m.recs().filter(t => t.owner === 'Mai Anh' && !m.isActive(t)).length; assert.ok(n > 3 && r.tasks && r.convs.length);
  assert.throws(() => m.moveAll('page', 'Mai Anh', 'Mai Anh'), /khác nhau/); assert.throws(() => m.moveAll('page', 'Mai Anh', 'Thu Trang'), /Chọn nhân viên/); m.setMe('Ngọc Lan'); assert.throws(() => m.moveAll('page', 'Mai Anh', 'Ngọc Lan'), /chưa có quyền/); m.setMe('Administrator');
  const was = m.heldBy('page', 'Ngọc Lan').recs.length; m.moveAll('page', 'Mai Anh', 'Ngọc Lan', { why: 'Nghỉ việc' }); assert.equal(m.heldBy('page', 'Mai Anh').recs.length, 0); assert.equal(m.heldBy('page', 'Ngọc Lan').recs.length, was + n); assert.ok(!m.S.convs.some(c => c.owner === 'Mai Anh')); assert.equal(m.recs().filter(t => t.owner === 'Mai Anh' && !m.isActive(t)).length, d, 'hồ sơ đã kết thúc giữ người cũ');
  assert.equal(r.recs[0].log.at(-1).note, 'Nghỉ việc'); assert.throws(() => m.moveAll('page', 'Mai Anh', 'Hải Yến'), /không phụ trách khách nào/);
  const x = mk(), sg = x.heldBy('page', 'Ngọc Lan', 'sg').recs.length, tot = x.heldBy('page', 'Ngọc Lan').recs.length; x.moveAll('page', 'Ngọc Lan', 'Hải Yến', { b: 'sg' }); assert.equal(x.heldBy('page', 'Ngọc Lan').recs.length, tot - sg);
});
test('nhập khách bằng danh sách số điện thoại', () => {
  const m = mk(), text = '1. Nguyễn Văn A - 0900 000 555\n+84900000556\tTrần B\tTrị mụn\n900000557\n0900000555\n12345\n\nHồ Ngọc Vy 0900000111\n2) Lê C; 0900.000.558; Gội đầu';
  const P = m.importPlan('page', text); assert.deepEqual(P.map(r => r.ok), [true, true, true, false, false, false, true]); assert.deepEqual([P[0].name, P[0].phone], ['Nguyễn Văn A', '0900000555']); assert.deepEqual([P[1].name, P[1].phone, P[1].need], ['Trần B', '0900000556', 'Trị mụn']); assert.equal(P[2].phone, '0900000557'); assert.match(P[3].x, /lặp/); assert.match(P[4].x, /Không đọc được/); assert.match(P[5].x, /Đang có Ticket/); assert.deepEqual([P[6].name, P[6].need], ['Lê C', 'Gội đầu']);
  const r = m.importRun('page', text, { src: 'TikTok', b: 'sg', owners: ['Mai Anh', 'Ngọc Lan'], label: 'Ưu đãi Giáng sinh' }); assert.equal(r.recs.length, 4); assert.equal(r.skip, 3); assert.deepEqual(r.recs.map(t => t.owner), ['Mai Anh', 'Ngọc Lan', 'Mai Anh', 'Ngọc Lan'], 'chia đều'); assert.equal(r.recs[0].src, 'TikTok'); assert.equal(m.get.cust(r.recs[2].cust).name, 'Khách 0900 000 557'); assert.ok(m.get.cust(r.recs[0].cust).tags.includes('Ưu đãi Giáng sinh')); assert.throws(() => m.importRun('page', text, {}), /Không có số nào/);
  const c = m.importPlan('cskh', '0900000131\n0900000101\n0900999888'); assert.deepEqual(c.map(x => x.ok), [true, false, false]); assert.throws(() => m.importRun('cskh', '0900000131', {}), /Chọn nhân viên/); m.importRun('cskh', '0900000131\n0900000139', { owners: ['Thanh Vy'] }); assert.equal(by(m, 'Nguyễn Thu Hà', 'cskh').owner, 'Thanh Vy'); assert.equal(by(m, 'Trần Thị Thanh', 'cskh').got, true, 'khách chờ tiếp nhận thì tiếp nhận luôn');
  m.setMe('Mai Anh'); assert.throws(() => m.importRun('page', '0900000560', {}), /chưa có quyền/);
});
test('đặt lịch nhiều dịch vụ, nhiều khách, không trùng nhân viên và giường', () => {
  const m = mk(), t = by(m, 'Trần Kim Oanh', 'page'), at = new Date(2026, 11, 24, 15, 30).getTime(), it = (sv, who = '', bed = '') => ({ sv, who, bed }), LS = 'Trị nám Laser 10 buổi', GD = 'Gội đầu dưỡng sinh 20 buổi';
  assert.throws(() => m.book(t.id, at, '', { guests: [{ items: [it(LS, 'Bích Liên')] }] }), /Bích Liên đã có khách Hồ Ngọc Vy từ 15:30 đến 16:30/); assert.throws(() => m.book(t.id, at, '', { guests: [{ items: [it(LS, '', 'Giường 1')] }] }), /Giường 1 đã có khách/); assert.throws(() => m.book(t.id, at, '', { guests: [{ items: [it(LS, 'Hồng Đào')] }] }), /không thuộc Cơ sở Hà Nội/);
  assert.throws(() => m.book(t.id, at, '', { guests: [{ items: [it(LS, 'Kim Chi')] }, { items: [it(GD, 'Kim Chi')] }] }), /hai khách cùng lúc/); assert.throws(() => m.book(t.id, at, '', { guests: [{ items: [it('')] }] }), /Chọn dịch vụ/); assert.equal(t.booking, null);
  m.book(t.id, at, '', { note: 'Đi xe máy', guests: [{ items: [it(V5S.SOI, 'Kim Chi', 'Phòng soi da'), it(LS, 'Kim Chi', 'Giường 2')] }, { n: 'Chị Lan', items: [it(GD, 'Thanh Mai', 'Giường 3')] }] });
  const S = m.slotsOf(t.booking); assert.deepEqual(S.map(z => (z.end - z.at) / 60e3), [30, 60, 60]); assert.equal(S[1].at, S[0].end, 'cùng khách thì làm nối tiếp'); assert.equal(S[2].at, S[0].at, 'khách đi cùng làm song song'); assert.equal(t.booking.sv, `${V5S.SOI}, ${LS}`); assert.match(t.log.findLast(x => x.k === 'book').note, /2 khách\. Kim Chi, Thanh Mai làm\. Đi xe máy/);
  m.book(t.id, at + HOUR, '', { b: 'sg', guests: [{ items: [it(LS, 'Hồng Đào', 'Giường 1')] }] }); assert.equal(t.b, 'sg'); assert.equal(t.past.length, 0, 'đổi lịch không tạo lịch cũ');
  const k = by(m, 'Phan Thị Yến', 'cskh'), P = m.get.cust(k.cust).pf.cards, u = P.map(x => x.used); m.book(k.id, m.now() + HOUR, '', { guests: [{ items: P.map(x => it(x.n)) }] }); m.came(k.id); assert.deepEqual(P.map(x => x.used), u.map(x => x + 1), 'mỗi dịch vụ trừ một buổi');
});
test('nhãn dùng chung: đổi tên, xóa thì khách và automation đổi theo', () => {
  const m = mk(), G = () => JSON.parse(JSON.stringify(m.S.labels)), find = (g, n) => g.flatMap(x => x.items).find(x => x.n === n); let g = G(); find(g, 'Hỏi giá').n = 'Quan tâm giá'; g[2].items.push({ id: 'x1', n: 'Tết 2027', color: '#3B82C4', auto: '' }); const n = m.usedBy('Hỏi giá'); assert.ok(n > 1); m.saveLabels(g);
  assert.equal(m.usedBy('Hỏi giá'), 0); assert.equal(m.usedBy('Quan tâm giá'), n); assert.equal(m.S.rules.find(r => r.id === 'r2').acts.at(-1).v, 'Quan tâm giá'); assert.ok(m.labelOf('Tết 2027'));
  g = G(); g[0].items = g[0].items.filter(x => x.n !== 'Cần gọi gấp'); assert.deepEqual(m.saveLabels(g).off, ['Khách không đến thì hẹn lại']); assert.throws(() => m.toggleRule('r8'), /Chọn nhãn/); assert.equal(m.usedBy('Cần gọi gấp'), 0);
  g = G(); g[0].items = g[0].items.filter(x => x.auto !== 'order'); assert.throws(() => m.saveLabels(g), /hệ thống tự gắn/); g = G(); find(g, 'Khách cũ').n = 'Đã mua hàng'; m.saveLabels(g); const d = deal(m, 'Phan Thị Yến'); m.quote(d.id, { items: LASER }); assert.ok(m.get.cust(d.cust).tags.includes('Đã mua hàng'));
  g = G(); g[1].items[0].n = 'triệt lông'; assert.throws(() => m.saveLabels(g), /trùng tên/); m.setMe('Mai Anh'); assert.throws(() => m.saveLabels(G()), /Chỉ quản lý/);
});
