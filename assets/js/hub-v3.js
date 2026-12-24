/* Trung tâm CRM (V3) – điều hướng theo nhánh theo menu 3 công đoạn.
   Trung tâm → công đoạn → chức năng → khách hàng. Ở cấp chức năng, nhánh thu lên đầu trang, màn hình làm việc mở rộng bên dưới. */
{
  const X = window.CRM, V = window.CRMV, { ITEM, GROUP, STAGES, access, ic, esc } = V;
  const VER = 'v3', ROOT = document.querySelector(`.stage[data-ver="${VER}"]`);
  const $ = (s, el = ROOT) => el.querySelector(s);
  const active = () => document.body.dataset.ver === VER;
  const layer = $('.layer'), svg = $('.edges'), work = $('.work'), topBar = $('.hub-top'), dialog = document.getElementById('crm-dialog');
  const m = X.extendBranches(X.createStore()), br = m.br;
  /* Nhánh tự tạo được lưu trong trình duyệt này; dữ liệu mẫu còn lại vẫn về ban đầu khi tải lại trang */
  const KEY = 'ezs-crm-v3-nhanh';
  try { const saved = localStorage.getItem(KEY); if (saved) br.load(saved); } catch (e) { /* không đọc được thì bắt đầu trống */ }
  const keep = () => { try { localStorage.setItem(KEY, br.dump()); } catch (e) { /* trình duyệt chặn lưu thì chỉ giữ trong phiên này */ } };
  const st = { open: false, path: ['root'], role: 'ql', ui: {}, key: '' };
  const ctx = () => ({ m, role: st.role, who: X.ROLES[st.role].who, ui: st.ui });
  const els = new Map([['root', $('.core')]]), paths = new Map();
  let edges = [], until = 0, ticking = false;

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 3200);
  }
  const act = window.createCrmActions({ m, ctx, refresh: () => render(), toast, dialog });
  const me = () => ({ role: st.role, name: ctx().who });
  const bld = window.createCrmBuilder({ m, ctx, ui: act, toast, refresh: top => { render(); if (top) { work.scrollTop = 0; if (ROOT.classList.contains('tree')) window.scrollTo(0, 0); } }, go: id => go(pathOf(id)) });
  const run = (a, id) => bld.has(a) ? bld.run(a, id) : act.run(a, id);

  /* ---------- Cây chức năng ---------- */
  const SUB = { 'tiem-nang': 'Khách mới, chưa chốt lịch', ticket: 'Bảng quy trình 6 bước', 'lien-he': 'Gọi lại, việc quá hạn', 'dat-lich': 'Xác nhận, đổi lịch, check-in', 'khong-den': 'Đặt lại lịch', 'ban-giao-1': 'Sang Tư vấn spa', 'cho-tu-van': 'Khách đã đến spa', deal: 'Bảng quy trình chốt gói', 'bao-gia': 'Gói, số lượng, ưu đãi', 'chua-chot': 'Hẹn liên hệ lại', 'thanh-cong': 'Đơn hàng, thực thu', 'ban-giao-2': 'Sang CSKH', 'can-cham-soc': 'Bảng quy trình 5 bước', 'lieu-trinh': 'Buổi đã dùng, còn lại', 'lich-cham-soc': 'Việc đến hạn', 'phan-hoi': 'Đánh giá thấp, khiếu nại', 'tai-mua': 'Gia hạn, mua lại', 'lau-khong': 'Quá chu kỳ chưa đến', 'gioi-thieu': 'Khách mới từ khách cũ', 'nhom-khach': '21 nhóm theo tài liệu' };
  const CORE = ['s01', 's02', 's03', 'ai', 'tong-quan', 'bc', 'cau-hinh'];
  const openIds = () => br.pinned(me()).map(b => 'n:' + b.id);
  const branchAt = id => m.S.branches.find(b => b.id === id.split(':')[1]);
  const groupOpen = id => GROUP[id].kids.some(k => access(k, st.role) !== 'n');
  function getNode(id) {
    if (id === 'root') return { id, label: 'Trung tâm CRM', kids: [...CORE, ...openIds(), 'them-nhanh'] };
    if (id === 'them-nhanh') { const l = br.visible(me()), w = st.role === 'ql' ? l.filter(b => b.status === 'cho').length : 0; return { id, label: 'Thêm nhánh', icon: 'plus', add: true, badge: w, sub: w ? `${w} nhánh chờ duyệt` : l.length ? `Đã có ${l.length} nhánh` : 'Tự ghép chức năng' }; }
    if (/^[nbe]:/.test(id)) return openNode(id);
    if (id.startsWith('c:')) return { id, label: m.byId('cust', id.slice(2)).name, icon: 'user' };
    if (GROUP[id]) {
      const x = GROUP[id], lock = !groupOpen(id), n = lock ? 0 : x.kids.reduce((a, k) => a + (access(k, st.role) !== 'n' ? V.badge(k, ctx()) : 0), 0);
      return { id, label: x.name, icon: lock ? 'lock' : x.i, no: x.no, sub: lock ? 'Không có quyền xem' : x.short || x.goal, badge: n, lock, kids: x.kids };
    }
    const x = ITEM[id], a = access(id, st.role), lock = a === 'n';
    return { id, label: x.name, icon: lock ? 'lock' : x.i, lock, badge: lock ? 0 : V.badge(id, ctx()), sub: lock ? 'Không có quyền xem' : x.dot > 1 ? `Làm ở đợt ${x.dot}` : x.sub || SUB[id], no: null, g: x.g };
  }
  /* Nhánh tự tạo: n:<nhánh>, b:<nhánh>:<khối>, e:<nhánh> là màn hình sửa */
  function openNode(id) {
    const b = branchAt(id), w = me();
    if (!b || !br.canSee(b, w)) return { id, label: b ? b.name : 'Nhánh đã xóa', icon: 'lock', sub: 'Không có quyền xem', lock: true };
    if (id[0] === 'e') return { id, label: 'Sửa nhánh', icon: 'sliders', sub: 'Đổi tên, khối, quyền', lock: !br.canEdit(b, w) };
    if (id[0] === 'n') return { id, label: b.name, icon: b.icon, own: true, sub: b.status === 'chinhthuc' ? b.goal : X.B_STATUS[b.status][0], badge: br.badge(b, w), kids: [...b.blocks.map(k => `b:${b.id}:${k.id}`), ...(br.canEdit(b, w) ? ['e:' + b.id] : [])] };
    const k = b.blocks.find(x => x.id === id.split(':')[2]);
    if (!k) return { id, label: 'Khối đã bỏ', icon: 'lock', sub: '', lock: true };
    const n = br.count(b, k);
    return { id, label: k.name, icon: X.BLOCKS[k.t].i, badge: br.urgent(b, k), sub: { loc: `${n} khách khớp`, buoc: `${n} thẻ, ${(k.steps || []).length} bước`, viec: `${n} việc chưa xong`, tin: n ? `${n} tin chờ duyệt` : 'Không có tin chờ', so: 'Tự tính theo 9 nguồn khách' }[k.t] };
  }
  const isOpen = id => /^[nbe]:/.test(id);
  const pathOf = id => isOpen(id) ? (id[0] === 'n' ? ['root', id] : ['root', 'n:' + id.split(':')[1], id]) : id === 'root' ? ['root'] :
    GROUP[id] || !(ITEM[id] || {}).g ? ['root', id] : ['root', ITEM[id].g, id];
  const colorOf = path => { const s = Object.values(STAGES).find(x => path.includes(x.id)); return s ? 'c' + s.no : ''; };

  /* ---------- Bố cục ---------- */
  const meas = document.createElement('canvas').getContext('2d');
  const textW = t => { meas.font = '600 14px "Be Vietnam Pro", system-ui, sans-serif'; return Math.ceil(meas.measureText(t).width) + 4; };
  function computeLayout() {
    const W = ROOT.clientWidth, H = window.innerHeight, tree = W < 1140 || H < 570, p = st.path, n = p.length, cur = getNode(p[n - 1]);
    const L = { nodes: {}, edges: [], W, H, tree, work: null };
    if (!st.open) { L.nodes.root = { x: W / 2, y: H / 2, size: tree ? 184 : 210 }; return L; }
    const leaf = n > 1 && !cur.kids;
    if (leaf) {
      /* Nhánh thu gọn trên đầu trang: chấm – tên – đường nối – chấm */
      const dot = tree ? 40 : 44, y = tree ? 34 : 40, gap = tree ? 20 : 30, side = tree ? 0 : $('.ht-r').offsetWidth + 30, room = W - 32 - side;
      const names = p.map(id => textW(getNode(id).label)), full = names.reduce((a, w) => a + w + dot + 10 + gap, -gap), all = full <= room;
      let x = 16;
      p.forEach((id, i) => {
        const last = i === n - 1, lab = all || last, lw = lab ? Math.min(names[i], Math.max(80, room - (n - 1) * (dot + gap) - dot - 10)) : 0;
        L.nodes[id] = { x: x + dot / 2, y, size: dot, w: 264, mini: true, bar: true, cur: last, lab, lw };
        if (i) L.edges.push([p[i - 1], id, 'bar']);
        x += dot + (lab ? 10 + lw : 0) + gap;
      });
      const top = tree ? topBar.offsetHeight + 4 : 80;
      L.work = tree ? { left: 10, top, width: W - 20 } : { left: 16, top, width: W - 32, height: H - top - 14 };
      return L;
    }
    if (tree) {
      const top = topBar.offsetHeight + 12, pad = 16, w = Math.min(W - pad * 2, 560), left = (W - w) / 2;
      let y = top;
      if (n === 1) {
        L.nodes.root = { x: W / 2, y: y + 74, size: 148, small: true }; y += 166;
        ['s01', 's02', 's03'].forEach((id, i) => { L.nodes[id] = { x: W / 2, y: y + 42, w, stage: true, from: 'root', delay: 0.08 + i * 0.05 }; L.edges.push(i ? [cur.kids[i - 1], id, 'vflow'] : ['root', id, 'vert']); y += 84 + 30; });
        y -= 6;
        const cw = (w - 12) / 2;
        const low = ['tong-quan', 'ai', 'bc', 'cau-hinh', ...openIds(), 'them-nhanh'];
        low.forEach((id, i) => { L.nodes[id] = { x: left + cw / 2 + (i % 2) * (cw + 12), y: y + 68 + Math.floor(i / 2) * 150, w: cw, vert: true, from: 'root', delay: 0.24 + i * 0.04 }; });
        L.bottom = y + Math.ceil(low.length / 2) * 150 + 70;
        return L;
      }
      L.nodes.root = { x: left + 24, y: y + 24, size: 48, mini: true, bar: true, lab: true, lw: 200 }; y += 48 + 20;
      L.nodes[cur.id] = { x: W / 2, y: y + 40, w, cur: true, stage: !!cur.no }; L.edges.push(['root', cur.id, 'spine']); y += 80 + 16;
      cur.kids.forEach((id, i) => { L.nodes[id] = { x: left + 40 + (w - 40) / 2, y: y + 36, w: w - 40, kid: true, from: cur.id, delay: 0.12 + i * 0.035 }; L.edges.push([cur.id, id, 'elbow']); y += 72 + 10; });
      L.bottom = y + 70;
      return L;
    }
    if (n === 1) {
      const cx = W / 2, cy = H / 2 + 14, rx = Math.min(W / 2 - 165, 430), ry = Math.max(150, Math.min(H / 2 - 126, 260)), k = 0.55, lo = 0.52, mine = openIds();
      L.nodes.root = { x: cx, y: cy, size: Math.min(160, ry * 0.92), small: true };
      const put = (id, x, y, o, i) => { L.nodes[id] = { x: cx + x, y: cy + y, from: 'root', delay: 0.1 + i * 0.045, ...o }; L.edges.push(['root', id, 'line']); };
      put('s01', -rx, -ry * k, { w: 288, stage: true }, 0); put('s02', 0, -ry, { w: 288, stage: true }, 1); put('s03', rx, -ry * k, { w: 288, stage: true }, 2);
      put('cau-hinh', rx, ry * lo, { w: 240, kid: true }, 3); put('bc', 132, ry, { w: 240, kid: true }, 4); put('tong-quan', -132, ry, { w: 240, kid: true }, 5); put('ai', -rx, ry * lo, { w: 240, kid: true }, 6);
      /* Nhánh tự tạo lần lượt vào 3 chỗ trống; nút Thêm nhánh luôn ở bên phải, ngang tâm */
      put('them-nhanh', rx + 20, 0, { w: 240, kid: true }, 7);
      [[-rx - 20, 0], [-396, ry], [396, ry]].forEach(([x, y], i) => { if (mine[i]) put(mine[i], x, y, { w: 240, kid: true }, 8 + i); });
      L.edges.push(['s01', 's02', 'flow'], ['s02', 's03', 'flow']);
      return L;
    }
    /* Cấp chức năng tỏa sang phải; màn hình thấp thì chia 2 cột */
    const kids = cur.kids, y = H / 2 + 24, k = kids.length, one = (H - 196) / Math.max(k - 1, 1) >= 79, rows = one ? k : Math.ceil(k / 2), gap = Math.min(92, (H - 190) / Math.max(rows - 1, 1));
    const curX = 90 + 92 + 144;
    L.nodes.root = { x: 90, y, size: 64, mini: true, lab: true };
    L.nodes[cur.id] = { x: curX, y, w: 288, cur: true, stage: !!cur.no }; L.edges.push(['root', cur.id, 'curve']);
    kids.forEach((id, i) => {
      const c = one ? 0 : Math.floor(i / rows), r = one ? i : i % rows, cnt = one ? k : c ? k - rows : rows, t = cnt > 1 ? (r - (cnt - 1) / 2) / ((cnt - 1) / 2) : 0;
      L.nodes[id] = { x: curX + 144 + 100 + 134 + c * 286 - (one ? 40 * t * t : 0), y: y + (r - (cnt - 1) / 2) * gap + (!one && k % 2 === 0 ? (c ? gap / 4 : -gap / 4) : 0), w: 268, kid: true, from: cur.id, delay: 0.16 + i * 0.035 };
      L.edges.push([cur.id, id, c ? 'thru' : 'curve']);
    });
    const xs = Object.values(L.nodes), hi = Math.max(...xs.map(o => o.x + 134)), shift = Math.max(0, (W - 10 - hi) / 2);
    xs.forEach(o => { o.x += shift; });
    return L;
  }

  /* ---------- Vẽ nút ---------- */
  const nodeHTML = n => `<span class="dicon">${n.no && !n.lock ? n.no : ic(n.icon)}</span><span class="tx"><b>${esc(n.label)}</b><span>${esc(n.sub || '')}</span></span>${n.badge ? `<em class="badge">${n.badge}</em>` : ''}<span class="mlabel">${esc(n.label)}</span>`;
  const setXY = (el, x, y) => { el.style.setProperty('--x', Math.round(x) + 'px'); el.style.setProperty('--y', Math.round(y) + 'px'); };
  function ensure(id) {
    let el = els.get(id);
    if (!el) { el = document.createElement('button'); el.type = 'button'; el.className = 'node cn'; el.dataset.node = id; layer.appendChild(el); els.set(id, el); }
    return el;
  }
  function render() {
    keep();
    /* Khối hoặc nhánh đang xem vừa bị xóa thì lùi về cấp còn tồn tại */
    while (st.path.length > 1 && isOpen(st.path[st.path.length - 1]) && getNode(st.path[st.path.length - 1]).lock) st.path = st.path.slice(0, -1);
    renderTop();
    const L = computeLayout();
    ROOT.classList.toggle('open', st.open); ROOT.classList.toggle('tree', L.tree); ROOT.classList.toggle('leaf', !!L.work);
    if (active()) document.body.classList.toggle('is-open', st.open);
    ROOT.classList.toggle('lv1', st.open && st.path.length === 1);
    for (const [id, p] of Object.entries(L.nodes)) {
      const fresh = !els.has(id) || els.get(id).classList.contains('exit'), el = ensure(id), n = getNode(id);
      if (id === 'root') {
        el.style.setProperty('--size', p.size + 'px'); el.classList.toggle('small', !!p.small);
        $('.core-sub').textContent = st.open ? `${V.badge('tong-quan', ctx())} việc cần làm` : 'Bấm để mở';
      } else {
        const html = nodeHTML(n);
        if (el._html !== html) { el.innerHTML = html; el._html = html; }
        el.style.setProperty('--w', Math.round(p.w) + 'px'); el.style.setProperty('--dot', (p.size || 60) + 'px');
        el.setAttribute('aria-label', n.label + (n.sub ? '. ' + n.sub : ''));
        for (const s of ['01', '02', '03']) el.classList.toggle('c' + s, n.no === s || (GROUP[ITEM[id]?.g] || {}).no === s);
        el.classList.toggle('vert', !!p.vert); el.classList.toggle('stage-n', !!p.stage); el.classList.toggle('kid', !!p.kid); el.classList.toggle('off', !!n.lock); el.classList.toggle('add', !!n.add); el.classList.toggle('own', !!n.own);
        el.setAttribute('aria-disabled', String(!!n.lock));
      }
      el.classList.toggle('mini', !!p.mini); el.classList.toggle('inbar', !!p.bar); el.classList.toggle('cur', !!p.cur); el.classList.toggle('nolab', !!p.mini && !p.lab);
      el.style.setProperty('--lw', (p.lw || 150) + 'px');
      el.classList.remove('exit'); el.tabIndex = 0;
      if (p.cur) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
      if (fresh && (p.from || st.path.length > 1) && id !== 'root') {
        const f = L.nodes[p.from] || L.nodes[st.path[st.path.length - 2]] || L.nodes.root;
        el.classList.add('enter'); el.style.setProperty('--d', '0s'); setXY(el, f.x, f.y); void el.offsetWidth; el.classList.remove('enter');
      }
      el.style.setProperty('--d', fresh ? (p.delay || 0) + 's' : '0s');
      setXY(el, p.x, p.y);
    }
    for (const [id, el] of els) {
      if (L.nodes[id] || id === 'root' || el.classList.contains('exit')) continue;
      el.classList.add('exit'); el.style.setProperty('--d', '0s'); el.tabIndex = -1;
      setTimeout(() => { if (el.classList.contains('exit')) { el.remove(); els.delete(id); } }, 460);
    }
    [['.fl1', 's01', 's02'], ['.fl2', 's02', 's03']].forEach(([s, a, b]) => {
      const A = L.nodes[a], B = L.nodes[b], el = $(s), on = A && B && st.path.length === 1;
      el.classList.toggle('show', !!on);
      if (on) setXY(el, L.tree ? A.x + 62 : (A.x + B.x) / 2, L.tree ? (A.y + B.y) / 2 : (A.y + B.y) / 2 - 16);
    });
    if (L.work) {
      const was = work.classList.contains('show'), key = st.path[st.path.length - 1];
      Object.assign(work.style, { left: L.work.left + 'px', top: L.work.top + 'px', width: L.work.width + 'px', height: L.work.height ? L.work.height + 'px' : 'auto' });
      renderWork(key);
      if (!was) { void work.offsetWidth; work.classList.add('show'); }
      if (L.tree) L.bottom = L.work.top + work.offsetHeight + 80;
    } else { work.classList.remove('show'); st.key = ''; }
    ROOT.style.height = L.tree && L.bottom ? Math.max(L.bottom, window.innerHeight) + 'px' : '';
    edges = L.edges; syncEdges(L); until = performance.now() + 1100;
    if (!ticking) { ticking = true; requestAnimationFrame(tick); }
  }

  function renderWork(key) {
    const C = ctx(), cust = key.startsWith('c:'), own = isOpen(key), item = cust || own ? null : ITEM[key], gid = own ? 'n:' + key.split(':')[1] : item && item.g;
    const kb = work.querySelector('.kb'), sx = kb ? kb.scrollLeft : 0, tb = work.querySelector('.wtabs'), tx = tb ? tb.scrollLeft : 0, same = st.key === key;
    const tabs = gid ? `<nav class="wtabs" aria-label="Chức năng cùng nhóm">${(own ? getNode(gid) : GROUP[gid]).kids.map(k => { const nd = getNode(k), lock = nd.lock, b = nd.badge; return `<button type="button" data-go="${k}" class="${k === key ? 'on' : ''}" ${lock ? 'disabled' : ''} ${k === key ? 'aria-current="page"' : ''}>${lock ? ic('lock') : ''}${esc(nd.label)}${b ? `<em>${b}</em>` : ''}</button>`; }).join('')}</nav>` : '';
    work.innerHTML = `${tabs}<div class="wbody ${same ? '' : 'fresh'} ${colorOf(st.path)}">${cust ? V.journey(C, key.slice(2)) : key === 'them-nhanh' ? bld.screen() : key[0] === 'e' && own ? bld.screen(key.slice(2)) : own ? bld.blockScreen(...key.split(':').slice(1)) : V.screen(key, C)}</div>`;
    bld.live(work);
    if (same) { const k2 = work.querySelector('.kb'); if (k2) k2.scrollLeft = sx; const t2 = work.querySelector('.wtabs'); if (t2) t2.scrollLeft = tx; }
    else {
      work.scrollTop = 0; if (ROOT.classList.contains('tree')) window.scrollTo(0, 0);
      const on = work.querySelector('.wtabs .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
    }
    st.key = key;
  }

  /* ---------- Thanh trên cùng ---------- */
  function renderTop() {
    const n = st.path.length, b0 = n > 1 && isOpen(st.path[1]) ? branchAt(st.path[1]) : null, g0 = b0 ? { goal: b0.goal || b0.name, kids: b0.blocks } : GROUP[st.path[1]], leaf = n > 1 && !getNode(st.path[n - 1]).kids;
    const role = `<label class="role">${ic('eye')}<span>Vai trò</span><select data-ui="role" aria-label="Xem với vai trò">${Object.entries(X.ROLES).map(([k, r]) => `<option value="${k}" ${k === st.role ? 'selected' : ''}>${r.name}</option>`).join('')}</select></label>`;
    const left = leaf ? '' : n === 1 ? `<div><b>${m.today()}</b><span class="sum">Bạn đang là ${X.ROLES[st.role].who}${st.role === 'ql' ? '' : ', ' + X.ROLES[st.role].name}</span></div>`
      : `<div><b>${esc(g0.goal)}</b><span class="sum">${b0 ? `${X.B_STATUS[b0.status][0]}, ${esc(b0.by)} tạo` : g0.obj ? `Quản lý bằng ${g0.obj}` : `${g0.kids.length} chức năng`}</span></div>`;
    const ok = b0 && !leaf && b0.status === 'cho' && st.role === 'ql' ? `<button class="btn primary sm" type="button" data-act="bApprove" data-id="${b0.id}">Duyệt chạy thử</button>` : '';
    const html = `${left}<div class="ht-r">${ok}${n > 1 ? `<button class="btn ghost sm" data-up type="button">${ic('left')}Quay lại</button>` : ''}${role}</div>`;
    topBar.classList.toggle('slim', leaf);
    if (topBar._html !== html) { topBar.innerHTML = html; topBar._html = html; }
  }

  /* ---------- Đường nhánh ---------- */
  function syncEdges(L) {
    if (!svg.querySelector('linearGradient')) svg.innerHTML = `<defs><linearGradient id="eg-${VER}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1400" y2="900"><stop offset="0" stop-color="#1E6FF1"/><stop offset=".5" stop-color="#22B8E6"/><stop offset="1" stop-color="#14B0A0"/></linearGradient><marker id="ar-${VER}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1l7 4-7 4" fill="none" stroke="#14A4C0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
    const gr = svg.querySelector('linearGradient'); gr.setAttribute('x2', L.W); gr.setAttribute('y2', ROOT.offsetHeight || L.H);
    const keys = new Set(edges.map(e => e.join('>')));
    for (const [k, p] of paths) if (!keys.has(k)) { p.remove(); paths.delete(k); }
    edges.forEach(e => {
      const k = e.join('>'), flow = /flow/.test(e[2]);
      if (paths.has(k)) return;
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      if (!flow) p.setAttribute('pathLength', '1'); else p.setAttribute('marker-end', `url(#ar-${VER})`);
      p.setAttribute('class', flow ? 'flow' : 'grow'); p.setAttribute('stroke', `url(#eg-${VER})`);
      svg.appendChild(p); paths.set(k, p);
    });
  }
  function drawEdges() {
    const s = ROOT.getBoundingClientRect(), box = el => { const r = el.getBoundingClientRect(); return { l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top, cx: (r.left + r.right) / 2 - s.left, cy: (r.top + r.bottom) / 2 - s.top }; };
    edges.forEach(e => {
      const [a, b, type] = e, p = paths.get(e.join('>')), ea = els.get(a), eb = els.get(b);
      if (!p || !ea || !eb) return;
      const A = box(ea), B = box(eb); let d;
      if (type === 'line') d = `M${A.cx},${A.cy} L${B.cx},${B.cy}`;
      else if (type === 'curve') { const mx = (A.r + B.l) / 2; d = `M${A.cx},${A.cy} L${A.r},${A.cy} C${mx},${A.cy} ${mx},${B.cy} ${B.l + 6},${B.cy}`; }
      /* Cột thứ hai: đường nhánh luồn qua khe giữa hai thẻ của cột thứ nhất */
      else if (type === 'thru') { const x1 = Math.max(B.l - 290, Math.min(A.r + 16, B.l)), mx = (A.r + x1) / 2; d = `M${A.cx},${A.cy} L${A.r},${A.cy} C${mx},${A.cy} ${mx},${B.cy} ${x1},${B.cy} L${B.l + 6},${B.cy}`; }
      else if (type === 'flow') { const up = B.cy < A.cy, x1 = up ? A.cx + 40 : A.r, y1 = up ? A.t - 2 : A.cy, x2 = up ? B.l - 6 : B.cx - 40, y2 = up ? B.cy : B.t - 6; d = up ? `M${x1},${y1} Q${x1},${y2} ${x2},${y2}` : `M${x1},${y1} Q${x2},${y1} ${x2},${y2}`; }
      else if (type === 'vflow') d = `M${A.cx},${A.b + 3} L${A.cx},${B.t - 6}`;
      else if (type === 'vert') d = `M${A.cx},${A.b} L${A.cx},${B.t}`;
      else if (type === 'bar') { const lb = ea.querySelector('.mlabel'), x1 = ea.classList.contains('nolab') ? A.r + 3 : box(lb).r + 5; d = x1 < B.l - 4 ? `M${x1},${A.cy} L${B.l - 3},${B.cy}` : `M${B.l - 4},${B.cy} L${B.l - 3},${B.cy}`; }
      else if (type === 'spine') d = `M${A.cx},${A.b} L${A.cx},${B.t}`;
      else { const x = A.l + 24, y = B.cy; d = `M${x},${A.b} L${x},${y - 12} Q${x},${y} ${x + 12},${y} L${B.l},${y}`; }
      p.setAttribute('d', d);
    });
  }
  function tick() { drawEdges(); if (performance.now() < until) requestAnimationFrame(tick); else ticking = false; }

  /* ---------- Điều hướng ---------- */
  function go(path, open = true) { if (path[path.length - 1] !== st.path[st.path.length - 1]) st.ui = {}; st.open = open; st.path = path; render(); }
  function up() { if (st.path.length > 1) go(st.path.slice(0, -1)); else if (st.open) go(['root'], false); }
  function openCust(id) { const p = st.path.filter(x => !x.startsWith('c:')); go([...p, 'c:' + id]); }
  const denied = n => toast(`Vai trò ${X.ROLES[st.role].name} không được xem ${n.label}`);
  function setRole(r) {
    st.role = r; st.ui = {};
    /* Đang ở màn hình mà vai trò mới không được xem thì lùi về cấp gần nhất còn quyền */
    let p = st.path;
    while (p.length > 1 && !p[p.length - 1].startsWith('c:') && getNode(p[p.length - 1]).lock) p = p.slice(0, -1);
    const back = p !== st.path; st.path = p;
    render(); toast(back ? `Vai trò ${X.ROLES[r].name} không xem được màn hình vừa rồi` : `Bạn đang là ${X.ROLES[r].who}${r === 'ql' ? '' : ', ' + X.ROLES[r].name}`);
  }

  ROOT.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (d.node) {
      const id = d.node, i = st.path.indexOf(id);
      if (id === 'root') return go(['root'], !(st.open && st.path.length === 1));
      if (i === st.path.length - 1) return;
      if (i > 0) return go(st.path.slice(0, i + 1));
      const n = getNode(id); return n.lock ? denied(n) : go([...st.path, id]);
    }
    if (d.go) { const n = getNode(d.go); return n.lock ? denied(n) : go(pathOf(d.go)); }
    if (d.cust) return openCust(d.cust);
    if (d.bd) return bld.click(d.bd, d.id, work);
    if (d.act) return run(d.act, d.id);
    if (d.role) return setRole(d.role);
    if (d.up !== undefined) return up();
    if (d.ui) { st.ui[d.ui] = d.v; return render(); }
    if (d.cfg) { const c = m.S.cfg; c[d.cfg] = Math.min(+d.hi, Math.max(+d.lo, Math.round((c[d.cfg] + +d.d) * 10) / 10)); return render(); }
  });
  ROOT.addEventListener('input', e => { if (e.target.dataset.bf && e.target.tagName !== 'SELECT') bld.input(e.target, work); });
  ROOT.addEventListener('change', e => {
    const d = e.target.dataset;
    if (d.bf) { if (e.target.tagName === 'SELECT') bld.input(e.target, work); return; }
    if (d.cost) return bld.cost(d.cost, e.target.value);
    if (d.ui === 'role') return setRole(e.target.value);
    if (d.ui) { st.ui[d.ui] = e.target.value; return render(); }
    if (d.cfgsw) { m.S.cfg[d.cfgsw] = e.target.checked; toast(e.target.checked ? 'Page / Telesale được tạo đơn online' : 'Đã tắt quyền tạo đơn online của Page / Telesale'); render(); }
  });
  document.addEventListener('keydown', e => { if (active() && e.key === 'Escape' && !dialog.open) up(); });

  /* Kéo thả thẻ trên bảng quy trình */
  let drag = null;
  ROOT.addEventListener('dragstart', e => { const c = e.target.closest('[data-drag]'); if (!c) return; drag = c.dataset.drag.split(':'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.dataset.drag); requestAnimationFrame(() => c.classList.add('drag')); });
  ROOT.addEventListener('dragover', e => { const c = drag && e.target.closest('.kcol'); ROOT.querySelectorAll('.kcol.over').forEach(x => { if (x !== c) x.classList.remove('over'); }); if (c) { e.preventDefault(); c.classList.add('over'); } });
  ROOT.addEventListener('drop', e => { const c = drag && e.target.closest('.kcol'); if (!c) return; e.preventDefault(); const [k, id] = drag; k === 'bcard' ? bld.drop(id, c.dataset.col) : act.drop(k, id, c.dataset.col); });
  ROOT.addEventListener('dragend', () => { drag = null; ROOT.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); });

  let rt;
  window.addEventListener('resize', () => { if (!active()) return; clearTimeout(rt); rt = setTimeout(render, 90); });
  window.HUBS = window.HUBS || {};
  window.HUBS[VER] = { render, isOpen: () => st.open };
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (active()) render(); });
}
