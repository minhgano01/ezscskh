/* V5 – Phần Thông tin khách hàng, dùng chung cho ticket, Deal và hồ sơ chăm sóc (thẻ, lịch, ghi chú, mua hàng). */
(function (V) {
  const { $, esc, ic, ava, store, when, opts } = V.ui, ui = V.ui, { A, F } = V, st = { tab: 'card', id: null };
  const T = ui.T, K = () => store.get.cust(T().cust);
  const day = t => `${V.dm(t)}/${new Date(t).getFullYear()}`, td = (l, x, c = '') => `<td data-l="${l}"${c ? ` class="${c}"` : ''}>${x}</td>`;
  const bar = (a, b) => `<span class="zbarp"><i><u style="width:${Math.round(a / b * 100)}%"></u></i><b>${a}/${b}</b></span>`;
  const use = x => { const [n, c] = !x.used ? ['Chưa thực hiện', '#8A8178'] : x.used < x.total ? ['Đang thực hiện', '#3E7CB8'] : ['Đã dùng hết', '#3C9A5F']; return `<span class="zpill" style="--c:${c}">${n}</span>`; };
  /* [tên tab, tiêu đề cột, dòng, câu khi trống] */
  const TABS = {
    card: ['Thẻ liệu trình', ['Tên dịch vụ', 'Tiến trình', 'Bảo hành', 'Ngày mua', 'Trạng thái'], c => c.pf.cards.map(x => [`<b>${esc(x.n)}</b>`, bar(x.used, x.total), esc(x.w), day(x.d), use(x)]), 'Khách chưa mua thẻ liệu trình nào.'],
    low: ['Sản phẩm sắp hết', ['Tên sản phẩm', 'Ngày mua', 'Dự kiến hết'], c => c.pf.low.map(x => [`<b>${esc(x.n)}</b>`, day(x.d), day(x.end)]), 'Không có sản phẩm nào sắp hết.'],
    buy: ['Lịch sử mua hàng', ['Đơn hàng', 'Sản phẩm, dịch vụ', 'Ngày mua', 'Tổng tiền', 'Còn nợ'], c => c.pf.orders.map(x => [`<b>${x.id}</b>`, esc(x.x), day(x.d), V.money(x.total), x.total > x.paid ? `<span class="zlate">${V.money(x.total - x.paid)}</span>` : '0đ']), 'Khách chưa có đơn hàng nào.'],
    use: ['Lịch sử sử dụng dịch vụ', ['Dịch vụ', 'Buổi', 'Ngày làm', 'Cơ sở'], c => store.usesOf(c).map(x => [`<b>${esc(x.n)}</b>`, x.no, day(x.d), V.BRANCHES[x.b]]), 'Khách chưa sử dụng dịch vụ nào.']
  };
  const box = (h, a, n, body) => `<section><header><h4>${h}</h4>${a ? `<button class="zbtn sm" type="button" data-a="${a}">${ic('plus')}<span>${n}</span></button>` : ''}</header>${body}</section>`;
  const none = x => `<p class="zmut">${x}</p>`, list = (L, f, x) => L.length ? `<ul>${L.map(f).join('')}</ul>` : none(x);

  V.cusView = (el, t, open) => {
    const c = K(), p = c.pf, tks = store.recsOf(c.id), logs = tks.flatMap(x => x.log).sort((a, b) => b.t - a.t);
    if (st.id !== t.id) { st.id = t.id; st.tab = 'card'; }
    const care = logs.filter(x => ['call', 'book', 'auto', 'talk', 'session', 'survey', 'issue', 'msg', 'task'].includes(x.k)).slice(0, 6), notes = [...c.notes, ...logs.filter(x => x.k === 'note').map(x => ({ t: x.t, who: x.who, x: x.note }))].sort((a, b) => b.t - a.t);
    const sum = f => p.orders.reduce((a, x) => a + f(x), 0), debt = sum(x => x.total - x.paid);
    el.insertAdjacentHTML('beforeend', `<div class="zp">
      <div class="zcard zp-l">
        <div class="zp-id">${ava(c.name, null, 'big')}<div><h3>${esc(c.name)}</h3><span>${V.phoneFmt(c.phone)}</span><a class="zbtn sm" href="tel:${c.phone}">${ic('phone')}<span>Gọi điện</span></a></div></div>
        <dl class="zkv"><div><dt>Mã khách</dt><dd>#${c.id}</dd></div><div><dt>Cơ sở</dt><dd>${V.BRANCHES[t.b]}</dd></div><div><dt>Loại</dt><dd>${esc(p.type)}</dd></div><div><dt>Nhãn chung</dt><dd class="ztags">${c.tags.map(x => ui.tag(x)).join('') || '<span class="zmut">Chưa có</span>'}</dd></div><div><dt>Sinh nhật</dt><dd>${p.birth || '<span class="zmut">Chưa có</span>'}</dd></div></dl>
        <dl class="zp-n">${[['Ví điện tử', V.money(p.wallet)], ['Thẻ tiền', V.money(p.card)], ['Đã chi tiêu', V.money(sum(x => x.paid))], ['Công nợ', V.money(debt), debt], ['Tích điểm', p.point]].map(([a, b, r]) => `<div${r ? ' class="red"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
        <form data-f="cnote"><textarea class="zin" name="x" rows="4" placeholder="Nhập ghi chú về khách" aria-label="Ghi chú về khách"></textarea><button class="zbtn" type="submit">Lưu ghi chú</button></form>
      </div>
      <div class="zcard zp-m">
        ${box('Sản phẩm khách quan tâm', 'cint', 'Thêm mới', list(p.interest, (x, i) => `<li><span><b>${esc(x)}</b></span><button class="zsq bare" type="button" data-a="cintdel" data-v="${i}" aria-label="Bỏ ${esc(x)}" title="Bỏ sản phẩm này">${ic('x')}</button></li>`, 'Chưa có sản phẩm nào.'))}
        ${box('Đặt lịch khách hàng', open && store.can('book') ? 'tbook' : '', t.booking && t.booking.st === 'cho' ? 'Đổi lịch' : 'Đặt lịch', list(tks.flatMap(x => [...x.past, x.booking]).filter(Boolean).sort((a, b) => b.at - a.at).slice(0, 5), b => `<li><span><b>${esc(b.sv)}</b><small>${V.hm(b.at)} ngày ${day(b.at)}, ${ui.BK[b.st][0].toLowerCase()}</small>${(w => w ? `<small>${w}</small>` : '')([[...new Set(store.slotsOf(b).flatMap(z => [z.who, z.bed]).filter(Boolean))].map(esc).join(', '), store.guestsOf(b).length > 1 ? `${store.guestsOf(b).length} khách` : ''].filter(Boolean).join(', '))}</span></li>`, 'Chưa có lịch hẹn.'))}
        ${box('Lịch nhắc', open ? 'cremind' : '', 'Thêm mới', list(tks.filter(store.isActive).flatMap(x => x.tasks).filter(x => !x.done).sort((a, b) => a.due - b.due), x => `<li><span><b>${esc(x.x)}</b><small${x.due < store.now() ? ' class="zlate"' : ''}>${x.due < store.now() ? 'Quá hạn, ' : ''}${when(x.due)}</small></span></li>`, 'Chưa có lịch nhắc.'))}
        ${box('Lịch sử chăm sóc', open ? 'ccare' : '', 'Thêm mới', list(care, x => `<li><span><b>${esc(x.x)}</b>${x.note ? `<span>${esc(x.note)}</span>` : ''}<small>${when(x.t)}${x.who ? `, ${esc(x.who)}` : ''}</small></span></li>`, 'Chưa có lịch sử chăm sóc.'))}
        ${box('Ghi chú', '', '', list(notes, x => `<li class="nt"><span><small>${when(x.t)}, ${esc(x.who)}</small><span>${esc(x.x)}</span></span></li>`, 'Chưa có ghi chú.'))}
      </div>
      <section class="zcard zp-r"></section></div>`);
    tabs();
  };
  function tabs() {
    const c = K(), [, H, f, empty] = TABS[st.tab], L = f(c);
    $('.zp-r').innerHTML = `<div class="zstages" role="group" aria-label="Dữ liệu của khách">${Object.entries(TABS).map(([k, x]) => `<button type="button" data-a="ctab" data-v="${k}" aria-pressed="${st.tab === k}"><span>${x[0]}</span><b>${x[2](c).length}</b></button>`).join('')}</div>
      <div class="ztable">${L.length ? `<table><thead><tr><th>STT</th>${H.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${L.map((r, i) => `<tr>${td('STT', i + 1)}${r.map((x, j) => td(H[j], x)).join('')}</tr>`).join('')}</tbody></table>` : `<div class="zempty">${ic('note')}<p>${empty}</p></div>`}</div>`;
  }
  const done = x => { ui.close(); ui.render(); ui.toast(x); };
  A.ctab = el => { st.tab = el.dataset.v; tabs(); $(`[data-a=ctab][data-v=${st.tab}]`).focus(); };
  F.cnote = f => { store.addCusNote(K().id, f.x.value); done('Đã lưu ghi chú'); };
  A.cint = () => { const L = V.GOODS.filter(x => !K().pf.interest.includes(x)); if (!L.length) return ui.toast('Đã thêm hết các dịch vụ hiện có'); ui.dialog('Thêm sản phẩm quan tâm', `<label class="zfl">Sản phẩm, dịch vụ<select class="zsel" name="x">${opts(L, L[0])}</select></label>`, { form: 'cint' }); };
  F.cint = f => { store.addInterest(K().id, f.x.value); done('Đã thêm sản phẩm quan tâm'); };
  A.cintdel = el => { K().pf.interest.splice(+el.dataset.v, 1); ui.render(); };
  A.cremind = () => ui.dialog('Thêm lịch nhắc', `<label class="zfl">Nội dung<input class="zin" name="x" autocomplete="off"></label><label class="zfl">Thời gian<input class="zin" type="datetime-local" name="due" value="${ui.forIn(Math.ceil((store.now() + V.HOUR) / (30 * V.MIN)) * 30 * V.MIN)}"></label>`, { form: 'cremind' });
  F.cremind = f => { store.addTask(T().id, f.x.value, f.due.value && new Date(f.due.value).getTime()); done('Đã thêm lịch nhắc'); };
  A.ccare = () => ui.dialog('Thêm lịch sử chăm sóc', `<fieldset class="zradio"><legend>Kết quả cuộc gọi</legend>${V.CALLS.map((x, i) => `<label><input type="radio" name="r" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}</fieldset><label class="zfl">Nội dung<textarea class="zin" name="note" rows="3"></textarea></label>`, { form: 'ccare' });
  F.ccare = f => { store.logCall(T().id, { result: f.r.value, note: f.note.value }); done('Đã thêm lịch sử chăm sóc'); };
})(globalThis.V5);
