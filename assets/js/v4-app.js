/* V4 – khung trang: thanh trên, menu ngang, tìm kiếm, thông báo, hộp thoại, điều hướng.
   Mỗi màn hình đăng ký ở V4.views; thao tác khai báo bằng data-a (bấm), data-c (đổi), data-i (gõ), data-f (gửi biểu mẫu). */
(function (V) {
  const root = document.querySelector('.v4'), $ = (q, el = root) => el.querySelector(q), $$ = (q, el = root) => [...el.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>', plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="M19 12H5M11 18l-6-6 6-6"/>', up: '<path d="m6 15 6-6 6 6"/>',
    bell: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9M10 20.5a2.3 2.3 0 0 0 4 0"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.6c2.1.8 3.5 2.7 3.5 5.4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c0-4 3.300-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/>',
    chat: '<path d="M20.500 11.500a8 8 0 0 1-11.700 7.100L4 20l1.400-4.600A8 8 0 1 1 20.500 11.500z"/>', cmt: '<path d="M4 5h16v11H11l-4.500 4v-4H4z"/>', phone: '<path d="M21 16.500v3a1.800 1.800 0 0 1-2 1.800A17.500 17.500 0 0 1 2.700 5 1.800 1.800 0 0 1 4.500 3h3l1.700 4.300-2 1.600a14 14 0 0 0 5.900 5.900l1.600-2z"/>', store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5"/>', heart: '<path d="M12 20.500S3.500 15.500 3.500 9.300A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 8.500 2.600c0 6.200-8.500 11.200-8.500 11.200z"/>',
    chart: '<path d="M4 20V4M4 20h16M8.500 16v-5M13 16V7.500M17.500 16v-3"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.100a2 2 0 1 1-2.900 2.900l-.1-.1a1.700 1.700 0 0 0-2.800 1.200v.1a2 2 0 0 1-4 0v-.1a1.700 1.700 0 0 0-2.900-1.200l-.1.100a2 2 0 1 1-2.800-2.900l.1-.1A1.700 1.700 0 0 0 3 14H3a2 2 0 0 1 0-4h.1a1.700 1.700 0 0 0 1.200-2.900l-.1-.1A2 2 0 1 1 7 4.200l.1.100A1.700 1.700 0 0 0 10 3.100V3a2 2 0 0 1 4 0v.1a1.700 1.700 0 0 0 2.900 1.200l.1-.1a2 2 0 1 1 2.900 2.800l-.1.100A1.700 1.700 0 0 0 21 10h0a2 2 0 0 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/>',
    edit: '<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 3 0l.5.500a2 2 0 0 1 0 3L8.500 19z M14.500 6l3.500 3.500"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', send: '<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>', img: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.600"/><path d="m4 17.500 5-4.500 3.500 3 3-2.500 5 4"/>', smile: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14.200a4.300 4.300 0 0 0 7 0M9 9.800v.1M15 9.800v.1"/>', note: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h4"/>', bolt: '<path d="M13 3 5 13.500h6L10 21l9-11.500h-6.500z"/>',
    hide: '<path d="M4 4l16 16M9.800 5.800A9.700 9.700 0 0 1 12 5.500c5.500 0 9 6.500 9 6.500a16 16 0 0 1-2.700 3.400M6.300 7.700A15.500 15.500 0 0 0 3 12s3.500 6.500 9 6.500a9 9 0 0 0 4-.9M10 10.200a2.700 2.700 0 0 0 3.800 3.800"/>', eye: '<path d="M3 12s3.500-6.500 9-6.500 9 6.500 9 6.500-3.500 6.500-9 6.500S3 12 3 12z"/><circle cx="12" cy="12" r="2.700"/>', like: '<path d="M7.500 11 11 3.500a2.300 2.300 0 0 1 2.300 2.300V9h5a2 2 0 0 1 2 2.300l-1.200 7a2 2 0 0 1-2 1.700H7.500zM7.500 11H4v9h3.500"/>', reply: '<path d="M9.500 6 4 11.500 9.500 17M4 11.500h9a7 7 0 0 1 7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', tag: '<path d="M3.500 12.500v-8h8l9 9-8 8z"/><path d="M8 8.500v.1"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 11v5.500M13.500 11v5.500"/>', grip: '<path d="M9 6v.1M9 12v.1M9 18v.1M15 6v.1M15 12v.1M15 18v.1" stroke-width="2.600"/>', ticket: '<path d="M3.500 7h17v3.200a1.900 1.900 0 0 0 0 3.600V17h-17v-3.200a1.900 1.900 0 0 0 0-3.600zM14 7v2M14 11v2M14 15v2"/>', wallet: '<path d="M4 7.500V18a2 2 0 0 0 2 2h14V9H5.500A1.700 1.700 0 0 1 5.500 5.500H17V9M16.500 14.500v.1"/>', alert: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.800v5M12 16v.1"/>', steps: '<circle cx="5.500" cy="6" r="2"/><circle cx="5.500" cy="18" r="2"/><path d="M5.500 8v8M11 6h9M11 18h9M11 12h6"/>', info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.1"/>', star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', bag: '<path d="M5.500 8h13l1 12.500h-15zM8.500 8a3.500 3.500 0 0 1 7 0"/>', undo: '<path d="M4 9h10a5.500 5.500 0 0 1 0 11H8M8 5 4 9l4 4"/>', panel: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="M14.500 4.500v15"/>'
  };
  const ic = (n, c = '') => `<svg class="zi ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const MARK = { fb: '<path d="M13.400 20v-7h2.400l.4-2.900h-2.800V8.400c0-.9.300-1.400 1.500-1.400h1.400V4.400A17 17 0 0 0 14.200 4.300c-2.200 0-3.700 1.300-3.700 3.700v2.100H8V13h2.500v7z"/>', tiktok: '<path d="M16.300 4c.3 2.200 1.500 3.500 3.600 3.700v2.700a7 7 0 0 1-3.600-1.100v5.300c0 3.300-2.300 5.400-5.200 5.400A5 5 0 0 1 6 15c0-3 2.500-5.300 5.700-4.900v2.800c-1.500-.4-2.900.6-2.900 2.100 0 1.300 1 2.200 2.300 2.200s2.300-.9 2.300-2.600V4z"/>', zalo: '<path d="M6.500 5.500h11v2.400l-7 8.100h7.200v2.500H6.200v-2.400l7-8.100H6.500z"/>', shopee: '<path d="M12 3a4 4 0 0 0-4 4.200H4.700L5.600 20h12.800l.9-12.800H16A4 4 0 0 0 12 3zm0 1.600a2.400 2.400 0 0 1 2.400 2.600H9.600A2.400 2.400 0 0 1 12 4.600z"/>' };
  const mark = (ch, c = '') => `<span class="zmk ${ch} ${c}" title="${V.CHANNELS[ch].n}"><svg viewBox="0 0 24 24" aria-hidden="true">${MARK[ch]}</svg></span>`;
  const ini = n => { const w = String(n).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/); return ((w.length > 1 ? w.at(-2)[0] : '') + (w.at(-1)?.[0] || '?')).toUpperCase(); };
  const ava = (n, ch, c = '') => `<span class="zav ${c}">${esc(ini(n))}${ch ? mark(ch) : ''}</span>`;
  const store = V.createStore(), S = store.S;
  const ago = t => { const d = store.now() - t; if (d < V.MIN) return 'Vừa xong'; if (d < V.HOUR) return Math.floor(d / V.MIN) + ' phút'; if (t >= V.day0(store.now())) return V.hm(t); if (t >= V.day0(store.now()) - V.DAY) return 'Hôm qua'; return V.dm(t); };
  const when = t => { const n = Math.round((V.day0(t) - V.day0(store.now())) / V.DAY), d = n === 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : n === -1 ? 'hôm qua' : V.dm(t); return `${V.hm(t)} ${d}`; };
  const forIn = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * V.MIN); return d.toISOString().slice(0, 16); };
  const opts = (L, v) => L.map(o => { const [k, n] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`; }).join('');
  const chip = (x, c = '') => `<span class="zchip ${c}">${x}</span>`;

  const MENU = [['chat', 'Chat đa kênh', 'chat'], ['ticket', 'Page/Telesales', 'phone'], ['tu-van', 'Tư vấn tại cơ sở', 'store'], ['cskh', 'CSKH', 'heart'], ['bao-cao', 'Thống kê - Báo cáo', 'chart'], ['cai-dat', 'Cài đặt', 'gear']];
  const SUB = [['tien-trinh', 'Cài đặt tiến trình', 'steps'], ['automation', 'Cài đặt Automation', 'bolt']];
  const ui = V.ui = { root, $, $$, esc, ic, mark, ava, chip, store, S, ago, when, forIn, opts, SUB, view: 'chat', arg: '', branch: '', dirty: null };
  ui.inBranch = b => !ui.branch || ui.branch === b;
  ui.guardedError = fn => { try { return fn(); } catch (e) { if (!(e instanceof V.V4Error)) throw e; ui.toast(e.message, true); return undefined; } };

  /* ---------- Khung ---------- */
  root.innerHTML = `
    <header class="ztop">
      <a class="zlogo" href="#v4-chat" data-a="go" data-v="chat" aria-label="EZS, về Chat đa kênh"><i>EZ</i><i>S</i></a>
      <div class="zfind">${ic('search')}<input id="z-find" type="search" placeholder="Nhập tên hoặc số điện thoại" aria-label="Tìm khách, ticket, hội thoại" data-i="find" autocomplete="off"><kbd>F2</kbd><div class="zpop zfound" hidden></div></div>
      <button class="zbtn dark" type="button" data-a="addNew" aria-haspopup="true" aria-label="Thêm mới">${ic('plus')}<span>Thêm mới</span>${ic('down', 'dn')}</button>
      <span class="zgrow"></span>
      <button class="zsq zbell" type="button" data-a="bell" aria-label="Thông báo" aria-haspopup="true">${ic('bell')}<b class="zcount" hidden></b></button>
      <label class="zbranch"><select data-c="branch" aria-label="Chọn cơ sở"><option value="">Tất cả cơ sở</option>${opts(Object.entries(V.BRANCHES), '')}</select><small>Administrator</small></label>
      <span class="zme" aria-hidden="true">${ic('users')}</span>
    </header>
    <nav class="zmenu" aria-label="Menu chính"><div class="zmenu-in">${MENU.map(([k, n, i]) => `<a href="#v4-${k}" data-a="go" data-v="${k}">${ic(i)}<span>${n}</span><b class="zcount" hidden></b></a>`).join('')}</div><div class="zver"></div></nav>
    <main class="zmain"></main>
    <div class="zpop zmenu-pop" hidden></div>
    <dialog class="zdlg" aria-labelledby="z-dlg-t"></dialog>
    <div class="ztoast" role="status" hidden></div>`;
  const main = $('.zmain'), pop = $('.zmenu-pop'), dlg = $('.zdlg'), toast = $('.ztoast'), found = $('.zfound');

  let tt; ui.toast = (x, bad) => { toast.textContent = x; toast.classList.toggle('bad', !!bad); toast.hidden = false; (dlg.open ? dlg : root).append(toast); clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 4200); };

  /* Menu nổi, đặt theo nút vừa bấm */
  ui.pop = (btn, html, w = 280) => {
    if (!pop.hidden && pop.by === btn) return ui.unpop();
    pop.by = btn; pop.innerHTML = html; pop.style.width = w + 'px'; pop.hidden = false; const r = btn.getBoundingClientRect(), H = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; pop.style.top = (r.bottom + H + 12 > innerHeight && r.top > H + 12 ? r.top - H - 6 : r.bottom + 6) + 'px';
  };
  ui.unpop = () => { pop.hidden = true; pop.by = null; };
  ui.dialog = (title, body, { ok = 'Lưu', form = '', wide = false, danger = false, cancel = 'Hủy' } = {}) => {
    dlg.className = 'zdlg' + (wide ? ' wide' : ''); dlg.innerHTML = `<form data-f="${form}" novalidate><header><h2 id="z-dlg-t">${title}</h2><button class="zsq bare" type="button" data-a="close" aria-label="Đóng">${ic('x')}</button></header><div class="zdlg-b">${body}</div><footer><button class="zbtn" type="button" data-a="close">${cancel}</button><button class="zbtn ${danger ? 'red' : 'pri'}" type="submit">${ok}</button></footer></form>`;
    if (!dlg.open) dlg.showModal(); const f = $('[autofocus],input,select,textarea', dlg); if (f) f.focus();
  };
  ui.close = () => { if (dlg.open) dlg.close(); if (toast.parentNode !== root) root.append(toast); };
  let yes = null; ui.confirm = (title, body, ok, fn, danger = true) => { yes = fn; ui.dialog(title, `<p>${body}</p>`, { ok, form: 'yes', danger }); };
  V.F.yes = () => { const f = yes; yes = null; ui.close(); if (f) f(); };
  V.A.close = ui.close;

  /* ---------- Điều hướng: #v4-chat, #v4-ticket, #v4-ticket-TK00131, #v4-cai-dat-automation ---------- */
  const parse = h => { const s = h.replace(/^#v4-?/, ''), m = MENU.find(([k]) => s === k || s.startsWith(k + '-')); return m ? [m[0], s.slice(m[0].length + 1)] : ['chat', '']; };
  const hashOf = (v, a) => '#v4-' + v + (a ? '-' + a : '');
  ui.go = (v, arg = '', { push = true } = {}) => {
    const act = () => {
      ui.dirty = null; ui.view = v; ui.arg = v === 'cai-dat' && !arg ? 'tien-trinh' : arg; ui.unpop(); hideFound();
      if (push) try { if (location.hash !== hashOf(ui.view, ui.arg)) location.hash = hashOf(ui.view, ui.arg); } catch { /* trình xem không cho đổi địa chỉ */ }
      ui.render();
    };
    if (ui.dirty) ui.confirm('Bỏ thay đổi chưa lưu?', 'Bạn đang sửa cài đặt nhưng chưa lưu. Rời màn hình này thì các thay đổi sẽ mất.', 'Bỏ thay đổi', act); else act();
  };
  ui.render = () => {
    if (root.hidden) return;
    $$('.zmenu a').forEach(a => { const on = a.dataset.v === ui.view; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    main.className = 'zmain ' + ui.view; const f = V.views[ui.view];
    if (f) f(main, ui.arg); else main.innerHTML = `<section class="zblank" aria-label="${esc(MENU.find(m => m[0] === ui.view)[1])}"></section>`;
    ui.counts(); const a = $('.zmenu a.on'), box = $('.zmenu-in'); if (a) box.scrollLeft = box.parentNode.scrollLeft = a.offsetLeft - 16;
  };
  const alerts = () => {
    const L = [], n = store.now();
    S.tickets.filter(t => store.isActive(t) && ui.inBranch(t.b)).forEach(t => { const k = store.nextTask(t), c = store.get.cust(t.cust); if (k && k.due < n) L.push({ v: 'ticket', a: t.id, i: 'clock', x: k.x, s: `${c.name}, quá hạn từ ${when(k.due)}`, t: k.due }); else if (!t.owner) L.push({ v: 'ticket', a: t.id, i: 'user', x: 'Ticket chưa có người phụ trách', s: c.name, t: t.created }); });
    return L.sort((a, b) => a.t - b.t);
  };
  ui.counts = () => {
    const set = (el, n) => { el.hidden = !n; el.textContent = n > 99 ? '99+' : n; };
    set($('.zbell .zcount'), alerts().length); set($('.zmenu a[data-v=chat] .zcount'), S.convs.filter(c => c.unread && ui.inBranch(V.PAGES[c.page].b)).length);
    set($('.zmenu a[data-v=ticket] .zcount'), S.tickets.filter(t => store.isActive(t) && ui.inBranch(t.b)).length);
  };
  V.A.go = (el, e) => { e.preventDefault(); ui.go(el.dataset.v, el.dataset.x || ''); };
  V.A.addNew = el => ui.pop(el, `<div class="zpop-l"><button type="button" data-a="newTicket">${ic('ticket')}<span>Ticket mới</span></button><button type="button" data-a="newRule">${ic('bolt')}<span>Kịch bản automation</span></button></div>`, 220);
  V.A.newRule = () => { ui.unpop(); if (ui.view !== 'cai-dat' || ui.arg !== 'automation') ui.go('cai-dat', 'automation'); if (ui.arg === 'automation') V.A.radd(); };
  V.A.bell = el => { const L = alerts(); ui.pop(el, `<div class="zpop-h">Việc cần chú ý</div><div class="zpop-l">${L.map(a => `<button type="button" data-a="go" data-v="${a.v}" data-x="${a.a}">${ic(a.i)}<span><b>${esc(a.x)}</b><small>${esc(a.s)}</small></span></button>`).join('') || '<p class="znone">Không có việc quá hạn.</p>'}</div>`, 340); };
  V.C.branch = el => { ui.branch = el.value; ui.render(); };

  /* ---------- Tìm kiếm chung ---------- */
  const hideFound = () => { found.hidden = true; };
  V.I.find = el => {
    const q = V.plain(el.value.trim()), d = q.replace(/\D/g, ''); if (!q) return hideFound();
    const hit = c => V.plain(c.name).includes(q) || (d.length >= 3 && c.phone && c.phone.includes(d));
    const T = S.tickets.filter(t => hit(store.get.cust(t.cust)) || V.plain(t.id).includes(q)).slice(0, 6), C = S.convs.filter(c => hit({ name: c.name, phone: c.cust ? store.get.cust(c.cust).phone : '' })).slice(0, 5);
    found.innerHTML = (T.length ? `<div class="zpop-h">Ticket</div>${T.map(t => { const c = store.get.cust(t.cust); return `<button type="button" data-a="go" data-v="ticket" data-x="${t.id}">${ava(c.name)}<span><b>${esc(c.name)}</b><small>${V.phoneFmt(c.phone)}, ${t.id}, ${esc(t.closed ? 'đã đóng' : store.stageOf(t).n)}</small></span></button>`; }).join('')}` : '') + (C.length ? `<div class="zpop-h">Hội thoại</div>${C.map(c => `<button type="button" data-a="go" data-v="chat" data-x="${c.id}">${ava(c.name, V.PAGES[c.page].ch)}<span><b>${esc(c.name)}</b><small>${esc(store.lastMsg(c)?.x || '')}</small></span></button>`).join('')}` : '') || `<p class="znone">Không có khách nào khớp “${esc(el.value.trim())}”.</p>`;
    found.hidden = false;
  };

  /* ---------- Sự kiện chung ---------- */
  const run = (map, key, el, e) => { const f = map[key]; if (f) ui.guardedError(() => f(el, e)); };
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (!pop.hidden && !pop.contains(e.target) && !(pop.by && pop.by.contains(e.target))) ui.unpop();
    if (!e.target.closest('.zfind')) hideFound();
    if (e.target === dlg) return;
    if (a && !a.disabled) run(V.A, a.dataset.a, a, e);
  });
  root.addEventListener('change', e => { const a = e.target.closest('[data-c]'); if (a) run(V.C, a.dataset.c, a, e); });
  root.addEventListener('input', e => { const a = e.target.closest('[data-i]'); if (a) run(V.I, a.dataset.i, a, e); });
  root.addEventListener('submit', e => { e.preventDefault(); const k = e.target.dataset.f; if (k) run(V.F, k, e.target, e); });
  addEventListener('keydown', e => {
    if (root.hidden) return;
    if (e.key === 'F2') { e.preventDefault(); $('#z-find').focus(); }
    if (e.key === 'Escape' && !dlg.open) { ui.unpop(); hideFound(); }
  });
  addEventListener('resize', ui.unpop);
  addEventListener('hashchange', () => { if (root.hidden || !location.hash.startsWith('#v4')) return; const [v, a] = parse(location.hash); if (v === ui.view && (a === ui.arg || (v === 'cai-dat' && !a))) return; if (ui.dirty) { const back = hashOf(ui.view, ui.arg); history.replaceState(null, '', back); } ui.go(v, a); });

  V.show = () => { [ui.view, ui.arg] = parse(location.hash); if (ui.view === 'cai-dat' && !ui.arg) ui.arg = 'tien-trinh'; $('.zver').append(document.querySelector('.vswitch')); ui.render(); };
  V.hide = () => { ui.close(); ui.unpop(); document.body.append(document.querySelector('.vswitch')); };
  V.hash = () => hashOf(ui.view, ui.arg);
})(globalThis.V4);
