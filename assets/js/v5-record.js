/* V5 – khuôn chung của ba công đoạn: danh sách và màn chi tiết. Ticket, Deal, hồ sơ chăm sóc cùng một bố cục để ai cũng đọc được phần của bộ phận khác.
   Phần riêng của từng công đoạn khai báo ở V.part: page (tệp này), spa (v5-deal.js), cskh (v5-care.js). */
(function (V) {
  const { $, $$, esc, ic, mark, ava, chip, store, S, when, opts } = V.ui, ui = V.ui, { A, C, I, F } = V;
  const flt = {}, st = { tab: '', part: 'care', last: '', set: 'Mai Anh' }; ['page', 'spa', 'cskh'].forEach(k => { flt[k] = { stage: '', src: '', owner: '', q: '', tag: '', b: '', x: {} }; }); ui.flt = flt; /* x: bộ lọc nâng cao, xem v5-tools.js */
  const dept = () => Object.keys(ui.VIEW).find(k => ui.VIEW[k] === ui.view) || 'page', fl = () => flt[dept()], P = k => V.part[k];
  const cus = t => store.get.cust(t.cust), T = () => store.get.rec(ui.arg), again = () => { const y = $('.zd-m')?.scrollTop; ui.render(); if (y) $('.zd-m').scrollTop = y; };
  /* Bộ tag riêng: nhân viên dùng bộ của mình, quản lý chọn bộ của từng người */
  const tagMe = () => store.role() === 'ql' ? st.set : store.who();
  const srcMark = s => { const k = Object.keys(V.CHANNELS).find(x => V.CHANNELS[x].n === s); return k ? mark(k) : `<span class="zmk oth">${ic(s === 'Hotline' ? 'phone' : s === 'Giới thiệu' ? 'users' : 'store')}</span>`; };
  const bar = (a, b) => `<span class="zbarp"><i><u style="width:${b ? Math.round(a / b * 100) : 0}%"></u></i><b>${a}/${b}</b></span>`;
  const days = x => { const d = Math.round((V.day0(store.now()) - V.day0(x)) / V.DAY); return d > 0 ? d + ' ngày' : 'Hôm nay'; };
  const later = () => ui.forIn(Math.ceil((store.now() + 2 * V.HOUR) / (30 * V.MIN)) * 30 * V.MIN), stamp = x => x ? new Date(x).getTime() : null;
  const radios = (name, L, v) => L.map(x => `<label><input type="radio" name="${name}" value="${esc(x)}"${x === v ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('');
  const people = (k, b, v = '') => opts([['', 'Để bộ phận tự nhận'], ...V.TEAM[k].filter(n => !V.USERS[n].b || !b || V.USERS[n].b === b)], v);
  Object.assign(ui, { cus, T, again, srcMark, bar, days, later, stamp, radios, people });

  Object.entries(ui.VIEW).forEach(([k, v]) => { V.views[v] = (el, arg) => {
    if (ui.isList(arg)) return ui.bigList(el, k, arg);
    const t = arg && store.get.rec(arg); if (st.last !== arg) { st.last = arg; st.part = 'care'; st.tab = ''; }
    if (t && !store.inScope(t)) el.innerHTML = `<section class="zcard"><div class="zempty">${ic('lock')}<p>Khách này do nhân viên khác phụ trách.</p><button class="zbtn sm" type="button" data-a="go" data-v="${v}">Về danh sách</button></div></section>`;
    else if (t) detail(el, t); else { el.innerHTML = '<section class="zcard ztk"></section>'; listView(k); } return undefined;
  }; });

  /* ---------- Danh sách ---------- */
  const staff = k => V.TEAM[k], mine = k => store.recs().filter(t => t.k === k && store.inScope(t));
  const hit = (t, f) => (!f.src || t.src === f.src) && (!f.q || V.plain(`${cus(t).name} ${cus(t).phone} ${t.id} ${t.need}`).includes(V.plain(f.q)) || (V.digits(f.q).length > 2 && cus(t).phone.includes(V.digits(f.q))));
  const pass = (t, f) => hit(t, f) && (!f.owner || (f.owner === '-' ? !t.owner : t.owner === f.owner)) && (!f.tag || t.tags.includes(f.tag)) && (!f.b || t.b === f.b) && ui.fltHit(t, f.x);
  const byDue = (a, b) => (b.got === false) - (a.got === false) || (store.nextTask(a)?.due ?? 9e15) - (store.nextTask(b)?.due ?? 9e15); /* chờ tiếp nhận rồi tới việc gần hạn */
  function listView(k) {
    const f = flt[k], p = P(k), L = store.setOf(tagMe());
    $('.ztk').innerHTML = `<header class="zhead"><h1>${p.title}</h1><span class="zcode" id="z-tn"></span>${ui.seg(k, '')}<span class="zgrow"></span>${ui.tools()}${p.add()}</header>
      <div class="zbar"><label class="zinp">${ic('search')}<input id="z-tq" type="search" value="${esc(f.q)}" placeholder="Tên, số điện thoại, nhu cầu" aria-label="Tìm khách" data-i="tq"></label><select class="zsel" data-c="tf" data-v="src" aria-label="Nguồn khách">${opts([['', 'Mọi nguồn'], ...V.SOURCES], f.src)}</select>${store.role() === 'ql' || k !== store.role() ? `<select class="zsel" data-c="tf" data-v="owner" aria-label="Người phụ trách">${opts([['', 'Mọi nhân viên'], ['-', 'Chưa giao'], ...staff(k)], f.owner)}</select>` : ''}<select class="zsel" data-c="tf" data-v="b" aria-label="Cơ sở">${opts([['', 'Mọi cơ sở'], ...Object.entries(V.BRANCHES)], f.b)}</select><select class="zsel" data-c="tf" data-v="tag" aria-label="Tag của ${esc(tagMe())}">${opts([['', 'Mọi tag'], ...L.map(g => [g.id, g.n])], f.tag)}</select>${ui.fltBtn(k)}</div>${ui.fltChips(k)}
      <div class="zstages" role="group" aria-label="Nhóm khách cần chăm sóc"></div><div class="ztable"></div><footer class="zfoot"></footer>`; table(k);
  }
  const now = {}; ui.rows = k => now[k]; /* các dòng đang hiện, để xuất Excel */
  function table(k = dept()) {
    const f = flt[k], p = P(k), all = mine(k), act = all.filter(store.isActive), B = act.filter(t => pass(t, f)), end = all.filter(t => !store.isActive(t) && pass(t, f)), wait = B.filter(t => t.got === false), ask = B.filter(t => t.quote?.st === 'cho');
    /* tab đầu là việc phải làm ngay, chỉ hiện khi có khách */
    const TABS = [['', 'Tất cả', B], ...(wait.length ? [['new', 'Chờ tiếp nhận', wait, '#EA9420']] : []), ...(ask.length ? [['ask', 'Chờ duyệt ưu đãi', ask, '#D9483B']] : []), ...store.stages(k).map(g => [g.id, g.n, B.filter(t => t.stage === g.id && t.got !== false), g.color]), ...p.ends(end)];
    if (!TABS.some(x => x[0] === f.stage)) f.stage = ''; const L = now[k] = [...TABS.find(x => x[0] === f.stage)[2]].sort(byDue);
    $('#z-tn').textContent = act.length;
    $('.zstages').innerHTML = TABS.map(([v, n, x, c]) => `<button type="button" data-a="tstage" data-v="${v}" aria-pressed="${f.stage === v}">${c ? `<i class="zdot" style="--c:${c}"></i>` : ''}<span>${esc(n)}</span><b>${x.length}</b></button>`).join('');
    $('.ztable').innerHTML = L.length ? `<table class="ztl ${k}"><colgroup>${p.cols.map(([w]) => `<col class="w-${w}">`).join('')}<col class="w-a"></colgroup><thead><tr>${p.cols.map(x => `<th>${x[1]}</th>`).join('')}<th><span class="zsr">Thao tác</span></th></tr></thead><tbody>${L.map(t => row(t, p)).join('')}</tbody></table>` : `<div class="zempty">${ic(ui.ICON[k])}<p>Không có khách nào khớp bộ lọc.</p><button class="zbtn sm" type="button" data-a="tclear">Bỏ lọc</button></div>`;
    $('.zfoot').innerHTML = `<span>Đang hiện ${L.length} ${V.KIND[k].toLowerCase().replace('deal', 'Deal')}</span>`;
  }
  /* Ghi chú mới nhất: nhân viên gõ ở tab Ghi chú, khi ghi cuộc gọi hoặc sau buổi tư vấn */
  const newest = L => L.reduce((a, x) => a && a.t > x.t ? a : x, null), lastNote = t => newest(t.log.filter(x => ['note', 'call', 'talk', 'task'].includes(x.k) && x.note)), lastCare = t => newest(t.log.filter(x => !['stage', 'own'].includes(x.k))) || t.log.at(-1); ui.lastNote = lastNote;
  const tagCell = t => { const L = store.tagsOn(t, tagMe()); return L.length ? `<span class="zgs">${L.map(g => `<i style="--c:${g.color}">${esc(g.n)}</i>`).join('')}</span>` : '<span class="zmut">Thêm tag</span>'; };
  const careCell = t => { const g = store.stageOf(t); return g ? `<span class="zgs"><i style="--c:${g.color}">${esc(g.n)}</i></span>` : '<span class="zmut">Chọn trạng thái</span>'; };
  const td = (l, c, x) => `<td data-l="${l}" class="zc-${c}">${x}</td>`;
  /* Ô của từng cột. Công đoạn nào cần cột nào thì khai ở V.part[k].cols */
  const CELL = {
    n: t => { const c = cus(t); return `<td class="zc-n"><span class="zwho">${ava(c.name)}<span><a href="#v5-${ui.VIEW[t.k]}-${t.id}" data-a="rgo" data-v="${t.id}">${esc(c.name)}</a><small>${V.phoneFmt(c.phone)}</small></span></span></td>`; },
    t: t => td('Tag riêng', 't', `<button type="button" data-a="ttagpop" data-v="${t.id}" aria-label="Gắn tag cho ${esc(cus(t).name)}">${tagCell(t)}</button>`),
    src: t => td('Nguồn', 'src', `<span class="zsrc">${srcMark(t.src)}${esc(t.src)}</span>`),
    g: (t, g = lastNote(t)) => td('Ghi chú - Nhu cầu', 'g', `<div>${t.need ? `<b>${esc(t.need)}</b>` : ''}${store.canEdit(t) && t.got !== false ? `<button type="button" data-a="tnoteadd" data-v="${t.id}" title="${g ? esc(g.note) : 'Thêm ghi chú'}"><span${g ? '' : ' class="zmut"'}>${g ? esc(g.note) : 'Thêm ghi chú'}</span></button>` : `<span>${esc(g ? g.note : store.giveTo(t)?.x || '')}</span>`}</div>`),
    s: t => td('Tiến trình', 's', `<div>${t.got === false && store.isActive(t) ? (store.canEdit(t) ? `<button class="zbtn sm pri" type="button" data-a="rget" data-v="${t.id}">Tiếp nhận</button>` : ui.pill(t)) : store.isActive(t) && store.canEdit(t) ? `<button type="button" data-a="tcarepop" data-v="${t.id}" aria-label="Chọn trạng thái cho ${esc(cus(t).name)}">${careCell(t)}</button>` : ui.pill(t)}</div>`),
    q: t => td('Báo giá', 'q', t.quote ? `<div><b>${V.money(t.quote.total)}</b><small>${t.quote.st === 'cho' ? '<span class="zlate">Chờ duyệt ưu đãi</span>' : t.won ? t.order : days(t.quote.at)}</small></div>` : '<span class="zmut">Chưa có</span>'),
    m: t => { const x = store.cardOf(t), o = cus(t).pf.orders[0]; return td('Đã mua', 'g', `<div><b>${esc(x && !V.CATALOG[t.need]?.days ? x.n : t.need || o?.x)}</b>${x && !V.CATALOG[t.need]?.days ? bar(x.used, x.total) : '<span>Sản phẩm</span>'}</div>`); },
    b: t => td('Lịch tiếp theo', 'b', t.booking?.st === 'cho' ? `<div>${V.hm(t.booking.at)}, ${V.dm(t.booking.at)}<small>${esc(t.booking.sv)}</small></div>` : store.canEdit(t) && store.can('book') && t.got !== false && store.isActive(t) ? `<button type="button" class="zlink" data-a="rbookrow" data-v="${t.id}"><span class="zmut">Đặt lịch</span></button>` : '<span class="zmut">Chưa có</span>'),
    h: t => td('Hài lòng', 'h', t.survey ? `<span title="${esc(t.survey.note)}"${t.survey.score <= 3 ? ' class="zlate"' : ''}>${t.survey.score}/5</span>${t.issues.some(x => x.st === 'mo') ? '<small class="zlate">Có phản hồi</small>' : ''}` : '<span class="zmut">Chưa hỏi</span>'),
    w: (t, h = lastCare(t)) => td('Lịch sử chăm sóc gần nhất', 'w', `<div>${esc(h.x)}<small title="${when(h.t)}">${days(h.t)}${h.who ? `, ${esc(h.who)}` : ''}</small></div>`),
    own: t => td('Phụ trách', 'o', t.owner ? esc(t.owner) : '<span class="zlate">Chưa giao</span>'),
    d: t => td({ page: 'Ngày tạo', spa: 'Ngày đến', cskh: 'Ngày mua' }[t.k], 'd', `${V.dm(t.k === 'cskh' ? cus(t).pf.orders[0]?.d ?? t.created : t.created)}<small>${V.hm(t.k === 'cskh' ? cus(t).pf.orders[0]?.d ?? t.created : t.created)}</small>`)
  };
  function row(t, p) {
    const c = cus(t), cv = store.convsOf(c.id)[0];
    return `<tr data-a="rgo" data-v="${t.id}">${p.cols.map(([k]) => CELL[k](t)).join('')}<td class="zc-a">${cv ? `<button class="zsq bare" type="button" data-a="go" data-v="chat" data-x="${cv.id}" aria-label="Mở hội thoại với ${esc(c.name)}" title="Mở hội thoại">${ic('chat')}</button>` : ''}${store.canEdit(t) && t.got !== false ? `<button class="zsq bare" type="button" data-a="tcall" data-v="${t.id}" aria-label="Ghi cuộc gọi cho ${esc(c.name)}" title="Ghi cuộc gọi">${ic('phone')}</button>` : ''}</td></tr>`;
  }
  /* Gắn tag, chọn trạng thái ngay tại danh sách */
  let tp = null;
  A.ttagpop = el => { tp = el.dataset.v; const t = store.get.rec(tp), who = tagMe(); ui.pop(el, `<div class="zpop-h">Tag của ${esc(who)}</div><div class="zpop-l">${store.setOf(who).map(g => `<button type="button" class="ztp" style="--c:${g.color}" data-a="ttagrow" data-v="${g.id}" aria-pressed="${t.tags.includes(g.id)}"><i class="zdot"></i><span>${esc(g.n)}</span>${ic('check')}</button>`).join('') || '<p class="znone">Chưa có tag nào.</p>'}</div><form class="ztpf" data-f="ttagrownew"><input class="zin" name="x" maxlength="30" placeholder="Tạo tag mới, Enter để thêm" aria-label="Tên tag mới" autocomplete="off"></form>`, 240); };
  A.ttagrow = el => { store.toggleTag(tp, el.dataset.v); el.setAttribute('aria-pressed', store.get.rec(tp).tags.includes(el.dataset.v)); const b = $(`[data-a=ttagpop][data-v="${tp}"]`); if (b) b.innerHTML = tagCell(store.get.rec(tp)); };
  F.ttagrownew = f => { store.addTag(tagMe(), f.x.value, tp); ui.unpop(); listView(dept()); $(`[data-a=ttagpop][data-v="${tp}"]`)?.focus(); };
  A.tcarepop = el => { tp = el.dataset.v; const t = store.get.rec(tp); ui.pop(el, `<div class="zpop-h">Trạng thái chăm sóc</div><div class="zpop-l">${store.stages(t.k).map(g => `<button type="button" class="ztp" style="--c:${g.color}" data-a="tcare" data-v="${g.id}" aria-pressed="${t.stage === g.id}"><i class="zdot"></i><span>${esc(g.n)}<small>${esc(g.goal)}</small></span>${ic('check')}</button>`).join('')}</div>`, 330); };
  A.tcare = el => { const v = el.dataset.v; store.moveStage(tp, store.get.rec(tp).stage === v ? '' : v); ui.unpop(); table(); $(`[data-a=tcarepop][data-v="${tp}"]`)?.focus(); };
  const jump = (id, tab) => { ui.openRec(id); st.tab = tab; act(T()); $('#z-act textarea')?.focus(); };
  A.tcall = el => jump(el.dataset.v, 'call'); A.tnoteadd = el => jump(el.dataset.v, 'note'); A.rbookrow = el => { ui.openRec(el.dataset.v); A.tbook(); };
  A.tstage = el => { fl().stage = el.dataset.v; table(); }; A.tclear = () => { Object.assign(fl(), { stage: '', src: '', owner: '', q: '', tag: '', b: '', x: {} }); listView(dept()); };
  C.tf = el => { fl()[el.dataset.v] = el.value; table(); }; I.tq = el => { fl().q = el.value; table(); };

  /* ---------- Chi tiết ---------- */
  const LOG = { create: 'plus', call: 'phone', note: 'note', stage: 'steps', book: 'cal', auto: 'bolt', close: 'x', own: 'user', give: 'reply', talk: 'chat', msg: 'send', quote: 'wallet', order: 'bag', session: 'check', survey: 'star', issue: 'alert', task: 'check' };
  /* Tóm tắt buổi laser từ bệnh án điện tử, chỉ hiện khi khách có bệnh án và tài khoản được xem */
  const brief = c => store.lv('emr') !== '0' && ui.emr.basOf(c.id).length > 0;
  function detail(el, t) {
    if (st.part === 'emr' && !brief(cus(t))) st.part = 'care';
    const c = cus(t), p = P(t.k), ed = store.canEdit(t), live = store.isActive(t), on = ed && live && t.got !== false, n = store.stuck(t), h = lastCare(t), g = lastNote(t), cv = store.convsOf(c.id), all = store.recsOf(c.id).filter(x => x.id !== t.id).reverse();
    const top = `<header class="zcard zd-top"><div class="zhead"><button class="zsq bare" type="button" data-a="go" data-v="${ui.VIEW[t.k]}" aria-label="Về danh sách">${ic('left')}</button>${ava(c.name)}<div class="zd-who"><h1>${esc(c.name)}</h1><small>${V.phoneFmt(c.phone)}</small></div>${ed ? `<button class="zsq bare" type="button" data-a="tedit" aria-label="Sửa thông tin" title="Sửa thông tin">${ic('edit')}</button>` : ''}<span class="zcode">${V.KIND[t.k]} ${t.id}</span><span class="zgrow"></span>${!ed ? '' : t.closed ? `<button class="zbtn pri" type="button" data-a="treopen">${ic('undo')}<span>Mở lại</span></button>` : p.cta(t)}</div>
      <div class="zparts" role="group" aria-label="Phần thông tin">${[['care', p.part, ui.ICON[t.k]], ['cus', 'Thông tin khách hàng', 'user'], ...(store.lv('trip') === '0' ? [] : [['trip', 'Hành trình', 'steps']]), ...(brief(c) ? [['emr', 'Buổi laser', 'beam']] : [])].map(([k, x, i]) => `<button type="button" data-a="tpart" data-v="${k}" aria-pressed="${st.part === k}">${ic(i)}<span>${x}</span></button>`).join('')}</div></header>`;
    if (st.part === 'emr') { el.innerHTML = top; return V.briefView(el, t); }
    if (st.part !== 'care') { el.innerHTML = top; return st.part === 'cus' ? V.cusView(el, t, on) : V.tripView(el, t); }
    const sec = (x, body) => `<section><h4>${x}</h4>${body}</section>`;
    /* cùng tên, cùng thứ tự với các cột ở danh sách */
    const INFO = {
      t: '<section class="zmytag"></section>', src: sec('Nguồn', `<span class="zsrc">${srcMark(t.src)}${esc(t.src)}</span>`),
      g: sec('Ghi chú - Nhu cầu', `${t.need ? `<b>${esc(t.need)}</b>` : ''}${on ? `<button type="button" class="zlink" data-a="ttab" data-v="note" title="Thêm ghi chú">${g ? esc(g.note) : '<span class="zmut">Thêm ghi chú</span>'}</button>` : g ? `<p>${esc(g.note)}</p>` : ''}`),
      s: sec('<label for="z-care">Tiến trình</label>', on && live ? `<select id="z-care" class="zsel" data-c="tcaresel">${opts([['', 'Chọn trạng thái'], ...store.stages(t.k).map(x => [x.id, x.n])], t.stage || '')}</select>` : `<div>${ui.pill(t)}</div>`),
      w: sec('Lịch sử chăm sóc gần nhất', `<span>${esc(h.x)}</span><small title="${when(h.t)}">${days(h.t)}${h.who ? `, ${esc(h.who)}` : ''}</small>`),
      own: sec('<label for="z-own">Phụ trách</label>', on && live ? `<select id="z-own" class="zsel" data-c="town">${opts([['', 'Chưa giao'], ...staff(t.k)], t.owner)}</select>` : `<span>${esc(t.owner || 'Chưa giao')}</span>`),
      d: sec({ page: 'Ngày tạo', spa: 'Ngày đến', cskh: 'Ngày mua đầu tiên' }[t.k], `<span>${V.hm(t.created)} ngày ${V.dm(t.created)}</span>`)
    };
    el.innerHTML = top + `
    <div class="zd-l">
      <div class="zcard zinfo">${p.info.map(k => INFO[k] || sec(...V.part.extra[k](t))).join('')}</div>
      ${cv.length ? `<div class="zcard">${cv.map(x => `<button type="button" class="zitem" data-a="go" data-v="chat" data-x="${x.id}">${mark(V.PAGES[x.page].ch)}<span><b>${x.kind === 'cmt' ? 'Bình luận' : 'Tin nhắn'} ${V.CHANNELS[V.PAGES[x.page].ch].n}</b><small>${esc(store.lastMsg(x).x)}</small></span>${ic('right')}</button>`).join('')}</div>` : ''}
      ${all.length ? `<div class="zcard">${all.map(ui.recItem).join('')}</div>` : ''}
    </div>
    <section class="zcard zd-m">
      ${ed ? '' : `<div class="zwarn mg">${ic('eye')}Bạn đang xem. ${V.DEPTS[t.k]} phụ trách khách này.</div>`}
      ${t.closed ? `<div class="zwarn mg">${ic('info')}${ui.stat(t)[0]}. Lý do: ${esc(t.closed)}.</div>` : ''}${p.banner ? p.banner(t, ed) : ''}
      ${n && on ? `<div class="zwarn mg">${ic('clock')}Khách ở trạng thái này đã ${n >= 48 ? Math.floor(n / 24) + ' ngày' : n + ' giờ'}, quá mức nhắc ${store.stageOf(t).limit} giờ trong Cài đặt tiến trình.</div>` : ''}
      ${on && live ? hint(t) : ''}${on && live ? '<div id="z-act"></div>' : ''}<div class="zlog"></div>
      ${on && live ? `<footer class="zfoot">${p.foot(t)}</footer>` : ''}</section>
    <div class="zd-r"></div>`;
    act(t); log(t); right(t); myTags(t, ed);
  }
  /* Gợi ý việc tiếp theo theo trạng thái, sửa được trong Cài đặt tiến trình */
  const hint = t => { const s = store.stageOf(t); return s && s.goal ? `<div class="zhint">${ic('star')}<div><b>${esc(s.goal)}</b><span>${esc(s.tip || '')}</span></div>${s.msg ? `<button class="zbtn sm" type="button" data-a="rtip">${ic('send')}<span>Soạn tin mẫu</span></button>` : ''}</div>` : ''; };
  /* Phiếu bàn giao: ai giao, ai nhận, lúc nào, nội dung, kết quả */
  const giveCard = b => `<li><b>${b.from ? V.DEPTS[b.from] : 'Đơn hàng'} ${ic('right')} ${V.DEPTS[b.to]}</b><small>${esc(b.by)} giao lúc ${when(b.at)}</small>${b.x ? `<p>${esc(b.x)}</p>` : ''}<small>${b.st === 'nhan' ? `${esc(b.gotBy)} nhận lúc ${when(b.gotAt)}: ${esc(b.res)}` : `<span class="zlate">Chờ ${b.who ? esc(b.who) : V.DEPTS[b.to]} tiếp nhận</span>`}</small></li>`;
  ui.giveCard = giveCard;
  /* đang chờ nhận hoặc đã xong thì phiếu nằm trên cùng, đang làm thì nằm dưới các việc */
  const gives = t => { const L = S.gives.filter(b => b.z === t.id || b.a === t.id).sort((a, b) => b.at - a.at); return L.length ? `<div class="zcard zpad"><h4>Phiếu bàn giao</h4><ul class="zgive">${L.map(giveCard).join('')}</ul></div>` : ''; };
  A.tpart = el => { st.part = el.dataset.v; ui.render(); $(`[data-a=tpart][data-v=${st.part}]`).focus(); }; ui.setPart = k => { st.part = k; };
  C.tcaresel = el => { store.moveStage(T().id, el.value); again(); $('#z-care').focus(); };
  function myTags(t, ed = store.canEdit(t)) {
    const who = tagMe(), L = store.setOf(who), box = $('.zmytag'); if (!box) return;
    box.innerHTML = `<header><h4>Tag riêng</h4>${store.role() === 'ql' ? `<select id="z-me" class="zsel" data-c="tme" aria-label="Tag riêng của nhân viên">${opts(V.STAFF, who)}</select>` : ''}${L.length ? `<button class="zsq bare" type="button" data-a="ttags" aria-label="Sửa bộ tag" title="Sửa bộ tag">${ic('edit')}</button>` : ''}</header>
      <div class="zgs pick">${L.map(g => `<button type="button" style="--c:${g.color}" data-a="ttog" data-v="${g.id}" aria-pressed="${t.tags.includes(g.id)}">${esc(g.n)}</button>`).join('') || '<p class="zmut">Chưa có tag nào. Tạo tag đầu tiên bên dưới.</p>'}</div>
      <form class="zrow" data-f="ttagnew"><input class="zin" name="x" maxlength="30" placeholder="Tạo tag mới" aria-label="Tên tag mới" autocomplete="off"><button class="zbtn" type="submit">Thêm</button></form>`;
  }
  /* Ô ghi nhận: cuộc gọi và ghi chú dùng chung, mỗi công đoạn thêm mục riêng ở V.part[k].acts */
  const callForm = t => `<form data-f="tcall"><fieldset class="zradio"><legend class="zsr">Kết quả cuộc gọi</legend>${V.CALLS.map((x, i) => `<label><input type="radio" name="r" value="${x}"${i ? '' : ' checked'} data-c="tres"><span>${x}</span></label>`).join('')}</fieldset><textarea class="zin" name="note" rows="2" placeholder="Khách nói gì, cần lưu ý gì cho lần sau" aria-label="Ghi chú cuộc gọi"></textarea><div class="zform-r"><label class="zfl" id="z-again" hidden>Gọi lại lúc<input class="zin" type="datetime-local" name="again" value="${later()}"></label><label class="zfl">Tiến trình sau cuộc gọi<select class="zsel" name="care">${opts([['', 'Chưa chọn'], ...store.stages(t.k).map(g => [g.id, g.n])], t.stage || '')}</select></label><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu cuộc gọi</button></div></form>`;
  const noteForm = () => `<form data-f="tnote"><textarea class="zin" name="x" rows="3" placeholder="Ghi chú cho đồng nghiệp" aria-label="Ghi chú"></textarea><div class="zform-r"><span class="zgrow"></span><button class="zbtn pri" type="submit">Lưu ghi chú</button></div></form>`;
  V.part = { extra: {}, call: ['call', 'Ghi cuộc gọi', 'phone', callForm], note: ['note', 'Ghi chú', 'note', noteForm] };
  function act(t) {
    const box = $('#z-act'); if (!box) return; const L = P(t.k).acts(t); if (!L.some(x => x[0] === st.tab)) st.tab = L[0][0];
    box.innerHTML = `<div class="ztabs">${L.map(([k, n, i]) => `<button type="button" data-a="ttab" data-v="${k}" aria-pressed="${st.tab === k}">${ic(i)}${n}</button>`).join('')}</div>` + L.find(x => x[0] === st.tab)[3](t);
  }
  function log(t) { $('.zlog').innerHTML = `<h4>Lịch sử chăm sóc</h4><ol>${t.log.map((x, i) => [x, i]).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([x]) => `<li class="k-${x.k}"><span class="zib">${ic(LOG[x.k] || 'note')}</span><div><b>${esc(x.x)}</b>${x.note ? `<p>${esc(x.note)}</p>` : ''}<small>${when(x.t)}${x.who ? `, ${esc(x.who)}` : ''}</small></div></li>`).join('')}</ol>`; }

  /* Các khối bên phải dùng chung */
  const BK = { cho: ['Chờ khách đến', '#EA9420'], den: ['Khách đã đến', '#3C9A5F'], vang: ['Khách không đến', '#D9483B'], huy: ['Khách đã hủy', '#8A8178'] }; ui.BK = BK;
  const box = {
    todo: (t, on) => !on && !t.tasks.length ? '' : `<div class="zcard zpad"><h4>Việc cần làm</h4><ul class="ztodo">${[...t.tasks].sort((a, z) => a.done - z.done || a.due - z.due).map(x => `<li class="${x.done ? 'done' : x.due < store.now() ? 'late' : ''}"><label><input type="checkbox" data-c="ttask" data-v="${x.id}"${x.done ? ' checked' : ''}${on ? '' : ' disabled'}><span><b>${esc(x.x)}</b><small>${x.done && x.res ? esc(x.res) : `${!x.done && x.due < store.now() ? 'Quá hạn, ' : ''}${when(x.due)}`}</small></span></label></li>`).join('') || '<li class="zmut">Chưa có việc nào.</li>'}</ul>${on ? `<form class="zadd" data-f="ttask"><input class="zin" name="x" placeholder="Thêm việc" aria-label="Nội dung việc"><div class="zrow"><input class="zin" type="datetime-local" name="due" value="${later()}" aria-label="Thời hạn"><button class="zbtn" type="submit">Thêm</button></div></form>` : ''}</div>`,
    book: (t, on, title = 'Lịch hẹn') => { const b = t.booking, w = b && b.st === 'cho' && on; return !on && !b && !t.past.length ? '' : `<div class="zcard zpad"><h4>${title}</h4>${b ? `<div class="zbook"><time><b>${V.hm(b.at)}</b><span>${V.dm(b.at)}</span></time><div><b>${V.BRANCHES[t.b]}</b>${store.guestsOf(b).length > 1 ? `<small>${store.guestsOf(b).length} khách</small>` : ''}<span class="zpill" style="--c:${BK[b.st][1]}">${BK[b.st][0]}</span></div></div>${ui.bookLines(b)}${w ? `<div class="zrow zwrap"><button class="zbtn" type="button" data-a="tcame">${ic('check')}Đã đến</button>${t.k !== 'page' || store.can('noshow') ? '<button class="zbtn" type="button" data-a="tnoshow">Không đến</button>' : ''}<button class="zbtn" type="button" data-a="tcancel">Khách hủy</button></div>` : ''}` : '<p class="zmut">Chưa có lịch hẹn.</p>'}${t.past.length ? `<ul class="zpast">${[...t.past].reverse().map(x => `<li>${V.hm(x.at)} ngày ${V.dm(x.at)}<small>${BK[x.st][0]}</small></li>`).join('')}</ul>` : ''}</div>`; },
    auto: (t, on) => !on && !t.sched.length ? '' : `<div class="zcard zpad"><h4>Automation sắp chạy</h4>${t.sched.length ? `<ul class="zauto">${[...t.sched].sort((a, z) => a.at - z.at).map(q => `<li>${ic('bolt')}<span><b>${esc(q.x)}</b><small>${when(q.at)}, ${esc(q.rule)}</small></span>${on ? `<button class="zsq bare" type="button" data-a="tunsched" data-v="${q.id}" aria-label="Hủy lần chạy này" title="Hủy lần chạy này">${ic('x')}</button>` : ''}</li>`).join('')}</ul>` : '<p class="zmut">Không có lần chạy nào đang chờ.</p>'}</div>`
  }; V.part.box = box;
  const right = t => { const on = store.canEdit(t) && store.isActive(t) && t.got !== false; $('.zd-r').innerHTML = on ? P(t.k).right(t, on) + gives(t) : gives(t) + P(t.k).right(t, on); };

  A.ttog = el => { store.toggleTag(T().id, el.dataset.v); myTags(T()); $(`[data-a=ttog][data-v="${el.dataset.v}"]`).focus(); }; C.tme = el => { st.set = el.value; Object.values(flt).forEach(f => { f.tag = ''; }); myTags(T()); $('#z-me').focus(); };
  F.ttagnew = f => { store.addTag(tagMe(), f.x.value, T().id); myTags(T()); $('.zmytag form input').focus(); };
  let tdr = []; const tagRows = () => { $('.ztagrows').innerHTML = tdr.map((g, i) => `<div class="zrow"><button type="button" class="zcol" style="--c:${g.color}" data-a="tgcol" data-v="${i}" aria-label="Đổi màu tag ${esc(g.n)}" title="Bấm để đổi màu"></button><input class="zin" maxlength="30" value="${esc(g.n)}" data-i="tgname" data-v="${i}" aria-label="Tên tag ${i + 1}"><button class="zsq bare" type="button" data-a="tgdel" data-v="${i}" aria-label="Xóa tag ${esc(g.n)}" title="Xóa tag">${ic('trash')}</button></div>`).join('') || '<p class="zmut">Đã bỏ hết tag. Bấm Lưu để áp dụng.</p>'; };
  A.ttags = () => { tdr = store.setOf(tagMe()).map(g => ({ ...g })); ui.dialog(`Tag của ${esc(tagMe())}`, '<p class="zmut">Bấm ô màu để đổi màu. Xóa tag thì tag được gỡ khỏi mọi khách.</p><div class="ztagrows"></div>', { form: 'ttags' }); tagRows(); $('.ztagrows input').focus(); };
  A.tgcol = el => { const g = tdr[el.dataset.v]; g.color = V.COLORS[(V.COLORS.indexOf(g.color) + 1) % V.COLORS.length]; el.style.setProperty('--c', g.color); }; I.tgname = el => { tdr[el.dataset.v].n = el.value; }; A.tgdel = el => { tdr.splice(+el.dataset.v, 1); tagRows(); };
  F.ttags = () => { store.saveTags(tagMe(), tdr); Object.values(flt).forEach(f => { if (!store.setOf(tagMe()).some(g => g.id === f.tag)) f.tag = ''; }); ui.close(); myTags(T()); ui.toast('Đã lưu bộ tag'); };
  /* Chọn kết quả cuộc gọi thì gợi ý luôn trạng thái, chỉ khi khách chưa có trạng thái nào */
  C.tres = el => { $('#z-again').hidden = el.value !== 'Hẹn gọi lại'; const t = T(), f = el.form, k = { page: 'klh', spa: 'kll' }[t.k]; if (!t.stage || t.k === 'spa') f.care.value = el.value === 'Không nghe máy' && k && store.stages(t.k).some(s => s.id === k) ? k : t.stage || ''; };
  A.ttab = el => { st.tab = el.dataset.v; act(T()); $('#z-act :is(textarea,input,select)').focus(); };
  F.tcall = f => { const r = f.r.value; store.logCall(T().id, { result: r, note: f.note.value, stage: f.care.value, again: r === 'Hẹn gọi lại' ? stamp(f.again.value) : null }); again(); ui.toast('Đã ghi cuộc gọi'); };
  F.tnote = f => { store.addNote(T().id, f.x.value); again(); ui.toast('Đã lưu ghi chú'); };
  F.ttask = f => { store.addTask(T().id, f.x.value, stamp(f.due.value)); again(); };
  C.ttask = el => { store.toggleTask(T().id, el.dataset.v); right(T()); ui.counts(); }; C.town = el => { store.setOwner(T().id, el.value); again(); ui.toast(el.value ? `Đã giao cho ${el.value}` : 'Khách chưa có người phụ trách'); };
  A.tunsched = el => { const t = T(); t.sched = t.sched.filter(q => q.id !== el.dataset.v); right(t); ui.toast('Đã hủy lần chạy này'); }; A.treopen = () => { store.reopen(T().id); again(); };
  A.rtip = () => { const t = T(), s = store.stageOf(t), c = cus(t), has = store.convsOf(c.id).some(x => x.kind === 'msg'); ui.dialog('Soạn tin theo mẫu', `<label class="zfl">Nội dung gửi ${esc(c.name)}<textarea class="zin" name="x" rows="5">${esc(store.fill(s.msg, { ticket: t, cust: c }))}</textarea></label>${has ? '' : `<div class="zwarn">${ic('info')}Khách chưa có hội thoại nhắn tin. Bạn gọi số ${V.phoneFmt(c.phone)} giúp nhé.</div>`}`, { ok: 'Gửi tin', form: 'rtip' }); };
  F.rtip = f => { store.sendTip(T().id, f.x.value); ui.close(); again(); ui.toast('Đã gửi tin cho khách'); };

  /* ---------- Lịch hẹn, dùng cho cả ba công đoạn. Đặt và đổi lịch ở v5-booking.js ---------- */
  A.tnoshow = () => { const t = T(); if (t.k === 'page') store.noShow(t.id); else store.missed(t.id); again(); ui.toast('Đã ghi nhận khách không đến'); };
  A.tcancel = () => ui.dialog('Khách hủy lịch hẹn', `<label class="zfl">Khách hủy vì sao<textarea class="zin" name="x" rows="2" placeholder="Không bắt buộc"></textarea></label>`, { ok: 'Ghi nhận hủy', form: 'tcancel', danger: true, cancel: 'Quay lại' });
  F.tcancel = f => { store.cancelBook(T().id, f.x.value); ui.close(); again(); ui.toast('Đã hủy lịch hẹn'); };
  A.tcame = () => {
    const t = T(), g = lastNote(t); if (t.k !== 'page') { store.came(t.id); again(); return ui.toast(t.k !== 'cskh' ? 'Khách đã quay lại tư vấn' : t.log.at(-1).k === 'book' ? t.log.at(-1).x : 'Đã ghi nhận một buổi sử dụng'); }
    ui.dialog('Bàn giao sang Tư vấn tại cơ sở', `<label class="zfl">Người tiếp nhận<select class="zsel" name="who">${people('spa', t.b)}</select></label><label class="zfl">Nội dung bàn giao<textarea class="zin" name="x" rows="4">${esc(`Nhu cầu: ${t.need || 'chưa ghi'}${g ? `. ${g.note}` : ''}`)}</textarea></label><p class="zmut">Ticket hoàn thành và chuyển vào mục Đã kết thúc. Lịch sử trao đổi đi kèm khách sang bộ phận tư vấn.</p>`, { ok: 'Khách đã đến, bàn giao', form: 'tcame' });
  };
  F.tcame = f => { const d = store.arrive(T().id, { owner: f.who.value, x: f.x.value }); ui.close(); again(); ui.counts(); ui.toast(`Đã bàn giao, mở Deal ${d.id}`); };

  /* ---------- Tiếp nhận khách được bàn giao ---------- */
  let get = '';
  A.rget = el => { get = el.dataset.v; const t = store.get.rec(get), b = store.giveTo(t), one = store.role() === t.k; ui.dialog('Tiếp nhận khách', `<div class="zkeep"><b>${esc(cus(t).name)}</b><p>${esc(b ? b.x : t.need || 'Khách đến trực tiếp')}</p>${b ? `<small>${esc(b.by)} bàn giao lúc ${when(b.at)}</small>` : ''}</div>${one ? '' : `<label class="zfl">Người phụ trách<select class="zsel" name="who">${opts(V.TEAM[t.k].filter(n => !V.USERS[n].b || V.USERS[n].b === t.b), t.owner)}</select></label>`}<label class="zfl">Kết quả tiếp nhận<input class="zin" name="x" value="Đủ thông tin" autocomplete="off"></label>`, { ok: 'Tiếp nhận', form: 'rget' }); };
  F.rget = f => { const t = store.receive(get, { owner: f.who?.value, res: f.x.value }); ui.close(); ui.toast(`${t.owner} đã tiếp nhận ${cus(t).name}`); if (ui.arg === t.id) again(); else ui.openRec(t.id); ui.counts(); };

  /* ---------- Đóng, sửa, tạo mới ---------- */
  const ENDS = { page: ['Đóng ticket', 'Khách không còn trong danh sách đang chăm sóc. Bạn mở lại được bất cứ lúc nào.'], spa: ['Deal thất bại', 'Lý do được tính vào báo cáo để cải thiện tư vấn. Bạn mở lại được khi khách đổi ý.'], cskh: ['Ngừng chăm sóc', 'Khách không còn trong danh sách CSKH. Thẻ liệu trình và lịch sử mua vẫn giữ nguyên.'] };
  A.tclose = () => { const k = T().k; ui.dialog(ENDS[k][0], `<p>${ENDS[k][1]}</p><fieldset class="zradio col"><legend>Lý do</legend>${radios('r', S.pipes[k].reasons)}</fieldset>`, { ok: ENDS[k][0], form: 'tclose', danger: true }); };
  F.tclose = f => { store.close(T().id, f.r.value); ui.close(); again(); ui.toast('Đã lưu lý do'); };
  const fields = o => `<div class="zgrid"><label class="zfl">Tên khách<input class="zin" name="name2" value="${esc(o.name)}" autocomplete="off"></label><label class="zfl">Số điện thoại<input class="zin" name="phone" inputmode="tel" value="${esc(o.phone)}" autocomplete="off"></label>${o.src === null ? '' : `<label class="zfl two">Nguồn<select class="zsel" name="src"${o.lock ? ' disabled title="Chỉ quản lý đổi được nguồn khách"' : ''}>${opts(V.SOURCES, o.src)}</select></label>`}<label class="zfl two">Nhu cầu<input class="zin" name="need" value="${esc(o.need)}" autocomplete="off"></label></div>`; ui.fields = fields;
  A.tedit = () => { const t = T(), c = cus(t); ui.dialog('Sửa thông tin', fields({ name: c.name, phone: V.phoneFmt(c.phone), src: t.src, need: t.need, lock: !store.can('src') }) + `<label class="zfl">Cơ sở<select class="zsel" name="b">${opts(Object.entries(V.BRANCHES), t.b)}</select></label>${S.labels.filter(g => g.items.length).map(g => `<fieldset class="zradio"><legend>${esc(g.n)}</legend>${g.items.map(x => `<label><input type="checkbox" name="tag" value="${esc(x.n)}"${c.tags.includes(x.n) ? ' checked' : ''}><span>${esc(x.n)}</span></label>`).join('')}</fieldset>`).join('')}`, { form: 'tedit', wide: true }); };
  F.tedit = f => { store.editTicket(T().id, { name: f.name2.value, phone: f.phone.value, src: f.src.value, need: f.need.value, b: f.b.value, tags: $$('input[name=tag]:checked', f).map(x => x.value) }); ui.close(); again(); ui.toast('Đã lưu thông tin'); };
  I.tmoney = el => { const d = el.value.replace(/\D/g, ''); el.value = d ? V.money(+d).slice(0, -1) : ''; };
  const where = (k, o) => `<div class="zgrid"><label class="zfl">Phụ trách<select class="zsel" name="owner">${opts([['', 'Chưa giao'], ...staff(k)], o.owner || (store.role() === k ? store.who() : ''))}</select></label><label class="zfl">Cơ sở<select class="zsel" name="b">${opts(Object.entries(V.BRANCHES), o.b || 'hn')}</select></label></div>`; ui.where = where;
  let from = {};
  V.ticketForm = o => { from = o; ui.dialog('Ticket mới', fields({ name: '', phone: '', src: 'Facebook', need: '', ...o }) + where('page', o), { ok: 'Tạo ticket', form: 'tnew', wide: true }); };
  A.newTicket = () => { ui.unpop(); V.ticketForm({}); };
  F.tnew = f => { const r = store.newTicket({ name: f.name2.value, phone: f.phone.value, src: f.src.value, need: f.need.value, owner: f.owner.value, b: f.b.value }); if (from.conv) store.get.conv(from.conv).cust = r.cust.id; ui.close(); ui.toast(r.existed ? `Số này đã có hồ sơ, ticket ${r.ticket.id} gắn vào khách ${r.cust.name}` : `Đã tạo ticket ${r.ticket.id}`); if (from.conv || !store.inScope(r.ticket)) ui.render(); else ui.openRec(r.ticket.id); };

  /* ---------- Công đoạn 01: Page/Telesales ---------- */
  V.part.page = {
    title: 'Ticket đang chăm sóc', part: 'Chăm sóc và phân loại',
    add: () => store.can('ticket') ? `<button class="zbtn pri" type="button" data-a="newTicket">${ic('plus')}<span>Ticket mới</span></button>` : '',
    ends: L => [['end', 'Đã kết thúc', L]],
    cols: [['n', 'Khách hàng'], ['t', 'Tag riêng'], ['src', 'Nguồn'], ['g', 'Ghi chú - Nhu cầu'], ['s', 'Tiến trình'], ['w', 'Lịch sử chăm sóc gần nhất'], ['own', 'Phụ trách'], ['d', 'Ngày tạo']],
    info: ['t', 'src', 'g', 's', 'w', 'own', 'd'],
    cta: t => t.arrived ? (t.next ? `<button class="zbtn" type="button" data-a="rgo" data-v="${t.next}">${ic('store')}<span>Mở Deal ${t.next}</span></button>` : '') : !store.can('book') ? '' : `<button class="zbtn pri" type="button" data-a="tbook">${ic('cal')}<span>${t.booking && t.booking.st === 'cho' ? 'Đổi lịch hẹn' : 'Đặt lịch'}</span></button>`,
    banner: t => t.arrived ? `<div class="zwarn mg ok">${ic('check')}Khách đã đến. Từ đây Tư vấn tại cơ sở phụ trách khách này.</div>` : '',
    acts: () => [V.part.call, V.part.note], foot: () => `<button class="zbtn" type="button" data-a="tclose">${ic('x')}<span>Đóng ticket</span></button>`,
    right: (t, on) => box.todo(t, on) + box.book(t, on) + box.auto(t, on)
  };
})(globalThis.V5);
