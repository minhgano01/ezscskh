/* V5 – bệnh án điện tử, phiếu laser, liên thông */
const test = require('node:test'), assert = require('node:assert/strict');
require('../assets/js/v5-store.js'); require('../assets/js/v5-emr-store.js'); require('../assets/js/v5-emr-export.js');
const V = globalThis.V5, NOW = new Date(2026, 11, 24, 10, 30).getTime(), { DAY, HOUR } = V; V.gateway.wait = 0;
const mk = () => { let off = 0; const s = V.createStore(() => NOW + off), e = V.createEmr(s); return { s, e, E: e.E, skip: n => { off += n; }, as: n => { s.setMe(n); return e; }, cust: n => s.S.custs.find(c => c.name === n), ba: n => e.E.bas.find(a => a.adm.name === n), kase: n => s.S.cases.find(t => s.get.cust(t.cust).name === n) }; };
const DOC = 'BS. Quốc Huy', KT = 'Bích Liên';
/* Phiếu hợp lệ cho Phùng Ngọc Hân: đã 47 ngày từ buổi trước, đúng máy bác sĩ chỉ định */
const form = (m, o = {}) => ({ ba: m.ba('Phùng Ngọc Hân').id, card: 0, op: KT, dev: 'MAY00001', wave: '1064 nm', area: 'Hai gò má', spot: '6', fl: '2,0', pulse: 8, hz: 10, shots: 1300, pass: 2, test: false, eyes: true, asked: true, flags: [], react: 'do', care: V.CARE.nam, ...o });

