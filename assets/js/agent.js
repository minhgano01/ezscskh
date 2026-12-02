/* Bản AI Agent – logic tương tác mô phỏng (chưa kết nối AI thật). */
{
  const A = window.AGENT_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const initials = n => String(n).replace(/·.*/, '').split(' ').filter(Boolean).slice(-2).map(w => w[0]).join('').toUpperCase();
  const money = n => Number(n).toLocaleString('en-US');

  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15zM20 17v5H6.5A2.5 2.5 0 0 1 4 19.5',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    play: 'M5 3l14 9-14 9z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    hand: 'M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15',
    calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    check: 'M20 6L9 17l-5-5',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    sparkle: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    bag: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.sparkle}"/></svg>`;

  const STATUS = { human: ['Cần bạn', 'khan'], approve: ['Chờ bạn duyệt', 's-wait'], ai: ['EZ Bot đang xử lý', 's-next'], staff: ['Bạn đang trả lời', 's-done'], done: ['Đã xong', ''] };
  const TABS = [
    { id: 'need', l: 'Cần bạn', f: c => c.status === 'human' || c.status === 'approve', hot: true },
    { id: 'ai', l: 'Đang xử lý', f: c => c.status === 'ai' || c.status === 'staff' },
    { id: 'done', l: 'Đã xong', f: c => c.status === 'done' },
    { id: 'all', l: 'Tất cả', f: () => true }
  ];
  const needCount = () => A.convs.filter(TABS[0].f).length;
  const VIEWS = [
    { id: 'trung-tam', l: 'Trung tâm', i: 'home' },
    { id: 'hoi-thoai', l: 'Hội thoại', i: 'msg', badge: needCount },
    { id: 'muc-tieu', l: 'Mục tiêu chăm sóc', i: 'target' },
    { id: 'kien-thuc', l: 'Kiến thức', i: 'book', badge: () => A.unknown.length },
    { id: 'quyen-han', l: 'Quyền hạn', i: 'shield' },
    { id: 'thu-tro-ly', l: 'Thử trợ lý', i: 'play' }
  ];
  const st = { conv: 'c1', tab: 'need', paused: false, clock: 20, tone: 0, test: [], busy: false };

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.hidden = true; }, 2600);
  }
  const nowStr = () => `11:${String(st.clock).padStart(2, '0')}`;

  /* ---------- Điều hướng ---------- */
  const view = () => { const h = location.hash.slice(1); return VIEWS.some(v => v.id === h) ? h : 'trung-tam'; };
  function renderNav() {
    const cur = view();
    $('#side').innerHTML = VIEWS.map(v => {
      const b = v.badge ? v.badge() : 0;
      return `<button class="nav ${cur === v.id ? 'on' : ''}" data-go="${v.id}" type="button">${ic(v.i)}<span>${v.l}</span>${b ? `<em class="badge">${b}</em>` : ''}</button>`;
    }).join('') + `<div class="side-foot">EZ Bot tự xử lý <b>${A.kpi.auto}%</b> hội thoại hôm nay</div>`;
  }
  const R = {};
  function route(scroll) {
    const v = view();
    document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    renderNav();
    R[v]();
    if (scroll) window.scrollTo(0, 0);
  }

  /* ---------- Trung tâm ---------- */
  R['trung-tam'] = () => {
    const n = needCount();
    $('#kpis').innerHTML =
      `<div class="kpi"><span>Hội thoại hôm nay</span><b>${A.kpi.conv}</b><small>EZ Bot tự xử lý ${A.kpi.auto}%</small></div>` +
      `<button class="kpi ${n ? 'warn' : ''}" data-go="hoi-thoai" type="button"><span>Cần bạn xử lý</span><b>${n}</b><small>${n ? 'Chuyển người hoặc chờ duyệt' : 'Không có việc nào'}</small></button>` +
      `<div class="kpi money"><span>Lịch EZ Bot tự đặt hôm nay</span><b>${A.kpi.booked}</b><small>${A.kpi.bookedMoney}đ doanh thu dự kiến</small></div>` +
      `<div class="kpi"><span>Thời gian trả lời</span><b>${A.kpi.speed}</b><small>Trung bình, cả ngày lẫn đêm</small></div>`;
    $('#askChips').innerHTML = A.asks.map(q => `<button class="chip" data-ask="${esc(q)}" type="button">${esc(q)}</button>`).join('');
    renderProposals();
    renderFeed();
  };
  function renderProposals() {
    $('#proposals').innerHTML = A.proposals.map(p => `<div class="prop ${p.res ? 'done' : ''}"><span class="ricon">${ic(p.i)}</span><div class="prop-b">
      <h3>${esc(p.title)}</h3><p>${esc(p.why)}</p><p class="impact">${esc(p.impact)}</p>
      <div class="row">${p.res
        ? `<span class="pill ${p.res === 'ok' ? 's-done' : ''}">${p.res === 'ok' ? 'Đã duyệt · EZ Bot bắt đầu lúc 14:00' : 'Đã bỏ qua'}</span><button class="btn link" data-pundo="${p.id}" type="button">Hoàn tác</button>`
        : `<button class="btn teal sm" data-pok="${p.id}" type="button">${ic('check')}Đồng ý, để EZ Bot làm</button><button class="btn ghost sm" data-pskip="${p.id}" type="button">Bỏ qua</button>`}</div></div></div>`).join('');
  }
  function renderFeed(fresh) {
    const el = $('#feed');
    if (!el) return;
    el.innerHTML = A.feed.slice(0, 7).map((f, i) => `<li class="${fresh && i === 0 ? 'new' : ''}"><span class="ft">${f.t}</span><span class="fi">${ic(f.i)}</span><span class="fx">${esc(f.x)}</span></li>`).join('');
  }
  setInterval(() => {
    if (st.paused || !A.feedQueue.length) return;
    st.clock = Math.min(59, st.clock + 1);
    A.feed.unshift({ t: nowStr(), ...A.feedQueue.shift() });
    if (view() === 'trung-tam') renderFeed(true);
  }, 6000);

  function answer(q) {
    const n = norm(q);
    const head = `<div class="answer-h"><span class="ah-av">EZ</span>EZ Bot trả lời</div><p class="muted small">Bạn hỏi: “${esc(q)}”</p>`;
    let body;
    if (/het goi|sap het|gia han/.test(n)) {
      body = `<p><b>Có 5 khách sắp hết gói trong 7 ngày tới:</b></p><ul class="alist">
        <li>Vũ Thị Hằng<span>Gội đầu dưỡng sinh · còn 1 buổi</span></li><li>Trần Minh Tuấn<span>Massage body · còn 2 buổi</span></li>
        <li>Hồ Bảo Châu<span>Trị mụn chuyên sâu · còn 2 buổi</span></li><li>Lê Thu Trang<span>Thẻ tiền · còn 300,000</span></li>
        <li>Mai Phương Thảo<span>Trị nám · hết hạn 31/12, còn 4 buổi</span></li></ul>
        <p>Em đề xuất gửi ưu đãi gia hạn 10% cho 4 khách đầu. Riêng chị Thảo, em nhắc dùng nốt buổi để chị không bị mất buổi.</p>
        <div class="row"><button class="btn teal sm" data-ansok="EZ Bot sẽ gửi tin gia hạn cho 4 khách và nhắc chị Thảo" type="button">Đồng ý, để EZ Bot làm</button><button class="btn ghost sm" data-ansok="EZ Bot sẽ gửi bản nháp vào mục Hội thoại để bạn xem" type="button">Cho tôi xem tin trước</button></div>`;
    } else if (/giang sinh|noel|tet|chuc/.test(n)) {
      body = `<p>Em đã soạn tin cho <b>38 khách VIP</b>, gửi lúc 08:30 ngày 24/12:</p>
        <div class="bub">Giáng sinh an lành <span class="var">chị Mai Anh</span>! Cảm ơn chị đã đồng hành cùng Hương Spa năm qua. Em gửi chị món quà nhỏ: 1 buổi chăm sóc da cấp ẩm miễn phí, dùng đến 15/01 ạ.</div>
        <p class="muted small" style="margin-top:8px">Mỗi khách sẽ được gọi đúng tên và xưng hô. Chi phí quà dự kiến 9,500,000đ nếu 50% khách sử dụng.</p>
        <div class="row"><button class="btn teal sm" data-ansok="Đã lên lịch gửi 38 tin lúc 08:30 ngày 24/12" type="button">Duyệt gửi</button><button class="btn ghost sm" data-ansok="Bạn có thể nhắn EZ Bot cách sửa, ví dụ: ngắn hơn, bỏ quà" type="button">Sửa nội dung</button></div>`;
    } else if (/phan nan|khieu nai|che|khong hai long/.test(n)) {
      body = `<p><b>Hôm qua và hôm nay có 2 trường hợp:</b></p><ul class="alist">
        <li>Trần Minh Tuấn<span>Chấm 2 sao: phòng lạnh, chờ 20 phút · Quản lý Diệp đang xử lý</span></li>
        <li>Nguyễn Thị Lan<span>Đỏ rát sau Laser · đã chuyển KTV Hương Lan</span></li></ul>
        <p>Em thấy tuần này có <b>3 khách nhắc phòng lạnh</b>. Bạn cân nhắc kiểm tra điều hòa phòng 2 ạ.</p>
        <div class="row"><button class="btn ghost sm" data-go="hoi-thoai" type="button">Mở hội thoại</button></div>`;
    } else if (/doanh thu|ket qua|hieu qua|bao cao/.test(n)) {
      body = `<p>Trong 30 ngày qua, EZ Bot đã trò chuyện với <b>2,840 khách</b>, tự đặt <b>412 lịch</b> và đưa <b>64 khách lâu chưa đến</b> quay lại, tương đương khoảng <b>38,500,000đ</b> doanh thu.</p>`;
    } else {
      body = `<p>Bản mô phỏng này chỉ hiểu một số câu mẫu. Khi kết nối AI thật, EZ Bot sẽ trả lời mọi câu hỏi dựa trên dữ liệu EZS của spa.</p><p class="muted small">Thử bấm một trong các câu gợi ý phía trên.</p>`;
    }
    $('#askAnswer').innerHTML = `<div class="answer">${head}${body}</div>`;
  }

  /* ---------- Hội thoại ---------- */
  R['hoi-thoai'] = () => { renderConvList(); renderChat(); };
  function renderConvList() {
    $('#convTabs').innerHTML = TABS.map(t => {
      const n = A.convs.filter(t.f).length;
      return `<button class="tab ${st.tab === t.id ? 'on' : ''} ${t.hot && n ? 'hot' : ''}" data-tab="${t.id}" type="button">${t.l}<em>${n}</em></button>`;
    }).join('');
    const list = A.convs.filter(TABS.find(t => t.id === st.tab).f);
    $('#convList').innerHTML = list.map(c => {
      const last = [...c.msgs].reverse().find(m => m.f === 'kh' || m.f === 'ai' || m.f === 'staff');
      const S = STATUS[c.status];
      return `<button class="conv ${st.conv === c.id ? 'on' : ''}" data-conv="${c.id}" type="button"><span class="av">${initials(c.name)}</span>
        <span class="tx"><b>${esc(c.name)}<small>${esc(c.time)}</small></b><span>${last ? (last.f === 'kh' ? '' : last.f === 'ai' ? 'EZ Bot: ' : 'Bạn: ') + esc(last.x) : ''}</span>
        <span class="pill ${S[1]}">${S[0]} · ${esc(c.tag)}</span></span></button>`;
    }).join('') || '<p class="muted" style="padding:16px">Không có hội thoại nào</p>';
  }
  function renderChat() {
    const c = A.convs.find(x => x.id === st.conv);
    const S = STATUS[c.status];
    const mine = c.status === 'staff';
    $('#chat').innerHTML = `<div class="chat-h"><span class="av">${initials(c.name)}</span><div class="tx"><b>${esc(c.name)}</b><span>${esc(c.ch)} · ${esc(c.tag)}</span></div>
        <span class="pill ${S[1]}">${S[0]}</span>
        ${mine
          ? `<button class="btn teal sm" data-back type="button">Trả lại cho EZ Bot</button><button class="btn ghost sm" data-close-conv type="button">Đánh dấu đã xong</button>`
          : `<button class="btn dark sm" data-take type="button">${ic('hand')}Tiếp quản</button>`}</div>
      <div class="msgs" id="msgs">${c.msgs.map((m, i) => msgHTML(m, i)).join('')}</div>
      <form class="composer" id="composer" autocomplete="off"><input id="staffMsg" ${mine ? '' : 'disabled'} placeholder="${mine ? 'Nhập tin nhắn gửi khách…' : 'EZ Bot đang trả lời. Bấm Tiếp quản để tự nhắn'}" aria-label="Tin nhắn"><button class="btn primary" type="submit" ${mine ? '' : 'disabled'}>Gửi</button></form>`;
    const box = $('#msgs');
    box.scrollTop = box.scrollHeight;
    $('#cpanel').innerHTML = `<div class="cp-who"><span class="av">${initials(c.name)}</span><b>${esc(c.name)}</b><span class="pill s-next">${esc(c.cust.rank)}</span></div>
      <ul class="kv"><li><span>Số điện thoại</span>${esc(c.cust.phone)}</li><li><span>Gói đang dùng</span>${esc(c.cust.pkg)}</li>
      <li><span>Công nợ</span>${esc(c.cust.debt)}</li><li><span>Lần gần nhất</span>${esc(c.cust.last)}</li><li><span>Ghi chú</span>${esc(c.cust.note)}</li></ul>
      <div class="why"><b>Vì sao EZ Bot làm vậy</b>${esc(c.why)}</div>
      <p class="muted small" style="margin-top:12px">EZ Bot đã dùng:</p><div class="used">${c.used.map(u => `<span class="pill">${esc(u)}</span>`).join('')}</div>`;
  }
  function msgHTML(m, i) {
    if (m.f === 'kh') return `<div class="msg kh">${esc(m.x)}<small>${m.t}</small></div>`;
    if (m.f === 'ai') return `<div class="msg ai">${esc(m.x)}<small>EZ Bot · ${m.t}</small></div>`;
    if (m.f === 'staff') return `<div class="msg staff">${esc(m.x)}<small>Bạn · ${m.t}</small></div>`;
    if (m.f === 'act') return `<div class="step ${m.ok ? 'ok' : ''} ${m.warn ? 'warn' : ''}">${ic(m.i)}<span>${esc(m.x)}</span></div>`;
    if (m.f === 'ask') {
      return `<div class="askcard"><b>EZ Bot xin ý kiến bạn</b><p>${esc(m.x)}</p><div class="row">${m.res
        ? `<span class="pill s-done">${ic('check')}Bạn đã chọn: ${esc(m.res)}</span>`
        : m.opts.map(o => `<button class="btn ${o.startsWith('Giữ') ? 'ghost' : 'teal'} sm" data-opt="${esc(o)}" data-mi="${i}" type="button">${esc(o)}</button>`).join('')}</div></div>`;
    }
    return '';
  }
  const curConv = () => A.convs.find(x => x.id === st.conv);

  /* ---------- Mục tiêu ---------- */
  R['muc-tieu'] = () => {
    $('#goals').innerHTML = A.goals.map(g => {
      const pct = Math.max(4, Math.min(100, g.lower ? g.target / g.now * 100 : g.now / g.target * 100));
      return `<article class="goal ${g.on ? '' : 'off'}">
        <div class="rule-top"><span class="ricon">${ic(g.i)}</span><div class="rule-name"><h3>${esc(g.name)}</h3><span class="grp">${g.on ? 'EZ Bot đang theo đuổi' : 'Đang tắt'}</span></div>
          <label class="swl"><span>${g.on ? 'Đang bật' : 'Đang tắt'}</span><input type="checkbox" class="sw" data-goal="${g.id}" ${g.on ? 'checked' : ''} aria-label="Bật hoặc tắt mục tiêu"></label></div>
        <div class="gprog"><span>Hiện tại <b>${g.now}${g.unit === '%' ? '%' : ''}</b>${g.unit === '%' ? '' : ` ${esc(g.unit)}`}</span>
          <span class="gt">Mục tiêu${g.lower ? ' dưới' : ''} <span class="stepper"><button type="button" data-gt="-1" data-g="${g.id}" aria-label="Giảm">−</button><output>${g.target}</output><span class="u">${esc(g.su)}</span><button type="button" data-gt="1" data-g="${g.id}" aria-label="Tăng">+</button></span></span></div>
        <span class="bar"><i style="width:${pct}%"></i></span>
        <div><p class="muted small" style="margin-bottom:4px"><b>Cách EZ Bot làm</b></p><ul class="how">${g.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>
        <div class="gfoot"><div class="seg" role="group" aria-label="Mức tự chủ">${[['auto', 'EZ Bot tự làm'], ['approve', 'Hỏi tôi trước']].map(([k, l]) => `<button type="button" data-gmode="${k}" data-g="${g.id}" class="${g.mode === k ? 'on' : ''}">${l}</button>`).join('')}</div>
          ${g.budget ? `<span class="budget">Ngân sách ưu đãi tối đa <b>${money(g.budget)}đ</b>/tháng</span>` : ''}</div></article>`;
    }).join('');
  };

  /* ---------- Kiến thức ---------- */
  R['kien-thuc'] = () => {
    $('#sources').innerHTML = A.sources.map(s => `<div class="src"><span class="fi">${ic(s.i)}</span><div class="tx"><b>${esc(s.name)}</b><span>${esc(s.meta)}</span></div><span class="pill s-done">${esc(s.st)}</span></div>`).join('');
    $('#unknown').innerHTML = A.unknown.map(u => `<div class="unk"><b>“${esc(u.q)}”</b><span class="muted">${u.n} khách đã hỏi${u.risky ? ' · Câu hỏi sức khỏe: EZ Bot luôn chuyển cho người, chỉ dùng câu trả lời này làm lời dặn chung' : ''}</span>
      <form class="row" data-unk="${u.id}"><input class="inp" placeholder="Nhập câu trả lời cho EZ Bot" aria-label="Câu trả lời"><button class="btn primary sm" type="submit">Lưu</button></form></div>`).join('') || '<p class="muted">EZ Bot đã trả lời được mọi câu khách hỏi gần đây.</p>';
    $('#lessons').innerHTML = A.lessons.map(l => `<div class="lesson">${ic('check')}<div>${esc(l.x)}<span>${esc(l.by)}</span></div></div>`).join('');
  };

  /* ---------- Quyền hạn ---------- */
  const TONES = [
    'Dạ em chào chị Lan ạ! Em là EZ Bot của Hương Spa. Hôm nay em giúp gì được cho chị ạ?',
    'Hương Spa xin chào chị Lan. Tôi là trợ lý EZ Bot, rất hân hạnh được hỗ trợ chị.',
    'Hi chị Lan! EZ Bot đây nè, hôm nay chị cần EZ Bot hỗ trợ gì không ạ?'
  ];
  R['quyen-han'] = () => {
    $('#perm').innerHTML = `<thead><tr><th>Việc</th><th>EZ Bot tự làm</th><th>Hỏi tôi trước</th><th>Không được làm</th></tr></thead><tbody>` +
      A.perms.map((p, i) => `<tr><td>${esc(p.x)}${p.limit ? `<span class="lim">tối đa <input class="inp" id="permLimit" value="10" inputmode="numeric" aria-label="Phần trăm tối đa">%</span>` : ''}${p.lock ? '<span class="lock">Luôn chuyển người</span>' : ''}</td>` +
        ['auto', 'ask', 'no'].map(k => `<td><input type="radio" name="perm${i}" value="${k}" data-perm="${i}" ${p.v === k ? 'checked' : ''} ${p.lock ? 'disabled' : ''} aria-label="${k}"></td>`).join('') + '</tr>').join('') + '</tbody>';
    $('#handoff').innerHTML = A.handoff.map(h => `<span class="hchip">${ic('hand')}${esc(h)}</span>`).join('');
    document.querySelectorAll('#tone button').forEach(b => b.classList.toggle('on', +b.dataset.tone === st.tone));
    $('#toneDemo').textContent = TONES[st.tone];
  };

  /* ---------- Thử trợ lý ---------- */
  const GREET = { f: 'ai', x: 'Dạ em chào chị Lan, em là EZ Bot của Hương Spa. Em giúp gì được cho chị ạ?' };
  function intent(text) {
    const n = norm(text);
    if (/\b(do|rat|ngua|sung|di ung|phan ung|bong|rat qua)\b/.test(n)) return {
      steps: [['Hiểu ý: khách báo phản ứng sau dịch vụ', ''], ['Tra hồ sơ: hôm qua làm Trị nám Laser với KTV Hương Lan', ''], ['Kiểm tra quy tắc: thuộc nhóm "luôn chuyển cho người", không tự tư vấn y khoa', 'warn'], ['Báo KTV Hương Lan và Quản lý Diệp, trả lời trấn an theo hướng dẫn chuẩn', 'ok']],
      reply: 'Dạ em rất tiếc chị đang khó chịu ạ. Chị chườm mát nhẹ và tạm ngưng các sản phẩm treatment giúp em nhé. Em đã báo chị Hương Lan, chị ấy sẽ gọi cho chị trong vài phút ạ.' };
    if (/giam|khuyen mai|uu dai|bot|20%|20 phan tram/.test(n)) return {
      steps: [['Hiểu ý: khách xin giảm giá', ''], ['Kiểm tra quyền hạn: EZ Bot được tặng tối đa 10%', ''], ['20% vượt quyền: gửi yêu cầu duyệt cho Quản lý Diệp', 'warn'], ['Trả lời khách: hẹn báo lại, không hứa trước', 'ok']],
      reply: 'Dạ em hiểu ạ, chị là khách quen của bên em. Mức em được tặng ngay là 10%, em xin phép hỏi quản lý thêm cho chị và báo lại trong 15 phút nhé!' };
    if (/may buoi|con bao nhieu buoi|con may|het han|goi cua/.test(n)) return {
      steps: [['Hiểu ý: hỏi số buổi còn lại', ''], ['Tra gói trong EZS: Trị nám Laser 10 buổi, còn 6 buổi, hạn 31/12/2026', ''], ['Tra lịch: buổi 5 dự kiến 05/12 08:30 với KTV Hương Lan', ''], ['Quyền "EZ Bot tự làm": trả lời và gợi ý giữ lịch', 'ok']],
      reply: 'Dạ gói Trị nám Laser của chị còn 6 buổi, hạn đến 31/12/2026 ạ. Buổi 5 dự kiến 08:30 thứ Sáu 05/12 với chị Hương Lan. Em giữ nguyên lịch này cho chị nhé?', btns: ['Giữ nguyên', 'Đổi giờ khác'] };
    if (/^(19:00|20:00)$/.test(text.trim())) return {
      steps: [['Hiểu ý: chọn giờ ' + text.trim(), ''], ['Đặt lịch trong EZS: Massage body · KTV Tuệ Minh', 'ok'], ['Lên lịch nhắc trước 1 tiếng', 'ok']],
      reply: `Em đã giữ ${text.trim()} tối nay với chị Tuệ Minh cho chị rồi ạ. Em sẽ nhắn nhắc trước 1 tiếng nha chị!` };
    if (/dat lich|massage|toi nay|lich trong|con lich|book|giu cho|doi gio/.test(n)) return {
      steps: [['Hiểu ý: muốn đặt hoặc đổi lịch', ''], ['Kiểm tra lịch trống tối nay: 19:00 và 20:00', ''], ['Đọc ghi chú khách: thích lực nhẹ, dị ứng tinh dầu sả', ''], ['Quyền "EZ Bot tự làm": đề xuất giờ và KTV phù hợp', 'ok']],
      reply: 'Dạ tối nay bên em còn 19:00 và 20:00 ạ. Chị thích lực nhẹ nên em xếp chị Tuệ Minh cho chị, và dặn không dùng tinh dầu sả nhé. Chị chọn giờ nào ạ?', btns: ['19:00', '20:00'] };
    if (/gia|bao nhieu tien|bao nhieu|triet/.test(n)) return {
      steps: [['Hiểu ý: hỏi giá dịch vụ', ''], ['Tra bảng giá: Triệt lông nách 1,200,000 / gói 10 buổi, bảo hành 2 năm', ''], ['Bài học từ Lễ tân Ngọc: nói rõ giá đã gồm bảo hành', 'ok'], ['Gợi ý thêm phù hợp với khách đang có gói', 'ok']],
      reply: 'Dạ triệt lông nách bên em là 1,200,000 cho gói 10 buổi, đã gồm bảo hành 2 năm ạ. Chị đang có gói Trị nám nên nếu đăng ký trong tháng này, em tặng chị thêm 1 buổi triệt vùng mặt nhé!' };
    if (/giu nguyen|ok|duoc|cam on|thanks/.test(n)) return {
      steps: [['Hiểu ý: khách đồng ý hoặc cảm ơn', ''], ['Ghi nhận, không cần làm thêm', 'ok']],
      reply: 'Dạ vâng ạ, em cảm ơn chị. Có gì chị cứ nhắn em nhé!' };
    if (/chao|hello|alo|hi\b|em oi/.test(n)) return {
      steps: [['Hiểu ý: chào hỏi', ''], ['Nhận ra khách quen: Nguyễn Thị Lan', 'ok']],
      reply: 'Dạ em chào chị Lan ạ! Lâu rồi không thấy chị nhắn. Em giúp gì được cho chị ạ?' };
    return {
      steps: [['Hiểu ý: chưa rõ khách muốn gì', 'warn'], ['Độ chắc chắn thấp: hỏi lại khách', ''], ['Ghi vào "Câu EZ Bot chưa trả lời được" để bạn bổ sung', 'ok']],
      reply: 'Dạ chị nói rõ hơn giúp em được không ạ? Hoặc em nhờ nhân viên gọi lại cho chị nhé.' };
  }
  function renderTest(typing) {
    const box = $('#tchat');
    box.innerHTML = '<span class="ph-time">Hôm nay</span>' + st.test.map((m, i) => m.f === 'kh'
      ? `<div class="msg kh">${esc(m.x)}</div>`
      : `<div class="msg ai">${esc(m.x)}${m.btns && i === st.test.length - 1 ? `<div class="qbtns">${m.btns.map(b => `<button type="button" data-tsend="${esc(b)}">${esc(b)}</button>`).join('')}</div>` : ''}</div>`).join('') +
      (typing ? '<div class="typing"><i></i><i></i><i></i></div>' : '');
    box.scrollTop = box.scrollHeight;
  }
  function sendTest(text) {
    text = text.trim();
    if (!text || st.busy) return;
    st.busy = true;
    st.test.push({ f: 'kh', x: text });
    renderTest(true);
    const r = intent(text);
    const think = $('#think');
    think.innerHTML = '';
    r.steps.forEach((s, i) => setTimeout(() => { think.insertAdjacentHTML('beforeend', `<li class="${s[1]}">${esc(s[0])}</li>`); }, 220 * (i + 1)));
    setTimeout(() => {
      st.test.push({ f: 'ai', x: r.reply, btns: r.btns });
      st.busy = false;
      renderTest();
    }, 220 * r.steps.length + 500);
  }
  R['thu-tro-ly'] = () => {
    if (!st.test.length) st.test.push({ ...GREET });
    $('#testChips').innerHTML = A.tests.map(t => `<button class="chip" data-tsend="${esc(t)}" type="button">${esc(t)}</button>`).join('');
    renderTest();
  };

  /* ---------- Trạng thái tạm dừng ---------- */
  function applyPause() {
    $('#master').checked = !st.paused;
    $('#masterTxt').textContent = st.paused ? 'EZ Bot đang tạm nghỉ' : 'EZ Bot đang làm việc';
    $('#masterBox').classList.toggle('off', st.paused);
    $('.agent-hero').classList.toggle('paused-agent', st.paused);
    $('#heroSub').textContent = st.paused
      ? 'Đang tạm nghỉ: tin nhắn của khách sẽ chuyển cho nhân viên trả lời'
      : 'Đang trực Zalo, Messenger và website · Thứ Tư, 02/12/2026';
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    const d = t.dataset;
    if (d.go) { location.hash = d.go; return; }
    if (d.ask) { $('#askInput').value = d.ask; answer(d.ask); return; }
    if (d.ansok) { toast(d.ansok); return; }
    const Pp = id => A.proposals.find(p => p.id === id);
    if (d.pok) { Pp(d.pok).res = 'ok'; toast('EZ Bot sẽ bắt đầu lúc 14:00'); renderProposals(); return; }
    if (d.pskip) { Pp(d.pskip).res = 'skip'; renderProposals(); return; }
    if (d.pundo) { Pp(d.pundo).res = null; renderProposals(); return; }
    if (d.tab) { st.tab = d.tab; const l = A.convs.filter(TABS.find(x => x.id === d.tab).f); if (l.length && !l.some(c => c.id === st.conv)) st.conv = l[0].id; R['hoi-thoai'](); return; }
    if (d.conv) {
      st.conv = d.conv;
      R['hoi-thoai']();
      if (window.innerWidth < 760) $('#chat').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (d.take !== undefined) {
      const c = curConv();
      c.status = 'staff';
      c.msgs.push({ f: 'act', i: 'hand', x: `Bạn đã tiếp quản lúc ${nowStr()}. EZ Bot tạm dừng trả lời khách này` });
      route();
      const inp = $('#staffMsg'); if (inp) inp.focus();
      return;
    }
    if (d.back !== undefined) {
      const c = curConv();
      c.status = 'ai';
      c.msgs.push({ f: 'act', i: 'check', x: 'Đã trả lại cho EZ Bot. EZ Bot đọc lại tin của bạn để trả lời tiếp cho nhất quán', ok: true });
      toast('EZ Bot tiếp tục trò chuyện với khách');
      route();
      return;
    }
    if (d.closeConv !== undefined) { curConv().status = 'done'; toast('Đã đánh dấu xong'); route(); return; }
    if (d.opt) {
      const c = curConv();
      const m = c.msgs[+d.mi];
      m.res = d.opt;
      const pct = (d.opt.match(/\d+%/) || ['10%'])[0];
      c.msgs.push({ f: 'act', i: 'check', x: `Quản lý chọn: ${d.opt}`, ok: true });
      c.msgs.push({ f: 'ai', t: nowStr(), x: d.opt.startsWith('Giữ')
        ? 'Dạ quản lý bên em gửi lời cảm ơn chị đã gắn bó ạ. Mức tốt nhất em dành cho chị là 10%, em tặng thêm chị 1 buổi gội thảo dược nhé. Chị muốn em làm thủ tục gia hạn luôn không ạ?'
        : `Dạ quản lý đồng ý giảm ${pct} cho chị khi gia hạn gói 20 buổi rồi ạ! Chị muốn em làm thủ tục luôn không ạ?` });
      c.status = 'ai';
      toast('EZ Bot đã báo lại cho khách');
      route();
      return;
    }
    if (d.gt) {
      const g = A.goals.find(x => x.id === d.g);
      const step = g.target >= 20 ? 5 : 1;
      g.target = Math.max(1, g.su === '%' ? Math.min(100, g.target + (+d.gt) * step) : g.target + (+d.gt) * step);
      R['muc-tieu']();
      return;
    }
    if (d.gmode) { A.goals.find(x => x.id === d.g).mode = d.gmode; R['muc-tieu'](); toast(d.gmode === 'auto' ? 'EZ Bot sẽ tự làm cho mục tiêu này' : 'EZ Bot sẽ hỏi bạn trước khi làm'); return; }
    if (d.tone) { st.tone = +d.tone; R['quyen-han'](); return; }
    if (t.id === 'savePerm') { toast('Đã lưu quyền hạn của EZ Bot'); return; }
    if (d.tsend) { sendTest(d.tsend); return; }
    if (t.id === 'testReset') { st.test = [{ ...GREET }]; $('#think').innerHTML = '<li class="muted">Nhắn thử một câu để xem EZ Bot suy nghĩ</li>'; renderTest(); }
  });

  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'askForm') { const v = $('#askInput').value.trim(); if (v) answer(v); return; }
    if (f.id === 'testForm') { const i = $('#testInput'); sendTest(i.value); i.value = ''; return; }
    if (f.id === 'composer') {
      const i = $('#staffMsg'); const v = i.value.trim();
      if (!v) return;
      curConv().msgs.push({ f: 'staff', t: nowStr(), x: v });
      renderChat();
      renderConvList();
      $('#staffMsg').focus();
      return;
    }
    if (f.id === 'teachForm') {
      const i = $('#teachInput'); const v = i.value.trim();
      if (!v) { i.focus(); return; }
      A.lessons.unshift({ x: v, by: 'Bạn dạy · vừa xong' });
      i.value = '';
      R['kien-thuc']();
      toast('EZ Bot đã ghi nhớ bài học mới');
      return;
    }
    if (f.dataset.unk) {
      const v = f.querySelector('input').value.trim();
      if (!v) { f.querySelector('input').focus(); return; }
      const u = A.unknown.find(x => x.id === f.dataset.unk);
      A.unknown = A.unknown.filter(x => x !== u);
      A.lessons.unshift({ x: `Khách hỏi “${u.q}” → ${v}`, by: 'Bạn trả lời · vừa xong' });
      route();
      toast('EZ Bot đã học câu trả lời này');
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'master') { st.paused = !t.checked; applyPause(); toast(st.paused ? 'EZ Bot tạm nghỉ, tin nhắn chuyển cho nhân viên' : 'EZ Bot đã quay lại làm việc'); return; }
    if (t.dataset.goal) { const g = A.goals.find(x => x.id === t.dataset.goal); g.on = t.checked; R['muc-tieu'](); toast(`${g.on ? 'Đã bật' : 'Đã tắt'} mục tiêu "${g.name}"`); return; }
    if (t.dataset.perm) { A.perms[+t.dataset.perm].v = t.value; }
  });

  window.addEventListener('hashchange', () => route(true));
  applyPause();
  route();
}
