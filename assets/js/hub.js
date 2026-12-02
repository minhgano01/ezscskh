/* Trung tâm CSKH – một nút ở giữa, bấm để mở các phòng ban. Dùng dữ liệu mẫu trong data.js. */
{
  const D = window.CSKH_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = n => String(n).split(' ').filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
  const num = v => String(v).replace('.', ',');
  const sentence = r => r.when.map(x => typeof x === 'string' ? esc(x) : `<b class="pv">${esc(x.type === 'time' ? x.v : `${num(x.v)} ${x.u}`)}</b>`).join(' ');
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
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.sparkle}"/></svg>`;
  const MODES = { auto: ['Tự động gửi', 'm-auto'], approve: ['Duyệt trước khi gửi', 'm-approve'], staff: ['Giao nhân viên', 'm-staff'] };
  const CH = { zalo: 'Zalo', sms: 'SMS', call: 'Gọi điện' };

  const DEPTS = [
    { id: 'lich-hen', name: 'Lễ tân & lịch hẹn', desc: 'Nhắc lịch, xác nhận lịch, giảm khách bỏ hẹn', groups: ['truoc'], staff: 'Lễ tân Ngọc', i: 'calendar' },
    { id: 'sau-dich-vu', name: 'Chăm sóc sau dịch vụ', desc: 'Hỏi thăm sau buổi làm, phát hiện sớm phản ứng', groups: ['sau'], staff: 'KTV phụ trách từng khách', i: 'sparkle' },
    { id: 'lieu-trinh', name: 'Liệu trình & gói', desc: 'Nhắc buổi tiếp theo, gói sắp hết, gia hạn', groups: ['lieutrinh', 'hetgoi'], staff: 'KTV và Lễ tân', i: 'repeat' },
    { id: 'giu-chan', name: 'Giữ chân khách', desc: 'Khách mới, khách lâu chưa quay lại, sinh nhật', groups: ['moi', 'ngudong', 'dacbiet'], staff: 'Quản lý Diệp', i: 'heart' },
    { id: 'khieu-nai', name: 'Phản hồi & khiếu nại', desc: 'Đánh giá sau dịch vụ, xử lý khách chưa hài lòng', groups: ['danhgia'], staff: 'Quản lý Diệp', i: 'alert' },
    { id: 'thu-ngan', name: 'Thu ngân & bán hàng', desc: 'Công nợ, đặt cọc, nhắc mua lại sản phẩm', groups: ['mualai'], staff: 'Thu ngân', i: 'wallet' },
    { id: 'bao-cao', name: 'Báo cáo', desc: 'Kết quả CSKH và nhật ký gửi tin', i: 'chart', report: true },
    { id: 'cai-dat', name: 'Cài đặt chung', desc: 'Xưng hô, giờ gửi tin, giới hạn', i: 'sliders', href: 'quan-ly.html#cai-dat' }
  ];
  const st = { open: false, dept: null };
  const stage = $('#stage');

  /* ---------- Dữ liệu theo phòng ban ---------- */
  const ruleByName = n => D.rules.find(r => r.name === n);
  const groupOfTask = t => (ruleByName(t.src) || { g: 'truoc' }).g;
  const groupOfAppr = a => (D.rules.find(r => r.id === a.rule) || { g: 'truoc' }).g;
  const inDept = (d, g) => !!d.groups && d.groups.includes(g);
  const deptTasks = d => D.tasks.filter(t => inDept(d, groupOfTask(t)));
  const deptAppr = d => D.approvals.filter(a => inDept(d, groupOfAppr(a)));
  const deptRules = d => D.rules.filter(r => inDept(d, r.g));
  const pending = d => deptTasks(d).filter(t => !t.res).length + deptAppr(d).filter(a => !a.res).length;
  const totalPending = () => D.tasks.filter(t => !t.res).length + D.approvals.filter(a => !a.res).length;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Vòng phòng ban ---------- */
  function deptSub(d) {
    if (d.report) return 'Kết quả và nhật ký';
    if (d.href) return 'Mở trang cài đặt';
    const n = pending(d), on = deptRules(d).filter(r => r.on).length;
    return `${n ? `${n} việc chờ` : 'Không có việc chờ'} · ${on} kịch bản`;
  }
  function renderOrbit() {
    $('#orbit').innerHTML = DEPTS.map((d, i) => {
      const n = d.groups ? pending(d) : 0;
      return `<button class="dept" data-dept="${d.id}" type="button" style="--d:${(i * 0.05).toFixed(2)}s" tabindex="${st.open ? 0 : -1}">
        <span class="dicon">${ic(d.i)}</span><span class="tx"><b>${esc(d.name)}</b><span>${esc(deptSub(d))}</span></span>${n ? `<em class="badge">${n}</em>` : ''}</button>`;
    }).join('');
    const total = totalPending();
    $('#coreSub').textContent = st.open ? (total ? `${total} việc cần xử lý` : 'Bấm để thu gọn') : 'Bấm để mở';
    const sent = D.schedule.filter(s => s.st === 'done').reduce((a, s) => a + s.n, 0);
    $('#todayLine').textContent = `${sent} tin đã tự gửi · ${D.tasks.filter(t => !t.res).length} việc cần gọi · ${D.approvals.filter(a => !a.res).length} tin chờ duyệt`;
    layout();
  }

  function layout() {
    const grid = window.innerWidth < 760 || window.innerHeight < 640;
    stage.classList.toggle('grid', grid);
    const svg = $('#links');
    if (grid) { svg.innerHTML = ''; return; }
    const W = stage.clientWidth, H = stage.clientHeight;
    const rx = Math.max(180, Math.min(W / 2 - 144, 420));
    const ry = Math.max(170, Math.min(H / 2 - 96, 290));
    const items = [...document.querySelectorAll('.dept')];
    const cx = W / 2, cy = H / 2;
    let lines = '';
    items.forEach((el, i) => {
      const a = (-90 + i * 360 / items.length) * Math.PI / 180;
      const x = Math.round(rx * Math.cos(a)), y = Math.round(ry * Math.sin(a));
      el.style.setProperty('--x', x + 'px');
      el.style.setProperty('--y', y + 'px');
      lines += `<line x1="${cx}" y1="${cy}" x2="${cx + x}" y2="${cy + y}" pathLength="1"/>`;
    });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="${H}"><stop offset="0" stop-color="#1E6FF1"/><stop offset=".5" stop-color="#22B8E6"/><stop offset="1" stop-color="#14B0A0"/></linearGradient></defs>${lines}`;
  }

  function setOpen(v) {
    st.open = v;
    stage.classList.toggle('open', v);
    document.body.classList.toggle('is-open', v);
    $('#core').setAttribute('aria-expanded', String(v));
    renderOrbit();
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
    const vars = { ...D.samples[0].vars, ...a.vars };
    return `<div class="sappr ${a.res ? 'done' : ''}">
      <div class="t-who"><span class="av">${initials(a.cust)}</span><div><h3>${esc(a.cust)} <span class="pill s-wait">Tin chờ duyệt</span></h3><p>${esc(a.why)} · ${esc(r.name)}</p></div></div>
      <div class="bub">${fill(r.msg, vars)}</div>
      <div class="sbtns">${a.res
        ? `<span class="pill ${a.res === 'ok' ? 's-done' : ''}">${a.res === 'ok' ? 'Đã duyệt · gửi lúc 14:00' : 'Đã bỏ qua'}</span><button class="btn link" data-aundo="${a.id}" type="button">Hoàn tác</button>`
        : `<button class="btn teal sm" data-aok="${a.id}" type="button">${ic('check')}Duyệt gửi</button><button class="btn ghost sm" data-askip="${a.id}" type="button">Bỏ qua</button>`}</div>
    </div>`;
  }
  function ruleHTML(r) {
    return `<div class="srule ${r.on ? '' : 'off'}"><span class="ricon">${ic(r.icon)}</span>
      <div class="tx"><b>${esc(r.name)}</b><p>${sentence(r)}</p><span class="pill ${MODES[r.mode][1]}">${MODES[r.mode][0]}</span><span class="pill">${CH[r.ch]}</span>
        <p>${esc(r.on ? (r.stat || 'Chưa có số liệu') : 'Đang tắt')}</p></div>
      <input type="checkbox" class="sw" data-toggle="${r.id}" ${r.on ? 'checked' : ''} aria-label="Bật hoặc tắt ${esc(r.name)}"></div>`;
  }

  function headHTML(d, kpis) {
    return `<div class="sh-head">
      <div class="sh-bar"><button class="btn ghost sm" data-back type="button">${ic('left')}Trung tâm CSKH</button>
        <div class="sh-chips">${DEPTS.filter(x => !x.href).map(x => `<button class="chip ${x.id === d.id ? 'on' : ''}" data-dept="${x.id}" type="button">${esc(x.name)}</button>`).join('')}</div></div>
      <div class="sh-title"><span class="dicon lg">${ic(d.i)}</span><div><h1>${esc(d.name)}</h1><p class="sub">${esc(d.desc)}${d.staff ? ` · Phụ trách: <b>${esc(d.staff)}</b>` : ''}</p></div></div>
      <div class="sh-kpis">${kpis.map(k => `<div><b class="${k[2] || ''}">${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div></div>`;
  }

  function renderSheet() {
    const d = DEPTS.find(x => x.id === st.dept);
    const sh = $('#sheet');
    if (d.report) {
      const sent = D.schedule.filter(s => s.st === 'done').reduce((a, s) => a + s.n, 0);
      sh.innerHTML = headHTML(d, [[D.kpi.back, 'Khách quay lại nhờ CSKH (30 ngày)'], [D.kpi.money + 'đ', 'Doanh thu từ khách quay lại'], [sent, 'Tin đã tự gửi hôm nay']]) +
        `<div class="sh-body"><div class="sh-col"><h2>So với trước khi bật CSKH tự động</h2><div class="card">${D.results.map(x => `<div class="res" style="margin-bottom:18px"><h3>${esc(x.l)}</h3>
          <div class="bar-row"><span>Trước</span><span class="bar"><i style="width:${x.b}%"></i></span><b>${x.b}%</b></div>
          <div class="bar-row"><span>Hiện tại</span><span class="bar after"><i style="width:${x.a}%"></i></span><b>${x.a}%</b></div>
          <p class="res-ch">${x.a < x.b ? 'Giảm' : 'Tăng'} ${Math.abs(x.a - x.b)} điểm %</p></div>`).join('')}</div></div>
        <div class="sh-col"><h2>Tin gửi gần đây</h2><div class="card">${D.logs.map(l => { const r = D.rules.find(x => x.id === l.rule); const S = D.logStatus[l.s];
          return `<div class="log-row"><b class="nw">${esc(l.t.replace('Hôm qua ', ''))}</b><span>${esc(l.c)}<small>${esc(r ? r.name : '')}${l.rep ? ` · “${esc(l.rep)}”` : ''}</small></span><span class="pill ${S[1]}">${S[0]}</span></div>`; }).join('')}</div>
          <a class="btn link" href="quan-ly.html#nhat-ky">Xem toàn bộ nhật ký ${ic('chevron')}</a></div></div>`;
      return;
    }
    const tasks = deptTasks(d), appr = deptAppr(d), rules = deptRules(d);
    const tl = tasks.filter(t => !t.res).length, al = appr.filter(a => !a.res).length;
    const urgent = tasks.some(t => !t.res && t.pri === 'khan');
    const order = t => (t.res ? 10 : 0) + ({ khan: 0, cao: 1 }[t.pri] ?? 2);
    sh.innerHTML = headHTML(d, [[tl, 'Việc cần xử lý', urgent ? 'warn' : ''], [al, 'Tin chờ duyệt'], [`${rules.filter(r => r.on).length}/${rules.length}`, 'Kịch bản đang bật']]) +
      `<div class="sh-body">
        <div class="sh-col"><h2>Cần xử lý hôm nay</h2>
          ${[...tasks].sort((a, b) => order(a) - order(b)).map(taskHTML).join('')}${appr.map(apprHTML).join('')}
          ${!tasks.length && !appr.length ? '<div class="empty">Không có việc nào. Hệ thống đang tự chăm sóc khách của phòng ban này.</div>' : ''}</div>
        <div class="sh-col"><h2>Kịch bản tự động</h2>${rules.map(ruleHTML).join('')}
          <a class="btn link" href="quan-ly.html#kich-ban">Chỉnh sửa chi tiết trong Bảng quản lý ${ic('chevron')}</a></div>
      </div>`;
  }

  function openDept(id) {
    const d = DEPTS.find(x => x.id === id);
    if (!d) return;
    if (d.href) { location.href = d.href; return; }
    if (!st.open) setOpen(true);
    st.dept = id;
    renderSheet();
    const sh = $('#sheet');
    if (sh.hidden) { sh.hidden = false; $('#sheetBg').hidden = false; }
    sh.scrollTop = 0;
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  }
  function closeSheet() {
    st.dept = null;
    $('#sheet').hidden = true;
    $('#sheetBg').hidden = true;
    history.replaceState(null, '', location.pathname + location.search);
    renderOrbit();
  }
  const refresh = () => { renderOrbit(); if (st.dept) renderSheet(); };

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    if (e.target.id === 'sheetBg') { closeSheet(); return; }
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (t.id === 'core') { setOpen(!st.open); return; }
    if (d.dept) { openDept(d.dept); return; }
    if (d.back !== undefined) { closeSheet(); return; }
    if (d.done) {
      const k = D.tasks.find(x => x.id === d.done);
      k.res = d.r;
      toast(d.r === 'Đã xử lý xong' ? `Đã ghi nhận: ${k.name}` : `Đã ghi nhận "${d.r}". Hệ thống sẽ nhắc gọi lại sau 2 giờ`);
      refresh();
      return;
    }
    if (d.undo) { D.tasks.find(x => x.id === d.undo).res = null; refresh(); return; }
    const A = id => D.approvals.find(x => x.id === id);
    if (d.aok) { A(d.aok).res = 'ok'; toast(`Đã duyệt tin gửi ${A(d.aok).cust}`); refresh(); return; }
    if (d.askip) { A(d.askip).res = 'skip'; toast('Đã bỏ qua tin này'); refresh(); return; }
    if (d.aundo) { A(d.aundo).res = null; refresh(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (!t.dataset.toggle) return;
    const r = D.rules.find(x => x.id === t.dataset.toggle);
    r.on = t.checked;
    toast(`${r.on ? 'Đã bật' : 'Đã tắt'} kịch bản "${r.name}"`);
    refresh();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (st.dept) closeSheet(); else if (st.open) setOpen(false);
  });
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 80); });

  renderOrbit();
  const start = location.hash.slice(1);
  if (DEPTS.some(d => d.id === start && !d.href)) { setOpen(true); openDept(start); }
}
