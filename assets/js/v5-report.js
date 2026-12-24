/* V5 – Thống kê - Báo cáo xuyên suốt 3 công đoạn. Số nền là số minh họa của một tháng, cộng thêm những gì phát sinh khi thao tác trên trang.
   Doanh thu chỉ cộng theo đơn hàng: ba bộ phận cùng được ghi nhận đóng góp nhưng tổng toàn hệ thống tính một lần. */
(function (V) {
  const TR = 1e6;
  /* nguồn: lead, liên hệ được, chốt lịch, đến, mua, doanh thu lần đầu (triệu), khách tái mua, doanh thu tái mua (triệu) */
  const SRC = { Facebook: [400, 320, 200, 140, 70, 700, 28, 160], Zalo: [250, 200, 130, 95, 50, 500, 19, 120], TikTok: [200, 160, 90, 55, 25, 250, 9, 50], Website: [100, 80, 50, 35, 20, 200, 7, 40], 'Giới thiệu': [50, 40, 30, 25, 15, 150, 7, 50] };
  /* Page/Telesales: ticket được giao, liên hệ được, chốt lịch, số phút phản hồi */
  const PAGE = { 'Mai Anh': [420, 345, 220, 6], 'Ngọc Lan': [340, 272, 168, 9], 'Hải Yến': [240, 183, 112, 14] };
  /* phối hợp: Page/Telesales, chuyên viên tư vấn, khách bàn giao, chốt, doanh thu (triệu) */
  const PAIR = [['Mai Anh', 'Thu Trang', 90, 54, 540], ['Mai Anh', 'Minh Hà', 70, 36, 300], ['Ngọc Lan', 'Thu Trang', 62, 34, 350], ['Ngọc Lan', 'Minh Hà', 54, 23, 250], ['Hải Yến', 'Thu Trang', 38, 16, 170], ['Hải Yến', 'Minh Hà', 36, 17, 190]];
  const SPA = { 'Thu Trang': [204, 2150], 'Minh Hà': [171, 1640] }; /* Deal tạo mới, giá trị dự kiến (triệu) */
  const WHY = { 'Cân nhắc chi phí': 62, 'Cần hỏi ý gia đình': 41, 'Muốn trải nghiệm thử trước': 33, 'Đang so sánh nơi khác': 21, 'Chưa sắp xếp được thời gian': 13 };
  /* CSKH: khách tiếp nhận, được chăm sóc, việc giao, việc xong, khách quay lại, buổi đã dùng, tổng buổi, điểm hài lòng, phản hồi, đã xử lý, cơ hội tái mua, khách tái mua, doanh thu (triệu) */
  const CARE = { 'Ngọc Anh': [100, 96, 310, 273, 71, 418, 674, 4.7, 10, 9, 58, 42, 260], 'Thanh Vy': [80, 71, 246, 195, 49, 262, 485, 4.4, 8, 6, 41, 28, 160] };
  const MONTHS = [['T7', 1210, 210], ['T8', 1340, 240], ['T9', 1290, 265], ['T10', 1520, 310], ['T11', 1660, 365], ['T12', 1800, 420]], COST = 105 * TR; /* chi phí quảng cáo cả tháng */

  /* Cộng số nền với sự kiện phát sinh, tách riêng để kiểm thử được */
  V.report = store => {
    const cp = o => JSON.parse(JSON.stringify(o)), src = cp(SRC), page = cp(PAGE), pair = cp(PAIR), spa = cp(SPA), why = cp(WHY), care = cp(CARE), rec = id => store.get.rec(id), S = store.S;
    const at = (o, k, n, i, v = 1) => { if (k) { (o[k] = o[k] || Array(n).fill(0))[i] += v; } }, two = (a, b, i, v = 1) => { if (!a || !b) return; let r = pair.find(x => x[0] === a && x[1] === b); if (!r) pair.push(r = [a, b, 0, 0, 0]); r[i] += v; };
    S.ev.forEach(e => {
      const t = rec(e.id), i = { lead: 0, lh: 1, book: 2, den: 3, mua: 4 }[e.k]; if (i !== undefined) at(src, t.src, 8, i);
      if (i < 3 && t.k === 'page') at(page, t.owner, 4, i); if (e.k === 'den' && t.k === 'page') two(t.owner, rec(t.next)?.owner, 2);
      if (e.k === 'mua') { const p = S.tickets.find(x => x.next === t.id); at(src, t.src, 8, 5, e.v / TR); two(p ? p.owner : 'Khách đến trực tiếp', t.owner, 3); two(p ? p.owner : 'Khách đến trực tiếp', t.owner, 4, e.v / TR); }
      if (e.k === 'lai') at(care, t.owner, 13, 10); if (e.k === 'ban') { at(src, t.src, 8, 6); at(src, t.src, 8, 7, e.v / TR); at(care, t.owner, 13, 11); at(care, t.owner, 13, 12, e.v / TR); }
    });
    S.deals.forEach(t => { if (t.why && t.log.some(x => x.k === 'talk' && x.x.startsWith('Chưa chốt'))) why[t.why] = (why[t.why] || 0) + 1; });
    const all = Object.values(src).reduce((a, x) => a.map((v, i) => v + x[i]), Array(8).fill(0)), sum = (f, i) => pair.filter(f).reduce((s, x) => s + x[i], 0);
    return { src, page, pair, spa, why, care, all, months: MONTHS.map((m, i) => i < 5 ? m : [m[0], all[5], all[7]]), cost: COST, sum };
  };
  if (!V.ui) return;

  const { $, esc, ic, store, S, opts } = V.ui, ui = V.ui, { A, C } = V, st = { src: '' };
  const nf = n => (Math.round(n * 10) / 10).toLocaleString('vi-VN'), pc = (a, b) => b ? nf(a / b * 100) + '%' : '0%', tr = n => n >= 1000 ? nf(n / 1000) + ' tỷ' : nf(n) + ' triệu', num = n => Math.round(n).toLocaleString('vi-VN');
  const TABS = [['', 'Tổng quan', 'ql'], ['page', 'Page/Telesales', 'page'], ['spa', 'Tư vấn tại cơ sở', 'spa'], ['cskh', 'CSKH', 'cskh'], ['nguon', 'Nguồn khách', 'ql'], ['phoi-hop', 'Phối hợp nhân viên', 'ql'], ['automation', 'Automation', 'ql']];
  const kpis = L => `<dl class="zkpi">${L.map(([n, v, s]) => `<div><dt>${n}</dt><dd>${v}</dd>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</dl>`;
  const card = (h, body, c = '', x = '') => `<section class="zcard zrc ${c}"><header><h2>${h}</h2>${x}</header>${body}</section>`;
  /* thanh ngang một màu: dài ngắn theo số, nhãn và số luôn hiện nên không cần chú giải */
  const bars = (L, f = num) => { const m = Math.max(1, ...L.map(x => x[1])); return `<ul class="zhb">${L.map(([n, v, s, c]) => `<li${s ? ` title="${esc(`${n}: ${f(v)}, ${s}`)}"` : ''}><span>${c ? `<i class="zdot" style="--c:${c}"></i>` : ''}${esc(n)}</span><i><u style="width:${v / m * 100}%"></u></i><b>${f(v)}</b>${s ? `<small>${s}</small>` : ''}</li>`).join('')}</ul>`; };
  const table = (H, R, foot, text = 1) => { const c = i => i >= text ? ' class="r"' : ''; return `<div class="ztable"><table class="zrt"><thead><tr>${H.map((h, i) => `<th${c(i)}>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr>${r.map((x, i) => `<td data-l="${H[i]}"${c(i)}>${x}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((x, i) => `<td data-l="${H[i]}"${c(i)}>${x}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`; }; /* text: số cột chữ ở đầu bảng, các cột sau là số nên canh phải */
  const rate = (a, b) => `<span class="zrate"><i><u style="width:${b ? Math.min(100, a / b * 100) : 0}%"></u></i><b>${pc(a, b)}</b></span>`;
  /* Khách đang ở từng nhóm lúc này, và bao nhiêu khách đứng yên quá mức nhắc */
  const groups = k => { const L = store.recs().filter(t => t.k === k && store.isActive(t) && store.inScope(t) && t.got !== false); return card('Khách đang chăm sóc theo nhóm', table(['Nhóm khách', 'Mục tiêu chăm sóc', 'Đang có', 'Quá mức nhắc'], store.stages(k).map(s => { const M = L.filter(t => t.stage === s.id), n = M.filter(t => store.stuck(t)).length; return [`<span class="zsrc"><i class="zdot" style="--c:${s.color}"></i>${esc(s.n)}</span>`, esc(s.goal), num(M.length), n ? `<span class="zlate">${num(n)}</span>` : '0']; }), null, 2)); };

  const PAGEV = {
    '': (r) => {
      const a = st.src ? r.src[st.src] : r.all, F = [['Khách tiềm năng', 0], ['Liên hệ được', 1], ['Chốt lịch hẹn', 2], ['Khách đến cơ sở', 3], ['Khách mua hàng', 4], ['Khách tái mua', 6]].map(([n, i], j, L) => [n, a[i], j ? `${pc(a[i], a[L[j - 1][1]])} so với bước trước` : '']), top = Math.max(...r.months.map(m => m[1] + m[2])) * 1.08;
      return kpis([['Khách tiềm năng', num(a[0])], ['Khách đến cơ sở', num(a[3]), `${pc(a[3], a[2])} số đã chốt lịch`], ['Khách mua hàng', num(a[4]), `${pc(a[4], a[3])} số khách đến`], ['Doanh thu lần đầu', tr(a[5]), `${tr(a[4] ? a[5] / a[4] : 0)} mỗi khách mua`], ['Doanh thu tái mua', tr(a[7]), `${pc(a[6], a[4])} khách mua quay lại`]])
        + `<div class="zr2">${card('Phễu chuyển đổi cả hành trình', bars(F))}${st.src ? '' : card('Doanh thu 6 tháng', `<p class="zleg"><span><i style="--c:#EA9420"></i>Lần đầu</span><span><i style="--c:#7A4306"></i>Tái mua</span></p><div class="zcols">${r.months.map(m => `<button type="button" aria-label="${m[0]}: lần đầu ${tr(m[1])}, tái mua ${tr(m[2])}"><b>${tr(m[1] + m[2])}</b><i style="height:${m[2] / top * 100}%;--c:#7A4306"></i><i style="height:${m[1] / top * 100}%;--c:#EA9420"></i><span>${m[0]}</span><em>Lần đầu ${tr(m[1])}<br>Tái mua ${tr(m[2])}</em></button>`).join('')}</div>`)}</div>`;
    },
    page: (r, who) => {
      const N = who ? [who] : Object.keys(r.page), R = N.map(n => [n, r.page[n] || [0, 0, 0, 0], r.sum(x => x[0] === n, 2), r.sum(x => x[0] === n, 4)]), s = i => R.reduce((a, x) => a + x[1][i], 0), den = R.reduce((a, x) => a + x[2], 0), rev = R.reduce((a, x) => a + x[3], 0), unit = r.cost / r.all[0];
      return kpis([['Ticket được giao', num(s(0))], ['Liên hệ thành công', pc(s(1), s(0))], ['Tỷ lệ chốt lịch', pc(s(2), s(0))], ['Tỷ lệ khách đến', pc(den, s(2)), `${num(den)} khách`], ['Chi phí mỗi khách đến', V.money(s(0) * unit / (den || 1))]])
        + card('Kết quả từng nhân viên', table(['Nhân viên', 'Ticket được giao', 'Liên hệ thành công', 'Phản hồi trong', 'Chốt lịch', 'Khách đến', 'Chi phí mỗi khách đến', 'Doanh thu từ khách bàn giao'], R.map(([n, x, d, v]) => [`<b>${esc(n)}</b>`, num(x[0]), rate(x[1], x[0]), `${x[3]} phút`, rate(x[2], x[0]), rate(d, x[2]), V.money(x[0] * unit / (d || 1)), tr(v)]))) + groups('page');
    },
    spa: (r, who) => {
      const N = who ? [who] : Object.keys(r.spa), R = N.map(n => [n, r.sum(x => x[1] === n, 2), r.spa[n] || [0, 0], r.sum(x => x[1] === n, 3), r.sum(x => x[1] === n, 4)]), s = f => R.reduce((a, x) => a + f(x), 0), got = s(x => x[1]), won = s(x => x[3]), rev = s(x => x[4]);
      return kpis([['Khách tiếp nhận', num(got)], ['Deal thành công', num(won)], ['Tỷ lệ chốt', pc(won, got)], ['Giá trị đã chốt', tr(rev)], ['Doanh thu mỗi khách đến', tr(rev / (got || 1))]])
        + card('Kết quả từng chuyên viên', table(['Chuyên viên', 'Khách tiếp nhận', 'Deal tạo mới', 'Deal thành công', 'Tỷ lệ chốt', 'Giá trị dự kiến', 'Giá trị đã chốt', 'Trung bình mỗi Deal'], R.map(([n, g, d, w, v]) => [`<b>${esc(n)}</b>`, num(g), num(d[0]), num(w), rate(w, g), tr(d[1]), tr(v), tr(w ? v / w : 0)])))
        + `<div class="zr2">${card('Lý do chưa chốt', bars(Object.entries(r.why).sort((a, b) => b[1] - a[1])))}${groups('spa')}</div>`;
    },
    cskh: (r, who) => {
      const N = who ? [who] : Object.keys(r.care), R = N.map(n => [n, r.care[n] || Array(13).fill(0)]), s = i => R.reduce((a, x) => a + x[1][i], 0);
      return kpis([['Khách tiếp nhận', num(s(0))], ['Được chăm sóc', pc(s(1), s(0))], ['Mức độ hài lòng', `${nf(R.reduce((a, x) => a + x[1][7] * x[1][0], 0) / (s(0) || 1))}/5`], ['Khách tái mua', num(s(11)), pc(s(11), s(0))], ['Doanh thu tái mua', tr(s(12))]])
        + card('Kết quả từng nhân viên', table(['Nhân viên', 'Khách tiếp nhận', 'Được chăm sóc', 'Hoàn thành việc', 'Khách quay lại', 'Sử dụng liệu trình', 'Hài lòng', 'Xử lý phản hồi', 'Cơ hội tái mua', 'Doanh thu tái mua'], R.map(([n, x]) => [`<b>${esc(n)}</b>`, num(x[0]), rate(x[1], x[0]), rate(x[3], x[2]), rate(x[4], x[0]), rate(x[5], x[6]), `${nf(x[7])}/5`, rate(x[9], x[8]), num(x[10]), tr(x[12])]))) + groups('cskh');
    },
    nguon: r => { const L = Object.entries(r.src).sort((a, b) => b[1][5] - a[1][5]), a = r.all; return card('Hiệu quả từng nguồn, theo khách qua cả ba công đoạn', table(['Nguồn', 'Khách tiềm năng', 'Chốt lịch', 'Đến', 'Mua', 'Tiềm năng thành khách mua', 'Doanh thu', 'Doanh thu tái mua'], L.map(([n, x]) => [`<span class="zsrc">${ui.srcMark(n)}<b>${esc(n)}</b></span>`, num(x[0]), num(x[2]), num(x[3]), num(x[4]), rate(x[4], x[0] || x[3]), tr(x[5]), tr(x[7])]), ['Tổng', num(a[0]), num(a[2]), num(a[3]), num(a[4]), pc(a[4], a[0]), tr(a[5]), tr(a[7])]), 'full'); },
    'phoi-hop': r => { const L = [...r.pair].filter(x => x[2] || x[3]).sort((a, b) => b[3] / (b[2] || 1) - a[3] / (a[2] || 1)); return card('Page/Telesales bàn giao, Tư vấn tại cơ sở chốt', table(['Page/Telesales', 'Chuyên viên', 'Khách bàn giao', 'Chốt Deal', 'Tỷ lệ chốt', 'Doanh thu'], L.map(x => [`<b>${esc(x[0])}</b>`, esc(x[1]), num(x[2]), num(x[3]), rate(x[3], x[2]), tr(x[4])]), ['Tổng', '', num(r.sum(() => 1, 2)), num(r.sum(() => 1, 3)), pc(r.sum(() => 1, 3), r.sum(() => 1, 2)), tr(r.sum(() => 1, 4))], 2) + '<p class="zmut zpad">Đọc kèm nguồn khách và giá trị dịch vụ. Khách khó hơn thì tỷ lệ chốt thấp hơn, không hẳn do nhân viên.</p>', 'full'); },
    automation: () => { const L = [...S.rules].sort((a, b) => b.runs - a.runs), n = L.reduce((s, x) => s + x.runs, 0), k = L.reduce((s, x) => s + (x.ok || 0), 0); return kpis([['Kịch bản đang bật', `${L.filter(x => x.on).length}/${L.length}`], ['Số lần chạy', num(n)], ['Đạt mục tiêu', pc(k, n), 'khách phản hồi hoặc quay lại']]) + card('Hiệu quả từng kịch bản', table(['Kịch bản', 'Bộ phận', 'Đã chạy', 'Đạt mục tiêu', 'Tỷ lệ'], L.map(x => [`<b>${esc(x.n)}</b>`, V.DEPTS[store.deptOf(x)], num(x.runs), num(x.ok || 0), rate(x.ok || 0, x.runs)]), null, 2), 'full'); }
  };

  V.views['bao-cao'] = (el, arg) => {
    const role = store.role(), L = role === 'ql' ? TABS : TABS.filter(x => x[2] === role), tab = L.some(x => x[0] === arg) ? arg : L[0][0], r = V.report(store), me = role === 'ql' ? '' : store.who();
    el.innerHTML = `<div class="zrep"><header class="zcard"><div class="zhead"><h1>${me ? 'KPI của tôi' : 'Báo cáo tháng 12/2026'}</h1><span class="zcode">Số liệu minh họa</span><span class="zgrow"></span>${!tab && !me ? `<select class="zsel" data-c="rsrc" aria-label="Nguồn khách">${opts([['', 'Mọi nguồn'], ...Object.keys(r.src)], st.src)}</select>` : ''}</div>${me ? '' : `<div class="zstages" role="group" aria-label="Loại báo cáo">${L.map(([k, n]) => `<button type="button" data-a="go" data-v="bao-cao" data-x="${k}" aria-pressed="${k === tab}"><span>${n}</span></button>`).join('')}</div>`}</header>${PAGEV[tab](r, me)}</div>`;
  };
  C.rsrc = el => { st.src = el.value; ui.render(); $('[data-c=rsrc]').focus(); };
})(globalThis.V5);
