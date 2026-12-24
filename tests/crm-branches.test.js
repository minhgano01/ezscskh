/* Kiểm tra nhánh mở. Chạy: node --test */
const test = require('node:test');
const assert = require('node:assert/strict');
require('../assets/js/crm-store.js');
require('../assets/js/crm-branches.js');
const X = globalThis.CRM, W = r => ({ role: r, name: X.ROLES[r].who });
const mk = () => X.extendBranches(X.createStore());
const names = l => l.map(c => c.name).sort();
const id = (m, n) => m.S.cust.find(c => c.name === n).id;

test('mọi mẫu có sẵn đều tạo được nhánh và khớp khách thật', () => {
  const m = mk();
  X.TEMPLATES.forEach(t => { const b = m.br.save(m.br.fromTemplate(t.id), W('ql')); b.blocks.forEach(k => m.br.count(b, k)); });
  assert.equal(m.S.branches.length, X.TEMPLATES.length); assert.equal(m.S.branches.filter(b => b.pin).length, X.MAX_PIN);
  const f = (i, k = 'k1') => names(m.br.match(m.S.branches[i].blocks.find(x => x.id === k).conds));
  assert.deepEqual(f(0, 'k3'), ['Võ Ngọc Hân']); assert.deepEqual(f(1), ['Võ Ngọc Hân']); assert.deepEqual(f(2), ['Nguyễn Thu Hà', 'Trương Mỹ Duyên']); assert.deepEqual(f(3), ['Nguyễn Bảo Ngọc']);
});

test('nhân viên tạo thì chờ duyệt, Quản lý duyệt mới chạy cho người khác', () => {
  const m = mk(), b = m.br.save(m.br.fromTemplate('no'), W('cskh'));
  assert.equal(b.status, 'cho'); assert.equal(m.br.visible(W('tuvan')).length, 0); assert.equal(m.br.visible(W('cskh')).length, 1); assert.equal(m.br.badge(b, W('ql')) >= 1, true);
  assert.throws(() => m.br.approve(b.id, W('cskh')), /Quản lý/); m.br.approve(b.id, W('ql')); assert.equal(m.br.visible(W('tuvan')).length, 1); assert.equal(m.br.visible(W('letan')).length, 0);
  assert.throws(() => m.br.save({ ...m.br.fromTemplate('no'), name: 'Khác' }, W('cskh'), b.id), /không được sửa/);
  assert.throws(() => m.br.toTemplate(b.id, W('ql')), /chính thức/); m.br.official(b.id, W('ql'));
  m.br.addCard(b.id, 'k2', { cust: id(m, 'Nguyễn Bảo Ngọc') }, W('cskh'));
  const t = m.br.toTemplate(b.id, W('ql')); assert.equal(JSON.stringify(t).includes('KH0'), false, 'mẫu chung không mang theo khách'); assert.equal(m.br.templates().length, X.TEMPLATES.length + 1);
  assert.equal(m.br.save({ ...m.br.fromTemplate(t.id), name: 'Bản sao' }, W('ql')).blocks.find(k => k.id === 'k2').cards.length, 0);
});

test('kiểm tra khi lưu', () => {
  const m = mk(), d = () => m.br.fromTemplate('bh'), bad = (f, re) => { const x = d(); f(x); assert.throws(() => m.br.save(x, W('ql')), re); };
  bad(x => { x.name = ' '; }, /Đặt tên/); bad(x => { x.blocks = []; }, /ít nhất một khối/); bad(x => { x.roles = []; }, /vai trò/); bad(x => { x.blocks[0].conds = []; }, /điều kiện/); bad(x => { x.blocks[0].conds[0].v = ''; }, /điền giá trị/);
  bad(x => { x.blocks[1].steps = x.blocks[1].steps.slice(0, 1); }, /2 bước/); bad(x => { x.blocks[3].text = ''; }, /nội dung/); bad(x => { x.blocks[3].when = 'buoc:k2:s9'; }, /lúc nào/);
  m.br.save(d(), W('ql')); assert.throws(() => m.br.save(d(), W('ql')), /Đã có nhánh/);
});

