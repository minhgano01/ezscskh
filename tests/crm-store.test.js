/* Kiểm tra luật nghiệp vụ CRM 3 công đoạn. Chạy: node --test */
const test = require('node:test');
const assert = require('node:assert/strict');
require('../assets/js/crm-store.js');
const { createStore, perm, GROUPS, ROLES } = globalThis.CRM;
const W = r => ({ role: r, name: ROLES[r].who });
const custByName = (m, n) => m.S.cust.find(c => c.name === n);
const ticketOf = (m, n) => m.S.tickets.filter(t => t.cust === custByName(m, n).id).pop();
const bookingOf = (m, n) => m.S.bookings.filter(b => b.cust === custByName(m, n).id).pop();

test('ví dụ Nguyễn Thu Hà đúng như tài liệu', () => {
  const m = createStore(), c = custByName(m, 'Nguyễn Thu Hà');
  assert.equal(ticketOf(m, c.name).id, 'TK000125');
  const o = m.S.orders.find(x => x.cust === c.id);
  assert.equal(o.id, 'DH000256'); assert.equal(o.value, 12000000);
  assert.deepEqual(m.contributors(o), [['01', 'Mai Anh'], ['02', 'Thu Trang'], ['03', 'Ngọc Anh']]);
  const k = m.S.cares.find(x => x.cust === c.id).course; assert.equal(`${k.used}/${k.total}`, '3/10');
});

test('đi trọn 3 công đoạn: ticket → lịch → check-in → deal → đơn → CSKH, doanh thu tính một lần', () => {
  const m = createStore(), before = m.revenue();
  const { ticket: t, cust: c } = m.newTicket({ name: 'Khách Thử', phone: '0900 000 999', src: 'Zalo', need: 'Trị nám' }, W('page'));
  m.logCall(t.id, 'nghe', '', W('page')); assert.equal(t.stage, 'tuvan'); assert.equal(t.owner, 'Mai Anh');
  const b = m.book({ ticket: t.id }, m.at(0, '11:30'), 'Soi da', W('page')); assert.equal(t.stage, 'chotlich');
  assert.deepEqual(m.groupsOf(c.id), ['g14']);
  m.confirmBooking(b.id, W('page')); assert.equal(t.stage, 'xacnhan');
  assert.throws(() => m.checkIn(b.id, W('page')), /Lễ tân/);
  const { handover: h } = m.checkIn(b.id, W('letan')); assert.equal(t.stage, 'daden'); assert.equal(m.stageOf(c.id), '02');
  assert.deepEqual(m.groupsOf(c.id), ['g21'], 'kịch bản công đoạn 01 phải dừng');
  assert.throws(() => m.accept(h.id, 'Mai Anh', W('page')));
  const d = m.accept(h.id, 'Thu Trang', W('tuvan')); assert.equal(h.toStaff, 'Thu Trang');
  assert.throws(() => m.win(d.id, 0, W('tuvan')), /báo giá/);
  assert.throws(() => m.quote(d.id, [{ n: 'Trị nám Laser 10 buổi', qty: 1 }], 20, W('tuvan')), /tối đa 10%/);
  m.quote(d.id, [{ n: 'Trị nám Laser 10 buổi', qty: 1 }], 10, W('tuvan')); assert.equal(m.dealValue(d), 13500000);
  const { order: o, handover: h2 } = m.win(d.id, 5000000, W('tuvan'));
  assert.equal(m.revenue().value - before.value, 13500000); assert.equal(m.revenue().paid - before.paid, 5000000);
  assert.equal(m.stageOf(c.id), '03'); assert.deepEqual(m.groupsOf(c.id), [], 'không còn nhắn chốt deal sau khi đã mua');
  const k = m.accept(h2.id, 'Ngọc Anh', W('cskh')); assert.deepEqual(m.groupsOf(c.id), ['g32']);
  assert.equal(m.contributors(o).length, 3); assert.equal(m.revenue().value - before.value, 13500000);
  m.rate(k.id, 2, 'Chờ lâu', W('cskh')); assert.equal(m.S.feedback.at(-1).status, 'mo');
});

test('khách mua online đi thẳng CSKH, quyền bật tắt trong cấu hình', () => {
  const m = createStore(), t = ticketOf(m, 'Hoàng Bích Ngọc');
  assert.throws(() => m.sellOnline(t.id, 'Serum dưỡng ẩm', 1, 0, W('cskh')));
  m.S.cfg.onlineOrder = false; assert.throws(() => m.sellOnline(t.id, 'Serum dưỡng ẩm', 1, 0, W('page')), /đang tắt/);
  m.S.cfg.onlineOrder = true; const { order: o, handover: h } = m.sellOnline(t.id, 'Serum dưỡng ẩm', 2, 1300000, W('page'));
  assert.equal(h.from + h.to, '0103'); assert.equal(o.value, 1300000); assert.equal(o.deal, null);
  const c = m.accept(h.id, 'Ngọc Anh', W('cskh')); assert.equal(c.course, null); assert.deepEqual(m.groupsOf(t.cust), ['g31']);
});

