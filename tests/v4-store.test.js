/* Kiểm tra luật nghiệp vụ V4. Chạy: node --test */
const test = require('node:test');
const assert = require('node:assert/strict');
require('../assets/js/v4-store.js');
const { createStore, findPhone, money, HOUR } = globalThis.V4;
const mk = () => createStore(() => new Date(2026, 11, 24, 10, 30).getTime());
const conv = (m, n) => m.S.convs.find(c => c.name === n), tk = (m, n) => m.S.tickets.find(t => m.get.cust(t.cust).name === n);

test('nhận ra số điện thoại trong tin nhắn', () => {
  assert.equal(findPhone('gọi mình số 0900 000 221 nhé'), '0900000221'); assert.equal(findPhone('+84900000221'), '0900000221');
  assert.equal(findPhone('giá 1500000'), null); assert.equal(findPhone('mã 09000002211'), null); assert.equal(money(31490000), '31.490.000đ');
});
test('lưu số điện thoại từ chat thì automation tạo ticket, giao người, tạo việc', () => {
  const m = mk(), c = conv(m, 'Nguyễn Hà My'), r = m.savePhone(c.id, '0900 000 221');
  assert.equal(r.existed, false); assert.equal(r.ticket.src, 'Facebook'); assert.equal(r.ticket.owner, 'Mai Anh'); assert.equal(m.nextTask(r.ticket).x, 'Gọi khách trong 15 phút');
  m.savePhone(c.id, '0900000221'); assert.equal(m.S.tickets.filter(t => t.cust === r.cust.id).length, 1, 'không tạo ticket thứ hai');
});
test('tắt automation thì không tự tạo ticket', () => {
  const m = mk(); m.toggleRule('r4'); assert.equal(m.savePhone(conv(m, 'Nguyễn Hà My').id, '0900000221').ticket, null);
});
test('số trùng thì gắn vào khách cũ', () => {
  const m = mk(), n = m.S.custs.length, r = m.savePhone(conv(m, 'Đặng Thu Trang').id, '0900000101');
  assert.equal(r.existed, true); assert.equal(r.cust.name, 'Trần Kim Oanh'); assert.equal(m.S.custs.length, n);
  assert.throws(() => m.newTicket({ name: 'A', phone: '0900000101', src: 'Zalo' }), /đang có ticket/); assert.throws(() => m.newTicket({ name: 'A', phone: '123', src: 'Zalo' }), /10 số/);
});
test('đặt lịch và khách không đến thì trạng thái tự đổi theo', () => {
  const m = mk(), t = tk(m, 'Kiều Thanh Hằng'); assert.equal(t.stage, 'cdl'); assert.throws(() => m.moveStage(t.id, 'xyz'), /trạng thái/);
  assert.throws(() => m.book(t.id, m.now() - HOUR, 'Trị nám'), /sau thời điểm/); m.book(t.id, m.now() + 48 * HOUR, 'Trị nám');
  assert.equal(t.stage, 'cdn'); assert.ok(t.tasks.some(x => x.x === 'Gọi xác nhận lịch hẹn')); assert.ok(t.sched.some(q => /nhắc lịch/.test(q.x)));
  const n = conv(m, 'Kiều Thanh Hằng').msgs.length; assert.ok(conv(m, 'Kiều Thanh Hằng').msgs.at(-1).x.includes('Kiều Thanh Hằng')); m.book(t.id, m.now() + 72 * HOUR, 'Trị nám'); assert.equal(conv(m, 'Kiều Thanh Hằng').msgs.length, n, 'đổi giờ không gửi lại tin xác nhận');
  m.noShow(t.id); assert.equal(t.stage, 'kden'); assert.ok(m.get.cust(t.cust).tags.includes('Cần gọi gấp')); assert.throws(() => m.arrive(t.id), /lịch hẹn/);
  m.book(t.id, m.now() + 48 * HOUR, 'Trị nám'); m.arrive(t.id); assert.equal(m.isActive(t), false); assert.equal(t.booking.st, 'den');
});
test('chọn trạng thái bằng tay không tự nhắn khách khi chưa có lịch hẹn', () => {
  const m = mk(), t = tk(m, 'Hoàng Bích Ngọc'), n = conv(m, 'Hoàng Bích Ngọc').msgs.length; m.moveStage(t.id, 'cdn'); assert.equal(conv(m, 'Hoàng Bích Ngọc').msgs.length, n); m.moveStage(t.id, ''); assert.equal(t.stage, ''); assert.equal(m.stuck(t), 0);
});
test('ghi cuộc gọi kèm trạng thái mới', () => {
  const m = mk(), t = tk(m, 'Phạm Hồng Nhung'), n = t.log.length; assert.throws(() => m.logCall(t.id, { result: 'abc' })); assert.equal(t.log.length, n);
  m.logCall(t.id, { result: 'Khách nghe máy', stage: 'cdl' }); assert.equal(t.stage, 'cdl'); assert.equal(m.nextTask(t), null, 'việc gọi quá hạn được đánh dấu xong');
});
test('nhắn riêng chỉ mở ở kênh hỗ trợ', () => {
  const m = mk(); assert.throws(() => m.privateReply(conv(m, 'bong.bong.98').id, 'a'), /TikTok/);
  const p = m.privateReply(conv(m, 'Đặng Thu Trang').id, 'Em gửi chị bảng giá'); assert.equal(p.kind, 'msg'); assert.equal(p.msgs.at(-1).x, 'Em gửi chị bảng giá');
});
test('xóa trạng thái đang có ticket phải chọn nơi nhận, automation liên quan bị tắt', () => {
  const m = mk(), r0 = m.blankRule(); Object.assign(r0, { n: 'Khi đã đặt lịch', tr: { k: 'stage', v: 'cdn' } }); m.saveRule(r0); m.toggleRule(r0.id);
  const d = structuredClone(m.S.pipes.page); d.stages = d.stages.filter(s => s.id !== 'cdn'); const n = m.countIn('page', 'cdn'), k = m.countIn('page', 'cdl'); assert.ok(n > 0);
  assert.throws(() => m.savePipe('page', d), /đang có ticket/); const r = m.savePipe('page', d, { cdn: 'cdl' });
  assert.equal(m.countIn('page', 'cdl'), n + k); assert.deepEqual(r.off, ['Khi đã đặt lịch']); assert.throws(() => m.toggleRule(r0.id), /Chọn trạng thái/);
  const t = tk(m, 'Hoàng Bích Ngọc'); m.book(t.id, m.now() + 48 * HOUR, 'Trị nám'); assert.equal(t.stage, 'kph', 'trạng thái đã xóa thì giữ nguyên');
  const e = structuredClone(m.S.pipes.page); e.stages[1].n = ' đã tư vấn, chưa đặt lịch '; assert.throws(() => m.savePipe('page', e), /trùng tên/);
});
test('đổi thời gian nhắc trong cài đặt thì cảnh báo đổi theo', () => {
  const m = mk(), t = tk(m, 'Hoàng Bích Ngọc'); assert.equal(m.stuck(t), 96); const d = structuredClone(m.S.pipes.page); d.stages[1].limit = 120; m.savePipe('page', d); assert.equal(m.stuck(t), 0);
});
test('kịch bản thiếu nội dung thì không lưu được', () => {
  const m = mk(), r = m.blankRule(); r.acts[0].v = ' '; assert.throws(() => m.saveRule(r), /Nhập nội dung/); r.acts[0].v = 'Chào'; m.saveRule(r); assert.equal(m.S.rules.at(-1).id, r.id);
});
test('tag riêng của từng nhân viên', () => {
  const m = mk(), t = tk(m, 'Trần Kim Oanh'), g = m.addTag('Mai Anh', ' Khách khó ', t.id); assert.deepEqual(m.tagsOn(t, 'Mai Anh').map(x => x.n), ['Khách khó']); assert.deepEqual(m.tagsOn(t, 'Ngọc Lan'), []);
  assert.throws(() => m.addTag('Mai Anh', 'khách KHÓ'), /trùng tên/); assert.throws(() => m.addTag('Mai Anh', ' '), /đặt tên/); m.addTag('Ngọc Lan', 'Khách khó');
  m.saveTags('Mai Anh', m.S.tagSets['Mai Anh'].filter(x => x.id !== g.id)); assert.deepEqual(t.tags, []); m.toggleTag(t.id, 'g1'); m.toggleTag(t.id, 'g1'); assert.deepEqual(t.tags, []);
  assert.deepEqual(m.newTicket({ name: 'A', phone: '0900000777', src: 'Zalo' }).ticket.tags, []);
});
test('ticket đóng rồi mở lại', () => { const m = mk(), t = tk(m, 'Trần Kim Oanh'); assert.throws(() => m.close(t.id, '')); m.close(t.id, 'Ở quá xa'); assert.equal(m.isActive(t), false); m.reopen(t.id); assert.equal(m.isActive(t), true); });
test('dữ liệu mẫu: lịch sử đúng thứ tự, không có mốc ban đêm', () => {
  const m = mk(); m.S.tickets.forEach(t => { assert.ok(t.log.every(x => x.t >= t.created && x.t <= m.now()), t.id); if (t.booking) assert.ok(t.booking.sv, t.id); });
  m.S.convs.forEach(c => c.msgs.reduce((a, x) => { assert.ok(x.t >= a, c.name); const g = new Date(x.t).getHours(); assert.ok(g >= 8 && g <= 20, c.name); return x.t; }, 0));
});
