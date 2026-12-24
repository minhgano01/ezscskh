/* CRM 3 công đoạn (V3) – giao diện nhánh mở: chọn mẫu, tự ghép khối, xem trước, và màn hình của từng khối. */
(function (g) {
  const X = g.CRM, V = g.CRMV, { ic, esc, btn, pill, table, who, clink, empty, more, STAGE_NAME } = V;
  const ROLE_KEYS = ['page', 'letan', 'tuvan', 'cskh'];
  const rolesText = r => r.length === ROLE_KEYS.length ? 'Mọi vai trò' : r.map(k => X.ROLES[k].name).join(', ');

  g.createCrmBuilder = function ({ m, ctx, ui, toast, refresh, go }) {
    const S = m.S, br = m.br, W = () => ({ role: ctx().role, name: ctx().who });
    let draft = null, editing = null, seq = 0;
    const start = (d, id) => { draft = JSON.parse(JSON.stringify(d)); editing = id || null; };
    const reset = () => { draft = null; editing = null; };
    const F = k => X.FIELDS.find(f => f.k === k);
    const opts = (list, v) => list.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const tool = (act, id, icon, label, off) => `<button type="button" class="iconbtn sm" data-bd="${act}" data-id="${id}" aria-label="${esc(label)}" title="${esc(label)}" ${off ? 'disabled' : ''}>${ic(icon)}</button>`;

    /* ---------- Bước 1: danh sách nhánh đã tạo và mẫu ---------- */
    function pickScreen() {
      const w = W(), list = br.visible(w), boss = w.role === 'ql';
      const rows = list.map(b => `<div class="li nb"><div class="cw"><span class="dicon">${ic(b.icon)}</span><div><button type="button" class="clink" data-go="n:${b.id}">${esc(b.name)}</button><span>${esc(b.goal)}</span></div></div>
        <div class="li-m">${pill(...X.B_STATUS[b.status])}${b.pin ? pill('Hiện ở Trung tâm') : ''}<span class="bl">${esc(b.by)} tạo · ${rolesText(b.roles)}</span></div>
        <div class="li-b">${boss && b.status === 'cho' ? btn('Duyệt chạy thử', 'bApprove', b.id, 'primary') : btn('Mở', 'bOpen', b.id)}${br.canEdit(b, w) ? more('bMore', b.id) : ''}</div></div>`).join('');
      return `<header class="wh"><div><h2>Thêm nhánh</h2><p>Chọn mẫu gần nhất với nhu cầu của spa rồi chỉnh lại, hoặc tự ghép từ đầu. Không cần lập trình.</p></div></header>
        ${rows ? `<h3>Nhánh đã tạo</h3>${rows}<h3 class="gap">Tạo nhánh mới</h3>` : ''}
        <div class="tps">${br.templates().map(t => `<button type="button" class="tp" data-bd="tpl" data-id="${t.id}"><span class="dicon">${ic(t.icon)}</span><b>${esc(t.name)}</b><span>${esc(t.use)}</span><small>${t.blocks.map(k => X.BLOCKS[k.t].n).join(' · ')}</small></button>`).join('')}
          <button type="button" class="tp blank" data-bd="tpl" data-id=""><span class="dicon">${ic('plus')}</span><b>Tự ghép từ đầu</b><span>Tự chọn khối, tự đặt bước và điều kiện</span></button></div>
        <p class="note">Nên tạo nhánh riêng khi có đủ 3 thứ: danh sách khách riêng, các bước xử lý riêng, người phụ trách riêng. Thiếu một thứ thì thêm vào nhánh đang có sẽ gọn hơn.</p>`;
    }

    /* ---------- Bước 2: ghép khối ---------- */
    function condRow(k, c, i) {
      const f = F(c.f), id = `${k.id}/${i}`;
      const val = f.t === 'pick' ? `<select data-bf="cv" data-id="${id}" id="cv-${k.id}-${i}" aria-label="Giá trị">${opts(f.o, c.v)}</select>` : `<input class="inp" data-bf="cv" data-id="${id}" id="cv-${k.id}-${i}" value="${esc(c.v)}" ${f.t === 'num' ? 'type="number" min="0" inputmode="numeric"' : ''} aria-label="Giá trị">${f.u ? `<span class="u">${f.u}</span>` : ''}`;
      return `<div class="cr"><select data-bf="cf" data-id="${id}" aria-label="Điều kiện">${opts(X.FIELDS.map(x => [x.k, x.n]), c.f)}</select><select data-bf="co" data-id="${id}" aria-label="So sánh">${opts(X.OPS[f.t], c.op)}</select><span class="cv">${val}</span>${tool('cdel', id, 'x', 'Bỏ điều kiện', k.conds.length < 2)}</div>`;
    }
    function blockForm(k, i) {
      const b = X.BLOCKS[k.t], n = draft.blocks.length; let body = '';
      if (k.t === 'loc') body = `${k.conds.map((c, j) => condRow(k, c, j)).join('')}<button type="button" class="btn sm ghost" data-bd="cadd" data-id="${k.id}">${ic('plus')}Thêm điều kiện</button><p class="hit" data-hit="${k.id}"></p>`;
      if (k.t === 'buoc') body = `<div class="seg sg2" role="group" aria-label="Loại thẻ"><button type="button" class="${k.of === 'khach' ? 'on' : ''}" data-bd="of" data-id="${k.id}/khach">Mỗi thẻ là một khách</button><button type="button" class="${k.of === 'muc' ? 'on' : ''}" data-bd="of" data-id="${k.id}/muc">Mỗi thẻ là một việc, chương trình</button></div>
        <div class="stp">${k.steps.map((s, j) => `<div class="sr"><em>${j + 1}</em><input class="inp" id="st-${k.id}-${s.k}" data-bf="sn" data-id="${k.id}/${s.k}" value="${esc(s.n)}" aria-label="Tên bước ${j + 1}" placeholder="Tên bước">${tool('sup', `${k.id}/${s.k}`, 'up', 'Đưa lên', !j)}${tool('sdel', `${k.id}/${s.k}`, 'x', 'Bỏ bước', k.steps.length < 3)}</div>`).join('')}</div>${k.steps.length < 7 ? `<button type="button" class="btn sm ghost" data-bd="sadd" data-id="${k.id}">${ic('plus')}Thêm bước</button>` : ''}`;
      if (k.t === 'viec') body = '<p class="muted">Nhân viên tự thêm việc, chọn người làm và hạn khi dùng nhánh.</p>';
      if (k.t === 'tin') { const tr = br.triggers(draft); body = tr.length ? `<label class="field"><span>Soạn tin khi nào</span><select data-bf="tw" data-id="${k.id}" id="tw-${k.id}">${tr.some(x => x[0] === k.when) ? '' : '<option value="">Chọn một lúc</option>'}${opts(tr, k.when)}</select></label>
        <label class="field"><span>Nội dung</span><textarea data-bf="tt" data-id="${k.id}" id="tt-${k.id}">${esc(k.text)}</textarea></label><div class="vars">${[['ten', 'Tên khách'], ['dichvu', 'Dịch vụ'], ['sobuoi', 'Số buổi còn'], ['no', 'Số tiền nợ'], ['spa', 'Tên spa']].map(x => `<button type="button" class="vchip" data-bd="var" data-id="${k.id}/${x[0]}">+ ${x[1]}</button>`).join('')}</div><p class="hit" data-hit="${k.id}"></p>` : '<p class="muted">Thêm khối Danh sách khách hoặc Quy trình theo khách trước, để biết gửi tin cho ai.</p>'; }
      if (k.t === 'so') body = '<p class="muted">Nhập chi phí từng nguồn khi dùng nhánh. Số khách đến, đơn hàng và doanh thu tự lấy từ 3 công đoạn.</p>';
      return `<section class="bk"><header><span class="dicon">${ic(b.i)}</span><div><input class="inp" id="bn-${k.id}" data-bf="bn" data-id="${k.id}" value="${esc(k.name)}" aria-label="Tên khối" placeholder="Tên khối"><small>${b.n}. ${b.d}</small></div><div class="bt">${tool('bup', k.id, 'up', 'Đưa khối lên', !i)}${tool('bdown', k.id, 'down', 'Đưa khối xuống', i === n - 1)}${tool('bdel', k.id, 'trash', 'Bỏ khối')}</div></header>${body}</section>`;
    }
    const previewHTML = () => `<div class="bpv-h"><span class="dicon">${ic(draft.icon)}</span><div><b>${esc(draft.name || 'Tên nhánh')}</b><span>${esc(draft.goal || 'Mục đích của nhánh')}</span></div></div>
      <ul>${draft.blocks.map(k => { let n = ''; if (k.t === 'loc') { try { n = `${br.match(k.conds).length} khách`; } catch (e) { n = ''; } } if (k.t === 'buoc') n = `${k.steps.length} bước`; return `<li>${ic(X.BLOCKS[k.t].i)}<span>${esc(k.name || X.BLOCKS[k.t].n)}</span><em>${n}</em></li>`; }).join('') || '<li class="muted">Chưa có khối nào</li>'}</ul>`;
    function hitHTML(k) {
      if (k.t === 'loc') { const l = br.match(k.conds); return l.length ? `Đang khớp <b>${l.length} khách</b>: ${l.slice(0, 4).map(c => esc(c.name)).join(', ')}${l.length > 4 ? '…' : ''}` : 'Hiện chưa có khách nào khớp.'; }
      const [t, bid] = String(k.when).split(':'), src = draft.blocks.find(x => x.id === bid), c = t === 'loc' && src && src.conds ? br.match(src.conds)[0] : S.cust[0];
      return k.text.trim() && c ? `Khách sẽ thấy: “${esc(br.fillText(k.text, c.id))}”` : '';
    }
    function editScreen() {
      const old = editing && br.branch(editing), boss = ctx().role === 'ql';
      return `<header class="wh"><div><h2>${old ? 'Sửa nhánh' : 'Tạo nhánh mới'}</h2><p>${old ? 'Khách và việc đang có trong nhánh được giữ nguyên.' : boss ? 'Nhánh sẽ chạy thử ngay sau khi tạo.' : 'Quản lý duyệt xong thì mọi người mới thấy nhánh này.'}</p></div><div class="wh-r">${old ? '' : `<button type="button" class="btn sm ghost" data-bd="back">${ic('left')}Chọn mẫu khác</button>`}</div></header>
        <div class="bd"><div class="bd-f"><section class="bi"><label class="field"><span>Tên nhánh</span><input class="inp" id="bd-name" data-bf="name" value="${esc(draft.name)}" maxlength="32" placeholder="Ví dụ: Khách sự kiện"></label><label class="field"><span>Nhánh này để làm gì</span><input class="inp" id="bd-goal" data-bf="goal" value="${esc(draft.goal)}" maxlength="70" placeholder="Ví dụ: Theo dõi khách đăng ký tại sự kiện"></label>
          <fieldset class="field"><legend>Biểu tượng</legend><div class="ics">${X.BRANCH_ICONS.map(i => `<button type="button" class="${draft.icon === i ? 'on' : ''}" data-bd="icon" data-id="${i}" aria-label="Biểu tượng ${i}" aria-pressed="${draft.icon === i}">${ic(i)}</button>`).join('')}</div></fieldset>
          <fieldset class="field"><legend>Ai được dùng (Quản lý luôn thấy)</legend><div class="chips">${ROLE_KEYS.map(r => `<button type="button" class="chip ${draft.roles.includes(r) ? 'on' : ''}" data-bd="role" data-id="${r}" aria-pressed="${draft.roles.includes(r)}">${X.ROLES[r].name}</button>`).join('')}</div></fieldset></section>
          <h3>Các khối trong nhánh</h3>${draft.blocks.map(blockForm).join('')}
          ${draft.blocks.length < 6 ? `<div class="addb"><b>Thêm khối</b>${Object.entries(X.BLOCKS).map(([t, b]) => `<button type="button" data-bd="badd" data-id="${t}">${ic(b.i)}<span>${b.n}<small>${b.d}</small></span></button>`).join('')}</div>` : ''}</div>
        <aside class="bd-p"><p class="muted small">Xem trước</p><div class="bpv">${previewHTML()}</div><p class="err" role="alert" hidden></p><button type="button" class="btn primary" data-bd="save">${old ? 'Lưu thay đổi' : boss ? 'Tạo nhánh' : 'Gửi Quản lý duyệt'}</button><p class="note">Nhánh chỉ đọc dữ liệu khách. 3 công đoạn, bàn giao và doanh thu không bị ảnh hưởng.</p></aside></div>`;
    }
    const screen = id => { if (id) { if (editing !== id) start(br.branch(id), id); return editScreen(); } if (editing) reset(); return draft ? editScreen() : pickScreen(); };

    /* Cập nhật phần xem trước mà không vẽ lại ô đang gõ */
    function live(root) {
      if (!draft) return;
      const pv = root.querySelector('.bpv'); if (pv) pv.innerHTML = previewHTML();
      draft.blocks.forEach(k => { const h = root.querySelector(`[data-hit="${k.id}"]`); if (h) h.innerHTML = hitHTML(k); });
    }
    const B = id => draft.blocks.find(k => k.id === id);
    const freeId = (p, list, key) => { let i = 1; while (list.some(x => x[key] === p + i)) i++; return p + i; };
    const swap = (l, i, j) => { [l[i], l[j]] = [l[j], l[i]]; };
    function click(act, id, root) {
      const [a, b] = String(id || '').split('/'); let focus = '';
      if (act === 'tpl') { start(id ? br.fromTemplate(id) : br.blank()); const n0 = draft.name; for (let i = 2; n0 && S.branches.some(b => b.name === draft.name); i++) draft.name = `${n0} ${i}`; focus = id ? '' : 'bd-name'; refresh(true); if (focus) document.getElementById(focus).focus(); return; }
      if (act === 'back') { reset(); return refresh(true); }
      if (act === 'save') {
        try {
          const isNew = !editing, x = br.save(draft, W(), editing || undefined); reset();
          toast(!isNew ? 'Đã lưu thay đổi' : x.status === 'cho' ? `Đã gửi nhánh ${x.name}, chờ Quản lý duyệt` : `Đã tạo nhánh ${x.name}${x.pin ? '' : '. Trung tâm đang hiện đủ 3 nhánh nên nhánh này nằm trong mục Thêm nhánh'}`);
          go('n:' + x.id);
        } catch (e) { if (!(e instanceof X.CrmError)) throw e; const er = root.querySelector('.bd-p .err'); er.textContent = e.message; er.hidden = false; er.scrollIntoView({ block: 'nearest' }); }
        return;
      }
      if (act === 'icon') draft.icon = id;
      if (act === 'role') draft.roles = draft.roles.includes(id) ? draft.roles.filter(r => r !== id) : ROLE_KEYS.filter(r => r === id || draft.roles.includes(r));
      if (act === 'badd') {
        const k = { id: freeId('k', draft.blocks, 'id'), t: id, name: X.BLOCKS[id].n };
        if (id === 'loc') k.conds = [{ f: 'days', op: '>=', v: 30 }];
        if (id === 'buoc') Object.assign(k, { of: 'khach', steps: [{ k: 's1', n: 'Tiếp nhận' }, { k: 's2', n: 'Đang xử lý' }, { k: 's3', n: 'Hoàn thành' }] });
        if (id === 'tin') Object.assign(k, { when: (br.triggers(draft)[0] || [''])[0], text: 'Chào {ten}, ' });
        if (id === 'so') k.cost = {};
        draft.blocks.push(k); focus = 'bn-' + k.id;
      }
      if (act === 'bdel') draft.blocks = draft.blocks.filter(k => k.id !== id);
      if (act === 'bup' || act === 'bdown') { const i = draft.blocks.indexOf(B(id)); swap(draft.blocks, i, i + (act === 'bup' ? -1 : 1)); }
      if (act === 'cadd') { B(id).conds.push({ f: 'src', op: 'is', v: X.SOURCES[0] }); }
      if (act === 'cdel') B(a).conds.splice(+b, 1);
      if (act === 'of') B(a).of = b;
      if (act === 'sadd') { const k = B(id), s = freeId('s', k.steps, 'k'); k.steps.push({ k: s, n: '' }); focus = `st-${id}-${s}`; }
      if (act === 'sdel') B(a).steps = B(a).steps.filter(s => s.k !== b);
      if (act === 'sup') { const l = B(a).steps, i = l.findIndex(s => s.k === b); swap(l, i, i - 1); focus = `st-${a}-${b}`; }
      if (act === 'var') { const k = B(a), t = document.getElementById('tt-' + a), i = t.selectionStart ?? k.text.length; k.text = k.text.slice(0, i) + `{${b}}` + k.text.slice(t.selectionEnd ?? i); refresh(); const n = document.getElementById('tt-' + a); n.focus(); n.selectionStart = n.selectionEnd = i + b.length + 2; return; }
      refresh();
      if (focus) { const e = document.getElementById(focus); if (e) { e.focus(); if (e.select && act === 'badd') e.select(); } }
      else { const e = [...root.querySelectorAll(`[data-bd="${act}"]`)].find(x => x.dataset.id === String(id)); if (e) e.focus({ preventScroll: true }); }
    }
    /* Trả về true nếu cần vẽ lại cả màn hình (đổi loại điều kiện) */
    function input(el, root) {
      const k = el.dataset.bf, [a, b] = String(el.dataset.id || '').split('/'), v = el.value, er = root.querySelector('.bd-p .err'); if (er) er.hidden = true;
      if (k === 'name' || k === 'goal') draft[k] = v;
      if (k === 'bn') B(a).name = v;
      if (k === 'cv') B(a).conds[+b].v = v;
      if (k === 'co') B(a).conds[+b].op = v;
      if (k === 'sn') B(a).steps.find(s => s.k === b).n = v;
      if (k === 'tw') B(a).when = v;
      if (k === 'tt') B(a).text = v;
      if (k === 'cf') { const f = F(v); Object.assign(B(a).conds[+b], { f: v, op: X.OPS[f.t][0][0], v: f.t === 'pick' ? f.o[0][0] : f.v }); refresh(); const e = document.getElementById(`cv-${a}-${b}`); if (e) e.focus(); return; }
      live(root);
    }

    /* ---------- Màn hình của từng khối ---------- */
    const steps = b => b.blocks.filter(k => k.t === 'buoc' && k.of === 'khach');
    const BV = {
      loc(b, k) {
        const list = br.match(k.conds), fs = [...new Set(k.conds.map(c => c.f))].filter(f => F(f).t !== 'text' && f !== 'stage'), to = steps(b)[0];
        const rest = to ? list.filter(c => !to.cards.some(x => x.cust === c.id)) : [];
        return [`<div class="chips cnd">${k.conds.map(c => pill(esc(br.condText(c)), 's-next')).join('')}</div>` + table(['Khách', 'Đang ở', ...fs.map(f => F(f).n), ''], list.map(c => { const s = m.stageOf(c.id), inIt = to && to.cards.find(x => x.cust === c.id);
          return [who(c), s ? `${s} ${STAGE_NAME[s]}` : 'Không có việc mở', ...fs.map(f => esc(br.showVal(c.id, f))), to ? (inIt ? pill(esc(to.steps.find(x => x.k === inIt.step).n), 's-done') : btn('Đưa vào quy trình', 'bPut', `${b.id}/${to.id}/${c.id}`, 'primary')) : '']; }), 'Hiện chưa có khách nào khớp điều kiện.'),
          rest.length > 1 ? btn(`Đưa cả ${rest.length} khách vào quy trình`, 'bPutAll', `${b.id}/${to.id}/${k.id}`, 'primary') : '', `${list.length} khách khớp điều kiện, tự cập nhật khi dữ liệu thay đổi.`];
      },
      buoc(b, k) {
        const html = `<div class="kb" data-kb="bcard" style="--n:${k.steps.length}">${k.steps.map((s, i) => { const l = k.cards.filter(c => c.step === s.k), nx = k.steps[i + 1];
          return `<section class="kcol" data-col="${s.k}"><header><b>${esc(s.n)}</b><em>${l.length}</em></header><div class="kcards">${l.map(c => { const u = c.cust && m.byId('cust', c.cust), d = Math.max(0, Math.floor((S.now - c.since) / X.DAY)), id = `${b.id}/${k.id}/${c.id}`;
            return `<article class="kc" draggable="true" data-drag="bcard:${id}"><div class="kc-h">${u ? clink(u) : `<b class="kt">${esc(c.title)}</b>`}${u ? `<small>${esc(u.phone)}</small>` : ''}</div>${c.note ? `<p>${esc(c.note)}</p>` : ''}<div class="kc-f"><span>${d ? `Ở bước này ${d} ngày` : 'Mới vào hôm nay'}</span></div><div class="kc-b">${nx ? btn(nx.n, 'bNext', `${id}/${nx.k}`, 'primary', 'right') : '<span class="kdone">Bước cuối</span>'}${more('bCard', id)}</div></article>`; }).join('') || '<p class="kno">Trống</p>'}</div></section>`; }).join('')}</div>`;
        return [html, btn(k.of === 'khach' ? 'Thêm khách' : 'Thêm thẻ', 'bAdd', `${b.id}/${k.id}`, 'primary', 'plus'), 'Kéo thẻ sang bước khác hoặc bấm nút trên thẻ.'];
      },
      viec(b, k) {
        const l = [...k.tasks].sort((x, y) => !!x.done - !!y.done || x.due - y.due);
        return [l.map(t => { const c = t.cust && m.byId('cust', t.cust), late = !t.done && t.due < S.now; return `<div class="li ${late ? 'hot' : ''} ${t.done ? 'past' : ''}"><time>${m.fmtTime(t.due)}<small>${m.fmtDay(t.due)}</small></time><div class="li-m"><b>${esc(t.what)}</b><span>${esc(t.owner)}</span>${t.done ? pill('Đã xong', 's-done') : late ? pill('Quá hạn', 'khan') : ''}</div><div>${c ? who(c) : ''}</div><div class="li-b">${btn(t.done ? 'Mở lại' : 'Xong', 'bDone', `${b.id}/${k.id}/${t.id}`, t.done ? 'ghost' : 'teal')}</div></div>`; }).join('') || empty('Chưa có việc nào. Bấm "Thêm việc" để bắt đầu.'), btn('Thêm việc', 'bTask', `${b.id}/${k.id}`, 'primary', 'plus'), 'Việc quá hạn nằm trên cùng.'];
      },
      tin(b, k) {
        const q = br.queue(b, k), ok = q.filter(x => !x.held), sent = Object.entries(k.sent || {}).sort((x, y) => y[1].when - x[1].when), tr = br.triggers(b).find(x => x[0] === k.when);
        return [`<div class="auto lead">${ic('zap')}<p>Soạn tin khi: <b>${esc(tr ? tr[1] : 'chưa chọn')}</b>. Khách đã nhận tin trong ngày thì giữ lại đến hôm sau.</p></div>` +
          (q.map(x => { const c = m.byId('cust', x.cust), id = `${b.id}/${k.id}/${x.cust}`; return `<div class="li msg">${who(c)}<div class="bub">${esc(br.fillText(k.text, x.cust))}</div><div class="li-b">${x.held ? pill('Đã nhận tin hôm nay', 's-wait') : btn('Duyệt gửi', 'bSend', id, 'teal')}${btn('Bỏ qua', 'bSkip', id)}</div></div>`; }).join('') || empty('Không có tin nào chờ duyệt.')) +
          (sent.length ? `<h3 class="gap">Đã xử lý</h3>${sent.map(([c, x]) => `<div class="ho"><b>${esc(m.byId('cust', c).name)}</b> <span>${m.fmtWhen(x.when)} · ${esc(x.by)}</span> ${x.ok ? pill('Đã duyệt gửi', 's-done') : pill('Bỏ qua')}</div>`).join('')}` : ''),
          ok.length > 1 ? btn(`Duyệt cả ${ok.length} tin`, 'bSendAll', `${b.id}/${k.id}`, 'teal') : '', 'Nhân viên đọc lại từng tin rồi mới gửi.'];
      },
      so(b, k) {
        const { rows, sum } = br.costRows(k), per = r => r.cost && r.came ? m.money(r.cost / r.came) : r.cost ? 'Chưa có khách đến' : '—', roi = r => r.cost && !r.rev ? 'Chưa có đơn' : r.cost ? `${(r.rev / r.cost).toFixed(1).replace('.', ',')} lần` : '—';
        const best = rows.filter(r => r.cost && r.came).sort((x, y) => x.cost / x.came - y.cost / y.came)[0];
        const line = (r, all) => [all ? '<b>Tổng</b>' : esc(r.src), all ? `<b class="nw">${m.money(r.cost)}</b>` : `<span class="money"><input class="inp" type="text" inputmode="numeric" autocomplete="off" value="${r.cost ? m.money(r.cost).replace(/đ$/, '') : ''}" placeholder="0" data-cost="${b.id}/${k.id}/${esc(r.src)}" aria-label="Chi phí ${esc(r.src)}">đ</span>`, r.lead, r.came, `<b class="nw">${per(r)}</b>${best && r.src === best.src ? ' ' + pill('Rẻ nhất', 's-done') : ''}`, r.orders, `<span class="nw">${m.money(r.rev)}</span>`, roi(r)];
        return [table(['Nguồn', 'Chi phí', 'Ticket', 'Khách đến', 'Chi phí mỗi khách đến', 'Đơn hàng', 'Doanh thu', 'Doanh thu so với chi phí'], [...rows.map(r => line(r)), line(sum, true)], ''), '', 'Tính trong 30 ngày gần nhất. Nhập chi phí, các cột còn lại tự tính.'];
      }
    };
    function blockScreen(bid, kid) {
      const b = br.branch(bid), k = br.block(bid, kid), [html, extra, desc] = BV[k.t](b, k), boss = ctx().role === 'ql';
      const wait = b.status === 'cho' ? `<div class="plan">${ic('clock')}<p><b>${esc(b.by)} đề xuất nhánh này, đang chờ Quản lý duyệt.</b> Các vai trò khác chưa nhìn thấy.</p>${boss ? btn('Duyệt chạy thử', 'bApprove', b.id, 'primary') : ''}</div>` : '';
      return `<header class="wh"><div><h2>${esc(k.name)}</h2><p>${desc}</p></div><div class="wh-r">${extra}</div></header>${wait}${html}`;
    }

    /* ---------- Thao tác ---------- */
    const cut = id => id.split('/');
    const staff = b => [...new Set([...b.roles.flatMap(r => X.STAFF[r]), ...X.STAFF.ql])];
    const custOpts = skip => S.cust.filter(c => !skip.includes(c.id)).map(c => [c.id, `${c.name} · ${c.phone}`]);
    const A = {
      bOpen: id => go('n:' + id),
      bApprove: id => ui.quick(() => `Đã duyệt. Nhánh ${br.approve(id, W()).name} bắt đầu chạy thử`),
      bOfficial: id => ui.quick(() => `Nhánh ${br.official(id, W()).name} đã lên chính thức`),
      bTemplate: id => ui.quick(() => `Đã lưu mẫu chung ${br.toTemplate(id, W()).name}. Mẫu không mang theo dữ liệu khách`),
      bPin: id => ui.quick(() => { const b = br.branch(id); br.setPin(id, !b.pin, W()); return b.pin ? `${b.name} đã hiện ở Trung tâm` : `Đã bỏ ${b.name} khỏi Trung tâm`; }),
      bRemove: id => ui.form({ title: 'Xóa nhánh', sub: `${br.branch(id).name}. Thẻ và việc trong nhánh mất theo, hồ sơ khách vẫn còn nguyên`, ok: 'Xóa nhánh', cls: 'dark', fields: [], submit: () => { const b = br.remove(id, W()); go('them-nhanh'); return `Đã xóa nhánh ${b.name}`; } }),
      bMore: id => { const b = br.branch(id), boss = ctx().role === 'ql'; ui.menu(b.name, [['Sửa nhánh', () => go('e:' + id), 'sliders'], boss && b.status === 'cho' && ['Duyệt chạy thử', () => A.bApprove(id), 'check'], boss && b.status === 'thu' && ['Đưa lên chính thức', () => A.bOfficial(id), 'check'], boss && b.status === 'chinhthuc' && ['Lưu làm mẫu chung', () => A.bTemplate(id), 'star'], boss && [b.pin ? 'Bỏ khỏi Trung tâm' : 'Hiện ở Trung tâm', () => A.bPin(id), 'pin'], ['Xóa nhánh', () => A.bRemove(id), 'trash']]); },
      bAdd: id => { const [bid, kid] = cut(id), k = br.block(bid, kid), cust = k.of === 'khach', list = custOpts(k.cards.map(c => c.cust)); if (cust && !list.length) return toast('Mọi khách đã có trong quy trình này');
        ui.form({ title: cust ? 'Thêm khách vào quy trình' : 'Thêm thẻ', sub: k.name, ok: 'Thêm', fields: [cust ? { k: 'cust', label: 'Khách', type: 'select', options: list } : { k: 'title', label: 'Tên thẻ', ph: 'Ví dụ: Ưu đãi Tết' }, { k: 'step', label: 'Vào bước', type: 'select', options: k.steps.map(s => [s.k, s.n]) }, { k: 'note', label: 'Ghi chú', type: 'area' }], submit: v => { const c = br.addCard(bid, kid, v, W()); return `Đã thêm ${c.cust ? m.byId('cust', c.cust).name : c.title}`; } }); },
      bPut: id => ui.quick(() => { const [bid, kid, cust] = cut(id); br.addCard(bid, kid, { cust }, W()); return `Đã đưa ${m.byId('cust', cust).name} vào ${br.block(bid, kid).name}`; }),
      bPutAll: id => ui.quick(() => { const [bid, kid, src] = cut(id), to = br.block(bid, kid), l = br.match(br.block(bid, src).conds).filter(c => !to.cards.some(x => x.cust === c.id)); l.forEach(c => br.addCard(bid, kid, { cust: c.id }, W())); return `Đã đưa ${l.length} khách vào ${to.name}`; }),
      bNext: id => ui.quick(() => { const [bid, kid, cid, step] = cut(id); return `Đã chuyển sang bước ${br.moveCard(bid, kid, cid, step, W()).n}`; }),
      bCard: id => { const [bid, kid, cid] = cut(id), k = br.block(bid, kid), c = k.cards.find(x => x.id === cid); ui.menu(c.cust ? m.byId('cust', c.cust).name : c.title, [...k.steps.filter(s => s.k !== c.step).map(s => [`Chuyển sang ${s.n}`, () => A.bNext(`${id}/${s.k}`), 'right']), ['Ghi chú', () => ui.form({ title: 'Ghi chú', ok: 'Lưu', fields: [{ k: 'n', label: 'Nội dung', type: 'area', value: c.note }], submit: v => { br.noteCard(bid, kid, cid, v.n, W()); return 'Đã lưu ghi chú'; } }), 'file'], ['Gỡ khỏi quy trình', () => ui.quick(() => { br.dropCard(bid, kid, cid, W()); return 'Đã gỡ thẻ'; }), 'x']]); },
      bTask: id => { const [bid, kid] = cut(id), b = br.branch(bid), l = staff(b); ui.form({ title: 'Thêm việc', sub: b.name, ok: 'Thêm việc', fields: [{ k: 'what', label: 'Việc cần làm', ph: 'Ví dụ: Gọi hỏi tình trạng da' }, { k: 'owner', label: 'Người làm', type: 'select', options: l, value: l.includes(ctx().who) ? ctx().who : l[0] }, { k: 'day', label: 'Ngày', type: 'date', value: ui.isoDay(S.now), half: true }, { k: 'time', label: 'Giờ', type: 'time', value: '17:00', half: true }, { k: 'cust', label: 'Liên quan đến khách', type: 'select', options: [['', 'Không gắn khách'], ...custOpts([])] }], submit: v => { br.addTask(bid, kid, { ...v, due: v.day && v.time ? ui.toMs(v.day, v.time) : NaN }, W()); return 'Đã thêm việc'; } }); },
      bDone: id => ui.quick(() => br.doneTask(...cut(id), W()).done ? 'Đã xong việc' : 'Đã mở lại việc'),
      bSend: id => ui.quick(() => { const [bid, kid, c] = cut(id); br.sendMsg(bid, kid, c, W()); return `Đã duyệt tin cho ${m.byId('cust', c).name}`; }),
      bSkip: id => ui.quick(() => { br.skipMsg(...cut(id), W()); return 'Đã bỏ qua tin này'; }),
      bSendAll: id => ui.quick(() => { const [bid, kid] = cut(id), q = br.queue(br.branch(bid), br.block(bid, kid)).filter(x => !x.held); q.forEach(x => br.sendMsg(bid, kid, x.cust, W())); return `Đã duyệt ${q.length} tin`; })
    };
    const drop = (id, col) => ui.quick(() => { const [bid, kid, cid] = cut(id); return br.block(bid, kid).cards.find(c => c.id === cid).step === col ? '' : `Đã chuyển sang bước ${br.moveCard(bid, kid, cid, col, W()).n}`; });
    /* Nhập sai thì vẽ lại để ô trở về số đã lưu */
    const cost = (id, v) => { ui.quick(() => { const [bid, kid, src] = cut(id); br.setCost(bid, kid, src, v.trim() === '' ? 0 : /^[\d.,\s]+$/.test(v) ? Number(v.replace(/\D/g, '')) : NaN, W()); return `Đã lưu chi phí ${src}`; }); refresh(); };
    return { screen, blockScreen, click, input, live, drop, cost, has: a => a in A, run: (a, id) => A[a](id), leave: reset };
  };
})(typeof window !== 'undefined' ? window : globalThis);