test('khách đến trực tiếp có Deal mà không cần ticket', () => {
  const m = createStore(), n = m.S.tickets.length;
  const { handover: h } = m.walkIn({ name: 'Khách Lẻ', phone: '0900 000 888', need: 'Massage' }, W('letan'));
  const d = m.accept(h.id, 'Thu Trang', W('tuvan')); assert.equal(d.ticket, null); assert.equal(m.S.tickets.length, n);
});

test('trùng số điện thoại thì dùng lại hồ sơ cũ', () => {
  const m = createStore(), n = m.S.cust.length;
  const r = m.newTicket({ name: 'Hà', phone: '0900.000.125', src: 'Zalo', need: 'Trị mụn' }, W('page'));
  assert.equal(r.existed, true); assert.equal(r.cust.name, 'Nguyễn Thu Hà'); assert.equal(m.S.cust.length, n);
});

test('không đến, hủy, đổi lịch', () => {
  const m = createStore(), late = bookingOf(m, 'Đào Thị Ngân'), soon = bookingOf(m, 'Phan Thị Yến');
  assert.throws(() => m.noShow(soon.id, W('letan')), /Chưa tới giờ/);
  m.noShow(late.id, W('letan')); const t = ticketOf(m, 'Đào Thị Ngân'); assert.equal(t.stage, 'tuvan'); assert.deepEqual(m.groupsOf(t.cust), ['g15']);
  assert.throws(() => m.book({ ticket: t.id }, m.at(-1, '10:00'), 'Soi da', W('page')), /sau thời điểm/);
  m.book({ ticket: t.id }, m.at(1, '10:00'), 'Soi da', W('page')); assert.equal(t.tag, null); assert.equal(t.stage, 'chotlich');
  const n = m.S.bookings.length; m.book({ ticket: t.id }, m.at(2, '10:00'), 'Soi da', W('page')); assert.equal(m.S.bookings.length, n, 'đổi lịch không sinh lịch thứ hai');
  m.cancelBooking(bookingOf(m, 'Đào Thị Ngân').id, W('page')); assert.deepEqual(m.groupsOf(t.cust), ['g16']);
  assert.throws(() => m.checkIn(bookingOf(m, 'Bùi Thị Mai').id, W('letan')), /hôm nay/);
});

test('CSKH chỉ đề xuất Deal, Tư vấn spa nhận mới thành Deal', () => {
  const m = createStore(), c = custByName(m, 'Lý Thanh Trúc'), n = m.S.deals.length;
  const { handover: h } = m.newNeed(c.id, 'tuvan', 'Gói dưỡng sau trị mụn', W('cskh')); assert.equal(m.S.deals.length, n);
  assert.throws(() => m.newNeed(c.id, 'tuvan', 'Lần nữa', W('cskh')), /đang có đề xuất/);
  assert.throws(() => m.accept(h.id, 'Ngọc Anh', W('cskh')));
  const d = m.accept(h.id, 'Thu Trang', W('tuvan')); assert.equal(d.proposedBy, 'Ngọc Anh'); assert.equal(d.need, 'Gói dưỡng sau trị mụn');
  const r = m.newNeed(custByName(m, 'Trương Mỹ Duyên').id, 'page', 'Hỏi thêm về trị nám', W('cskh')); assert.equal(r.ticket.stage, 'moi'); assert.equal(r.ticket.owner, null);
});

test('mốc thời gian trong cấu hình làm đổi cảnh báo', () => {
  const m = createStore(), t = ticketOf(m, 'Vũ Minh Châu');
  assert.ok(m.flags(t).some(f => /Không phản hồi 30 giờ/.test(f[0])));
  m.S.cfg.noReplyH = 48; assert.ok(!m.flags(t).some(f => /Không phản hồi/.test(f[0])));
  const han = m.S.cares.find(c => m.custOf(c).name === 'Võ Ngọc Hân'); assert.ok(m.isLapsed(han)); m.S.cfg.lapse = 4; assert.ok(!m.isLapsed(han));
});

test('phân quyền theo bảng trong tài liệu, đủ 21 nhóm khách', () => {
  assert.equal(perm('page', 'deal'), 'n'); assert.equal(perm('cskh', 'deal'), 'p'); assert.equal(perm('tuvan', 'noshow'), 'v'); assert.equal(perm('ql', 'quote'), 'y');
  assert.equal(Object.keys(GROUPS).length, 21);
  const m = createStore(), seen = new Set(m.S.cust.flatMap(c => m.groupsOf(c.id))); console.log('nhóm có trong dữ liệu mẫu:', [...seen].sort().join(' '));
});
