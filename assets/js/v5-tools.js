/* V5 – Công cụ của ba màn danh sách: bộ lọc nâng cao, Lịch nhắc và Lịch sử chăm sóc chung, chuyển khách, nhập danh sách, xuất Excel. */
(function (V) {
  const { $, $$, esc, ic, ava, store, S, when, opts } = V.ui, ui = V.ui, { A, C, I, F } = V, cus = ui.cus;
  const day = t => `${V.dm(t)}/${new Date(t).getFullYear()}`, dmy = s => s.split('-').reverse().slice(0, 2).join('/'), td = (l, x, c = '') => `<td data-l="${l}"${c ? ` class="${c}"` : ''}>${x}</td>`;
  const dept = () => Object.keys(ui.VIEW).find(k => ui.VIEW[k] === ui.view) || 'page', filled = x => Object.keys(x).filter(k => x[k] !== '' && x[k] !== false && x[k] !== undefined);

  /* ---------- Phần của mỗi bộ phận: Khách hàng, Lịch nhắc, Lịch sử chăm sóc ---------- */
  ui.seg = (k, on) => `<div class="zseg zlseg" role="group" aria-label="Danh sách">${[['', 'Khách hàng'], ['nhac', 'Lịch nhắc'], ['lich-su', 'Lịch sử chăm sóc']].map(([v, n]) => `<button type="button" data-a="go" data-v="${ui.VIEW[k]}" data-x="${v}" aria-pressed="${v === on}">${n}</button>`).join('')}</div>`;
  ui.tools = () => store.can('bulk') ? `<button class="zbtn" type="button" data-a="xmenu">${ic('sliders')}<span>Công cụ</span></button>` : '';
  A.xmenu = el => { const k = dept(); ui.pop(el, `<div class="zpop-l">${[['xmove', 'swap', 'Chuyển khách', 'Từ nhân viên này sang nhân viên khác'], ...(k === 'spa' ? [] : [['ximport', 'upload', 'Nhập danh sách số điện thoại', k === 'page' ? 'Mở ticket cho nhiều khách một lúc' : 'Giao khách sau bán cho nhân viên']]), ['xexport', 'download', 'Xuất Excel', 'Đúng các khách đang lọc']].map(([a, i, n, x]) => `<button type="button" data-a="${a}">${ic(i)}<span><b>${n}</b><small>${x}</small></span></button>`).join('')}</div>`, 310); };

  /* ---------- Bộ lọc nâng cao ---------- */
  const cards = () => [...new Set(S.custs.flatMap(c => c.pf.cards.map(x => x.n)))].sort((a, b) => a.localeCompare(b, 'vi')), RATE = [['', 'Mọi đánh giá'], ['5', '5 điểm'], ['4', '4 điểm'], ['3', '3 điểm'], ['2', '2 điểm'], ['1', '1 điểm'], ['0', 'Chưa hỏi khách']];
  /* t: r khoảng ngày, n con số, s chọn. x: cách đọc điều kiện khi đang lọc */
  const f = {
    away: { t: 'n', n: 'Số ngày khách chưa đến', u: 'ngày', x: (v, o) => o.eq ? `Chưa đến đúng ${v} ngày` : `Chưa đến từ ${v} ngày` }, sv: { t: 'r', n: 'Đã làm dịch vụ trong khoảng' }, svn: { t: 's', n: 'Dịch vụ đã làm', L: () => [['', 'Dịch vụ bất kỳ'], ...cards()], x: v => `Đã làm ${v}` },
    card: { t: 's', n: 'Đang có thẻ', L: () => [['', 'Mọi loại thẻ'], ...cards()], x: v => `Có thẻ ${v}` }, left: { t: 'n', n: 'Thẻ còn tối đa', u: 'buổi', x: v => `Còn tối đa ${v} buổi` },
    or: { t: 'r', n: 'Có đơn hàng trong khoảng' }, low: { t: 'n', n: 'Sản phẩm hết trong', u: 'ngày tới', x: v => `Hết sản phẩm trong ${v} ngày tới` }, want: { t: 's', n: 'Sản phẩm quan tâm', L: () => [['', 'Mọi sản phẩm'], ...V.GOODS], x: v => `Quan tâm ${v}` },
    ap: { t: 'r', n: 'Ngày hẹn' }, rm: { t: 'r', n: 'Ngày nhắc' }, bd: { t: 'r', n: 'Sinh nhật', hint: 'Chỉ so ngày và tháng' }, rate: { t: 's', n: 'Đánh giá', L: () => RATE, x: v => v === '0' ? 'Chưa hỏi đánh giá' : `Chấm ${v} điểm` },
    label: { t: 's', n: 'Nhãn dùng chung', L: () => [['', 'Mọi nhãn'], ...store.labelAll().map(x => x.n)], x: v => `Nhãn ${v}` }, cr: { t: 'r', n: { page: 'Ngày tạo', spa: 'Ngày đến', cskh: 'Ngày vào CSKH' } }
  };
  const FORM = { page: [['', ['cr', 'ap', 'rm', 'label']]], spa: [['', ['cr', 'ap', 'rm', 'label', 'want']]], cskh: [['Lần đến và liệu trình', ['away', 'left', 'sv', 'svn']], ['Mua hàng', ['or', 'card', 'low', 'want']], ['Lịch', ['ap', 'rm']], ['Khách', ['bd', 'rate', 'label', 'cr']]] };
  const nameOf = (k, i) => typeof f[i].n === 'string' ? f[i].n : f[i].n[k], num = (n, v, u) => `<span class="zunit"><input class="zin" type="number" min="0" name="${n}" value="${esc(v ?? '')}">${u}</span>`;
  const field = (k, i, x) => { const o = f[i], n = nameOf(k, i); return o.t === 'r' ? `<fieldset class="zrange"><legend>${n}</legend><input class="zin" type="date" name="${i}1" value="${esc(x[i + '1'] || '')}" aria-label="${n}, từ ngày"><span>đến</span><input class="zin" type="date" name="${i}2" value="${esc(x[i + '2'] || '')}" aria-label="${n}, đến ngày">${o.hint ? `<small>${o.hint}</small>` : ''}</fieldset>` : `<div class="zfl"><label class="zfl">${n}${o.t === 'n' ? num(i, x[i], o.u) : `<select class="zsel" name="${i}">${opts(o.L(), x[i] || '')}</select>`}</label>${i === 'away' ? `<label class="zck"><input type="checkbox" name="eq"${x.eq ? ' checked' : ''}>Lọc chính xác số ngày</label>` : ''}</div>`; };
  A.fopen = () => { const k = dept(), x = ui.flt[k].x; ui.dialog('Bộ lọc', FORM[k].map(([h, L]) => `${h ? `<h3 class="zfh">${h}</h3>` : ''}<div class="zgrid">${L.map(i => field(k, i, x)).join('')}</div>`).join('') + `<button class="zbtn sm zself" type="button" data-a="freset">Xóa hết điều kiện</button>`, { ok: 'Lọc khách', form: 'fopen', wide: true }); };
  A.freset = el => { $$('input,select', el.form).forEach(x => { if (x.type === 'checkbox') x.checked = false; else x.value = ''; }); };
  F.fopen = g => { const k = dept(), x = {}; $$('input[name],select[name]', g).forEach(e => { const v = e.type === 'checkbox' ? e.checked : e.value.trim(); if (v) x[e.name] = v; }); if (!x.away) delete x.eq; store.checkFilter(x); ui.flt[k].x = x; ui.close(); ui.render(); $('[data-a=fopen]').focus(); };
  /* Các điều kiện đang lọc, bấm x để bỏ từng điều kiện */
  const active = k => { const x = ui.flt[k].x; return Object.keys(f).filter(i => f[i].t === 'r' ? x[i + '1'] || x[i + '2'] : x[i]).map(i => { const a = x[i + '1'], z = x[i + '2']; return [i, f[i].t === 'r' ? `${nameOf(k, i)}: ${a && z ? a === z ? dmy(a) : `${dmy(a)} đến ${dmy(z)}` : a ? `từ ${dmy(a)}` : `đến hết ${dmy(z)}`}` : f[i].x(x[i], x)]; }); };
  ui.fltBtn = k => { const n = active(k).length; return `<button class="zbtn" type="button" data-a="fopen">${ic('filter')}<span>Bộ lọc</span>${n ? `<b class="zcount">${n}</b>` : ''}</button>`; };
  ui.fltChips = k => { const L = active(k); return L.length ? `<div class="zflts">${L.map(([i, x]) => `<span class="zchip warn">${esc(x)}<button type="button" data-a="fdrop" data-v="${i}" aria-label="Bỏ điều kiện ${esc(x)}">${ic('x')}</button></span>`).join('')}</div>` : ''; };
  A.fdrop = el => { const x = ui.flt[dept()].x, i = el.dataset.v; [i, i + '1', i + '2', ...(i === 'away' ? ['eq'] : [])].forEach(n => { delete x[n]; }); ui.render(); };
  ui.fltHit = (t, x) => !filled(x).length || store.fits(t, x);

  /* ---------- Hai danh sách chung ---------- */
  const blank = () => ({ nhac: { q: '', who: '', b: '', st: 'cho', d1: '', d2: '' }, 'lich-su': { q: '', who: '', b: '', st: '', d1: '', d2: '' } }), lf = { page: blank(), spa: blank(), cskh: blank() }, MAX = 200;
  const inDay = (t, o) => (!o.d1 || t >= new Date(o.d1 + 'T00:00').getTime()) && (!o.d2 || t < new Date(o.d2 + 'T00:00').getTime() + V.DAY);
  const late = x => !x.done && x.due < store.now(), stOf = x => x.done ? ['Đã làm', '#3C9A5F'] : late(x) ? ['Quá hạn', '#D9483B'] : ['Chưa làm', '#EA9420'];
  const seek = (t, x, o) => (!o.q || V.plain(`${cus(t).name} ${cus(t).phone} ${t.id} ${x}`).includes(V.plain(o.q))) && (!o.b || t.b === o.b);
  const who = t => { const c = cus(t); return `<span class="zwho">${ava(c.name)}<span><a href="#v5-${ui.VIEW[t.k]}-${t.id}" data-a="rgo" data-v="${t.id}">${esc(c.name)}</a><small>${V.phoneFmt(c.phone)}</small></span></span>`; };
  const pill = ([n, c]) => `<span class="zpill" style="--c:${c}">${n}</span>`;
  const told = o => o.st === 'xong' || o.st === ''; /* cột Kết quả chỉ có ích khi xem cả việc đã làm */
  const LIST = {
    nhac: {
      h: 'Lịch nhắc', none: 'Không có lịch nhắc nào khớp bộ lọc.', st: () => opts([['cho', 'Chưa làm'], ['tre', 'Quá hạn'], ['xong', 'Đã làm'], ['', 'Mọi trạng thái']], lf[dept()].nhac.st), stn: 'Trạng thái', cols: o => ['Khách hàng', 'Ngày nhắc', 'Nội dung', 'Trạng thái', ...(told(o) ? ['Kết quả'] : []), 'Phụ trách', ''],
      rows: (k, o) => store.reminders(k).filter(({ t, x }) => seek(t, x.x, o) && (!o.who || (o.who === '-' ? !t.owner : t.owner === o.who)) && inDay(x.due, o) && (o.st === 'cho' ? !x.done : o.st === 'tre' ? late(x) : o.st === 'xong' ? x.done : true)),
      row: ({ t, x }, o) => td('Khách hàng', who(t), 'zc-n') + td('Ngày nhắc', `<span${late(x) ? ' class="zlate"' : ''}>${when(x.due)}</span>`) + td('Nội dung', `<b>${esc(x.x)}</b>`) + td('Trạng thái', pill(stOf(x))) + (told(o) ? td('Kết quả', x.done ? `${esc(x.res || 'Đã làm xong')}${x.by ? `<small>${esc(x.by)}, ${when(x.at)}</small>` : ''}` : '<span class="zmut">Chưa có</span>') : '') + td('Phụ trách', t.owner ? esc(t.owner) : '<span class="zlate">Chưa giao</span>') + `<td class="zc-do">${!x.done && store.canEdit(t) && t.got !== false ? `<button class="zbtn sm" type="button" data-a="ndo" data-v="${t.id}" data-x="${x.id}">${ic('check')}<span>Thực hiện</span></button>` : ''}</td>`,
      xls: ({ t, x }) => [cus(t).name, cus(t).phone, t.id, new Date(x.due), x.x, stOf(x)[0], x.res || '', t.owner || 'Chưa giao', V.BRANCHES[t.b]], xh: ['Khách hàng', 'Số điện thoại', 'Mã hồ sơ', 'Ngày nhắc', 'Nội dung', 'Trạng thái', 'Kết quả', 'Phụ trách', 'Cơ sở']
    },
    'lich-su': {
      h: 'Lịch sử chăm sóc', none: 'Không có lần chăm sóc nào khớp bộ lọc.', stn: 'Kết quả', cols: () => ['Khách hàng', 'Thời gian', 'Hình thức', 'Kết quả', 'Nội dung', 'Nhân viên', 'Cơ sở'],
      st: () => { const v = lf[dept()]['lich-su'].st; return `<option value="">Mọi kết quả</option><optgroup label="Kết quả cuộc gọi">${opts(V.CALLS, v)}</optgroup><optgroup label="Hình thức khác">${opts(Object.entries(V.CARES).filter(([k]) => k !== 'call').map(([k, n]) => ['k:' + k, n]), v)}</optgroup>`; },
      rows: (k, o) => store.careLog(k).filter(({ t, g }) => seek(t, `${g.x} ${g.note || ''}`, o) && (!o.who || g.who === o.who) && inDay(g.t, o) && (!o.st || (o.st.startsWith('k:') ? g.k === o.st.slice(2) : g.k === 'call' && g.x === o.st))),
      row: ({ t, g }) => td('Khách hàng', who(t), 'zc-n') + td('Thời gian', when(g.t)) + td('Hình thức', V.CARES[g.k]) + td('Kết quả', g.k === 'note' ? '' : `<b>${esc(g.x)}</b>`) + td('Nội dung', g.note ? esc(g.note) : '<span class="zmut">Không ghi</span>') + td('Nhân viên', esc(g.who || '')) + td('Cơ sở', V.BRANCHES[t.b].replace('Cơ sở ', '')),
      xls: ({ t, g }) => [cus(t).name, cus(t).phone, t.id, new Date(g.t), V.CARES[g.k], g.k === 'note' ? '' : g.x, g.note || '', g.who || '', V.BRANCHES[t.b]], xh: ['Khách hàng', 'Số điện thoại', 'Mã hồ sơ', 'Thời gian', 'Hình thức', 'Kết quả', 'Nội dung', 'Nhân viên', 'Cơ sở']
    }
  };
  ui.isList = a => !!LIST[a];
  ui.bigList = (el, k, a) => {
    const o = lf[k][a], D = LIST[a];
    el.innerHTML = `<section class="zcard ztk"><header class="zhead"><h1>${D.h}</h1><span class="zcode" id="z-tn"></span>${ui.seg(k, a)}<span class="zgrow"></span>${store.can('bulk') ? `<button class="zbtn" type="button" data-a="lexport">${ic('download')}<span>Xuất Excel</span></button>` : ''}</header>
      <div class="zbar"><label class="zinp">${ic('search')}<input type="search" value="${esc(o.q)}" placeholder="Tên, số điện thoại, nội dung" aria-label="Tìm trong danh sách" data-i="lq"></label><select class="zsel" data-c="lf" data-v="st" aria-label="${D.stn}">${D.st()}</select>${store.role() === 'ql' || k !== store.role() ? `<select class="zsel" data-c="lf" data-v="who" aria-label="Nhân viên">${opts([['', 'Mọi nhân viên'], ...(a === 'nhac' ? [['-', 'Chưa giao']] : []), ...V.TEAM[k]], o.who)}</select>` : ''}<select class="zsel" data-c="lf" data-v="b" aria-label="Cơ sở">${opts([['', 'Mọi cơ sở'], ...Object.entries(V.BRANCHES)], o.b)}</select><span class="zdr"><input class="zin" type="date" data-c="lf" data-v="d1" value="${o.d1}" aria-label="Từ ngày"><span>đến</span><input class="zin" type="date" data-c="lf" data-v="d2" value="${o.d2}" aria-label="Đến ngày"></span></div>
      <div class="ztable"></div><footer class="zfoot"></footer></section>`; big();
  };
  const cur = () => { const k = dept(), a = ui.arg; return { k, a, D: LIST[a], o: lf[k][a] }; };
  function big() {
    const { k, a, D, o } = cur(), L = D.rows(k, o); $('#z-tn').textContent = L.length;
    $('.ztable').innerHTML = L.length ? `<table class="zbig ${a}"><thead><tr>${D.cols(o).map(x => `<th>${x || '<span class="zsr">Thao tác</span>'}</th>`).join('')}</tr></thead><tbody>${L.slice(0, MAX).map(r => `<tr data-a="rgo" data-v="${r.t.id}">${D.row(r, o)}</tr>`).join('')}</tbody></table>` : `<div class="zempty">${ic(a === 'nhac' ? 'clock' : 'note')}<p>${D.none}</p><button class="zbtn sm" type="button" data-a="lclear">Bỏ lọc</button></div>`;
    $('.zfoot').innerHTML = `<span>${L.length > MAX ? `Đang hiện ${MAX} dòng đầu trong ${L.length} dòng, lọc thêm để xem các dòng còn lại` : `Đang hiện ${L.length} dòng`}</span>`;
  }
  C.lf = el => { cur().o[el.dataset.v] = el.value; big(); }; I.lq = el => { cur().o.q = el.value; big(); }; A.lclear = () => { const { k, a } = cur(); lf[k][a] = { ...blank()[a], st: '' }; ui.render(); };
  A.lexport = () => { const { k, D, o } = cur(), L = D.rows(k, o); saveXls(`${D.h} ${V.DEPTS[k]}`, D.xh, L.map(D.xls)); };
  /* Thực hiện một lịch nhắc */
  let job = null;
  A.ndo = el => {
    const t = store.get.rec(el.dataset.v), x = t.tasks.find(z => z.id === el.dataset.x), c = cus(t); job = [t.id, x.id];
    ui.dialog('Thực hiện lịch nhắc', `<div class="zkeep"><b>${esc(x.x)}</b><p>${esc(c.name)}, <a href="tel:${c.phone}">${V.phoneFmt(c.phone)}</a></p><small>${late(x) ? 'Quá hạn, ' : ''}nhắc lúc ${when(x.due)}</small></div><fieldset class="zradio"><legend>Kết quả</legend>${V.RESULTS.map(r => `<label><input type="radio" name="r" value="${r}"${r === (/^gọi/i.test(x.x) ? V.CALLS[0] : V.RESULTS[0]) ? ' checked' : ''} data-c="nres"><span>${r}</span></label>`).join('')}</fieldset><label class="zfl" id="z-nagain" hidden>Gọi lại lúc<input class="zin" type="datetime-local" name="again" value="${ui.later()}"></label><label class="zfl">Ghi chú<textarea class="zin" name="x" rows="3" placeholder="Khách nói gì, cần lưu ý gì cho lần sau"></textarea></label>`, { ok: 'Lưu kết quả', form: 'ndo' });
  };
  C.nres = el => { $('#z-nagain').hidden = el.value !== 'Hẹn gọi lại'; };
  F.ndo = g => { const r = g.r.value; store.doTask(...job, { result: r, note: g.x.value, again: r === 'Hẹn gọi lại' ? ui.stamp(g.again.value) : null }); ui.close(); ui.render(); ui.toast('Đã lưu kết quả vào lịch sử chăm sóc'); };

  /* ---------- Chuyển khách từ nhân viên này sang nhân viên khác ---------- */
  A.xmove = () => {
    ui.unpop(); const k = dept(), L = V.TEAM[k], o = ui.flt[k].owner, from = L.includes(o) ? o : L[0];
    ui.dialog('Chuyển khách sang nhân viên khác', `<div class="zgrid"><label class="zfl">Từ nhân viên<select class="zsel" name="from" data-c="xmv">${opts(L, from)}</select></label><label class="zfl">Sang nhân viên<select class="zsel" name="to" data-c="xmv">${opts([['', 'Chọn nhân viên'], ...L], '')}</select></label><label class="zfl two">Khách ở cơ sở<select class="zsel" name="b" data-c="xmv">${opts([['', 'Mọi cơ sở'], ...Object.entries(V.BRANCHES)], '')}</select></label><label class="zfl two">Lý do<input class="zin" name="why" placeholder="Không bắt buộc, ví dụ: nghỉ việc" autocomplete="off"></label></div><div class="zkeep" id="z-mv"></div>`, { ok: 'Chuyển khách', form: 'xmove', wide: true }); moveSum($('.zdlg form'));
  };
  const moveSum = g => { const k = dept(), a = g.from.value, z = g.to.value, r = store.heldBy(k, a, g.b.value), far = z && V.USERS[z].b ? r.recs.filter(t => t.b !== V.USERS[z].b).length : 0; $('#z-mv').innerHTML = `<b>${esc(a)} đang giữ ${r.recs.length} khách</b><p>Chuyển cùng ${r.tasks} việc chưa làm và ${r.convs.length} hội thoại. Hồ sơ đã kết thúc vẫn giữ tên ${esc(a)} để tính KPI.</p>${far ? `<p class="zlate">${esc(z)} làm ở ${V.BRANCHES[V.USERS[z].b]}, có ${far} khách ở cơ sở khác.</p>` : ''}`; };
  C.xmv = el => moveSum(el.form);
  F.xmove = g => { const a = g.from.value, z = g.to.value, r = store.moveAll(dept(), a, z, { b: g.b.value, why: g.why.value }); ui.close(); ui.render(); ui.toast(`Đã chuyển ${r.recs.length} khách từ ${a} sang ${z}`); };

  /* ---------- Nhập khách bằng danh sách số điện thoại ---------- */
  A.ximport = () => {
    ui.unpop(); const k = dept(), pg = k === 'page', lab = `<label class="zfl${pg ? '' : ' two'}">Gắn nhãn<select class="zsel" name="label">${opts([['', 'Không gắn'], ...store.labelAll().map(x => x.n)], '')}</select></label>`;
    ui.dialog('Nhập danh sách số điện thoại', `<label class="zfl">Danh sách khách<textarea class="zin" name="x" rows="6" data-i="xim" placeholder="0900 000 555&#10;Nguyễn Văn A, 0900 000 556&#10;Trần B, 0900 000 557, Trị mụn"></textarea></label><p class="zmut">${pg ? 'Mỗi dòng một khách: tên, số điện thoại, nhu cầu. Chỉ có số cũng được. Dán thẳng từ Excel được.' : 'Mỗi dòng một số điện thoại của khách đã mua hàng. Khách chưa mua thì nhập ở Page/Telesales.'}</p><div id="z-im"></div>
      <div class="zgrid">${pg ? `<label class="zfl">Nguồn<select class="zsel" name="src">${opts(V.SOURCES, 'Facebook')}</select></label><label class="zfl">Cơ sở<select class="zsel" name="b">${opts(Object.entries(V.BRANCHES), 'hn')}</select></label>` : ''}${lab}</div>
      <fieldset class="zradio"><legend>Giao cho</legend>${V.TEAM[k].map(n => `<label><input type="checkbox" name="own" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('')}</fieldset><p class="zmut">Chọn nhiều người thì khách được chia đều.${pg ? ' Không chọn ai thì khách vào mục chưa giao.' : ''}</p>`, { ok: 'Nhập khách', form: 'ximport', wide: true });
  };
  I.xim = el => { const L = store.importPlan(dept(), el.value), ok = L.filter(r => r.ok).length; $('#z-im').innerHTML = L.length ? `<div class="zimp"><b>Nhập được ${ok} khách${L.length > ok ? `, bỏ qua ${L.length - ok} dòng` : ''}</b><ul>${L.slice(0, 100).map(r => `<li class="${r.ok ? '' : 'off'}">${ic(r.ok ? 'check' : 'x')}<span>${esc(r.phone ? V.phoneFmt(r.phone) : r.raw)}</span><span>${esc(r.phone ? r.name : '')}</span><small>${esc(r.x)}</small></li>`).join('')}</ul></div>` : ''; };
  F.ximport = g => { const r = store.importRun(dept(), g.x.value, { src: g.src?.value, b: g.b?.value, label: g.label.value, owners: $$('input[name=own]:checked', g).map(x => x.value) }); ui.close(); ui.render(); ui.toast(`Đã nhập ${r.recs.length} khách${r.skip ? `, bỏ qua ${r.skip} dòng` : ''}`); };

  /* ---------- Xuất Excel ---------- */
  const COLS = {
    all: [['Mã hồ sơ', t => t.id], ['Khách hàng', t => cus(t).name], ['Số điện thoại', t => cus(t).phone], ['Nguồn', t => t.src], ['Nhu cầu', t => t.need], ['Tiến trình', t => ui.stat(t)[0]], ['Phụ trách', t => t.owner || 'Chưa giao'], ['Cơ sở', t => V.BRANCHES[t.b]], ['Ngày tạo', t => new Date(t.created)]],
    page: [], spa: [['Báo giá', t => t.quote ? t.quote.total : ''], ['Đơn hàng', t => t.order || '']],
    cskh: [['Đơn gần nhất', t => cus(t).pf.orders[0] ? new Date(cus(t).pf.orders[0].d) : ''], ['Đã mua', t => cus(t).pf.orders.reduce((s, o) => s + o.total, 0)], ['Còn nợ', t => cus(t).pf.orders.reduce((s, o) => s + o.total - o.paid, 0)], ['Buổi còn lại', t => cus(t).pf.cards.reduce((s, x) => s + x.total - x.used, 0)], ['Số ngày chưa đến', t => store.away(cus(t).id) ?? ''], ['Sinh nhật', t => cus(t).pf.birth], ['Đánh giá', t => t.survey ? t.survey.score : '']],
    end: [['Lịch hẹn', t => t.booking?.st === 'cho' ? new Date(t.booking.at) : ''], ['Dịch vụ hẹn', t => t.booking?.st === 'cho' ? t.booking.sv : ''], ['Việc tiếp theo', t => store.nextTask(t)?.x || ''], ['Nhãn', t => cus(t).tags.join(', ')], ['Ghi chú gần nhất', t => ui.lastNote(t)?.note || '']]
  };
  A.xexport = () => { ui.unpop(); const k = dept(), L = ui.rows(k), H = [...COLS.all, ...COLS[k], ...COLS.end]; saveXls(V.part[k].title, H.map(x => x[0]), L.map(t => H.map(x => x[1](t)))); };
  /* Trang nằm trong claude.ai thì phải lưu tệp qua claude.use('downloads'), mở ở nơi khác thì tải thẳng */
  const host = globalThis.claude?.use; let dl; if (host) globalThis.claude.use('downloads').then(x => { dl = x; }, () => { dl = null; });
  async function saveXls(title, head, rows) {
    if (!rows.length) return ui.toast('Danh sách đang trống, chưa có gì để xuất.', true);
    const d = new Date(store.now()), name = `${title} ${String(d.getDate()).padStart(2, '0')}-${d.getMonth() + 1}-${d.getFullYear()}.xlsx`;
    return ui.saveFile(name, new Blob([V.xlsx(head, rows)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Đã xuất ${rows.length} dòng`);
  }
  /* Lưu một tệp bất kỳ, dùng chung cho danh sách Excel và hồ sơ bệnh án */
  ui.saveFile = async (name, blob, ok) => {
    if (host) {
      if (!dl) return ui.toast('Chỗ xem này chưa cho tải tệp. Bạn thử lại sau ít giây, hoặc mở trang bằng trình duyệt trên máy tính.', true);
      try { await dl.save({ filename: name, data: blob }); ui.toast(ok); } catch (e) { ui.toast(e?.code === 'declined' ? 'Bạn chưa cho lưu tệp nên chưa xuất được.' : 'Chưa lưu được tệp. Bạn thử lại hoặc mở trang bằng trình duyệt trên máy tính.', true); }
      return undefined;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); return ui.toast(ok);
  };
})(globalThis.V5);
