/* V4 – Page/Telesales: danh sách ticket đang chăm sóc và màn chi tiết một ticket. */
(function (V) {
  const { $, $$, esc, ic, mark, ava, chip, store, S, when, opts } = V.ui, ui = V.ui, { A, C, I, F } = V;
  const st = { stage: '', src: '', owner: '', q: '', tab: 'call', part: 'care', last: '', me: 'Mai Anh', tag: '' }; /* me: bản mẫu chưa có đăng nhập nên chọn nhân viên bằng tay */
  const cus = t => store.get.cust(t.cust), srcMark = s => { const k = Object.keys(V.CHANNELS).find(x => V.CHANNELS[x].n === s); return k ? mark(k) : `<span class="zmk oth">${ic(s === 'Hotline' ? 'phone' : s === 'Giới thiệu' ? 'users' : 'store')}</span>`; };
  const pill = t => t.closed ? '<span class="zpill" style="--c:#8A8178">Đã đóng</span>' : t.arrived ? '<span class="zpill" style="--c:#3C9A5F">Khách đã đến</span>' : '';
  const mine = () => S.tickets;
  const hit = t => (!st.src || t.src === st.src) && (!st.q || V.plain(`${cus(t).name} ${cus(t).phone} ${t.id} ${t.need}`).includes(V.plain(st.q)) || (V.digits(st.q).length > 2 && cus(t).phone.includes(V.digits(st.q))));
  const pass = t => hit(t) && (!st.owner || t.owner === st.owner) && (!st.tag || t.tags.includes(st.tag));
  const byDue = (a, b) => (store.nextTask(a)?.due ?? 9e15) - (store.nextTask(b)?.due ?? 9e15); /* việc gần hạn lên trước */

  V.views.ticket = (el, arg) => { const t = arg && store.get.ticket(arg); if (st.last !== arg) { st.last = arg; st.part = 'care'; } if (t) detail(el, t); else { el.innerHTML = `<section class="zcard ztk"></section>`; listView(); } };

  /* ---------- Danh sách ---------- */
  function listView() {
    $('.ztk').innerHTML = `<header class="zhead"><h1>Ticket đang chăm sóc</h1><span class="zcode" id="z-tn"></span><span class="zgrow"></span><button class="zbtn pri" type="button" data-a="newTicket">${ic('plus')}<span>Ticket mới</span></button></header>
      <div class="zbar"><label class="zinp">${ic('search')}<input id="z-tq" type="search" value="${esc(st.q)}" placeholder="Tên, số điện thoại, nhu cầu" aria-label="Tìm ticket" data-i="tq"></label><select class="zsel" data-c="tsrc" aria-label="Nguồn khách">${opts([['', 'Mọi nguồn'], ...V.SOURCES], st.src)}</select><select class="zsel" data-c="towner" aria-label="Người phụ trách">${opts([['', 'Mọi nhân viên'], ...V.STAFF], st.owner)}</select><select class="zsel" data-c="ttagf" aria-label="Tag của ${esc(st.me)}">${opts([['', 'Mọi tag'], ...S.tagSets[st.me].map(g => [g.id, g.n])], st.tag)}</select></div>
      <div class="zstages" role="group" aria-label="Nhóm khách cần chăm sóc"></div><div class="ztable"></div><footer class="zfoot"></footer>`; table();
  }
  function table() {
    if (st.stage !== 'end' && !store.stages().some(s => s.id === st.stage)) st.stage = ''; /* trạng thái vừa bị xóa trong Cài đặt */
    const act = mine().filter(store.isActive), B = act.filter(pass), end = mine().filter(t => !store.isActive(t)).filter(pass);
    const L = (st.stage === 'end' ? end : B.filter(t => !st.stage || t.stage === st.stage)).sort(byDue);
    $('#z-tn').textContent = act.length;
    $('.zstages').innerHTML = [['', 'Tất cả', B.length], ...store.stages().map(g => [g.id, g.n, B.filter(t => t.stage === g.id).length, g.color]), ['end', 'Đã kết thúc', end.length]].map(([k, n, c, col]) => `<button type="button" data-a="tstage" data-v="${k}" aria-pressed="${st.stage === k}">${col ? `<i class="zdot" style="--c:${col}"></i>` : ''}<span>${esc(n)}</span><b>${c}</b></button>`).join('');
    $('.ztable').innerHTML = L.length ? `<table><thead><tr><th>Khách hàng</th><th>Tag riêng</th><th>Nguồn</th><th>Ghi chú - Nhu cầu</th><th>Tiến trình</th><th>Lịch sử chăm sóc gần nhất</th><th>Phụ trách</th><th class="r">Ngày tạo</th><th><span class="zsr">Thao tác</span></th></tr></thead><tbody>${L.map(row).join('')}</tbody></table>` : `<div class="zempty">${ic('ticket')}<p>Không có ticket nào khớp bộ lọc.</p><button class="zbtn sm" type="button" data-a="tclear">Bỏ lọc</button></div>`;
    $('.zfoot').innerHTML = `<span>Đang hiện ${L.length} ticket</span>`;
  }
  /* Ghi chú mới nhất: nhân viên gõ ở tab Ghi chú hoặc khi ghi cuộc gọi */
  const lastNote = t => t.log.filter(x => (x.k === 'note' || x.k === 'call') && x.note).reduce((a, x) => a && a.t > x.t ? a : x, null);
  const needTd = (t, g = lastNote(t)) => `<td data-l="Ghi chú - Nhu cầu" class="zc-g"><div>${t.need ? `<b>${esc(t.need)}</b>` : ''}<button type="button" data-a="tnoteadd" data-v="${t.id}" title="${g ? esc(g.note) : 'Thêm ghi chú'}"><span${g ? '' : ' class="zmut"'}>${g ? esc(g.note) : 'Thêm ghi chú'}</span></button></div></td>`;
  const tagCell = t => { const L = store.tagsOn(t, st.me); return L.length ? `<span class="zgs">${L.map(g => `<i style="--c:${g.color}">${esc(g.n)}</i>`).join('')}</span>` : '<span class="zmut">Thêm tag</span>'; };
  /* Gắn tag ngay tại danh sách, không cần mở ticket */
  let tp = null;
  A.ttagpop = el => { tp = el.dataset.v; const t = store.get.ticket(tp); ui.pop(el, `<div class="zpop-h">Tag của ${esc(st.me)}</div><div class="zpop-l">${S.tagSets[st.me].map(g => `<button type="button" class="ztp" style="--c:${g.color}" data-a="ttagrow" data-v="${g.id}" aria-pressed="${t.tags.includes(g.id)}"><i class="zdot"></i><span>${esc(g.n)}</span>${ic('check')}</button>`).join('') || '<p class="znone">Chưa có tag nào.</p>'}</div><form class="ztpf" data-f="ttagrownew"><input class="zin" name="x" maxlength="30" placeholder="Tạo tag mới, Enter để thêm" aria-label="Tên tag mới" autocomplete="off"></form>`, 240); };
  const reTag = () => { const b = $(`[data-a=ttagpop][data-v="${tp}"]`); if (b) b.innerHTML = tagCell(store.get.ticket(tp)); };
  A.ttagrow = el => { store.toggleTag(tp, el.dataset.v); el.setAttribute('aria-pressed', store.get.ticket(tp).tags.includes(el.dataset.v)); reTag(); };
  F.ttagrownew = f => { store.addTag(st.me, f.x.value, tp); ui.unpop(); listView(); $(`[data-a=ttagpop][data-v="${tp}"]`)?.focus(); };
  /* Nhóm chăm sóc tự động: chọn ngay ở cột Tiến trình */
  const careName = t => t.arrived ? 'Khách đã đến' : store.stageOf(t)?.n || 'Chưa chọn trạng thái';
  const careCell = t => { const g = store.stages().find(x => x.id === t.stage); return g ? `<span class="zgs"><i style="--c:${g.color}">${esc(g.n)}</i></span>` : '<span class="zmut">Chọn trạng thái</span>'; };
  A.tcarepop = el => { tp = el.dataset.v; const t = store.get.ticket(tp); ui.pop(el, `<div class="zpop-h">Trạng thái chăm sóc</div><div class="zpop-l">${store.stages().map(g => `<button type="button" class="ztp" style="--c:${g.color}" data-a="tcare" data-v="${g.id}" aria-pressed="${t.stage === g.id}"><i class="zdot"></i><span>${esc(g.n)}<small>${esc(g.goal)}</small></span>${ic('check')}</button>`).join('')}</div>`, 330); };
  A.tcare = el => { const v = el.dataset.v; store.moveStage(tp, store.get.ticket(tp).stage === v ? '' : v); const b = $(`[data-a=tcarepop][data-v="${tp}"]`); ui.unpop(); if (b) { table(); $(`[data-a=tcarepop][data-v="${tp}"]`)?.focus(); } };
  /* Lần chăm sóc gần nhất: bỏ qua chuyển bước và đổi người phụ trách vì đã có cột riêng */
  const lastCare = t => t.log.filter(x => !['stage', 'own'].includes(x.k)).reduce((a, x) => a && a.t > x.t ? a : x, null) || t.log.at(-1);
  const days = x => { const d = Math.round((V.day0(store.now()) - V.day0(x)) / V.DAY); return d > 0 ? d + ' ngày' : 'Hôm nay'; };
  function row(t) {
    const c = cus(t), h = lastCare(t), cv = store.convsOf(c.id)[0];
    return `<tr data-a="topen" data-v="${t.id}"><td class="zc-n"><span class="zwho">${ava(c.name)}<span><a href="#v4-ticket-${t.id}" data-a="topen" data-v="${t.id}">${esc(c.name)}</a><small>${V.phoneFmt(c.phone)}</small></span></span></td><td data-l="Tag riêng" class="zc-t"><button type="button" data-a="ttagpop" data-v="${t.id}" aria-label="Gắn tag cho ${esc(c.name)}">${tagCell(t)}</button></td><td data-l="Nguồn"><span class="zsrc">${srcMark(t.src)}${esc(t.src)}</span></td>${needTd(t)}<td data-l="Tiến trình" class="zc-s"><div>${store.isActive(t) ? `<button type="button" data-a="tcarepop" data-v="${t.id}" aria-label="Chọn trạng thái cho ${esc(c.name)}">${careCell(t)}</button>` : pill(t)}</div></td><td data-l="Chăm sóc gần nhất" class="zc-w"><div>${esc(h.x)}<small title="${when(h.t)}">${days(h.t)}${h.who ? `, ${esc(h.who)}` : ''}</small></div></td><td data-l="Phụ trách">${t.owner ? esc(t.owner) : '<span class="zlate">Chưa giao</span>'}</td><td data-l="Ngày tạo" class="r">${V.dm(t.created)}<small>${V.hm(t.created)}</small></td><td class="zc-a">${cv ? `<button class="zsq bare" type="button" data-a="go" data-v="chat" data-x="${cv.id}" aria-label="Mở hội thoại với ${esc(c.name)}" title="Mở hội thoại">${ic('chat')}</button>` : ''}<button class="zsq bare" type="button" data-a="tcall" data-v="${t.id}" aria-label="Ghi cuộc gọi cho ${esc(c.name)}" title="Ghi cuộc gọi">${ic('phone')}</button></td></tr>`;
  }
  A.topen = (el, e) => { e.preventDefault(); ui.go('ticket', el.dataset.v); }; A.tcall = el => { st.tab = 'call'; ui.go('ticket', el.dataset.v); $('#z-act textarea')?.focus(); };
  A.tnoteadd = el => { st.tab = 'note'; ui.go('ticket', el.dataset.v); $('#z-act textarea')?.focus(); };
  A.tstage = el => { st.stage = el.dataset.v; table(); };
  A.tclear = () => { Object.assign(st, { stage: '', src: '', owner: '', q: '', tag: '' }); listView(); }; C.ttagf = el => { st.tag = el.value; table(); };
  C.tsrc = el => { st.src = el.value; table(); }; C.towner = el => { st.owner = el.value; table(); }; I.tq = el => { st.q = el.value; table(); };

  /* ---------- Chi tiết ---------- */
  const LOG = { create: 'ticket', call: 'phone', note: 'note', stage: 'steps', book: 'cal', auto: 'bolt', close: 'x', own: 'user' };
  function detail(el, t) {
    const c = cus(t), n = store.stuck(t), calls = t.log.filter(x => x.k === 'call').length, cv = store.convsOf(c.id), all = S.tickets.filter(x => x.cust === c.id && x.id !== t.id);
    const top = `<header class="zcard zd-top"><div class="zhead"><button class="zsq bare" type="button" data-a="go" data-v="ticket" aria-label="Về danh sách ticket">${ic('left')}</button>${ava(c.name)}<div class="zd-who"><h1>${esc(c.name)}</h1><small>${V.phoneFmt(c.phone)}</small></div><button class="zsq bare" type="button" data-a="tedit" aria-label="Sửa thông tin" title="Sửa thông tin">${ic('edit')}</button><span class="zcode">${t.id}</span><span class="zmut">tạo ${when(t.created)}</span><span class="zgrow"></span>${t.closed ? `<button class="zbtn pri" type="button" data-a="treopen">${ic('undo')}<span>Mở lại ticket</span></button>` : `<button class="zbtn pri" type="button" data-a="tbook">${ic('cal')}<span>${t.booking && t.booking.st === 'cho' ? 'Đổi lịch hẹn' : 'Đặt lịch'}</span></button>`}</div>
      <div class="zparts" role="group" aria-label="Phần thông tin">${[['care', 'Chăm sóc và phân loại', 'ticket'], ['cus', 'Thông tin khách hàng', 'user']].map(([k, n, i]) => `<button type="button" data-a="tpart" data-v="${k}" aria-pressed="${st.part === k}">${ic(i)}<span>${n}</span></button>`).join('')}</div></header>`;
    if (st.part === 'cus') { el.innerHTML = top; return V.cusView(el, t); }
    el.innerHTML = top + `
    <div class="zd-l">
      <div class="zcard"><dl class="zkv pad"><div class="wide"><dt><label for="z-care">Trạng thái</label></dt><dd>${store.isActive(t) ? `<select id="z-care" class="zsel" data-c="tcaresel">${opts([['', 'Chưa chọn'], ...store.stages().map(g => [g.id, g.n])], t.stage || '')}</select>` : pill(t)}</dd></div><div><dt>Nguồn</dt><dd>${srcMark(t.src)}${esc(t.src)}</dd></div><div><dt>Nhu cầu</dt><dd>${esc(t.need) || '<span class="zmut">Chưa ghi</span>'}</dd></div><div><dt>Cơ sở</dt><dd>${V.BRANCHES[t.b]}</dd></div><div><dt>Nhãn chung</dt><dd class="ztags">${c.tags.map(x => chip(esc(x), 'tg')).join('') || '<span class="zmut">Chưa có</span>'}</dd></div><div><dt><label for="z-own">Phụ trách</label></dt><dd><select id="z-own" class="zsel" data-c="town">${opts([['', 'Chưa giao'], ...V.STAFF], t.owner)}</select></dd></div></dl></div>
      <div class="zcard zpad zmytag"></div>
      <div class="ztiles">${[['phone', 'Cuộc gọi', calls], ['chat', 'Hội thoại', cv.length], ['clock', 'Theo dõi', Math.max(1, Math.ceil((store.now() - t.created) / V.DAY)) + ' ngày'], ['check', 'Việc còn', t.tasks.filter(x => !x.done).length]].map(([i, a, b]) => `<div class="zcard"><span class="zib">${ic(i)}</span><span><small>${a}</small><b>${b}</b></span></div>`).join('')}</div>
      ${cv.length ? `<div class="zcard">${cv.map(x => `<button type="button" class="zitem" data-a="go" data-v="chat" data-x="${x.id}">${mark(V.PAGES[x.page].ch)}<span><b>${x.kind === 'cmt' ? 'Bình luận' : 'Tin nhắn'} ${V.CHANNELS[V.PAGES[x.page].ch].n}</b><small>${esc(store.lastMsg(x).x)}</small></span>${ic('right')}</button>`).join('')}</div>` : ''}
      ${all.length ? `<div class="zcard">${all.map(x => `<button type="button" class="zitem" data-a="go" data-v="ticket" data-x="${x.id}"><span class="zib">${ic('ticket')}</span><span><b>Ticket ${x.id}</b><small>${esc(x.closed ? 'Đã đóng' : careName(x))}</small></span>${ic('right')}</button>`).join('')}</div>` : ''}
    </div>
    <section class="zcard zd-m">
      ${t.closed ? `<div class="zwarn mg">${ic('info')}Ticket đã đóng. Lý do: ${esc(t.closed)}.</div>` : ''}
      ${n ? `<div class="zwarn mg">${ic('clock')}Khách ở trạng thái này đã ${n >= 48 ? Math.floor(n / 24) + ' ngày' : n + ' giờ'}, quá mức nhắc ${store.stageOf(t).limit} giờ trong Cài đặt tiến trình.</div>` : ''}
      ${t.closed ? '' : `<div id="z-act"></div>`}<div class="zlog"></div>
      <footer class="zfoot">${t.closed ? '' : `<button class="zbtn" type="button" data-a="tclose">${ic('x')}<span>Đóng ticket</span></button>`}<span class="zgrow"></span><span>Giá trị dự kiến</span><strong>${V.money(t.value)}</strong></footer></section>
    <div class="zd-r"></div>`;
    act(t); log(t); right(t); myTags(t);
  }
  A.tpart = el => { st.part = el.dataset.v; ui.render(); $(`[data-a=tpart][data-v=${st.part}]`).focus(); };
  C.tcaresel = el => { store.moveStage(T().id, el.value); again(); $('#z-care').focus(); };
  function myTags(t) {
    const L = S.tagSets[st.me];
    $('.zmytag').innerHTML = `<header><h4><label for="z-me">Tag của</label></h4><select id="z-me" class="zsel" data-c="tme">${opts(Object.keys(S.tagSets), st.me)}</select>${L.length ? `<button class="zsq bare" type="button" data-a="ttags" aria-label="Sửa bộ tag" title="Sửa bộ tag">${ic('edit')}</button>` : ''}</header>
      <div class="zgs pick">${L.map(g => `<button type="button" style="--c:${g.color}" data-a="ttog" data-v="${g.id}" aria-pressed="${t.tags.includes(g.id)}">${esc(g.n)}</button>`).join('') || '<p class="zmut">Chưa có tag nào. Tạo tag đầu tiên bên dưới.</p>'}</div>
      <form class="zrow" data-f="ttagnew"><input class="zin" name="x" maxlength="30" placeholder="Tạo tag mới" aria-label="Tên tag mới" autocomplete="off"><button class="zbtn" type="submit">Thêm</button></form>
      <small>Tag riêng để tự phân loại, khác với nhãn chung của khách.</small>`;
  }
  const T = () => store.get.ticket(ui.arg), again = () => { const y = $('.zd-m')?.scrollTop; ui.render(); if (y) $('.zd-m').scrollTop = y; };
  function act(t) {
    const box = $('#z-act'); if (!box) return;
    box.innerHTML = `<div class="ztabs">${[['call', 'Ghi cuộc gọi', 'phone'], ['note', 'Ghi chú', 'note']].map(([k, n, i]) => `<button type="button" data-a="ttab" data-v="${k}" aria-pressed="${st.tab === k}">${ic(i)}${n}</button>`).join('')}</div>` + (st.tab === 'call'
      ? `<form data-f="tcall"><fieldset class="zradio"><legend class="zsr">Kết quả cuộc gọi</legend>${V.CALLS.map((x, i) => `<label><input type="radio" name="r" value="${x}"${i ? '' : ' checked'} data-c="tres"><span>${x}</span></label>`).join('')}</fieldset><textarea class="zin" name="note" rows="2" placeholder="Khách nói gì, cần lưu ý gì cho lần sau" aria-label="Ghi chú cuộc gọi"></textarea><div class="zform-r"><label class="zfl" id="z-again" hidden>Gọi lại lúc<input class="zin" type="datetime-local" name="again" value="${ui.forIn(Math.ceil((store.now() + 2 * V.HOUR) / (30 * V.MIN)) * 30 * V.MIN)}"></label><label class="zfl">Trạng thái sau cuộc gọi<select class="zsel" name="care">${opts([['', 'Chưa chọn'], ...store.stages().map(g => [g.id, g.n])], t.stage || '')}</select></label><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu cuộc gọi</button></div></form>`
      : `<form data-f="tnote"><textarea class="zin" name="x" rows="3" placeholder="Ghi chú cho đồng nghiệp" aria-label="Ghi chú"></textarea><div class="zform-r"><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu ghi chú</button></div></form>`);
  }
  function log(t) { $('.zlog').innerHTML = `<h4>Lịch sử chăm sóc</h4><ol>${t.log.map((x, i) => [x, i]).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([x]) => `<li class="k-${x.k}"><span class="zib">${ic(LOG[x.k] || 'note')}</span><div><b>${esc(x.x)}</b>${x.note ? `<p>${esc(x.note)}</p>` : ''}<small>${when(x.t)}${x.who ? `, ${esc(x.who)}` : ''}</small></div></li>`).join('')}</ol>`; }
  function right(t) {
    const b = t.booking, B = { cho: ['Chờ khách đến', '#EA9420'], den: ['Khách đã đến', '#3C9A5F'], vang: ['Khách không đến', '#D9483B'] };
    $('.zd-r').innerHTML = `<div class="zcard zpad"><h4>Việc cần làm</h4><ul class="ztodo">${[...t.tasks].sort((a, z) => a.done - z.done || a.due - z.due).map(x => `<li class="${x.done ? 'done' : x.due < store.now() ? 'late' : ''}"><label><input type="checkbox" data-c="ttask" data-v="${x.id}"${x.done ? ' checked' : ''}><span><b>${esc(x.x)}</b><small>${!x.done && x.due < store.now() ? 'Quá hạn, ' : ''}${when(x.due)}</small></span></label></li>`).join('') || '<li class="zmut">Chưa có việc nào.</li>'}</ul>${t.closed ? '' : `<form class="zadd" data-f="ttask"><input class="zin" name="x" placeholder="Thêm việc" aria-label="Nội dung việc"><div class="zrow"><input class="zin" type="datetime-local" name="due" value="${ui.forIn(Math.ceil((store.now() + V.HOUR) / (30 * V.MIN)) * 30 * V.MIN)}" aria-label="Thời hạn"><button class="zbtn" type="submit">Thêm</button></div></form>`}</div>
      <div class="zcard zpad"><h4>Lịch hẹn</h4>${b ? `<div class="zbook"><time><b>${V.hm(b.at)}</b><span>${V.dm(b.at)}</span></time><div><b>${esc(b.sv)}</b><small>${V.BRANCHES[t.b]}</small><span class="zpill" style="--c:${B[b.st][1]}">${B[b.st][0]}</span></div></div>${b.st === 'cho' && !t.closed ? `<div class="zrow"><button class="zbtn" type="button" data-a="tcame">${ic('check')}Đã đến</button><button class="zbtn" type="button" data-a="tnoshow">Không đến</button></div>` : ''}` : `<p class="zmut">Chưa có lịch hẹn.</p>`}</div>
      <div class="zcard zpad"><h4>Automation sắp chạy</h4>${t.sched.length ? `<ul class="zauto">${[...t.sched].sort((a, z) => a.at - z.at).map(q => `<li>${ic('bolt')}<span><b>${esc(q.x)}</b><small>${when(q.at)}, ${esc(q.rule)}</small></span><button class="zsq bare" type="button" data-a="tunsched" data-v="${q.id}" aria-label="Hủy lần chạy này" title="Hủy lần chạy này">${ic('x')}</button></li>`).join('')}</ul>` : '<p class="zmut">Không có lần chạy nào đang chờ.</p>'}</div>`;
  }
  A.ttog = el => { store.toggleTag(T().id, el.dataset.v); myTags(T()); $(`[data-a=ttog][data-v="${el.dataset.v}"]`).focus(); }; C.tme = el => { st.me = el.value; st.tag = ''; myTags(T()); $('#z-me').focus(); };
  F.ttagnew = f => { store.addTag(st.me, f.x.value, T().id); myTags(T()); $('.zmytag form input').focus(); };
  let td = []; const tagRows = () => { $('.ztagrows').innerHTML = td.map((g, i) => `<div class="zrow"><button type="button" class="zcol" style="--c:${g.color}" data-a="tgcol" data-v="${i}" aria-label="Đổi màu tag ${esc(g.n)}" title="Bấm để đổi màu"></button><input class="zin" maxlength="30" value="${esc(g.n)}" data-i="tgname" data-v="${i}" aria-label="Tên tag ${i + 1}"><button class="zsq bare" type="button" data-a="tgdel" data-v="${i}" aria-label="Xóa tag ${esc(g.n)}" title="Xóa tag">${ic('trash')}</button></div>`).join('') || '<p class="zmut">Đã bỏ hết tag. Bấm Lưu để áp dụng.</p>'; };
  A.ttags = () => { td = S.tagSets[st.me].map(g => ({ ...g })); ui.dialog(`Tag của ${esc(st.me)}`, '<p class="zmut">Bấm ô màu để đổi màu. Xóa tag thì tag được gỡ khỏi mọi ticket.</p><div class="ztagrows"></div>', { form: 'ttags' }); tagRows(); $('.ztagrows input').focus(); };
  A.tgcol = el => { const g = td[el.dataset.v]; g.color = V.COLORS[(V.COLORS.indexOf(g.color) + 1) % V.COLORS.length]; el.style.setProperty('--c', g.color); }; I.tgname = el => { td[el.dataset.v].n = el.value; }; A.tgdel = el => { td.splice(+el.dataset.v, 1); tagRows(); };
  F.ttags = () => { store.saveTags(st.me, td); if (!S.tagSets[st.me].some(g => g.id === st.tag)) st.tag = ''; ui.close(); myTags(T()); ui.toast('Đã lưu bộ tag'); };
  C.tres = el => { $('#z-again').hidden = el.value !== 'Hẹn gọi lại'; }; A.ttab = el => { st.tab = el.dataset.v; act(T()); $('#z-act textarea').focus(); };
  F.tcall = f => { const r = f.r.value; store.logCall(T().id, { result: r, note: f.note.value, stage: f.care.value, again: r === 'Hẹn gọi lại' && f.again.value ? new Date(f.again.value).getTime() : null }); again(); ui.toast('Đã ghi cuộc gọi'); };
  F.tnote = f => { store.addNote(T().id, f.x.value); again(); ui.toast('Đã lưu ghi chú'); };
  F.ttask = f => { store.addTask(T().id, f.x.value, f.due.value && new Date(f.due.value).getTime()); again(); };
  C.ttask = el => { store.toggleTask(T().id, el.dataset.v); right(T()); ui.counts(); }; C.town = el => { store.setOwner(T().id, el.value); again(); ui.toast(el.value ? `Đã giao cho ${el.value}` : 'Ticket chưa có người phụ trách'); };
  A.tcame = () => { store.arrive(T().id); again(); ui.toast('Khách đã đến. Ticket chuyển vào mục Đã kết thúc.'); }; A.tnoshow = () => { store.noShow(T().id); again(); ui.toast('Đã ghi nhận khách không đến'); };
  A.tunsched = el => { const t = T(); t.sched = t.sched.filter(q => q.id !== el.dataset.v); right(t); ui.toast('Đã hủy lần chạy này'); }; A.treopen = () => { store.reopen(T().id); again(); };
  A.tclose = () => ui.dialog('Đóng ticket', `<p>Khách không còn trong danh sách đang chăm sóc. Bạn mở lại được bất cứ lúc nào.</p><fieldset class="zradio col"><legend>Lý do</legend>${S.pipes.page.reasons.map(x => `<label><input type="radio" name="r" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}</fieldset>`, { ok: 'Đóng ticket', form: 'tclose', danger: true });
  F.tclose = f => { store.close(T().id, f.r.value); ui.close(); again(); ui.toast('Đã đóng ticket'); };
  A.tbook = () => { const t = T(), d = new Date(store.now() + V.DAY); d.setHours(15, 0, 0, 0); const b = t.booking && t.booking.st === 'cho' ? t.booking : null; ui.dialog(b ? 'Đổi lịch hẹn' : 'Đặt lịch hẹn', `<label class="zfl">Dịch vụ<select class="zsel" name="sv">${opts(V.SERVICES, b ? b.sv : V.SERVICES.at(-1))}</select></label><label class="zfl">Ngày giờ<input class="zin" type="datetime-local" name="at" value="${ui.forIn(b ? b.at : d.getTime())}"></label><p class="zmut">${esc(cus(t).name)} đến ${V.BRANCHES[t.b]}.</p>`, { ok: 'Lưu lịch hẹn', form: 'tbook' }); };
  F.tbook = f => { store.book(T().id, f.at.value && new Date(f.at.value).getTime(), f.sv.value); ui.close(); again(); ui.toast('Đã lưu lịch hẹn'); };
  A.tedit = () => { const t = T(), c = cus(t); ui.dialog('Sửa thông tin', fields({ name: c.name, phone: V.phoneFmt(c.phone), src: t.src, need: t.need, value: t.value }) + `<fieldset class="zradio"><legend>Nhãn</legend>${V.TAGS.map(x => `<label><input type="checkbox" name="tag" value="${esc(x)}"${c.tags.includes(x) ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</fieldset>`, { form: 'tedit', wide: true }); };
  F.tedit = f => { store.editTicket(T().id, { name: f.name2.value, phone: f.phone.value, src: f.src.value, need: f.need.value, value: V.digits(f.value2.value), tags: $$('input[name=tag]:checked', f).map(x => x.value) }); ui.close(); again(); ui.toast('Đã lưu thông tin'); };

  /* ---------- Ticket mới, dùng chung với Chat ---------- */
  const fields = o => `<div class="zgrid"><label class="zfl">Tên khách<input class="zin" name="name2" value="${esc(o.name)}" autocomplete="off"></label><label class="zfl">Số điện thoại<input class="zin" name="phone" inputmode="tel" value="${esc(o.phone)}" autocomplete="off"></label><label class="zfl">Nguồn<select class="zsel" name="src">${opts(V.SOURCES, o.src)}</select></label><label class="zfl">Giá trị dự kiến (đồng)<input class="zin" name="value2" inputmode="numeric" value="${o.value ? V.money(o.value).slice(0, -1) : ''}" data-i="tmoney" autocomplete="off"></label><label class="zfl two">Nhu cầu<input class="zin" name="need" value="${esc(o.need)}" autocomplete="off"></label></div>`;
  I.tmoney = el => { const d = el.value.replace(/\D/g, ''); el.value = d ? V.money(+d).slice(0, -1) : ''; };
  let from = {};
  V.ticketForm = o => { from = o; ui.dialog('Ticket mới', fields({ name: '', phone: '', src: 'Facebook', need: '', value: 0, ...o }) + `<div class="zgrid"><label class="zfl">Phụ trách<select class="zsel" name="owner">${opts([['', 'Chưa giao'], ...V.STAFF], o.owner || '')}</select></label><label class="zfl">Cơ sở<select class="zsel" name="b">${opts(Object.entries(V.BRANCHES), o.b || 'hn')}</select></label></div>`, { ok: 'Tạo ticket', form: 'tnew', wide: true }); };
  A.newTicket = () => { ui.unpop(); V.ticketForm({}); };
  F.tnew = f => { const r = store.newTicket({ name: f.name2.value, phone: f.phone.value, src: f.src.value, need: f.need.value, value: f.value2.value.replace(/\D/g, ''), owner: f.owner.value, b: f.b.value }); if (from.conv) store.get.conv(from.conv).cust = r.cust.id; ui.close(); ui.toast(r.existed ? `Số này đã có hồ sơ, ticket ${r.ticket.id} gắn vào khách ${r.cust.name}` : `Đã tạo ticket ${r.ticket.id}`); if (from.conv) ui.render(); else ui.go('ticket', r.ticket.id); };
})(globalThis.V4);
