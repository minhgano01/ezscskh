/* V5 – Đặt lịch hẹn, dùng chung cho cả ba bộ phận: một hoặc nhiều khách, mỗi khách một hoặc nhiều dịch vụ, chọn nhân viên làm và giường. */
(function (V) {
  const { $, $$, esc, ic, store, opts } = V.ui, ui = V.ui, { A, C, I, F } = V, T = ui.T, cus = ui.cus;
  let d = null; /* bản nháp: { id, at, b, note, guests: [{ n, items: [{ sv, who, bed }] }], own } */
  const at = () => ui.stamp(d.at), one = sv => ({ sv, who: '', bed: '' });

  A.tbook = () => {
    const t = T(), c = cus(t), b = t.booking && t.booking.st === 'cho' ? t.booking : null, next = new Date(store.now() + V.DAY), own = t.k === 'cskh' ? c.pf.cards.filter(x => x.used < x.total).map(x => x.n) : []; next.setHours(15, 0, 0, 0);
    d = { id: t.id, at: ui.forIn(b ? b.at : next.getTime()), b: t.b, note: b?.note || '', own, guests: b ? store.guestsOf(b).map(g => ({ n: g.n, items: g.items.map(z => ({ ...z })) })) : [{ n: '', items: [one(own.includes(t.need) ? t.need : own[0] || V.SOI)] }] };
    ui.dialog(b ? 'Đổi lịch hẹn' : t.k === 'cskh' ? 'Đặt lịch buổi tiếp theo' : t.k === 'spa' ? 'Đặt lịch quay lại tư vấn' : 'Đặt lịch hẹn', `<div class="zgrid"><label class="zfl">Ngày giờ<input class="zin" type="datetime-local" name="at" value="${d.at}" data-c="bkat"></label><label class="zfl">Cơ sở<select class="zsel" name="b" data-c="bkb">${opts(Object.entries(V.BRANCHES), d.b)}</select></label></div><div id="z-bk"></div><button class="zbtn sm zself" type="button" data-a="bkguest">${ic('users')}<span>Thêm khách đi cùng</span></button><label class="zfl">Ghi chú lịch hẹn<input class="zin" name="note" value="${esc(d.note)}" placeholder="Không bắt buộc" autocomplete="off"></label><div id="z-bkw" role="status"></div>`, { ok: 'Lưu lịch hẹn', form: 'tbook', wide: true }); draw();
  };
  /* Người, giường đang bận trong khoảng giờ của một dịch vụ, tính cả khách khác trong cùng lịch này */
  function draw() {
    const c = cus(store.get.rec(d.id)), t0 = at(), S = t0 ? store.slotsOf({ at: t0, guests: d.guests }) : [], out = t0 ? store.taken(d.b, d.id) : []; let n = -1;
    const pick = (L, v, none, busy) => `<option value="">${none}</option>${L.map(x => `<option value="${esc(x)}"${x === v ? ' selected' : busy.has(x) ? ' disabled' : ''}>${esc(x)}${busy.has(x) ? ' (bận)' : ''}</option>`).join('')}`;
    $('#z-bk').innerHTML = d.guests.map((g, i) => `<section class="zgst"><header>${i ? `<input class="zin" value="${esc(g.n)}" placeholder="Tên khách đi cùng" aria-label="Tên khách đi cùng ${i}" data-i="bkname" data-v="${i}" autocomplete="off"><button class="zsq bare" type="button" data-a="bkgdel" data-v="${i}" aria-label="Bỏ khách đi cùng ${i}" title="Bỏ khách này">${ic('trash')}</button>` : `<b>${esc(c.name)}</b>`}</header>${g.items.map((z, j) => {
      const s = S[++n], hit = s ? [...out, ...S.filter(y => y.g !== i)].filter(y => y.at < s.end && s.at < y.end) : [], who = new Set(hit.map(y => y.who)), bed = new Set(hit.map(y => y.bed)), k = f => `data-c="bkset" data-v="${i}.${j}.${f}"`, L = i ? V.SERVICES : [...new Set([...d.own, ...V.SERVICES])]; if (z.sv && !L.includes(z.sv)) L.unshift(z.sv);
      return `<div class="zbki"><select class="zsel" ${k('sv')} aria-label="Dịch vụ">${opts(L, z.sv)}</select><select class="zsel" ${k('who')} aria-label="Nhân viên làm">${pick(V.TECHS[d.b], z.who, 'Chọn nhân viên', who)}</select><select class="zsel" ${k('bed')} aria-label="Giường">${pick(V.BEDS[d.b], z.bed, 'Chọn giường', bed)}</select><span>${s ? `${V.hm(s.at)} đến ${V.hm(s.end)}` : ''}</span>${g.items.length > 1 ? `<button class="zsq bare" type="button" data-a="bkdel" data-v="${i}.${j}" aria-label="Bỏ dịch vụ ${esc(z.sv)}" title="Bỏ dịch vụ này">${ic('x')}</button>` : ''}</div>`; }).join('')}<button class="zlink" type="button" data-a="bkadd" data-v="${i}">Thêm dịch vụ</button></section>`).join('');
    const bad = t0 ? store.clash(d.b, t0, d.guests, d.id) : []; $('#z-bkw').innerHTML = bad.length ? `<div class="zwarn">${ic('alert')}<span>${bad.map(esc).join('. ')}. Chọn người, giường hoặc giờ khác.</span></div>` : '';
  }
  C.bkat = el => { d.at = el.value; draw(); }; C.bkb = el => { d.b = el.value; d.guests.forEach(g => g.items.forEach(z => { if (!V.TECHS[d.b].includes(z.who)) z.who = ''; if (!V.BEDS[d.b].includes(z.bed)) z.bed = ''; })); draw(); };
  C.bkset = el => { const [i, j, f] = el.dataset.v.split('.'); d.guests[i].items[j][f] = el.value; draw(); $(`[data-c=bkset][data-v="${el.dataset.v}"]`).focus(); };
  I.bkname = el => { d.guests[el.dataset.v].n = el.value; };
  A.bkadd = el => { const L = d.guests[el.dataset.v].items, z = one(V.SERVICES.find(x => !L.some(y => y.sv === x)) || V.SERVICES[0]), w = L.at(-1); z.who = w.who; if (w.bed && w.bed !== V.BEDS[d.b][0]) z.bed = w.bed; L.push(z); draw(); $(`[data-v="${el.dataset.v}.${L.length - 1}.sv"]`).focus(); };
  A.bkdel = el => { const [i, j] = el.dataset.v.split('.'); d.guests[i].items.splice(+j, 1); draw(); };
  A.bkguest = () => { d.guests.push({ n: '', items: [one(d.guests[0].items.at(-1).sv)] }); draw(); $$('[data-i=bkname]').at(-1).focus(); }; A.bkgdel = el => { d.guests.splice(+el.dataset.v, 1); draw(); };
  F.tbook = f => { store.book(d.id, at(), '', { b: d.b, guests: d.guests, note: f.note.value }); ui.close(); ui.again(); ui.toast('Đã lưu lịch hẹn'); };

  /* Chi tiết một lịch hẹn: từng dịch vụ, ai làm, giường nào */
  ui.bookLines = b => { const S = store.slotsOf(b), G = store.guestsOf(b); return `<ul class="zbkl">${S.map(s => `<li><b>${V.hm(s.at)}</b><span>${esc(s.sv)}<small>${[G.length > 1 && s.g ? esc(s.n) : '', s.who ? esc(s.who) : b.st === 'cho' ? 'Chưa chọn nhân viên' : '', esc(s.bed)].filter(Boolean).join(', ')}</small></span></li>`).join('')}</ul>${b.note ? `<p class="zmut">${esc(b.note)}</p>` : ''}`; };
})(globalThis.V5);
