/* Giao diện CSKH tự động – logic tương tác (không phụ thuộc thư viện). */
{
  const D = window.CSKH_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    checksq: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    check: 'M20 6L9 17l-5-5',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    package: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    bag: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    wallet: 'M20 7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16V7M16 14h.01',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    chevron: 'M9 18l6-6-6-6',
    x: 'M18 6L6 18M6 6l12 12',
    plus: 'M12 5v14M5 12h14'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.sparkle}"/></svg>`;

  const MODES = {
    auto: { l: 'Tự động gửi', c: 'm-auto', d: 'Gửi ngay khi đến giờ, không cần ai bấm' },
    approve: { l: 'Duyệt trước khi gửi', c: 'm-approve', d: 'Tin vào mục Tin chờ duyệt, bạn bấm duyệt mới gửi' },
    staff: { l: 'Giao nhân viên gọi', c: 'm-staff', d: 'Tạo việc trong mục Việc hôm nay, kèm gợi ý lời nói' }
  };
  const CH = { zalo: 'Zalo', sms: 'SMS', call: 'Gọi điện' };
  const FIELDS = ['Nhóm dịch vụ', 'Dịch vụ', 'Sản phẩm', 'Số buổi còn lại', 'Số lần đã đến', 'Số ngày chưa quay lại', 'Hạng khách', 'Số lần bỏ hẹn', 'Điểm đánh giá', 'Đã đánh giá Google', 'Công nợ', 'Ngày sinh', 'Trạng thái lịch hẹn', 'Hóa đơn', 'Chi nhánh', 'Giới tính', 'Độ tuổi'];
  const OPS = ['là', 'không phải', 'có', '≥', '≤'];
  const LIMITS = ['Bỏ qua khách đã có lịch hẹn sắp tới', 'Bỏ qua khách vừa phàn nàn trong 7 ngày qua', 'Mỗi khách chỉ nhận 1 lần mỗi khi đủ điều kiện'];
  const VIEWS = [
    { id: 'tong-quan', l: 'Tổng quan', i: 'home' },
    { id: 'kich-ban', l: 'Kịch bản tự động', i: 'zap' },
    { id: 'viec-hom-nay', l: 'Việc hôm nay', i: 'phone', badge: () => tasksLeft() },
    { id: 'cho-duyet', l: 'Tin chờ duyệt', i: 'checksq', badge: () => apprLeft() },
    { id: 'nhat-ky', l: 'Nhật ký gửi tin', i: 'list' },
    { id: 'cai-dat', l: 'Cài đặt chung', i: 'sliders' }
  ];
  const st = { stage: 'sau', group: 'all', q: '', paused: false, staff: 'all', logF: 'all', ed: null, sample: 0 };

  const prep = r => {
    r.when.forEach(p => { if (typeof p === 'object' && p.v0 === undefined) p.v0 = p.v; });
    if (r.c0 === undefined) r.c0 = r.conds.length;
    if (!r.limits) r.limits = [true, true, true];
    if (!r.btn) r.btn = [];
  };
  D.rules.forEach(prep);

  const groupName = g => (D.groups.find(x => x.id === g) || {}).name || '';
  const ruleById = id => D.rules.find(r => r.id === id);
  const rulesIn = g => D.rules.filter(r => r.g === g);
  const tasksLeft = () => D.tasks.filter(t => !t.res).length;
  const apprLeft = () => D.approvals.filter(a => !a.res).length;
  const num = v => String(v).replace('.', ',');
  const pText = p => p.type === 'time' ? p.v : `${num(p.v)} ${p.u}`;
  const sentence = r => r.when.map(x => typeof x === 'string' ? esc(x) : `<b class="pv">${esc(pText(x))}</b>`).join(' ');
  const fill = (txt, vars) => esc(txt).replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? `<span class="var">${esc(vars[k])}</span>` : m);
  const initials = n => String(n).split(' ').filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
  const opts = (list, v) => (list.includes(v) ? list : [v, ...list]).map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('');
  const matchCount = r => {
    let n = r.base ?? 10;
    r.when.forEach(p => { if (typeof p === 'object' && p.w) n += (p.v - p.v0) * p.w; });
    n -= (r.conds.length - r.c0) * 4;
    return Math.max(0, Math.round(n));
  };

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Điều hướng ---------- */
  let cur = 'tong-quan';
  const view = () => cur;
  const active = () => document.body.dataset.ver === 'ql';
  const setView = v => { cur = VIEWS.some(x => x.id === v) ? v : 'tong-quan'; route(true); };
  function renderNav() {
    const cur = view();
    const on = D.rules.filter(r => r.on).length;
    $('#side').innerHTML = VIEWS.map(v => {
      const b = v.badge ? v.badge() : 0;
      return `<button class="nav ${cur === v.id ? 'on' : ''}" data-go="${v.id}" type="button">${ic(v.i)}<span>${v.l}</span>${b ? `<em class="badge">${b}</em>` : ''}</button>`;
    }).join('') + `<div class="side-foot"><b>${on}/${D.rules.length}</b> kịch bản đang bật</div>`;
  }
  const R = {};
  function route(scroll) {
    const v = view();
    document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    renderNav();
    R[v]();
    if (scroll) window.scrollTo(0, 0);
  }
  function applyPause() {
    $('#paused').hidden = !st.paused;
    $('#master').checked = !st.paused;
    $('#masterTxt').textContent = st.paused ? 'Đang tạm dừng' : 'Đang tự động chăm sóc';
    $('#masterBox').classList.toggle('off', st.paused);
  }

  /* ---------- Tổng quan ---------- */
  R['tong-quan'] = () => {
    const on = D.rules.filter(r => r.on).length;
    $('#ovSub').textContent = `Thứ Tư, 02/12/2026 · Hệ thống đang chăm sóc khách theo ${on} kịch bản đã bật`;
    const sched = D.schedule.map(s => ({ ...s, r: ruleById(s.rule) }));
    const sent = sched.filter(s => s.st === 'done').reduce((a, s) => a + s.n, 0);
    const pend = sched.filter(s => s.st !== 'done' && s.r && s.r.on).reduce((a, s) => a + s.n, 0);
    const khan = D.tasks.filter(t => t.pri === 'khan' && !t.res).length;
    $('#kpis').innerHTML =
      `<button class="kpi" data-go="nhat-ky" type="button"><span>Tin đã gửi hôm nay</span><b>${sent}</b><small>${st.paused ? 'Đang tạm dừng gửi' : `${pend} tin sắp gửi trong hôm nay`}</small></button>` +
      `<button class="kpi ${khan ? 'warn' : ''}" data-go="viec-hom-nay" type="button"><span>Việc cần gọi hôm nay</span><b>${tasksLeft()}</b><small>${khan ? `${khan} việc khẩn cần làm ngay` : 'Không còn việc khẩn'}</small></button>` +
      `<button class="kpi" data-go="cho-duyet" type="button"><span>Tin chờ duyệt</span><b>${apprLeft()}</b><small>Có ưu đãi, cần xem trước</small></button>` +
      `<div class="kpi money"><span>Khách quay lại nhờ CSKH</span><b>${D.kpi.back}</b><small>${D.kpi.money}đ doanh thu · 30 ngày</small></div>`;
    renderTrack();

    const urg = D.tasks.filter(t => t.pri === 'khan');
    const left = apprLeft();
    $('#urgent').innerHTML = urg.map(t => t.res
      ? `<div class="alert ok">${ic('check')}<div class="tx"><b>${esc(t.name)} · ${esc(t.res)}</b><span>${esc(t.tag)}</span></div></div>`
      : `<div class="alert">${ic('alert')}<div class="tx"><b>${esc(t.name)}: ${esc(t.tag)}</b><span>${esc(t.info)} · Giao cho ${esc(t.staff)}</span></div><button class="btn ghost sm" data-go="viec-hom-nay" type="button">Xử lý</button></div>`
    ).join('') + (left
      ? `<div class="alert info">${ic('checksq')}<div class="tx"><b>${left} tin đang chờ duyệt</b><span>Tin có ưu đãi chỉ gửi khi được duyệt</span></div><button class="btn ghost sm" data-go="cho-duyet" type="button">Xem</button></div>`
      : `<div class="alert ok">${ic('check')}<div class="tx"><b>Đã duyệt hết tin</b><span>Không còn tin nào chờ</span></div></div>`);

    $('#timeline').innerHTML = sched.map(s => {
      const off = !s.r || !s.r.on;
      const lab = off ? ['Đã tắt', ''] : s.st === 'done' ? ['Đã gửi', 's-done'] : st.paused ? ['Tạm dừng', 's-wait'] : s.st === 'next' ? ['Sắp chạy', 's-next'] : ['Chờ đến giờ', ''];
      const what = s.r && s.r.mode === 'staff' ? 'việc giao nhân viên' : 'khách';
      return `<li class="${off ? '' : s.st}"><span class="tl-t">${s.t}</span><span class="tl-dot"></span><span class="tl-x"><b>${esc(s.r ? s.r.name : '')}</b><span>${s.n} ${what} · ${s.r ? CH[s.r.ch] : ''}</span></span><span class="pill ${lab[1]}">${lab[0]}</span></li>`;
    }).join('');

    $('#results').innerHTML = D.results.map(x =>
      `<div class="res"><h3>${esc(x.l)}</h3>
        <div class="bar-row"><span>Trước</span><span class="bar"><i style="width:${x.b}%"></i></span><b>${x.b}%</b></div>
        <div class="bar-row"><span>Hiện tại</span><span class="bar after"><i style="width:${x.a}%"></i></span><b>${x.a}%</b></div>
        <p class="res-ch">${x.a < x.b ? 'Giảm' : 'Tăng'} ${Math.abs(x.a - x.b)} điểm %</p></div>`).join('') +
      `<div class="res"><h3>Doanh thu từ khách quay lại sau khi được nhắc</h3><p class="res-big">${D.kpi.money}đ</p><p class="muted small">${D.kpi.back} khách · trung bình ${D.kpi.avg}đ mỗi khách</p></div>`;
  };

  function renderTrack() {
    $('#track').innerHTML = D.stages.map(s => {
      const n = rulesIn(s.id).filter(r => r.on).length;
      return `<button class="st ${st.stage === s.id ? 'on' : ''}" data-stage="${s.id}" type="button" aria-pressed="${st.stage === s.id}">
        <span class="st-dot">${ic(s.icon)}</span><span class="st-n">${s.count}</span>
        <span class="st-name">${esc(s.name)}</span><span class="st-d">${esc(s.desc)}</span>
        <span class="st-r ${n ? '' : 'none'}">${n ? `${n} kịch bản đang chạy` : 'Chưa bật kịch bản'}</span></button>`;
    }).join('');
    const s = D.stages.find(x => x.id === st.stage);
    const rs = rulesIn(s.id);
    $('#stageDetail').innerHTML =
      `<div class="sd-h"><h3>${esc(s.name)} · ${s.count} khách</h3><button class="btn link" type="button" data-go="kich-ban" data-group="${s.id}">Xem kịch bản chặng này ${ic('chevron')}</button></div>
      <div class="sd-col"><h4>Hệ thống sẽ tự làm</h4>${rs.map(r =>
        `<div class="mini"><input type="checkbox" class="sw" data-toggle="${r.id}" ${r.on ? 'checked' : ''} aria-label="Bật hoặc tắt ${esc(r.name)}"><div class="tx"><b>${esc(r.name)}</b><span>${sentence(r)}</span></div><button class="btn ghost sm" data-edit="${r.id}" type="button">Sửa</button></div>`).join('') || '<p class="muted">Chưa có kịch bản</p>'}</div>
      <div class="sd-col"><h4>Một số khách đang ở chặng này</h4>${(D.stageCust[s.id] || []).map(c =>
        `<div class="cust"><span class="av">${initials(c.n)}</span><div class="tx"><b>${esc(c.n)}</b><span>${esc(c.i)}</span></div><span class="cnext">${esc(c.next)}</span></div>`).join('')}</div>`;
  }

  /* ---------- Kịch bản ---------- */
  const ruleCard = r => `<article class="rule ${r.on ? '' : 'off'}">
    <div class="rule-top"><span class="ricon">${ic(r.icon)}</span>
      <div class="rule-name"><h3>${esc(r.name)}</h3><span class="grp">${esc(groupName(r.g))}</span></div>
      <label class="swl"><span>${r.on ? 'Đang bật' : 'Đang tắt'}</span><input type="checkbox" class="sw" data-toggle="${r.id}" ${r.on ? 'checked' : ''} aria-label="Bật hoặc tắt ${esc(r.name)}"></label></div>
    <p class="sent">${sentence(r)}</p>
    <p class="act">${ic('chevron')}<span>${esc(r.act)}</span></p>
    <div class="rule-foot"><span class="pill ${MODES[r.mode].c}">${MODES[r.mode].l}</span><span class="pill">${CH[r.ch]}</span>
      <span class="stat">${esc(r.on ? (r.stat || 'Chưa có số liệu') : 'Đang tắt, không gửi cho ai')}</span>
      <button class="btn ghost sm" data-edit="${r.id}" type="button">${ic('edit')}Sửa</button></div></article>`;

  R['kich-ban'] = () => {
    const groups = [{ id: 'all', name: 'Tất cả' }, ...D.groups];
    $('#chips').innerHTML = groups.map(g => {
      const n = g.id === 'all' ? D.rules.length : rulesIn(g.id).length;
      return `<button class="chip ${st.group === g.id ? 'on' : ''}" data-chip="${g.id}" type="button">${esc(g.name)}<em>${n}</em></button>`;
    }).join('');
    const q = norm(st.q.trim());
    const list = D.rules.filter(r => (st.group === 'all' || r.g === st.group) && (!q || norm(r.name + ' ' + r.act).includes(q)));
    $('#rules').innerHTML = list.map(ruleCard).join('') || '<div class="empty">Không tìm thấy kịch bản phù hợp</div>';
  };

  /* ---------- Việc hôm nay ---------- */
  const rank = t => ({ khan: 0, cao: 1 }[t.pri] ?? 2);
  R['viec-hom-nay'] = () => {
    const sel = $('#staffSel');
    if (!sel.options.length) {
      sel.innerHTML = ['all', ...new Set(D.tasks.map(t => t.staff))].map(s => `<option value="${esc(s)}">${s === 'all' ? 'Tất cả nhân viên' : esc(s)}</option>`).join('');
    }
    const done = D.tasks.length - tasksLeft();
    $('#taskProg').innerHTML = `<span class="bar"><i style="width:${done / D.tasks.length * 100}%"></i></span><b>Đã xong ${done}/${D.tasks.length}</b>`;
    const list = D.tasks.filter(t => st.staff === 'all' || t.staff === st.staff)
      .sort((a, b) => (a.res ? 1 : 0) - (b.res ? 1 : 0) || rank(a) - rank(b));
    $('#tasks').innerHTML = list.map(t => `<article class="task ${t.pri} ${t.res ? 'done' : ''}">
      <div>
        <div class="t-who"><span class="av">${initials(t.name)}</span><div><h3>${esc(t.name)} ${t.pri === 'khan' ? '<span class="pill khan">Khẩn</span>' : t.pri === 'cao' ? '<span class="pill s-wait">Ưu tiên</span>' : ''}</h3><p>${esc(t.phone)} · ${esc(t.info)}</p></div></div>
        <p class="t-why"><b>Lý do:</b> ${esc(t.tag)}<span class="src">Từ kịch bản: ${esc(t.src)}</span></p>
        ${t.res ? '' : `<div class="t-hint">${ic('msg')}<span><b>Gợi ý nói:</b> ${esc(t.hint)}</span></div>`}
      </div>
      <div class="t-side"><span class="staff">Giao cho: <b>${esc(t.staff)}</b></span>
        ${t.res
          ? `<div class="result"><span class="pill s-done">${ic('check')}${esc(t.res)}</span><button class="btn link" data-undo="${t.id}" type="button">Hoàn tác</button></div>`
          : `<button class="btn teal" data-done="${t.id}" data-r="Đã xử lý xong" type="button">${ic('check')}Đã xử lý xong</button>
             <div class="t-two"><button class="btn ghost" data-done="${t.id}" data-r="Không nghe máy" type="button">Không nghe máy</button><button class="btn ghost" data-done="${t.id}" data-r="Hẹn gọi lại" type="button">Gọi lại sau</button></div>`}
      </div></article>`).join('') || '<div class="empty">Không có việc nào cho nhân viên này</div>';
  };

  /* ---------- Chờ duyệt ---------- */
  R['cho-duyet'] = () => {
    const left = apprLeft();
    const all = $('#apprAll');
    all.disabled = !left;
    all.textContent = left ? `Duyệt tất cả (${left})` : 'Đã duyệt hết';
    $('#approvals').innerHTML = D.approvals.map(a => {
      const r = ruleById(a.rule);
      const vars = { ...D.samples[0].vars, ...a.vars };
      const txt = a.text ?? r.msg;
      return `<article class="appr ${a.res ? 'done' : ''}">
        <div><div class="t-who"><span class="av">${initials(a.cust)}</span><div><h3>${esc(a.cust)}</h3><p>${esc(a.why)}</p></div></div>
          <p class="src" style="margin-top:10px">Kịch bản: ${esc(r.name)} · ${CH[r.ch]}</p></div>
        <div class="bub-wrap">${a.editing
          ? `<textarea data-atext="${a.id}" aria-label="Nội dung tin">${esc(txt)}</textarea>`
          : `<div class="bub">${fill(txt, vars)}${r.btn.length ? `<div class="bub-btns">${r.btn.map(b => `<span>${esc(b)}</span>`).join('')}</div>` : ''}</div>`}</div>
        <div class="a-act">${a.res
          ? `<span class="pill ${a.res === 'ok' ? 's-done' : ''}">${a.res === 'ok' ? 'Đã duyệt · gửi lúc 14:00' : 'Đã bỏ qua'}</span><button class="btn link" data-aundo="${a.id}" type="button">Hoàn tác</button>`
          : a.editing
            ? `<button class="btn primary" data-asave="${a.id}" type="button">Lưu nội dung</button>`
            : `<button class="btn teal" data-aok="${a.id}" type="button">${ic('check')}Duyệt gửi</button><button class="btn ghost" data-aedit="${a.id}" type="button">Sửa nội dung</button><button class="btn ghost" data-askip="${a.id}" type="button">Bỏ qua</button>`}</div>
      </article>`;
    }).join('');
  };

  /* ---------- Nhật ký ---------- */
  R['nhat-ky'] = () => {
    const rows = D.logs.filter(l => st.logF === 'all' || l.s === st.logF);
    $('#logBody').innerHTML = rows.map(l => {
      const r = ruleById(l.rule);
      const S = D.logStatus[l.s];
      return `<tr><td data-l="Giờ" class="nw">${esc(l.t)}</td><td data-l="Khách">${esc(l.c)}</td><td data-l="Kịch bản">${esc(r ? r.name : '')}</td><td data-l="Kênh">${esc(l.ch || (r ? CH[r.ch] : ''))}</td><td data-l="Trạng thái"><span class="pill ${S[1]}">${S[0]}</span></td><td data-l="Khách phản hồi">${esc(l.rep || '—')}</td></tr>`;
    }).join('') || '<tr><td colspan="6" class="muted">Không có tin nào</td></tr>';
  };

  /* ---------- Cài đặt ---------- */
  R['cai-dat'] = () => {
    $('#prio').innerHTML = D.prio.map((p, i) =>
      `<li><span>${esc(p)}</span><button class="iconbtn" data-up="${i}" type="button" ${i ? '' : 'disabled'} aria-label="Đưa lên">↑</button><button class="iconbtn" data-down="${i}" type="button" ${i < D.prio.length - 1 ? '' : 'disabled'} aria-label="Đưa xuống">↓</button></li>`).join('');
  };

  /* ---------- Trình sửa kịch bản ---------- */
  function openEditor(id) {
    const src = id ? ruleById(id) : {
      id: null, g: st.group !== 'all' ? st.group : 'sau', name: 'Kịch bản mới', on: true, mode: 'auto', ch: 'zalo', icon: 'sparkle',
      when: ['Sau khi làm dịch vụ', { k: 'd', v: 1, min: 0, max: 30, u: 'ngày', w: -1 }], conds: [],
      act: 'Gửi tin hỏi thăm khách', msg: 'Dạ {ten} ơi, ', btn: [], base: 12, stat: ''
    };
    const r = JSON.parse(JSON.stringify(src));
    prep(r);
    st.ed = { r, isNew: !id };
    st.sample = 0;
    renderEditor();
    $('#drawer').hidden = false;
    $('#drawerBg').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const n = $('#edName'); if (n) n.focus(); }, 60);
  }
  function closeEditor() {
    st.ed = null;
    $('#drawer').hidden = true;
    $('#drawerBg').hidden = true;
    document.body.style.overflow = '';
  }

  function renderEditor() {
    const { r } = st.ed;
    const staff = r.mode === 'staff';
    const whenHTML = r.when.map((x, i) => typeof x === 'string'
      ? `<span>${esc(x)}</span>`
      : x.type === 'time'
        ? `<input type="time" data-pi="${i}" value="${esc(x.v)}" aria-label="Giờ gửi">`
        : `<span class="stepper"><button type="button" data-step="-1" data-pi="${i}" aria-label="Giảm">−</button><output id="pv${i}">${num(x.v)}</output><span class="u">${esc(x.u)}</span><button type="button" data-step="1" data-pi="${i}" aria-label="Tăng">+</button></span>`
    ).join(' ');
    $('#drawer').innerHTML = `
      <div class="dr-h"><span class="ricon">${ic(r.icon)}</span>
        <input class="inp name" id="edName" value="${esc(r.name)}" aria-label="Tên kịch bản">
        <label class="swl"><span id="edOnTxt">${r.on ? 'Đang bật' : 'Đang tắt'}</span><input type="checkbox" class="sw" id="edOn" ${r.on ? 'checked' : ''}></label>
        <button class="iconbtn" data-close type="button" aria-label="Đóng">${ic('x')}</button></div>
      <div class="dr-b">
        <div class="dr-form">
          <section class="sec"><h3><span class="num">1</span>Khi nào chạy?</h3>
            <label class="field"><span>Thuộc chặng</span><select id="edGroup">${D.groups.map(g => `<option value="${g.id}" ${g.id === r.g ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
            <p class="when">${whenHTML}</p>
            ${r.note ? `<div class="tip">${ic('sparkle')}<span>${esc(r.note)}</span></div>` : ''}</section>

          <section class="sec"><h3><span class="num">2</span>Áp dụng cho khách nào?</h3>
            ${r.conds.length ? r.conds.map((c, i) => `<div class="cond">
              <select data-ci="${i}" data-cf="0" aria-label="Thông tin khách">${opts(FIELDS, c[0])}</select>
              <select data-ci="${i}" data-cf="1" aria-label="So sánh">${opts(OPS, c[1])}</select>
              <input class="inp" data-ci="${i}" data-cf="2" value="${esc(c[2])}" aria-label="Giá trị">
              <button class="iconbtn del" data-cdel="${i}" type="button" aria-label="Xóa điều kiện">${ic('x')}</button></div>`).join('')
              : '<p class="muted" style="margin-bottom:10px">Áp dụng cho tất cả khách thỏa thời điểm ở trên.</p>'}
            <button class="btn ghost sm" data-cadd type="button">${ic('plus')}Thêm điều kiện</button></section>

          <section class="sec"><h3><span class="num">3</span>Hệ thống sẽ làm gì?</h3>
            <div class="modes">${Object.entries(MODES).map(([k, m]) => `<label class="mode"><input type="radio" name="edMode" value="${k}" ${r.mode === k ? 'checked' : ''}><b>${m.l}</b><span>${m.d}</span></label>`).join('')}</div>
            ${staff ? '' : `<div class="seg" role="group" aria-label="Kênh gửi">${['zalo', 'sms'].map(c => `<button type="button" data-ch="${c}" class="${r.ch === c ? 'on' : ''}">${CH[c]}</button>`).join('')}</div>`}
            <label class="field" style="margin:14px 0 0"><span>Mô tả ngắn (hiện trên thẻ kịch bản)</span><input class="inp" id="edAct" value="${esc(r.act)}"></label></section>

          <section class="sec"><h3><span class="num">4</span>${staff ? 'Gợi ý lời nói cho nhân viên' : 'Nội dung tin nhắn'}</h3>
            <p class="muted small" style="margin-bottom:10px">Bấm các ô dưới đây để chèn thông tin tự điền theo từng khách</p>
            <div class="vars">${D.vars.map(v => `<button type="button" class="vchip" data-var="${v.k}">+ ${esc(v.l)}</button>`).join('')}</div>
            <textarea id="edMsg" aria-label="Nội dung">${esc(r.msg)}</textarea>
            <p class="counter" id="edCount"></p>
            ${staff ? '' : `<div class="btns-ed"><span class="muted small">Nút bấm cho khách:</span>
              ${r.btn.map((b, i) => `<span class="bchip">${esc(b)}<button type="button" data-bdel="${i}" aria-label="Xóa nút ${esc(b)}">×</button></span>`).join('')}
              ${r.btn.length < 3 ? `<input class="inp" id="edBtn" placeholder="Ví dụ: Đặt lịch" style="width:180px" aria-label="Tên nút mới"><button type="button" class="btn ghost sm" data-badd>Thêm nút</button>` : '<span class="muted small">(tối đa 3 nút)</span>'}</div>`}
          </section>

          <section class="sec"><h3><span class="num">5</span>Giới hạn để không làm phiền khách</h3>
            <div class="checks">${LIMITS.map((l, i) => `<label><input type="checkbox" data-li="${i}" ${r.limits[i] ? 'checked' : ''}>${esc(l)}</label>`).join('')}
              <label><input type="checkbox" checked disabled><span>Không gửi trong giờ yên lặng 21:00–08:00, tối đa 2 tin khuyến mãi mỗi tuần. <button type="button" class="btn link" data-close data-go="cai-dat">Đổi trong Cài đặt chung</button></span></label></div></section>
        </div>
        <div class="dr-side">
          <div class="match"><b id="edMatch">0</b><span>khách đang khớp điều kiện<br>Lần chạy tới: hôm nay 14:00</span></div>
          <label class="field" style="margin:0"><span>Xem thử với khách</span><select id="edSample">${D.samples.map((s, i) => `<option value="${i}" ${i === st.sample ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label>
          <div id="edPrev"></div>
        </div>
      </div>
      <div class="dr-f"><span class="muted" id="edMatch2"></span><button class="btn ghost" data-close type="button">Hủy</button><button class="btn primary" data-save type="button">Lưu kịch bản</button></div>`;
    updatePrev();
  }

  function phoneHTML(r, vars) {
    if (r.mode === 'staff') {
      return `<div class="taskprev"><p class="muted small" style="margin-bottom:10px">Nhân viên sẽ thấy trong mục Việc hôm nay:</p>
        <div class="t-who"><span class="av">${initials(vars.ho_ten)}</span><div><h3>${esc(vars.ho_ten)}</h3><p>${esc(r.name)}</p></div></div>
        <div class="t-hint">${ic('msg')}<span><b>Gợi ý nói:</b> ${r.msg ? fill(r.msg, vars) : '…'}</span></div></div>`;
    }
    const sms = r.ch === 'sms';
    return `<div class="phone ${sms ? 'sms' : ''}"><div class="ph-top"><span class="ph-av">${initials(D.spa.name)}</span><div><b>${esc(D.spa.name)}</b><small>${sms ? 'Tin nhắn SMS thương hiệu' : 'Zalo Official Account'}</small></div></div>
      <div class="ph-body"><span class="ph-time">Hôm nay ${esc((r.when.find(p => p.type === 'time') || {}).v || '09:00')}</span>
      <div class="bub">${r.msg ? fill(r.msg, vars) : '<span class="muted">Nội dung tin nhắn sẽ hiện ở đây</span>'}${!sms && r.btn.length ? `<div class="bub-btns">${r.btn.map(b => `<span>${esc(b)}</span>`).join('')}</div>` : ''}</div></div></div>`;
  }

  function updatePrev() {
    const { r } = st.ed;
    const n = matchCount(r);
    $('#edMatch').textContent = n;
    $('#edMatch2').textContent = `Khớp ${n} khách`;
    const len = r.msg.length;
    $('#edCount').textContent = r.ch === 'sms' && r.mode !== 'staff' ? `${len} ký tự · khoảng ${Math.max(1, Math.ceil(len / 70))} tin SMS có dấu` : `${len} ký tự`;
    $('#edPrev').innerHTML = phoneHTML(r, D.samples[st.sample].vars);
  }

  function saveRule() {
    const { r, isNew } = st.ed;
    if (!r.name.trim()) { toast('Vui lòng đặt tên kịch bản'); return; }
    if (!r.msg.trim()) { toast(r.mode === 'staff' ? 'Vui lòng nhập gợi ý lời nói' : 'Vui lòng nhập nội dung tin nhắn'); return; }
    if (isNew) {
      r.id = 'r' + Date.now();
      r.stat = 'Mới tạo · chưa chạy';
      D.rules.unshift(r);
    } else {
      D.rules[D.rules.findIndex(x => x.id === r.id)] = r;
    }
    closeEditor();
    toast(`Đã lưu kịch bản "${r.name}"`);
    route();
  }

  function addBtn() {
    const inp = $('#edBtn');
    const v = inp ? inp.value.trim() : '';
    if (!v) { if (inp) inp.focus(); return; }
    st.ed.r.btn.push(v);
    renderEditor();
  }

  function editorClick(t, d) {
    const r = st.ed.r;
    if (d.step) {
      const i = +d.pi, p = r.when[i], step = p.step || 1;
      p.v = Math.min(p.max, Math.max(p.min, Math.round((p.v + (+d.step) * step) * 10) / 10));
      $('#pv' + i).textContent = num(p.v);
      updatePrev();
    } else if (d.cdel !== undefined) { r.conds.splice(+d.cdel, 1); renderEditor(); }
    else if (d.cadd !== undefined) { r.conds.push(['Hạng khách', 'là', 'Khách thân thiết']); renderEditor(); }
    else if (d.ch) { r.ch = d.ch; renderEditor(); }
    else if (d.var) {
      const ta = $('#edMsg');
      const [a, b] = st.ed.caret || [ta.value.length, ta.value.length];
      ta.setRangeText(`{${d.var}}`, a, b, 'end');
      st.ed.caret = [ta.selectionStart, ta.selectionEnd];
      ta.focus();
      r.msg = ta.value;
      updatePrev();
    } else if (d.bdel !== undefined) { r.btn.splice(+d.bdel, 1); renderEditor(); }
    else if (d.badd !== undefined) addBtn();
    else if (d.save !== undefined) saveRule();
  }

  function editorChange(t) {
    const r = st.ed.r, d = t.dataset;
    if (t.id === 'edOn') { r.on = t.checked; $('#edOnTxt').textContent = r.on ? 'Đang bật' : 'Đang tắt'; }
    else if (t.id === 'edGroup') r.g = t.value;
    else if (t.name === 'edMode') {
      r.mode = t.value;
      if (r.mode === 'staff') r.ch = 'call'; else if (r.ch === 'call') r.ch = 'zalo';
      renderEditor();
    } else if (t.id === 'edSample') { st.sample = +t.value; updatePrev(); }
    else if (d.li !== undefined) r.limits[+d.li] = t.checked;
    else if (d.pi !== undefined && t.type === 'time') { r.when[+d.pi].v = t.value; updatePrev(); }
    else if (d.ci !== undefined) { r.conds[+d.ci][+d.cf] = t.value; updatePrev(); }
  }

  function editorInput(t) {
    const r = st.ed.r, d = t.dataset;
    if (t.id === 'edName') r.name = t.value;
    else if (t.id === 'edAct') r.act = t.value;
    else if (t.id === 'edMsg') { r.msg = t.value; st.ed.caret = [t.selectionStart, t.selectionEnd]; updatePrev(); }
    else if (d.ci !== undefined) r.conds[+d.ci][+d.cf] = t.value;
  }

  /* ---------- Sự kiện chung ---------- */
  document.addEventListener('click', e => {
    if (!active()) return;
    const t = e.target.closest('button, a');
    if (!t) { if (e.target.id === 'drawerBg') closeEditor(); return; }
    const d = t.dataset;
    if (t.closest('#drawer')) {
      if (d.close !== undefined) { closeEditor(); if (d.go) setView(d.go); return; }
      if (st.ed) editorClick(t, d);
      return;
    }
    if (d.group) st.group = d.group;
    if (d.go) { setView(d.go); return; }
    if (d.stage) { st.stage = d.stage; renderTrack(); return; }
    if (d.chip) { st.group = d.chip; R['kich-ban'](); return; }
    if (d.edit) { openEditor(d.edit); return; }
    if (t.id === 'newRule') { openEditor(null); return; }
    if (t.id === 'resume') { st.paused = false; applyPause(); route(); toast('Đã bật lại tin nhắn tự động'); return; }
    if (d.done) {
      const k = D.tasks.find(x => x.id === d.done);
      k.res = d.r;
      toast(d.r === 'Đã xử lý xong' ? `Đã ghi nhận: ${k.name}` : `Đã ghi nhận "${d.r}". Hệ thống sẽ nhắc gọi lại sau 2 giờ`);
      route();
      return;
    }
    if (d.undo) { D.tasks.find(x => x.id === d.undo).res = null; route(); return; }
    const A = id => D.approvals.find(x => x.id === id);
    if (d.aok) { A(d.aok).res = 'ok'; toast(`Đã duyệt tin gửi ${A(d.aok).cust}`); route(); return; }
    if (d.askip) { A(d.askip).res = 'skip'; toast('Đã bỏ qua tin này'); route(); return; }
    if (d.aundo) { A(d.aundo).res = null; route(); return; }
    if (d.aedit) { A(d.aedit).editing = true; R['cho-duyet'](); const ta = $(`[data-atext="${d.aedit}"]`); if (ta) ta.focus(); return; }
    if (d.asave) { const a = A(d.asave); a.text = $(`[data-atext="${d.asave}"]`).value; a.editing = false; R['cho-duyet'](); toast('Đã lưu nội dung mới'); return; }
    if (t.id === 'apprAll') {
      const n = apprLeft();
      D.approvals.forEach(a => { if (!a.res) { a.res = 'ok'; a.editing = false; } });
      toast(`Đã duyệt ${n} tin, sẽ gửi lúc 14:00`);
      route();
      return;
    }
    if (d.up || d.down) {
      const i = +(d.up ?? d.down), j = d.up ? i - 1 : i + 1;
      [D.prio[i], D.prio[j]] = [D.prio[j], D.prio[i]];
      R['cai-dat']();
      return;
    }
    if (d.sstep) {
      const o = $('#' + d.t);
      o.textContent = Math.min(7, Math.max(0, +o.textContent + (+d.sstep)));
      return;
    }
    if (t.id === 'saveSet') { toast('Đã lưu cài đặt chung'); }
  });

  document.addEventListener('change', e => {
    if (!active()) return;
    const t = e.target;
    if (st.ed && t.closest('#drawer')) { editorChange(t); return; }
    if (t.dataset.toggle) {
      const r = ruleById(t.dataset.toggle);
      r.on = t.checked;
      toast(`${r.on ? 'Đã bật' : 'Đã tắt'} kịch bản "${r.name}"`);
      route();
      return;
    }
    if (t.id === 'master') {
      st.paused = !t.checked;
      applyPause();
      route();
      toast(st.paused ? 'Đã tạm dừng toàn bộ tin nhắn tự động' : 'Đã bật lại tin nhắn tự động');
      return;
    }
    if (t.id === 'staffSel') { st.staff = t.value; R['viec-hom-nay'](); return; }
    if (t.id === 'logF') { st.logF = t.value; R['nhat-ky'](); }
  });

  document.addEventListener('input', e => {
    if (!active()) return;
    const t = e.target;
    if (t.id === 'q') { st.q = t.value; R['kich-ban'](); return; }
    if (st.ed && t.closest('#drawer')) editorInput(t);
  });

  document.addEventListener('selectionchange', () => {
    const ta = document.activeElement;
    if (st.ed && ta && ta.id === 'edMsg') st.ed.caret = [ta.selectionStart, ta.selectionEnd];
  });

  document.addEventListener('keydown', e => {
    if (!active()) return;
    if (e.key === 'Escape' && st.ed) closeEditor();
    if (e.key === 'Enter' && e.target.id === 'edBtn') { e.preventDefault(); addBtn(); }
  });

  window.CSKH_MANAGER = { open: setView };
  applyPause();
  route();
}