test('chuyển bước, sửa nhánh không làm mất thẻ', () => {
  const m = mk(), b = m.br.save(m.br.fromTemplate('bh'), W('ql')), han = id(m, 'Võ Ngọc Hân');
  const c = m.br.addCard(b.id, 'k2', { cust: han }, W('cskh')); assert.throws(() => m.br.addCard(b.id, 'k2', { cust: han }, W('cskh')), /đã có/);
  m.br.moveCard(b.id, 'k2', c.id, 's4', W('cskh')); assert.equal(m.br.queue(b, b.blocks[3]).length, 1); assert.equal(m.br.cardsOf(han, W('ql'))[0].step.n, 'Khách hài lòng');
  assert.throws(() => m.br.moveCard(b.id, 'k2', c.id, 's1', W('page')), /không được dùng/);
  const d = JSON.parse(JSON.stringify(b)); d.blocks[1].steps.pop(); d.blocks[3].when = 'buoc:k2:s1'; m.br.save(d, W('ql'), b.id);
  assert.equal(m.br.branch(b.id).blocks[1].cards[0].step, 's1', 'xóa bước thì thẻ về bước đầu');
  const e = JSON.parse(JSON.stringify(m.br.branch(b.id))); e.blocks[1].of = 'muc'; e.blocks.pop(); assert.throws(() => m.br.save(e, W('ql'), b.id), /không đổi được loại thẻ/);
});

test('tin chờ duyệt, một khách không nhận hai tin trong ngày', () => {
  const m = mk(), no = m.br.save(m.br.fromTemplate('no'), W('ql')), k = no.blocks[2], q = m.br.queue(no, k), n = q[0].cust;
  assert.equal(q.length, 1); assert.match(m.br.fillText(k.text, n), /Chào Ngọc, khoản còn lại của gói Massage body 10 buổi là 2,000,000đ/);
  m.br.sendMsg(no.id, k.id, n, W('cskh')); assert.equal(m.br.queue(no, k).length, 0); assert.throws(() => m.br.sendMsg(no.id, k.id, n, W('cskh')), /đã xử lý/);
  const d = m.br.blank(); d.name = 'Khách Facebook'; d.blocks = [{ id: 'k1', t: 'loc', name: 'FB', conds: [{ f: 'debt', op: '>=', v: 1 }] }, { id: 'k2', t: 'tin', name: 'Tin', when: 'loc:k1', text: 'Chào {ten}' }];
  const b2 = m.br.save(d, W('ql')); assert.equal(m.br.queue(b2, b2.blocks[1])[0].held, true); assert.throws(() => m.br.sendMsg(b2.id, 'k2', n, W('ql')), /đã nhận một tin/);
});

test('chi phí trên khách đến, không đụng doanh thu gốc', () => {
  const m = mk(), before = JSON.stringify(m.revenue()), b = m.br.save(m.br.fromTemplate('mkt'), W('ql')), k = b.blocks[0], { rows, sum } = m.br.costRows(k), fb = rows.find(r => r.src === 'Facebook');
  assert.equal(fb.came, 2); assert.equal(fb.cost / fb.came, 1200000); assert.equal(sum.cost, 4700000); m.br.setCost(b.id, 'k1', 'Facebook', 3000000, W('page')); assert.equal(m.br.costRows(k).sum.cost, 5300000);
  assert.throws(() => m.br.setCost(b.id, 'k1', 'Facebook', -1, W('page')), /từ 0/); assert.equal(JSON.stringify(m.revenue()), before);
});

test('lưu và nạp lại, bỏ thẻ của khách không còn', () => {
  const m = mk(), b = m.br.save(m.br.fromTemplate('ctv'), W('ql')), r = m.newTicket({ name: 'Khách Mới', phone: '0900 000 555', src: 'Zalo', need: 'Nail' }, W('page'));
  m.br.addCard(b.id, 'k2', { cust: r.cust.id }, W('ql')); m.br.addCard(b.id, 'k2', { cust: id(m, 'Nguyễn Thu Hà') }, W('ql'));
  const n = mk(); assert.equal(n.br.load(m.br.dump()), true); assert.equal(n.S.branches[0].blocks[1].cards.length, 1); assert.equal(n.br.load('{"v":9}'), false);
  assert.notEqual(n.br.save(n.br.fromTemplate('mkt'), W('ql')).id, b.id);
});
