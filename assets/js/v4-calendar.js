/* V4 – Bảng lịch: lịch hẹn theo tuần, lấy từ ticket. Bấm một lịch để mở ticket. */
(function (V) {
  const { $, esc, ic, store, S, opts } = V.ui, ui = V.ui, { A, C } = V;
  const st = { week: 0, b: '' }, DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
  const STATE = { cho: ['Chờ khách đến', '#EA9420'], den: ['Khách đã đến', '#3C9A5F'], vang: ['Khách không đến', '#D9483B'] };
  const day = i => { const d = new Date(store.now()); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + st.week * 7 + i).getTime(); };

  V.views.lich = el => {
    const from = day(0), to = day(7), today = V.day0(store.now());
    const L = S.tickets.filter(t => t.booking && !t.closed && (!st.b || t.b === st.b) && t.booking.at >= from && t.booking.at < to).sort((a, b) => a.booking.at - b.booking.at);
    el.innerHTML = `<section class="zcard zcal"><header class="zhead"><h1>Bảng lịch</h1><span class="zcode">${L.length} lịch hẹn</span><span class="zgrow"></span>
      <select class="zsel" data-c="lbranch" aria-label="Cơ sở">${opts([['', 'Tất cả cơ sở'], ...Object.entries(V.BRANCHES)], st.b)}</select>
      <span class="zrow"><button class="zsq" type="button" data-a="lweek" data-v="-1" aria-label="Tuần trước">${ic('right', 'flip')}</button><b class="zwk">${V.dm(from)} đến ${V.dm(day(6))}</b><button class="zsq" type="button" data-a="lweek" data-v="1" aria-label="Tuần sau">${ic('right')}</button></span>
      <button class="zbtn" type="button" data-a="lweek" data-v="0"${st.week ? '' : ' disabled'}>Tuần này</button></header>
      <div class="zdays">${DAYS.map((n, i) => { const a = day(i), z = day(i + 1), D = L.filter(t => t.booking.at >= a && t.booking.at < z); return `<section class="${a === today ? 'now' : ''}"><h2>${n}<small>${V.dm(a)}${a === today ? ', hôm nay' : ''}</small></h2>${D.map(card).join('') || '<p class="zmut">Chưa có lịch</p>'}</section>`; }).join('')}</div></section>`;
  };
  const card = t => { const b = t.booking, [n, c] = STATE[b.st]; return `<button type="button" class="zev" style="--c:${c}" data-a="go" data-v="ticket" data-x="${t.id}"><b>${V.hm(b.at)}</b><strong>${esc(store.get.cust(t.cust).name)}</strong><span>${esc(b.sv)}</span><small>${V.BRANCHES[t.b]}</small><span class="zpill">${n}</span></button>`; };
  A.lweek = el => { const v = +el.dataset.v; st.week = v ? st.week + v : 0; ui.render(); $(`[data-a=lweek][data-v="${v}"]`)?.focus(); };
  C.lbranch = el => { st.b = el.value; ui.render(); };
})(globalThis.V4);
