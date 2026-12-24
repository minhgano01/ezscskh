/* V5 – Bảng lịch của cả ba công đoạn (khách mới đến, quay lại tư vấn, buổi liệu trình).
   Xem theo tuần, hoặc theo ngày với mỗi cột một nhân viên làm dịch vụ. Bấm một lịch để mở hồ sơ. */
(function (V) {
  const { $, esc, ic, store, opts } = V.ui, ui = V.ui, { A, C } = V;
  const st = { mode: 'week', at: V.day0(store.now()), b: '', k: '' }, DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'], PX = 72;
  const TYPE = { page: 'Đến tư vấn', spa: 'Quay lại tư vấn', cskh: 'Buổi liệu trình' };
  const plus = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(); }, wd = t => (new Date(t).getDay() + 6) % 7, monday = () => plus(st.at, -wd(st.at));
  const name = t => esc(store.get.cust(t.cust).name);

  V.views.lich = el => {
    const wk = st.mode === 'week', from = wk ? monday() : st.at, to = plus(from, wk ? 7 : 1), today = V.day0(store.now()), here = today >= from && today < to, u = wk ? 'Tuần' : 'Ngày';
    const L = store.recs().filter(t => t.booking && !t.closed && store.inScope(t) && (!st.b || t.b === st.b) && (!st.k || t.k === st.k) && t.booking.at >= from && t.booking.at < to).sort((a, b) => a.booking.at - b.booking.at);
    el.innerHTML = `<section class="zcard zcal"><header class="zhead"><h1>Bảng lịch</h1><span class="zcode">${L.length} lịch hẹn</span><div class="zseg" role="group" aria-label="Cách xem">${[['day', 'Ngày'], ['week', 'Tuần']].map(([k, n]) => `<button type="button" data-a="lmode" data-v="${k}" aria-pressed="${st.mode === k}">${n}</button>`).join('')}</div><span class="zgrow"></span>
      <select class="zsel" data-c="ltype" aria-label="Loại lịch">${opts([['', 'Mọi loại lịch'], ...Object.entries(TYPE)], st.k)}</select><select class="zsel" data-c="lbranch" aria-label="Cơ sở">${opts([['', 'Tất cả cơ sở'], ...Object.entries(V.BRANCHES)], st.b)}</select>
      <span class="zrow"><button class="zsq" type="button" data-a="lstep" data-v="-1" aria-label="${u} trước">${ic('right', 'flip')}</button><b class="zwk">${wk ? `${V.dm(from)} đến ${V.dm(plus(from, 6))}` : `${DAYS[wd(from)]}, ${V.dm(from)}`}</b><button class="zsq" type="button" data-a="lstep" data-v="1" aria-label="${u} sau">${ic('right')}</button></span>
      <button class="zbtn" type="button" data-a="lstep" data-v="0"${here ? ' disabled' : ''}>${wk ? 'Tuần này' : 'Hôm nay'}</button></header>${wk ? week(L, from, today) : daily(L, from, here)}</section>`;
    const n = $('.znow'), box = $('.zdayv'); if (box && n) box.scrollTop = Math.max(0, n.offsetTop - 160);
  };
  const week = (L, from, today) => `<div class="zdays">${DAYS.map((n, i) => { const a = plus(from, i), z = plus(from, i + 1), D = L.filter(t => t.booking.at >= a && t.booking.at < z); return `<section class="${a === today ? 'now' : ''}"><h2><button type="button" data-a="lday" data-v="${a}" title="Xem ngày này theo nhân viên">${n}<small>${V.dm(a)}${a === today ? ', hôm nay' : ''}</small></button></h2>${D.map(card).join('') || '<p class="zmut">Chưa có lịch</p>'}</section>`; }).join('')}</div>`;
  const card = t => { const b = t.booking, [n, c] = ui.BK[b.st], G = store.guestsOf(b).length; return `<button type="button" class="zev" style="--c:${c}" data-a="rgo" data-v="${t.id}"><b>${V.hm(b.at)}</b><strong>${name(t)}${G > 1 ? ` và ${G - 1} khách` : ''}</strong><span>${esc(b.sv)}</span><small>${V.BRANCHES[t.b]}</small><small>${TYPE[t.k]}${t.owner ? ', ' + esc(t.owner) : ''}</small><span class="zpill">${n}</span></button>`; };

  /* Theo ngày: cột đầu là lịch chưa chọn nhân viên, sau đó mỗi cột một nhân viên */
  function daily(L, from, here) {
    const S = L.flatMap(t => store.slotsOf(t.booking).map(s => ({ ...s, t }))), hr = x => (x - from) / V.HOUR, h0 = Math.floor(Math.min(9, ...S.map(s => hr(s.at)))), h1 = Math.ceil(Math.max(20, ...S.map(s => hr(s.end)))), H = h1 - h0;
    const cols = [{ n: 'Chưa chọn nhân viên', L: S.filter(s => !s.who) }, ...Object.keys(V.BRANCHES).filter(b => !st.b || b === st.b).flatMap(b => V.TECHS[b].map(n => ({ n, b, L: S.filter(s => s.who === n) })))], now = hr(store.now()) - h0;
    return `<div class="zdayv"><div class="zdg" style="--n:${cols.length};--h:${H * PX}px"><div class="zdh"></div>${cols.map(c => `<div class="zdh${c.b ? '' : ' none'}"><b>${esc(c.n)}</b><small>${c.b ? V.BRANCHES[c.b] : 'Cần xếp người làm'}${c.L.length ? `, ${c.L.length} lịch` : ''}</small></div>`).join('')}
      <div class="ztm">${Array.from({ length: H }, (_, i) => `<span style="top:${i * PX}px">${h0 + i}:00</span>`).join('')}</div>${cols.map(c => `<div class="zdc">${lanes(c.L).map(([s, i, n]) => block(s, i, n, hr(s.at) - h0, hr(s.end) - hr(s.at))).join('')}</div>`).join('')}${here && now > 0 && now < H ? `<i class="znow" style="--t:${now * PX}px"></i>` : ''}</div></div>`;
  }
  /* Lịch chồng giờ trong cùng một cột thì chia cột đó làm nhiều làn */
  function lanes(L) {
    const out = []; let run = [], end = 0; const flush = () => { const n = Math.max(0, ...run.map(x => x[1])) + 1; run.forEach(x => out.push([x[0], x[1], n])); run = []; };
    [...L].sort((a, b) => a.at - b.at).forEach(s => { if (s.at >= end) flush(); let i = 0; while (run.some(x => x[1] === i && x[0].end > s.at)) i++; run.push([s, i]); end = Math.max(run.length > 1 ? end : 0, s.end); }); flush(); return out;
  }
  const block = (s, i, n, top, len) => { const [x, c] = ui.BK[s.t.booking.st], who = s.g ? esc(s.n) : name(s.t); return `<button type="button" class="zevd${s.t.booking.st === 'huy' || s.t.booking.st === 'vang' ? ' off' : ''}${len <= .5 ? ' s' : ''}" style="--c:${c};top:${top * PX + 1}px;height:${len * PX - 3}px;left:calc(${i / n * 100}% + 3px);width:calc(${100 / n}% - 6px)" data-a="rgo" data-v="${s.t.id}" title="${V.hm(s.at)} đến ${V.hm(s.end)}, ${who}, ${esc(s.sv)}${s.bed ? ', ' + esc(s.bed) : ''}, ${x.toLowerCase()}"><span><b>${V.hm(s.at)}</b> <strong>${who}</strong></span><span>${esc(s.sv)}</span><small>${s.bed ? esc(s.bed) + ', ' : ''}${x.toLowerCase()}</small></button>`; };

  A.lmode = el => { st.mode = el.dataset.v; ui.render(); $(`[data-a=lmode][data-v=${st.mode}]`).focus(); };
  A.lday = el => { st.mode = 'day'; st.at = +el.dataset.v; ui.render(); };
  A.lstep = el => { const v = +el.dataset.v; st.at = v ? plus(st.at, v * (st.mode === 'week' ? 7 : 1)) : V.day0(store.now()); ui.render(); $(`[data-a=lstep][data-v="${v}"]`)?.focus(); };
  C.ltype = el => { st.k = el.value; ui.render(); };
  C.lbranch = el => { st.b = el.value; ui.render(); };
})(globalThis.V5);
