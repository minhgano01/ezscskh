/* Trung tâm CSKH bản V2 – bám theo chức năng EZS: thuật ngữ EZS, nhãn Có sẵn / Nâng cấp / Mới, kênh App Go Beauty,
   thêm nhánh Team CSKH và Marketing & ưu đãi. Điều hướng theo nhánh như V1.
   Mỗi nút là một phần tử cố định (theo id), chỉ đổi vị trí --x/--y nên chuyển động liền mạch. */
{
  const D = window.CSKH_V2;
  const VER = 'v2';
  const ROOT = document.querySelector(`.stage[data-ver="${VER}"]`);
  const $ = (s, el = ROOT) => el.querySelector(s);
  const active = () => document.body.dataset.ver === VER;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => String(n).split(' ').filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
  const num = v => String(v).replace('.', ',');
  const fill = (txt, vars) => esc(txt).replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? `<span class="var">${esc(vars[k])}</span>` : m);

  const P = {
    calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    wallet: 'M20 7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16V7M16 14h.01',
    chart: 'M3 3v18h18M7 16v-5M12 16V8M17 16v-9',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    check: 'M20 6L9 17l-5-5',
    msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    left: 'M19 12H5M12 19l-7-7 7-7',
    chevron: 'M9 18l6-6-6-6',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    package: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    bag: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
    inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.sparkle}"/></svg>`;
  const MODES = { auto: ['Tự động gửi', 'm-auto'], approve: ['Duyệt trước khi gửi', 'm-approve'], staff: ['Giao nhân viên gọi', 'm-staff'] };
  const CH = { app: 'App Go Beauty', zalo: 'Zalo', sms: 'SMS', call: 'Gọi điện' };
  const EZS = { 'co-san': ['Có sẵn EZS', 's-done'], 'nang-cap': ['Nâng cấp', 's-next'], moi: ['Mới', 's-wait'] };
  const chText = r => r.ch === 'app' ? 'App Go Beauty (miễn phí) → Zalo nếu khách chưa cài App' : CH[r.ch];

  const DEPTS = [
    { id: 'bang-lich', name: 'Bảng lịch & lễ tân', desc: 'Nhắc lịch, xác nhận lịch, đặt lịch online, khách không đến', groups: ['truoc'], feats: ['muc-can-xu-ly'], staff: 'Lễ tân Ngọc', i: 'calendar' },
    { id: 'the', name: 'Thẻ liệu trình & thẻ tiền', desc: 'Lịch dự kiến buổi tiếp, sắp hết buổi, thẻ bảo hành, thẻ tiền', groups: ['lieutrinh', 'hetgoi'], staff: 'KTV và Lễ tân', i: 'repeat' },
    { id: 'sau-dich-vu', name: 'Chăm sóc sau dịch vụ', desc: 'Hỏi thăm theo hồ sơ da, phát hiện sớm phản ứng', groups: ['sau'], feats: ['ho-so-da'], staff: 'KTV phụ trách từng khách', i: 'sparkle' },
    { id: 'team', name: 'Team CSKH', desc: 'Chia khách cho nhân viên, chiến dịch chăm sóc, lịch sử chăm sóc', team: true, staff: 'CSKH Thảo, CSKH Vy', i: 'users' },
    { id: 'giu-chan', name: 'Giữ chân khách', desc: 'Khách mới, lâu chưa quay lại, sinh nhật, lên cấp bậc', groups: ['moi', 'ngudong', 'dacbiet'], feats: ['canh-bao-som'], staff: 'Quản lý Diệp', i: 'heart' },
    { id: 'danh-gia', name: 'Đánh giá & khiếu nại', desc: 'Ký điện tử & đánh giá, xử lý khách chưa hài lòng', groups: ['danhgia'], feats: ['ky-dien-tu'], staff: 'Quản lý Diệp', i: 'alert' },
    { id: 'thu-ngan', name: 'Thu ngân & công nợ', desc: 'Công nợ, đặt cọc, nhắc mua lại sản phẩm', groups: ['mualai'], staff: 'Thu ngân', i: 'wallet' },
    { id: 'marketing', name: 'Marketing & ưu đãi', desc: 'Voucher, minigame, affiliate, tích điểm, tin nhắn App', feats: ['tin-app', 'voucher', 'minigame', 'affiliate', 'tich-diem'], staff: 'Quản lý Diệp', i: 'megaphone' },
    { id: 'bao-cao', name: 'Báo cáo', desc: 'Kết quả CSKH, cảnh báo sớm, tin gửi gần đây', i: 'chart', report: true }
  ];

  /* ---------- Dữ liệu theo phòng ban ---------- */
  const ruleByName = n => D.rules.find(r => r.name === n);
  const groupOfTask = t => (ruleByName(t.src) || { g: 'truoc' }).g;
  const groupOfAppr = a => (D.rules.find(r => r.id === a.rule) || { g: 'truoc' }).g;
  const inDept = (d, g) => !!d.groups && d.groups.includes(g);
  const deptTasks = d => D.tasks.filter(t => inDept(d, groupOfTask(t)));
  const deptAppr = d => D.approvals.filter(a => inDept(d, groupOfAppr(a)));
  const deptRules = d => D.rules.filter(r => inDept(d, r.g));
  const openTasks = d => deptTasks(d).filter(t => !t.res).length;
  const openAppr = d => deptAppr(d).filter(a => !a.res).length;
  const totalPending = () => D.tasks.filter(t => !t.res).length + D.approvals.filter(a => !a.res).length;

  /* ---------- Cây chức năng ---------- */
  function getNode(id) {
    if (id === 'root') return { id, label: 'Trung tâm CSKH', kids: () => DEPTS.map(d => 'd:' + d.id) };
    const p = id[0], key = id.slice(2);
    if (p === 'd') {
      const d = DEPTS.find(x => x.id === key);
      const n = { id, label: d.name, icon: d.i, dept: d };
      if (d.report) { n.kind = 'report'; n.sub = 'Kết quả và nhật ký'; return n; }
      if (d.href) { n.kind = 'link'; n.sub = 'Mở trang cài đặt'; return n; }
      if (d.team) {
        n.kind = 'dept';
        n.sub = `${D.unassigned ? `${D.unassigned} chưa chia · ` : ''}${D.campaigns.filter(c => c.st === 'Đang chạy').length} chiến dịch`;
        n.kids = () => ['x:assign', 'x:campaigns', 'x:history'];
        return n;
      }
      const c = openTasks(d) + openAppr(d), nr = deptRules(d).filter(r => r.on).length;
      n.kind = 'dept';
      n.badge = c;
      n.sub = d.groups ? `${c ? `${c} việc chờ` : 'Không có việc chờ'} · ${nr} kịch bản` : `${d.feats.length} chức năng EZS`;
      n.kids = () => {
        const k = [];
        if (d.groups) k.push('t:' + d.id);
        if (deptAppr(d).length) k.push('a:' + d.id);
        (d.feats || []).forEach(f => k.push('f:' + f));
        deptRules(d).forEach(r => k.push('r:' + r.id));
        return k;
      };
      return n;
    }
    if (p === 't') {
      const d = DEPTS.find(x => x.id === key), c = openTasks(d);
      return { id, kind: 'tasks', label: 'Việc cần xử lý', icon: 'phone', badge: c, sub: c ? `${c} việc chờ hôm nay` : 'Đã xong hết', dept: d };
    }
    if (p === 'a') {
      const d = DEPTS.find(x => x.id === key), c = openAppr(d);
      return { id, kind: 'appr', label: 'Tin chờ duyệt', icon: 'inbox', badge: c, sub: c ? `${c} tin cần bạn duyệt` : 'Đã duyệt hết', dept: d };
    }
    if (p === 'f') {
      const f = D.features[key];
      return { id, kind: 'feature', label: f.name, icon: f.i, sub: `${EZS[f.ezs][0]} · ${f.stats[0][0]} ${f.stats[0][1]}`, feat: f };
    }
    if (p === 'x') {
      if (key === 'assign') return { id, kind: 'assign', label: 'Chia khách cho nhân viên', icon: 'users', badge: D.unassigned ? 1 : 0, sub: D.unassigned ? `${D.unassigned} khách chưa có người phụ trách` : 'Đã chia hết' };
      if (key === 'campaigns') return { id, kind: 'campaigns', label: 'Chiến dịch chăm sóc', icon: 'megaphone', sub: `${D.campaigns.filter(c => c.st === 'Đang chạy').length} đang chạy · ${D.campaigns.length} chiến dịch` };
      return { id, kind: 'history', label: 'Lịch sử chăm sóc', icon: 'clock', sub: `${D.careLog.length} lượt gần đây` };
    }
    const r = D.rules.find(x => x.id === key);
    return { id, kind: 'rule', label: r.name, icon: r.icon, off: !r.on, sub: `${EZS[r.ezs || 'moi'][0]} · ${r.on ? MODES[r.mode][0] : 'Đang tắt'}`, rule: r };
  }

  const st = { open: false, path: ['root'] };
  const stage = ROOT, layer = $('.layer'), svg = $('.edges'), panel = $('.panel');
  const els = new Map([['root', $('.core')]]);
  let edges = [], edgeUntil = 0, mode = 'wide';

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Bố cục ---------- */
  function computeLayout() {
    const W = stage.clientWidth;
    const H = window.innerHeight;
    mode = (W < 1100 || H < 660) ? 'tree' : 'wide';
    const path = st.path, n = path.length, cur = getNode(path[n - 1]);
    const kids = st.open && cur.kids ? cur.kids() : null;
    const leaf = st.open && n > 1 && !kids;
    const L = { nodes: {}, edges: [], panel: null, W, H };
    const put = (id, o) => { L.nodes[id] = o; };

    if (!st.open) {
      put('root', { x: W / 2, y: H / 2, size: mode === 'tree' ? 176 : 210 });
      return L;
    }

    if (mode === 'wide') {
      if (n === 1) {
        put('root', { x: W / 2, y: H / 2, size: 156, small: true });
        const rx = Math.max(200, Math.min(W / 2 - 150, 440)), ry = Math.max(180, Math.min(H / 2 - 110, 290));
        kids.forEach((id, i) => {
          const a = (-90 + (i + (kids.length % 2 ? 0.5 : 0)) * 360 / kids.length) * Math.PI / 180;
          put(id, { x: W / 2 + rx * Math.cos(a), y: H / 2 + ry * Math.sin(a), w: 264, from: 'root', delay: 0.12 + i * 0.035 });
          L.edges.push(['root', id, 'line']);
        });
        return L;
      }
      const y = H / 2 + 20;
      let curX = leaf ? Math.min(W * 0.3, 440) : Math.max(W * 0.34, 420);
      const step = 170;
      let lastX = curX - 132 - 92;
      let first = lastX - (n - 2) * step;
      if (first < 90) { curX += 90 - first; lastX += 90 - first; first = 90; }
      path.slice(0, -1).forEach((id, i) => {
        put(id, id === 'root' ? { x: first + i * step, y, size: 64, mini: true } : { x: first + i * step, y, w: 264, mini: true });
        L.edges.push([id, path[i + 1], 'curve']);
      });
      put(cur.id, { x: curX, y, w: 264, cur: true });
      if (kids) {
        const k = kids.length, gap = Math.min(100, (H - 210) / Math.max(k - 1, 1));
        const baseX = Math.min(380, W - curX - 160);
        kids.forEach((id, j) => {
          const t = k > 1 ? (j - (k - 1) / 2) / ((k - 1) / 2) : 0;
          put(id, { x: curX + baseX - 46 * t * t, y: y + (j - (k - 1) / 2) * gap, w: 264, from: cur.id, delay: 0.18 + j * 0.04 });
          L.edges.push([cur.id, id, 'curve']);
        });
      } else if (leaf) {
        const left = curX + 132 + 56, top = 96;
        L.panel = { left, top, width: Math.min(820, W - left - 28), height: H - top - 28 };
        L.edges.push([cur.id, 'panel', 'curve']);
      }
      /* Canh giữa cả nhánh theo chiều ngang */
      const xs = Object.values(L.nodes).map(o => [o.x - (o.mini ? 80 : 132), o.x + (o.mini ? 80 : 132)]);
      const lo = Math.min(...xs.map(v => v[0])), hi = Math.max(...xs.map(v => v[1]), L.panel ? L.panel.left + L.panel.width : 0);
      const shift = Math.max(0, (W - lo - hi) / 2);
      if (shift > 4) {
        Object.values(L.nodes).forEach(o => { o.x += shift; });
        if (L.panel) L.panel.left += shift;
      }
      return L;
    }

    /* Màn hình hẹp: nhánh chạy dọc như cây thư mục */
    const pad = 16, top = $('.hub-top').offsetHeight + 20;
    if (n === 1) {
      put('root', { x: W / 2, y: top + 70, size: 140, small: true });
      const cols = W >= 520 ? 2 : 2, gap = 12, colW = (W - pad * 2 - gap) / cols, vert = colW < 230, h = vert ? 128 : 84;
      kids.forEach((id, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        put(id, { x: pad + colW / 2 + c * (colW + gap), y: top + 170 + h / 2 + r * (h + gap), w: colW, vert, from: 'root', delay: 0.1 + i * 0.035 });
        L.edges.push(['root', id, 'drop']);
      });
      L.bottom = top + 170 + Math.ceil(kids.length / cols) * (h + gap) + 24;
      return L;
    }
    let y = top + 10;
    path.slice(0, -1).forEach((id, i) => {
      put(id, id === 'root' ? { x: pad + 32, y: y + 32, size: 64, mini: true } : { x: pad + 32, y: y + 32, w: 264, mini: true });
      L.edges.push([id, path[i + 1], 'spine']);
      y += 64 + 22;
    });
    const cw = W - pad * 2;
    put(cur.id, { x: pad + cw / 2, y: y + 42, w: cw, cur: true });
    y += 84 + 20;
    if (kids) {
      kids.forEach((id, j) => {
        const kw = cw - 40;
        put(id, { x: pad + 40 + kw / 2, y: y + 42, w: kw, from: cur.id, delay: 0.15 + j * 0.04 });
        L.edges.push([cur.id, id, 'branch']);
        y += 84 + 12;
      });
      L.bottom = y + 80;
    } else if (leaf) {
      L.panel = { left: pad, top: y, width: cw };
      L.edges.push([cur.id, 'panel', 'spine']);
    }
    return L;
  }

  /* ---------- Vẽ nút ---------- */
  function nodeHTML(n) {
    return `<span class="dicon">${ic(n.icon)}</span><span class="tx"><b>${esc(n.label)}</b><span>${esc(n.sub || '')}</span></span>${n.badge ? `<em class="badge">${n.badge}</em>` : ''}<span class="mlabel">${esc(n.label)}</span>`;
  }
  function ensureEl(id) {
    let el = els.get(id);
    if (!el) {
      el = document.createElement('button');
      el.type = 'button';
      el.className = 'node cn';
      el.dataset.node = id;
      layer.appendChild(el);
      els.set(id, el);
    }
    return el;
  }
  const setXY = (el, x, y) => { el.style.setProperty('--x', Math.round(x) + 'px'); el.style.setProperty('--y', Math.round(y) + 'px'); };

  function render() {
    const L = computeLayout();
    stage.classList.toggle('open', st.open);
    stage.classList.toggle('tree', mode === 'tree');
    if (active()) document.body.classList.toggle('is-open', st.open);
    renderTop();

    const seen = new Set();
    for (const [id, p] of Object.entries(L.nodes)) {
      seen.add(id);
      const fresh = !els.has(id) || els.get(id).classList.contains('exit');
      const el = ensureEl(id);
      if (id === 'root') {
        el.style.setProperty('--size', p.size + 'px');
        el.classList.toggle('small', !!p.small);
        $('.core-sub').textContent = st.open ? `${totalPending()} việc cần xử lý` : 'Bấm để mở';
      } else {
        const n = getNode(id), html = nodeHTML(n);
        if (el._html !== html) { el.innerHTML = html; el._html = html; }
        el.classList.toggle('off', !!n.off);
        el.classList.toggle('vert', !!p.vert);
        el.style.setProperty('--w', Math.round(p.w) + 'px');
        el.setAttribute('aria-label', n.label + (n.sub ? '. ' + n.sub : ''));
      }
      el.classList.toggle('mini', !!p.mini);
      el.classList.toggle('cur', !!p.cur);
      el.classList.remove('exit');
      el.tabIndex = 0;
      if (fresh && p.from) {
        const f = L.nodes[p.from];
        el.classList.add('enter');
        el.style.setProperty('--d', '0s');
        setXY(el, f.x, f.y);
        void el.offsetWidth;
        el.classList.remove('enter');
        el.style.setProperty('--d', (p.delay || 0) + 's');
      } else {
        el.style.setProperty('--d', '0s');
      }
      setXY(el, p.x, p.y);
    }
    for (const [id, el] of els) {
      if (seen.has(id) || id === 'root' || el.classList.contains('exit')) continue;
      el.classList.add('exit');
      el.style.setProperty('--d', '0s');
      el.tabIndex = -1;
      setTimeout(() => { if (el.classList.contains('exit')) { el.remove(); els.delete(id); } }, 460);
    }

    if (L.panel) {
      const wasShown = panel.classList.contains('show');
      renderPanel(getNode(st.path[st.path.length - 1]));
      Object.assign(panel.style, { left: L.panel.left + 'px', top: L.panel.top + 'px', width: L.panel.width + 'px', maxHeight: L.panel.height ? L.panel.height + 'px' : 'none' });
      if (!wasShown) { panel.scrollTop = 0; void panel.offsetWidth; panel.classList.add('show'); }
      if (mode === 'tree') L.bottom = L.panel.top + panel.offsetHeight + 90;
    } else {
      panel.classList.remove('show');
    }
    stage.style.height = mode === 'tree' && L.bottom ? Math.max(L.bottom, window.innerHeight) + 'px' : '';

    edges = L.edges;
    syncEdges(L);
    edgeUntil = performance.now() + 1100;
    requestAnimationFrame(tick);
  }

  /* ---------- Đường nhánh: đọc vị trí thật của nút trong lúc chuyển động ---------- */
  const paths = new Map();
  function syncEdges(L) {
    if (!svg.querySelector('linearGradient')) {
      svg.innerHTML = `<defs><linearGradient id="eg-${VER}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1400" y2="900"><stop offset="0" stop-color="#1E6FF1"/><stop offset=".5" stop-color="#22B8E6"/><stop offset="1" stop-color="#14B0A0"/></linearGradient></defs>`;
      paths.clear();
    }
    const g = svg.querySelector('linearGradient');
    g.setAttribute('x2', L.W);
    g.setAttribute('y2', stage.offsetHeight || L.H);
    const keys = new Set(edges.map(e => e[0] + '>' + e[1]));
    for (const [k, p] of paths) if (!keys.has(k)) { p.remove(); paths.delete(k); }
    edges.forEach(e => {
      const k = e[0] + '>' + e[1];
      if (!paths.has(k)) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('pathLength', '1');
        p.setAttribute('class', 'grow');
        p.setAttribute('stroke', `url(#eg-${VER})`);
        svg.appendChild(p);
        paths.set(k, p);
      }
    });
  }
  function box(id) {
    const el = id === 'panel' ? panel : els.get(id);
    if (!el) return null;
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { l: r.left - s.left, t: r.top - s.top, r: r.right - s.left, b: r.bottom - s.top, cx: (r.left + r.right) / 2 - s.left, cy: (r.top + r.bottom) / 2 - s.top };
  }
  function drawEdges() {
    edges.forEach(([a, b, type]) => {
      const p = paths.get(a + '>' + b), A = box(a), B = box(b);
      if (!p || !A || !B) return;
      let d;
      if (type === 'line') d = `M${A.cx},${A.cy} L${B.cx},${B.cy}`;
      else if (type === 'curve') {
        const x2 = b === 'panel' ? B.l : B.cx, y2 = b === 'panel' ? Math.min(Math.max(A.cy, B.t + 40), B.b - 40) : B.cy, m = (A.cx + x2) / 2;
        d = `M${A.cx},${A.cy} C${m},${A.cy} ${m},${y2} ${x2},${y2}`;
      } else if (type === 'drop') {
        const m = (A.cy + B.cy) / 2;
        d = `M${A.cx},${A.cy} C${A.cx},${m} ${B.cx},${m} ${B.cx},${B.cy}`;
      } else if (type === 'spine') {
        const x = 16 + 32;
        d = `M${x},${A.cy} L${x},${b === 'panel' ? B.t : B.cy}`;
      } else {
        const x = 16 + 32, y = B.cy;
        d = `M${x},${A.b - 4} L${x},${y - 14} Q${x},${y} ${x + 14},${y} L${B.l},${y}`;
      }
      p.setAttribute('d', d);
    });
  }
  function tick() {
    drawEdges();
    if (performance.now() < edgeUntil) requestAnimationFrame(tick);
  }

  /* ---------- Thanh trên cùng ---------- */
  function renderTop() {
    const top = $('.hub-top');
    const right = `<div class="ht-r">${st.path.length > 1 ? `<button class="btn ghost sm" data-up type="button">${ic('left')}Quay lại</button>` : ''}<button class="btn ghost sm" type="button" data-ql="tong-quan">Bảng quản lý chi tiết</button><button class="btn ghost sm" type="button" data-ql="cai-dat">${ic('sliders')}Cài đặt</button></div>`;
    const legend = `<span class="legend">${Object.values(EZS).map(e => `<span class="pill ${e[1]}">${e[0]}</span>`).join('')}</span>`;
    if (st.path.length === 1) {
      const sent = D.schedule.filter(s => s.st === 'done').reduce((a, s) => a + s.n, 0);
      top.innerHTML = `<div><b>Thứ Tư, 02/12/2026</b><span class="sum">${sent} tin đã tự gửi · ${D.tasks.filter(t => !t.res).length} việc cần gọi · ${D.approvals.filter(a => !a.res).length} tin chờ duyệt · Tin gửi qua App Go Beauty trước</span></div>${right}`;
      return;
    }
    const parts = st.path.map((id, i) => {
      const n = getNode(id);
      return i === st.path.length - 1 ? `<span class="now">${esc(n.label)}</span>` : `<button type="button" data-crumb="${i}">${esc(n.label)}</button><span class="sep">›</span>`;
    }).join('');
    top.innerHTML = `<nav class="crumbs" aria-label="Đường dẫn">${parts}</nav>${st.path.length > 1 ? legend : ''}${right}`;
  }

  /* ---------- Bảng chi tiết ---------- */
  function taskHTML(t) {
    return `<div class="stask ${t.pri} ${t.res ? 'done' : ''}">
      <div class="t-who"><span class="av">${initials(t.name)}</span><div><h3>${esc(t.name)} ${t.pri === 'khan' ? '<span class="pill khan">Khẩn</span>' : t.pri === 'cao' ? '<span class="pill s-wait">Ưu tiên</span>' : ''}</h3><p>${esc(t.phone)} · ${esc(t.info)}</p></div></div>
      <p class="t-why"><b>Lý do:</b> ${esc(t.tag)}<span class="src">Giao cho ${esc(t.staff)} · từ kịch bản "${esc(t.src)}"</span></p>
      ${t.res
        ? `<div class="sbtns"><span class="pill s-done">${ic('check')}${esc(t.res)}</span><button class="btn link" data-undo="${t.id}" type="button">Hoàn tác</button></div>`
        : `<div class="t-hint">${ic('msg')}<span><b>Gợi ý nói:</b> ${esc(t.hint)}</span></div>
           <div class="sbtns"><button class="btn teal sm" data-done="${t.id}" data-r="Đã xử lý xong" type="button">${ic('check')}Đã xử lý xong</button><button class="btn ghost sm" data-done="${t.id}" data-r="Không nghe máy" type="button">Không nghe máy</button><button class="btn ghost sm" data-done="${t.id}" data-r="Hẹn gọi lại" type="button">Gọi lại sau</button></div>`}
    </div>`;
  }
  function apprHTML(a) {
    const r = D.rules.find(x => x.id === a.rule);
    return `<div class="sappr ${a.res ? 'done' : ''}">
      <div class="t-who"><span class="av">${initials(a.cust)}</span><div><h3>${esc(a.cust)}</h3><p>${esc(a.why)} · ${esc(r.name)}</p></div></div>
      <div class="bub">${fill(r.msg, { ...D.samples[0].vars, ...a.vars })}</div>
      <div class="sbtns">${a.res
        ? `<span class="pill ${a.res === 'ok' ? 's-done' : ''}">${a.res === 'ok' ? 'Đã duyệt · gửi lúc 14:00' : 'Đã bỏ qua'}</span><button class="btn link" data-aundo="${a.id}" type="button">Hoàn tác</button>`
        : `<button class="btn teal sm" data-aok="${a.id}" type="button">${ic('check')}Duyệt gửi</button><button class="btn ghost sm" data-askip="${a.id}" type="button">Bỏ qua</button>`}</div>
    </div>`;
  }
  const head = (icon, title, sub, extra = '') => `<div class="pn-head"><span class="dicon">${ic(icon)}</span><div class="tx"><h2>${esc(title)}</h2><p>${sub}</p></div>${extra}</div>`;

  function renderPanel(n) {
    let html = '';
    if (n.kind === 'tasks') {
      const order = t => (t.res ? 10 : 0) + ({ khan: 0, cao: 1 }[t.pri] ?? 2);
      const list = [...deptTasks(n.dept)].sort((a, b) => order(a) - order(b));
      html = head('phone', 'Việc cần xử lý hôm nay', `${esc(n.dept.name)} · Phụ trách: ${esc(n.dept.staff)}`) +
        `<div class="pn-body">${list.map(taskHTML).join('') || '<div class="empty">Không có việc nào. Hệ thống đang tự chăm sóc khách.</div>'}</div>`;
    } else if (n.kind === 'appr') {
      html = head('inbox', 'Tin chờ duyệt', `${esc(n.dept.name)} · Tin có ưu đãi hoặc công nợ chỉ gửi khi được duyệt`) +
        `<div class="pn-body">${deptAppr(n.dept).map(apprHTML).join('')}</div>`;
    } else if (n.kind === 'rule') {
      const r = n.rule;
      const when = r.when.map((x, i) => typeof x === 'string' ? `<span>${esc(x)}</span>`
        : x.type === 'time' ? `<b class="pv">${esc(x.v)}</b>`
        : `<span class="stepper"><button type="button" data-step="-1" data-pi="${i}" aria-label="Giảm">−</button><output>${num(x.v)}</output><span class="u">${esc(x.u)}</span><button type="button" data-step="1" data-pi="${i}" aria-label="Tăng">+</button></span>`).join(' ');
      const tag = EZS[r.ezs || 'moi'];
      html = head(r.icon, r.name, `<span class="pill ${tag[1]}">${tag[0]}</span> ${r.on ? esc(r.stat || 'Đang chạy') : 'Đang tắt, không gửi cho ai'}`,
        `<label class="swl"><span>${r.on ? 'Đang bật' : 'Đang tắt'}</span><input type="checkbox" class="sw" data-toggle="${r.id}" ${r.on ? 'checked' : ''} aria-label="Bật hoặc tắt kịch bản"></label>`) +
        `<div class="pn-body">
          ${r.note ? `<div class="tip">${ic('sparkle')}<span>${esc(r.note)}</span></div>` : ''}
          <div class="pn-sec"><h3>Khi nào chạy</h3><p class="pn-when">${when}</p></div>
          ${r.conds.length ? `<div class="pn-sec"><h3>Áp dụng cho khách</h3><div class="pn-row">${r.conds.map(c => `<span class="pill s-next">${esc(c.join(' '))}</span>`).join('')}</div></div>` : ''}
          <div class="pn-sec"><h3>Hệ thống sẽ làm</h3><div class="pn-row"><span class="pill ${MODES[r.mode][1]}">${MODES[r.mode][0]}</span><span class="pill">${esc(chText(r))}</span></div><p style="margin-top:8px">${esc(r.act)}</p></div>
          ${r.uses ? `<div class="pn-sec"><h3>Dùng dữ liệu và chức năng EZS</h3><div class="pn-row">${r.uses.map(u => `<span class="pill">${esc(u)}</span>`).join('')}</div></div>` : ''}
          <div class="pn-sec"><h3>${r.mode === 'staff' ? 'Gợi ý lời nói cho nhân viên' : 'Tin nhắn mẫu (khách: Nguyễn Thị Lan)'}</h3>
            <div class="bub">${fill(r.msg, D.samples[0].vars)}${r.btn.length && r.mode !== 'staff' ? `<div class="bub-btns">${r.btn.map(b => `<span>${esc(b)}</span>`).join('')}</div>` : ''}</div></div>
          <button class="btn link" type="button" data-ql="kich-ban">Chỉnh sửa đầy đủ trong Bảng quản lý ${ic('chevron')}</button>
        </div>`;
    } else if (n.kind === 'report') {
      const sent = D.schedule.filter(s => s.st === 'done').reduce((a, s) => a + s.n, 0);
      html = head('chart', 'Báo cáo CSKH', `${D.kpi.back} khách quay lại nhờ CSKH · ${D.kpi.money}đ trong 30 ngày · ${sent} tin đã gửi hôm nay`) +
        `<div class="pn-body"><div class="pn-sec"><h3>Báo cáo cảnh báo sớm (EZS) → đã chuyển thành việc CSKH</h3>${D.earlyWarn.map(w => `<div class="log-row warnrow">${ic('alert')}<span>${esc(w[0])}</span><span class="pill s-next">${esc(w[1])}</span></div>`).join('')}</div>
        <div class="pn-sec"><h3>So với trước khi bật CSKH tự động</h3>${D.results.map(x => `<div class="res" style="margin-bottom:14px"><h3 style="color:var(--ink)">${esc(x.l)}</h3>
          <div class="bar-row"><span>Trước</span><span class="bar"><i style="width:${x.b}%"></i></span><b>${x.b}%</b></div>
          <div class="bar-row"><span>Hiện tại</span><span class="bar after"><i style="width:${x.a}%"></i></span><b>${x.a}%</b></div>
          <p class="res-ch">${x.a < x.b ? 'Giảm' : 'Tăng'} ${Math.abs(x.a - x.b)} điểm %</p></div>`).join('')}</div>
        <div class="pn-sec"><h3>Tin gửi gần đây</h3>${D.logs.map(l => { const r = D.rules.find(x => x.id === l.rule), S = D.logStatus[l.s];
          return `<div class="log-row"><b class="nw">${esc(l.t.replace('Hôm qua ', ''))}</b><span>${esc(l.c)}<small>${esc(r ? r.name : '')}${l.rep ? ` · “${esc(l.rep)}”` : ''}</small></span><span class="pill ${S[1]}">${S[0]}</span></div>`; }).join('')}</div>
        <button class="btn link" type="button" data-ql="nhat-ky">Xem toàn bộ nhật ký ${ic('chevron')}</button></div>`;
    } else if (n.kind === 'feature') {
      const f = n.feat, tag = EZS[f.ezs];
      html = head(f.i, f.name, `<span class="pill ${tag[1]}">${tag[0]}</span> Trong EZS: ${esc(f.path)}`) +
        `<div class="pn-body"><div class="fstats">${f.stats.map(s => `<div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>
          <div class="pn-sec"><h3>Kết nối với CSKH tự động</h3><p>${esc(f.desc)}</p></div>
          <p class="note">Số liệu mẫu để minh họa.</p></div>`;
    } else if (n.kind === 'assign') {
      const max = Math.max(...D.careStaff.map(s => s.total));
      html = head('users', 'Chia khách cho nhân viên', 'Mỗi khách có một người phụ trách chăm sóc, theo chức năng CSKH của EZS') +
        `<div class="pn-body">
          ${D.unassigned ? `<div class="tip">${ic('alert')}<span><b>${D.unassigned} khách</b> chưa có người phụ trách (khách mới từ đặt lịch online và Affiliate).</span></div>
            <div class="pn-row"><button class="btn teal sm" data-assign type="button">${ic('users')}Chia đều cho team CSKH</button></div>` : `<div class="tip ok">${ic('check')}<span>Tất cả khách đã có người phụ trách.</span></div>`}
          <div class="pn-sec"><h3>Khách đang phụ trách</h3>${D.careStaff.map(s => `<div class="staffrow"><span class="av">${initials(s.n)}</span><div class="tx"><b>${esc(s.n)}</b><span class="bar"><i style="width:${s.total / max * 100}%"></i></span></div><span class="nums"><b>${s.total}</b> khách<br><small>Hôm nay ${s.done}/${s.today} việc</small></span></div>`).join('')}</div></div>`;
    } else if (n.kind === 'campaigns') {
      html = head('megaphone', 'Chiến dịch chăm sóc', 'Lọc khách theo tiêu chí, giao cho người phụ trách, theo dõi kết quả') +
        `<div class="pn-body"><div class="pn-row"><button class="btn primary sm" data-newcamp type="button">+ Tạo chiến dịch</button></div>
          ${D.campaigns.map(c => `<div class="camp"><div class="camp-h"><b>${esc(c.name)}</b><span class="pill ${c.st === 'Đang chạy' ? 's-done' : c.st === 'Đã xong' ? '' : 's-wait'}">${esc(c.st)}</span></div>
            <div class="pn-row">${c.crit.map(x => `<span class="pill s-next">${esc(x)}</span>`).join('')}</div>
            <div class="camp-prog"><span class="bar"><i style="width:${c.total ? c.done / c.total * 100 : 0}%"></i></span><span>Đã chăm sóc <b>${c.done}/${c.total}</b> · <b>${c.win}</b> ${esc(c.winL)} · ${esc(c.owner)}</span></div>
            ${c.st !== 'Đã xong' ? `<div class="pn-row"><button class="btn ghost sm" data-camp="${c.id}" type="button">${c.st === 'Đang chạy' ? 'Tạm dừng' : 'Bắt đầu'}</button></div>` : ''}</div>`).join('')}</div>`;
    } else if (n.kind === 'history') {
      html = head('clock', 'Lịch sử chăm sóc', 'Mỗi lần gọi, nhắn, gặp khách đều được ghi lại theo từng khách') +
        `<div class="pn-body">${D.careLog.map(l => `<div class="log-row"><b class="nw">${esc(l.t)}</b><span><b>${esc(l.c)}</b> · ${esc(l.how)} · ${esc(l.s)}<small>${esc(l.res)}${l.note ? ` · ${esc(l.note)}` : ''}</small></span><span class="pill ${l.res === 'Không phản hồi' ? 's-wait' : 's-done'}">${l.res === 'Không phản hồi' ? 'Chăm sóc lại' : 'Có kết quả'}</span></div>`).join('')}</div>`;
    }
    if (panel._html !== html) { panel.innerHTML = html; panel._html = html; }
  }

  /* ---------- Điều hướng ---------- */
  function go(path, open = true) {
    st.open = open;
    st.path = path;
    render();
  }
  function up() {
    if (st.path.length > 1) go(st.path.slice(0, -1));
    else if (st.open) go(['root'], false);
  }

  document.addEventListener('click', e => {
    if (!active()) return;
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.ql) { window.openManager(d.ql); return; }
    if (d.node) {
      const id = d.node, idx = st.path.indexOf(id);
      if (id === 'root') { if (!st.open) go(['root']); else if (st.path.length > 1) go(['root']); else go(['root'], false); return; }
      if (idx === st.path.length - 1) return;
      if (idx >= 0) { go(st.path.slice(0, idx + 1)); return; }
      const n = getNode(id);
      if (n.kind === 'link') { window.openManager(n.dept.href); return; }
      go([...st.path, id]);
      return;
    }
    if (d.crumb) { go(st.path.slice(0, +d.crumb + 1)); return; }
    if (d.up !== undefined) { up(); return; }
    if (d.done) {
      const k = D.tasks.find(x => x.id === d.done);
      k.res = d.r;
      toast(d.r === 'Đã xử lý xong' ? `Đã ghi nhận: ${k.name}` : `Đã ghi nhận "${d.r}". Hệ thống sẽ nhắc gọi lại sau 2 giờ`);
      render();
      return;
    }
    if (d.undo) { D.tasks.find(x => x.id === d.undo).res = null; render(); return; }
    const A = id => D.approvals.find(x => x.id === id);
    if (d.aok) { A(d.aok).res = 'ok'; toast(`Đã duyệt tin gửi ${A(d.aok).cust}`); render(); return; }
    if (d.askip) { A(d.askip).res = 'skip'; toast('Đã bỏ qua tin này'); render(); return; }
    if (d.aundo) { A(d.aundo).res = null; render(); return; }
    if (d.assign !== undefined) {
      const n = D.unassigned, team = D.careStaff.slice(0, 2), each = Math.floor(n / team.length);
      team.forEach((s, i) => { s.total += i ? n - each : each; });
      D.unassigned = 0;
      toast(`Đã chia ${n} khách cho ${team.map(s => s.n).join(' và ')}`);
      render();
      return;
    }
    if (d.newcamp !== undefined) { toast('Bản mẫu: chọn tiêu chí lọc khách như "còn buổi", "lâu chưa đến", "sinh nhật" để tạo chiến dịch'); return; }
    if (d.camp) {
      const c = D.campaigns.find(x => x.id === d.camp);
      c.st = c.st === 'Đang chạy' ? 'Tạm dừng' : 'Đang chạy';
      toast(`${c.st === 'Đang chạy' ? 'Đã bắt đầu' : 'Đã tạm dừng'} chiến dịch "${c.name}"`);
      render();
      return;
    }
    if (d.step) {
      const r = getNode(st.path[st.path.length - 1]).rule, p = r.when[+d.pi], s = p.step || 1;
      p.v = Math.min(p.max, Math.max(p.min, Math.round((p.v + (+d.step) * s) * 10) / 10));
      render();
    }
  });
  document.addEventListener('change', e => {
    if (!active()) return;
    const t = e.target;
    if (!t.dataset.toggle) return;
    const r = D.rules.find(x => x.id === t.dataset.toggle);
    r.on = t.checked;
    toast(`${r.on ? 'Đã bật' : 'Đã tắt'} kịch bản "${r.name}"`);
    render();
  });
  document.addEventListener('keydown', e => { if (active() && e.key === 'Escape') up(); });
  let rt;
  window.addEventListener('resize', () => { if (!active()) return; clearTimeout(rt); rt = setTimeout(render, 90); });
  window.HUBS = window.HUBS || {};
  window.HUBS[VER] = { render, isOpen: () => st.open };

  render();
}
