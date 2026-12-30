/* V5 – Công đoạn 03, CSKH sau bán: liệu trình, lịch buổi tiếp theo, khảo sát hài lòng, phản hồi, tái mua, nhu cầu mới, khách giới thiệu. */
(function (V) {
  const { $, esc, ic, store, S, opts, when } = V.ui, ui = V.ui, { A, C, F } = V, { box, extra, gate } = V.part, T = ui.T, cus = ui.cus, num = v => +String(v).replace(/\D/g, '') || 0;

  extra.buy = t => { const o = cus(t).pf.orders, d = o.reduce((s, x) => s + x.total - x.paid, 0); return ['Đã mua', `<b>${esc(t.need)}</b><small>${o.length} đơn, ${V.money(o.reduce((s, x) => s + x.total, 0))}${d ? `, <span class="zlate">còn nợ ${V.money(d)}</span>` : ''}</small>`]; };
  extra.happy = t => ['Hài lòng', t.survey ? `<span class="zstars" aria-label="${t.survey.score} trên 5 điểm">${'★'.repeat(t.survey.score)}<i>${'★'.repeat(5 - t.survey.score)}</i></span>${t.survey.note ? `<span>${esc(t.survey.note)}</span>` : ''}<small>${ui.days(t.survey.at)}</small>` : '<span class="zmut">Chưa hỏi khách</span>'];

  const surveyForm = () => `<form data-f="ksurvey"><fieldset class="zradio zscore"><legend>Khách chấm mấy điểm</legend>${ui.radios('r', ['1', '2', '3', '4', '5'], '5')}</fieldset><textarea class="zin" name="note" rows="2" placeholder="Khách nói gì về dịch vụ, nhân viên" aria-label="Nhận xét của khách"></textarea><div class="zform-r"><small>Từ 3 điểm trở xuống, quản lý nhận được thông báo.</small><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu đánh giá</button></div></form>`;
  const issueForm = () => `<form data-f="kissue"><fieldset class="zradio"><legend>Loại phản hồi</legend>${ui.radios('k', V.ISSUES, V.ISSUES[0])}</fieldset><textarea class="zin" name="x" rows="2" placeholder="Khách phản hồi gì, mong muốn xử lý thế nào" aria-label="Nội dung phản hồi"></textarea><div class="zform-r"><label class="zfl">Chuyển bộ phận chuyên môn<select class="zsel" name="to">${opts([['', 'CSKH tự xử lý'], ...V.EXPERTS], '')}</select></label><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu phản hồi</button></div></form>`;
  F.ksurvey = f => { const n = +f.r.value; store.survey(T().id, { score: n, note: f.note.value }); ui.again(); ui.toast(n <= 3 ? 'Đã lưu và báo quản lý' : 'Đã lưu đánh giá'); };
  F.kissue = f => { store.issue(T().id, { kind: f.k.value, x: f.x.value, to: f.to.value }); ui.again(); ui.toast(f.to.value ? `Đã chuyển ${f.to.value}` : 'Đã ghi nhận phản hồi'); };

  const plan = (t, on) => { const c = cus(t), P = c.pf.cards.map((x, i) => [x, i]).filter(([x]) => x.used < x.total); return `<div class="zcard zpad"><h4>Liệu trình</h4>${P.length ? `<ul class="zplan">${P.map(([x, i]) => `<li><b>${esc(x.n)}</b>${ui.bar(x.used, x.total)}<small>Còn ${x.total - x.used} buổi, ${x.used ? `lần cuối ${ui.days(x.uses.at(-1)).toLowerCase()}${V.day0(x.uses.at(-1)) === V.day0(store.now()) ? '' : ' trước'}` : 'chưa dùng buổi nào'}</small>${store.bySheet(t, x) ? '<small>Trừ buổi khi kỹ thuật viên lưu phiếu laser</small>' : on && store.can('plan') ? `<button class="zbtn sm" type="button" data-a="kuse" data-v="${i}">${ic('check')}<span>Ghi nhận một buổi</span></button>` : ''}</li>`).join('')}</ul>` : '<p class="zmut">Khách không còn liệu trình nào.</p>'}${c.pf.low.length ? `<ul class="zpast">${c.pf.low.map(x => `<li>${esc(x.n)}<small>Dự kiến hết ${V.dm(x.end)}</small></li>`).join('')}</ul>` : ''}</div>`; };
  A.kuse = el => { const x = store.session(T().id, +el.dataset.v); ui.again(); ui.toast(`Đã ghi nhận buổi ${x.used}/${x.total}`); };
  const issues = (t, on) => t.issues.length ? `<div class="zcard zpad"><h4>Phản hồi của khách</h4><ul class="zplan">${[...t.issues].reverse().map(p => `<li><b>${esc(p.kind)}</b><span>${esc(p.x)}</span><small>${p.st === 'xong' ? `Đã xử lý: ${esc(p.res)}` : `<span class="zlate">${p.to ? `Chờ ${esc(p.to)}` : 'Đang xử lý'}</span>, ${when(p.at)}`}</small>${p.st === 'mo' && on ? `<button class="zbtn sm" type="button" data-a="ksolve" data-v="${p.id}">Đã xử lý xong</button>` : ''}</li>`).join('')}</ul></div>` : '';
  let pid = ''; A.ksolve = el => { pid = el.dataset.v; ui.dialog('Kết quả xử lý', '<label class="zfl">Đã xử lý thế nào<textarea class="zin" name="x" rows="3"></textarea></label>', { ok: 'Lưu kết quả', form: 'ksolve' }); };
  F.ksolve = f => { store.solve(T().id, pid, f.x.value); ui.close(); ui.again(); ui.toast('Đã lưu kết quả xử lý'); };

  /* Khách có nhu cầu mới: quay lại công đoạn 01 hoặc 02 */
  A.kwant = () => { const t = T(); ui.dialog('Khách có nhu cầu mới', `<label class="zfl">Khách muốn làm thêm gì<input class="zin" name="x" value="${esc(cus(t).pf.interest[0] || '')}" autocomplete="off"></label><fieldset class="zradio col"><legend>Chuyển cho</legend><label><input type="radio" name="to" value="page" checked><span><b>Page/Telesales</b><br>Khách cần tư vấn qua điện thoại và đặt lịch</span></label><label><input type="radio" name="to" value="spa"><span><b>Tư vấn tại cơ sở</b><br>Khách đang ở spa hoặc muốn gặp chuyên viên ngay</span></label></fieldset>`, { ok: 'Chuyển nhu cầu', form: 'kwant' }); };
  F.kwant = f => { const z = store.wants(T().id, { to: f.to.value, need: f.x.value }); ui.close(); ui.again(); ui.counts(); ui.toast(`Đã mở ${V.KIND[z.k] === 'Deal' ? 'Deal' : 'ticket'} ${z.id}`); };
  A.krefer = () => ui.dialog('Khách giới thiệu bạn', `<p class="zmut">Người được giới thiệu thành ticket mới, nguồn Giới thiệu.</p>${ui.fields({ name: '', phone: '', src: null, need: '' })}`, { ok: 'Tạo ticket', form: 'krefer', wide: true });
  F.krefer = f => { const r = store.refer(T().id, { name: f.name2.value, phone: f.phone.value, need: f.need.value }); ui.close(); ui.again(); ui.counts(); ui.toast(`Đã tạo ticket ${r.ticket.id} cho ${r.cust.name}`); };
  const paid = '<label class="zfl">Khách trả trước (đồng)<input class="zin" name="paid" inputmode="numeric" data-i="qpaid" autocomplete="off"></label>';
  A.ksell = () => { const t = T(), low = cus(t).pf.low[0]; ui.dialog('Khách mua thêm', ui.picker(low ? [{ n: low.n, q: 1 }] : []) + paid + (store.lv('order') === 'q' ? '<p class="zmut">CSKH tạo đơn đúng giá niêm yết. Cần ưu đãi thì chuyển nhu cầu cho Tư vấn tại cơ sở.</p>' : ''), { ok: 'Tạo đơn hàng', form: 'ksell', wide: true }); ui.pickRows(); };
  F.ksell = f => { const o = store.resell(T().id, { items: ui.picked(), paid: num(f.paid.value) }); ui.close(); ui.again(); ui.toast(`Đã tạo đơn ${o.id}`); };
  /* Đơn mua online: vào thẳng CSKH */
  A.knew = () => { ui.dialog('Đơn mua online', ui.fields({ name: '', phone: '', src: 'Shopee', need: '' }).replace(/<label class="zfl two">Nhu cầu.*?<\/label>/, '') + ui.picker([]) + ui.where('cskh', {}), { ok: 'Tạo hồ sơ chăm sóc', form: 'knew', wide: true }); ui.pickRows(); };
  F.knew = f => { const r = store.online({ name: f.name2.value, phone: f.phone.value, src: f.src.value, items: ui.picked(), owner: f.owner.value, b: f.b.value }); ui.close(); ui.toast(`Đã tạo đơn ${r.order.id}`); ui.openRec(r.kase.id); };

  V.part.cskh = {
    title: 'Khách hàng sau bán', part: 'Chăm sóc sau bán',
    add: () => store.can('order') && store.can('after') ? `<button class="zbtn pri" type="button" data-a="knew">${ic('plus')}<span>Đơn mua online</span></button>` : '',
    ends: E => [['end', 'Đã ngừng', E]],
    cols: [['n', 'Khách hàng'], ['t', 'Tag riêng'], ['m', 'Đã mua'], ['s', 'Tiến trình'], ['b', 'Lịch tiếp theo'], ['w', 'Lịch sử chăm sóc gần nhất'], ['h', 'Hài lòng'], ['own', 'Phụ trách'], ['d', 'Ngày mua']],
    info: ['t', 'buy', 's', 'w', 'happy', 'own', 'd'],
    cta: t => t.got === false ? `<button class="zbtn pri" type="button" data-a="rget" data-v="${t.id}">${ic('check')}<span>Tiếp nhận khách</span></button>` : `${store.can('rebuy') ? `<button class="zbtn" type="button" data-a="kwant">${ic('plus')}<span>Nhu cầu mới</span></button>` : ''}${store.can('book') ? `<button class="zbtn pri" type="button" data-a="tbook">${ic('cal')}<span>${t.booking?.st === 'cho' ? 'Đổi lịch' : 'Đặt lịch buổi tiếp'}</span></button>` : ''}`,
    banner: gate,
    acts: () => [V.part.call, ['survey', 'Đánh giá hài lòng', 'star', surveyForm], ['issue', 'Phản hồi, khiếu nại', 'alert', issueForm], V.part.note],
    foot: () => `${store.can('order') ? `<button class="zbtn" type="button" data-a="ksell">${ic('bag')}<span>Khách mua thêm</span></button>` : ''}<button class="zbtn" type="button" data-a="krefer">${ic('users')}<span>Khách giới thiệu bạn</span></button><button class="zbtn" type="button" data-a="tclose">${ic('x')}<span>Ngừng chăm sóc</span></button>`,
    right: (t, on) => plan(t, on) + issues(t, on) + box.book(t, on, 'Lịch buổi tiếp theo') + box.todo(t, on) + box.auto(t, on)
  };
})(globalThis.V5);
