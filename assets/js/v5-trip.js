/* V5 – Hành trình khách qua ba công đoạn: ai làm gì, bàn giao ra sao, doanh thu mang lại. Nằm ở phần Hành trình trong mọi hồ sơ. */
(function (V) {
  const { esc, ic, store, S, when } = V.ui, ui = V.ui;
  const NUM = { page: '01', spa: '02', cskh: '03' }, line = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
  const talked = t => { const L = t.log.filter(x => x.k === 'call' && x.x === 'Khách nghe máy').length; return L ? `${L} cuộc gọi` : ''; };
  /* Phần nội dung riêng của từng công đoạn */
  const BODY = {
    page: t => line('Nguồn', `<span class="zsrc">${ui.srcMark(t.src)}${esc(t.src)}</span>`) + line('Nhu cầu', esc(t.need)) + line('Đã trao đổi', talked(t)) + line('Lịch hẹn', t.booking ? `${when(t.booking.at)}, ${ui.BK[t.booking.st][0].toLowerCase()}` : ''),
    spa: t => line('Nhu cầu', esc(t.real || t.need)) + line('Báo giá', t.quote ? `${esc(t.quote.items.map(z => z.n).join(', '))}<br><b>${V.money(t.quote.total)}</b>` : '') + line('Đơn hàng', t.order ? `<b>${t.order}</b>` : '') + line('Chưa chốt vì', t.won ? '' : esc(t.why || '')),
    cskh: t => { const x = store.cardOf(t), n = store.nextTask(t); return line('Đã mua', esc(t.need)) + line('Liệu trình', x ? ui.bar(x.used, x.total) : '') + line('Hài lòng', t.survey ? `${t.survey.score}/5` : '') + line('Việc tiếp theo', n ? esc(n.x) : ''); }
  };
  const step = (k, r, cur) => {
    const t = r[k], after = { page: r.spa || r.cskh, spa: r.cskh, cskh: null }[k], head = `<header><i>${NUM[k]}</i><b>${V.DEPTS[k]}</b>`;
    if (!t) return `<li class="off">${head}</header><p class="zmut">${after ? 'Khách không qua bước này' : 'Chưa tới bước này'}</p></li>`;
    const b = S.gives.findLast(x => x.z === t.id && (!x.a || [r.page?.id, r.spa?.id].includes(x.a)));
    return `<li class="${t.id === cur ? 'on' : ''}">${head}${ui.pill(t)}</header>${b && b.from ? `<p class="zfrom">${ic('reply')}<span>${esc(b.by)} bàn giao ${when(b.at)}. ${b.st === 'nhan' ? `${esc(b.gotBy)} nhận: ${esc(b.res)}` : '<span class="zlate">Chờ tiếp nhận</span>'}</span></p>` : ''}
      <dl class="zkv">${line('Nhân viên', t.owner ? esc(t.owner) : '<span class="zlate">Chưa giao</span>')}${BODY[k](t)}</dl>${t.id === cur ? '' : `<button class="zbtn sm" type="button" data-a="rgo" data-v="${t.id}">Mở ${V.KIND[k] === 'Deal' ? 'Deal' : V.KIND[k].toLowerCase()} ${t.id}</button>`}</li>`;
  };
  V.tripView = (el, t) => {
    const c = store.get.cust(t.cust), p = store.trip(c.id), refs = c.pf.refs.map(id => store.get.cust(id)), acts = store.recsOf(c.id).flatMap(x => x.log.map(l => ({ ...l, k2: x.k }))).sort((a, b) => b.t - a.t).slice(0, 40);
    el.insertAdjacentHTML('beforeend', `<div class="ztrip">
      <section class="zcard ztsum"><div><small>Doanh thu toàn hành trình</small><strong>${V.money(p.sum)}</strong><small>${p.n ? `${p.n} đơn hàng, mỗi đơn chỉ tính một lần` : 'Chưa có đơn hàng'}</small></div><div><small>Nhân viên cùng đóng góp</small><b>${p.who.map(esc).join(', ') || 'Chưa có'}</b></div>${refs.length ? `<div><small>Khách đã giới thiệu</small><b>${refs.map(x => esc(x.name)).join(', ')}</b></div>` : ''}</section>
      ${[...p.turns].reverse().map((r, i) => { const n = p.turns.length - i, v = r.orders.reduce((s, o) => s + (store.orderOf(c, o)?.total || 0), 0); return `<section class="zcard zturn"><h2>Lượt ${n}<small>từ ${V.dm(r.at)}/${new Date(r.at).getFullYear()}${v ? `, ${V.money(v)}` : ''}</small></h2><ol>${['page', 'spa', 'cskh'].map(k => step(k, r, t.id)).join('')}</ol></section>`; }).join('')}
      <section class="zcard zpad"><h4>Hoạt động của cả ba bộ phận</h4><ul class="zacts">${acts.map(x => `<li><time>${when(x.t)}</time><span class="zchip">${V.DEPTS[x.k2]}</span><span><b>${esc(x.x)}</b>${x.note ? ` ${esc(x.note)}` : ''}</span><small>${esc(x.who || '')}</small></li>`).join('')}</ul></section></div>`);
  };
})(globalThis.V5);