test('dữ liệu mẫu: bệnh án đã ký thì đủ mục, số phiếu laser khớp số buổi đã trừ', () => {
  const m = mk(); m.E.bas.filter(a => a.st !== 'nhap').forEach(a => { assert.deepEqual(m.e.missing(a), [], a.id); const x = m.s.get.cust(a.cust).pf.cards.find(c => V.useOf(c.n) === a.plan.use); assert.equal(m.e.sheetsOf(a).length, x.used, a.adm.name); });
  assert.ok(m.E.bas.length >= 4); m.E.bas.forEach(a => assert.match(a.adm.idn, /^(0{9}\d{3})?$/, 'số định danh mẫu phải là số giả')); assert.equal(new Set(m.E.rxs.map(r => r.id)).size, m.E.rxs.length);
});
test('chỉ cơ sở khai đủ giấy phép và mã cơ sở mới chạy bệnh án điện tử', () => {
  const m = mk(); assert.equal(m.e.licensed('hn'), true); assert.equal(m.e.licensed('sg'), false); assert.ok(m.e.lack('sg').length >= 3);
  const t = m.cust('Trần Thị Thanh'); assert.throws(() => m.as('BS. Lan Chi').open(t.id, 'sg'), /chưa khai đủ/); m.s.setMe('Administrator');
  const d = { on: true, name: 'Phòng khám mẫu Sài Gòn', no: 'MAU-111', code: '79MAU', head: 'BS. Lan Chi' }; assert.throws(() => m.e.saveClinic('sg', { ...d, code: '79' }), /5 ký tự/); assert.throws(() => m.e.saveClinic('sg', { ...d, head: DOC }), /chịu trách nhiệm/); assert.throws(() => m.e.saveClinic('sg', { ...d, rx: true }), /mã liên thông/);
  m.e.saveClinic('sg', d); assert.equal(m.as('BS. Lan Chi').open(t.id, 'sg').st, 'nhap'); assert.throws(() => m.e.saveClinic('sg', d), /Chỉ quản lý/);
});
test('gói laser ở phòng khám đủ điều kiện chỉ trừ buổi qua phiếu laser, cơ sở chưa khai giấy phép giữ cách cũ', () => {
  const m = mk(), k = m.kase('Phùng Ngọc Hân'), x = m.cust('Phùng Ngọc Hân').pf.cards[0]; assert.throws(() => m.s.session(k.id, 0), /phiếu laser/); assert.equal(x.used, 2);
  m.s.book(k.id, NOW + HOUR, 'Trị nám Laser 10 buổi'); m.s.came(k.id); assert.equal(x.used, 2); assert.match(k.log.at(-1).x, /chờ kỹ thuật viên lưu phiếu laser/);
  const g = m.kase('Trần Thị Thanh'); m.s.session(g.id, 0); assert.equal(m.cust('Trần Thị Thanh').pf.cards[0].used, 1);
});
test('phân quyền: chỉ người hành nghề đúng cơ sở ghi được, quản lý chỉ xem, bộ phận khác không mở được bệnh án', () => {
  const m = mk(), a = m.ba('Lương Mỹ Linh'); assert.throws(() => m.e.save(a.id, { ex: { why: 'x' } }), /Quản lý chỉ xem/); m.e.view(a.id); assert.equal(a.aud[0].k, 'xem'); const n = a.aud.length; m.e.view(a.id); assert.equal(a.aud.length, n);
  ['Ngọc Anh', 'Thu Trang', 'Mai Anh', 'BS. Lan Chi'].forEach(w => assert.throws(() => m.as(w).view(a.id), /không có quyền/, w));
  m.as(KT).save(a.id, { ex: { pulse: '80' } }); assert.throws(() => m.e.save(a.id, { dx: { main: 'L68.0' } }), /chỉ bác sĩ/); assert.throws(() => m.e.sign(a.id), /bác sĩ/);
  assert.equal(m.s.lv('online', KT), '0'); assert.equal(m.s.lv('emr', 'Ngọc Anh'), 'x'); assert.equal(m.s.lv('emr', 'Mai Anh'), '0');
});
test('CSKH chỉ xem được phần tóm tắt, không có chẩn đoán, tiền sử, số định danh', () => {
  const m = mk(), c = m.cust('Phùng Ngọc Hân'); const b = m.as('Ngọc Anh').brief(c.id), s = JSON.stringify(b); assert.equal(b[0].done, 2); assert.equal(b[0].last.react, 'rat'); assert.doesNotMatch(s, /L81|dạ dày|000000000141|phấn hoa/); assert.throws(() => m.as('Mai Anh').brief(c.id), /không được xem/);
});
test('ký rồi thì khóa: chỉ thêm bổ sung có lý do, mọi việc vào nhật ký', () => {
  const m = mk(), h = m.ba('Cao Thị Hạnh'), a = m.ba('Lương Mỹ Linh'); m.as(DOC); assert.throws(() => m.e.sign(h.id), /số định danh cá nhân.*chẩn đoán chính/); m.e.sign(a.id); assert.equal(a.st, 'ky'); assert.equal(a.signer, DOC);
  assert.throws(() => m.e.save(a.id, { ex: { why: 'khác' } }), /đã ký/); assert.throws(() => m.e.amend(a.id, { part: 'Khám', x: 'Thêm', why: '' }), /lý do/); m.e.amend(a.id, { part: 'Khám', x: 'Có thêm nốt viêm ở cẳng chân trái', why: 'Khách báo sau khi ký' }); assert.equal(a.adds.length, 1); assert.deepEqual(a.aud.slice(0, 2).map(z => z.k), ['bosung', 'ky']);
  assert.throws(() => m.e.open(a.cust, 'hn'), /đang có bệnh án/); m.e.finish(a.id, { res: 'Khỏi' }); const b = m.e.open(a.cust, 'hn'); assert.equal(b.adm.idn, a.adm.idn); assert.equal(b.cons.data, null);
});
test('khách dưới 18 tuổi phải có người giám hộ; hộ chiếu thay được số định danh', () => {
  const m = mk(), a = m.ba('Lương Mỹ Linh'), has = x => m.e.missing(a).some(z => x.test(z.x)); m.as(KT).save(a.id, { adm: { birth: '01/01/2012' } }); assert.ok(has(/giám hộ/)); m.e.save(a.id, { adm: { kin: 'Mẹ, 0900000000', idk: 'hc', idn: 'C0000000' } }); assert.equal(m.e.missing(a).length, 0); m.e.save(a.id, { adm: { birth: '31/02/1999' } }); assert.ok(has(/Ngày sinh/));
});
test('lưu phiếu laser thì trừ đúng một buổi, ghi vào hồ sơ CSKH và khóa phiếu', () => {
  const m = mk(), x = m.cust('Phùng Ngọc Hân').pf.cards[0], k = m.kase('Phùng Ngọc Hân'), v = m.E.devs[0], sh = v.shots; const s = m.as(KT).saveSheet(form(m)); assert.equal(x.used, 3); assert.equal(x.uses.at(-1), NOW); assert.equal(s.no, 3); assert.equal(s.fl, 2); assert.equal(v.shots, sh + 1300); assert.equal(s.doc, DOC);
  const g = k.log.findLast(z => z.k === 'session'); assert.match(g.note, new RegExp(s.id)); assert.equal(g.who, KT); assert.throws(() => m.e.amendSheet(s.id, { x: 'Sai số phát' }), /lý do/); m.e.amendSheet(s.id, { x: 'Số phát đúng là 1.310', why: 'Đọc nhầm máy' }); assert.equal(s.shots, 1300); assert.equal(s.adds.length, 1);
});
test('chặn khi thông số vượt giới hạn máy, máy quá hạn, người làm hết hạn giấy phép, thiếu kính bảo hộ', () => {
  const m = mk(); m.as(KT); const no = (o, re) => assert.throws(() => m.e.saveSheet(form(m, o)), re); no({ fl: 40 }, /ngoài giới hạn/); no({ dev: 'MAY00003', wave: '10600 nm', spot: .5, fl: 10, pulse: 1, hz: 10 }, /quá hạn bảo dưỡng/); no({ op: 'Thanh Mai' }, /hết hạn/); no({ op: 'Thúy Vy' }, /chưa khai/); no({ eyes: false }, /kính bảo hộ/); no({ flags: ['nhiem'] }, /nhiễm trùng/); no({ wave: '532 nm' }, /Bắn thử/); no({ asked: false }, /chống chỉ định/); no({ card: 5 }, /không phải gói laser/); no({ photos: { a: 'blob:x' } }, /chưa đồng ý chụp/);
  assert.equal(m.cust('Phùng Ngọc Hân').pf.cards[0].used, 2); m.e.revoke(m.ba('Phùng Ngọc Hân').id, 'laser', 'Đổi ý'); no({}, /chưa ký đồng ý/);
});
test('mục cần xem xét: kỹ thuật viên phải có bác sĩ cho phép trong ngày, mỗi lần cho phép dùng một buổi', () => {
  const m = mk(), d = form(m, { flags: ['nang'] }); m.as(KT); assert.throws(() => m.e.saveSheet(d), /Cần bác sĩ cho phép/); const q = m.e.ask(d, 'Khách đi biển tuần trước'); assert.throws(() => m.e.ask(d, ''), /đang chờ/); assert.throws(() => m.e.answer(q.id, true, 'ok'), /bác sĩ/);
  m.as(DOC); assert.throws(() => m.e.answer(q.id, true, ''), /ý kiến/); m.e.answer(q.id, true, 'Giảm năng lượng 20%'); m.as(KT); assert.throws(() => m.e.saveSheet({ ...d, flags: ['nang', 'thai'] }), /mang thai/); const s = m.e.saveSheet(d); assert.equal(s.nod.doc, DOC); assert.equal(q.used, s.id);
  assert.throws(() => m.e.saveSheet(d), /Cần bác sĩ/); m.as(DOC); assert.throws(() => m.e.saveSheet({ ...d, op: KT }), /ý kiến của bác sĩ/); m.e.saveSheet({ ...d, docNote: 'Đã khám, cho làm vùng khác' }); assert.equal(m.cust('Phùng Ngọc Hân').pf.cards[0].used, 4);
});
test('làm sớm hơn khoảng cách bác sĩ chỉ định hoặc buổi trước phản ứng nặng thì phải hỏi bác sĩ', () => {
  const m = mk(), k = m.kase('Phùng Ngọc Hân'); m.as(KT); const n = k.tasks.length, s = m.e.saveSheet(form(m, { react: 'bong', reactNote: 'Hai bọng nước nhỏ' })); assert.match(k.tasks.at(-1).x, /báo ngay cho bác sĩ/); assert.ok(k.tasks.length > n); assert.equal(k.tasks.at(-1).due, NOW + 2 * HOUR);
  m.skip(5 * DAY); let r = m.e.check(form(m)); assert.deepEqual(r.ask.map(x => x.k), ['som', 'phanung']); m.skip(30 * DAY); r = m.e.check(form(m)); assert.deepEqual(r.ask.map(x => x.k), ['phanung']); m.e.follow(s.id, { react: 'ok', x: 'Đã lành' }); assert.equal(m.e.worst(s), 'bong');
});
test('buổi lẻ của khách chưa mua gói vẫn có phiếu, không đụng tới thẻ', () => {
  const m = mk(), a = m.ba('Lương Mỹ Linh'), d = { ...form(m), ba: a.id, card: '', dev: 'MAY00002', wave: '808 nm', area: 'Cẳng tay', spot: 12, fl: 14, pulse: 30, hz: 2, test: true }; m.as(KT); assert.throws(() => m.e.saveSheet(d), /chưa được bác sĩ ký/); m.as(DOC).sign(a.id); m.as(KT); assert.throws(() => m.e.saveSheet(d), /chưa ký đồng ý/);
  assert.throws(() => m.e.consent(a.id, 'laser', { by: 'Lương Mỹ Linh' }), /chưa ký vào ô/); m.e.consent(a.id, 'laser', { by: 'Lương Mỹ Linh', ink: 'x' }); const s = m.e.saveSheet(d); assert.equal(s.no, 1); assert.equal(s.of, 0); assert.ok(s.test); assert.equal(m.cust('Lương Mỹ Linh').pf.cards.length, 0);
});
test('lịch laser: lấy khách đặt dịch vụ laser ở phòng khám đủ điều kiện', () => {
  const m = mk(), names = L => L.map(x => m.s.get.cust(x.t.cust).name); assert.deepEqual(names(m.as(KT).visits()).sort(), ['Cao Thị Hạnh', 'Hồ Ngọc Vy']); assert.deepEqual(m.as('BS. Lan Chi').visits(), []);
});
test('đơn thuốc: mã 14 ký tự, chỉ bác sĩ kê, gói gửi đúng tên trường và kiểu dữ liệu', () => {
  const m = mk(), a = m.ba('Phùng Ngọc Hân'), L = [{ code: 'MAU-0003', q: '10', how: 'Uống tối 1 viên' }]; assert.throws(() => m.as(KT).prescribe(a.id, { items: L }), /bác sĩ/); m.as(DOC); assert.throws(() => m.e.prescribe(a.id, { items: [{ code: 'MAU-0003', q: 0, how: 'x' }] }), /số lượng/); assert.throws(() => m.e.prescribe(a.id, { items: [...L, ...L] }), /một dòng/); assert.throws(() => m.e.prescribe(m.ba('Cao Thị Hạnh').id, { items: L }), /Ký bệnh án/);
  const r = m.e.prescribe(a.id, { items: L, note: 'Tránh nắng', again: '14' }), r2 = m.e.prescribe(a.id, { items: L }); [r, r2, ...m.E.rxs].forEach(x => assert.match(x.id, /^01MAU[0-9a-z]{7}-c$/)); assert.notEqual(r.id, r2.id);
  const p = V.emrx.payload(r, m.E); assert.equal(p.gioi_tinh, 3); assert.equal(p.ngay_sinh_benh_nhan, '16/05/1990'); assert.equal(p.ngay_gio_ke_don, '2026-12-24 10:30:00'); assert.equal(p.ngay_tai_kham, 14); assert.equal(p.can_nang, 51); assert.equal(p.ma_dinh_danh_cong_dan.length, 12); assert.deepEqual(p.chan_doan.map(x => x.ma_chan_doan), ['L81.1', 'L81.4']); assert.deepEqual(Object.keys(p.thong_tin_don_thuoc[0]), ['ma_thuoc', 'biet_duoc', 'ten_thuoc', 'don_vi_tinh', 'so_luong', 'cach_dung']); assert.ok(!('ma_so_the_bao_hiem_y_te' in p));
});
test('gửi đơn thuốc: lỗi thì giữ trong hàng đợi và gửi lại được, thiếu mã liên thông thì không gửi', async () => {
  const m = mk(), r = m.E.rxs.find(x => x.st === 'loi'), was = V.gateway.rx; m.as(DOC);
  try {
    V.gateway.rx = async () => { throw new Error('Mất kết nối'); }; await m.e.send(r.id); assert.equal(r.st, 'loi'); assert.equal(r.err, 'Mất kết nối'); assert.equal(r.tries, 2); assert.equal(m.E.jobs[0].ok, false);
    V.gateway.rx = was; const p = m.e.send(r.id); assert.equal(r.st, 'dang'); assert.throws(() => m.e.send(r.id), /đang được gửi/); await p; assert.equal(r.st, 'gui'); assert.equal(m.E.jobs[0].demo, true); assert.throws(() => m.e.send(r.id), /đã gửi/); assert.throws(() => m.e.dropRx(r.id, 'x'), /đã gửi/);
  } finally { V.gateway.rx = was; }
  const n = m.e.prescribe(r.ba, { items: [{ code: 'MAU-0001', q: 5, how: 'Uống khi đau' }] }); m.e.staffOf(DOC).link = ''; assert.throws(() => m.e.send(n.id), /mã liên thông/); assert.equal(n.st, 'cho');
});
test('xuất hồ sơ: XML đúng cấu trúc, thoát ký tự đặc biệt, JSON cùng dữ liệu, bệnh án nháp không xuất được', () => {
  const m = mk(), a = m.ba('Phùng Ngọc Hân'); a.ex.why = 'Nám <b> & "tàn nhang"\u0001'; const x = V.emrx.xml([a], m.E, NOW), o = JSON.parse(V.emrx.json([a], m.E, NOW)).DSACH_HO_SO[0];
  assert.match(x, /^<\?xml version="1\.0" encoding="UTF-8"\?>/); assert.match(x, /<LY_DO_VV>Nám &lt;b&gt; &amp; &quot;tàn nhang&quot;<\/LY_DO_VV>/); const st = []; for (const [, z, n, self] of x.replace(/<\?.*?\?>/, '').matchAll(/<(\/?)([A-Z0-9_]+)(\/?)>/g)) { if (self) continue; if (z) assert.equal(st.pop(), n); else st.push(n); } assert.equal(st.length, 0);
  assert.equal(o.TONG_HOP.GIOI_TINH, 2); assert.equal(o.TONG_HOP.NGAY_SINH, '199005160000'); assert.equal(o.TONG_HOP.MA_BENH_KT, 'L81.4'); assert.equal(o.DSACH_CHI_TIET_DVKT.CHI_TIET_DVKT.length, 2); assert.equal(o.EZS_PHIEU_LASER.PHIEU[1].NANG_LUONG_J_CM2, 2.2); assert.equal(o.DSACH_CHI_TIET_DIEN_BIEN_LAM_SANG.CHI_TIET_DIEN_BIEN_LAM_SANG.length, 3);
  assert.throws(() => m.e.exported([m.ba('Cao Thị Hạnh')], 'XML'), /chưa ký/); m.e.exported([a], 'XML'); assert.equal(a.aud[0].k, 'xuat'); assert.throws(() => m.as('Ngọc Anh').exported([a], 'XML'), /không có quyền/);
});
test('cài đặt máy và người hành nghề', () => {
  const m = mk(), v = m.E.devs[0], d = { ...v, waves: [...v.waves], lim: { ...v.lim } }; assert.throws(() => m.e.saveDev({ ...d, id: '', sn: 'MAU-QS-01' }), /đã có/); assert.throws(() => m.e.saveDev({ ...d, lim: { ...d.lim, fl: ['9', '2'] } }), /năng lượng/); m.e.saveDev({ ...d, off: true }); assert.throws(() => m.as(KT).saveSheet(form(m)), /ngừng sử dụng/); m.s.setMe('Administrator');
  assert.throws(() => m.e.saveStaff({ n: 'Người mới', b: 'hn', job: 'dd', laser: true }), /giấy phép/); const p = m.e.saveStaff({ n: 'Người mới', b: 'hn', job: 'dd', cert: 'MAU-9', laser: true }); assert.ok(m.e.certOk(p)); m.e.saveStaff({ ...p, until: NOW - DAY }); assert.equal(m.e.certOk(p), false); assert.throws(() => m.as(DOC).saveStaff(p), /Chỉ quản lý/);
});
