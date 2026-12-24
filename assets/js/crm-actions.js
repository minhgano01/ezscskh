/* CRM 3 công đoạn (V3) – các biểu mẫu và thao tác. Mọi thay đổi dữ liệu đều đi qua hàm của crm-store.js. */
(function (g) {
  const X = g.CRM, V = g.CRMV, { esc, ic } = V;

  g.createCrmActions = function ({ m, ctx, refresh, toast, dialog }) {
    const S = m.S, W = () => ({ role: ctx().role, name: ctx().who });
    const name = cid => m.byId('cust', cid).name;
    const p2 = n => String(n).padStart(2, '0');
    const isoDay = ms => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
    const toMs = (day, time) => { const [y, mo, d] = day.split('-').map(Number), [h, mi] = time.split(':').map(Number); return new Date(y, mo - 1, d, h, mi).getTime(); };
    const opts = (list, v) => list.map(o => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('');

    /* ---------- Hộp thoại ---------- */
    const close = () => { if (dialog.open) dialog.close(); };
    function field(f) {
      const id = 'f-' + f.k, at = `id="${id}" name="${f.k}"`;
      const el = f.type === 'select' ? `<select ${at}>${opts(f.options, f.value)}</select>`
        : f.type === 'area' ? `<textarea ${at} placeholder="${esc(f.ph || '')}">${esc(f.value || '')}</textarea>`
        : f.type === 'pick' ? `<div class="pk">${f.options.map(([k, t, s]) => `<label><input type="radio" name="${f.k}" value="${esc(k)}" ${k === f.value ? 'checked' : ''}><span><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('')}</div>`
        : f.type === 'items' ? `<div class="its">${X.PRICES.map((p, i) => `<div class="it"><span>${esc(p.n)}<small>${m.money(p.p)}</small></span><span class="stepper"><button type="button" data-it="${i}" data-d="-1" aria-label="Bớt ${esc(p.n)}">−</button><output data-q="${i}">${(f.value.find(x => x.n === p.n) || { qty: 0 }).qty}</output><button type="button" data-it="${i}" data-d="1" aria-label="Thêm ${esc(p.n)}">+</button></span></div>`).join('')}</div>`
        : `<input ${at} class="inp" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''} placeholder="${esc(f.ph || '')}" ${f.type === 'number' ? 'inputmode="numeric"' : ''}>`;
      return f.type === 'pick' || f.type === 'items' ? `<fieldset class="field"><legend>${esc(f.label)}</legend>${el}</fieldset>` : `<label class="field ${f.half ? 'half' : ''}" for="${id}"><span>${esc(f.label)}</span>${el}${f.hint ? `<small class="muted">${esc(f.hint)}</small>` : ''}</label>`;
    }
    function form({ title, sub, fields, ok, cls = 'primary', submit, live }) {
      dialog.innerHTML = `<form method="dialog" class="mf"><header><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div><button type="button" class="iconbtn" data-x aria-label="Đóng">${ic('x')}</button></header>
        <div class="mb">${fields.map(field).join('')}<p class="live" aria-live="polite"></p></div><p class="err" role="alert" hidden></p>
        <footer><button type="button" class="btn ghost" data-x>Hủy</button><button type="submit" class="btn ${cls}">${esc(ok)}</button></footer></form>`;
      const f = dialog.querySelector('form'), err = f.querySelector('.err');
      const vals = () => { const v = Object.fromEntries(new FormData(f)); f.querySelectorAll('[data-q]').forEach(o => { (v.items = v.items || []).push({ n: X.PRICES[+o.dataset.q].n, qty: +o.textContent }); }); if (v.items) v.items = v.items.filter(i => i.qty > 0); return v; };
      const upd = () => { if (live) f.querySelector('.live').innerHTML = live(vals()); };
      f.addEventListener('input', () => { err.hidden = true; upd(); });
      f.addEventListener('click', e => { const b = e.target.closest('[data-it]'); if (!b) return; const o = f.querySelector(`[data-q="${b.dataset.it}"]`); o.textContent = Math.max(0, Math.min(20, +o.textContent + +b.dataset.d)); err.hidden = true; upd(); });
      f.addEventListener('submit', e => { e.preventDefault(); try { const msg = submit(vals()); close(); refresh(); if (msg) toast(msg); } catch (x) { if (!(x instanceof X.CrmError)) throw x; err.textContent = x.message; err.hidden = false; } });
      upd();
      if (!dialog.open) dialog.showModal();
      const first = f.querySelector('.mb input:not([type=radio]), .mb select, .mb textarea'); if (first) first.focus();
    }
    function menu(title, list) {
      dialog.innerHTML = `<div class="mf"><header><div><h2>${esc(title)}</h2></div><button type="button" class="iconbtn" data-x aria-label="Đóng">${ic('x')}</button></header><div class="mm">${list.filter(Boolean).map((x, i) => `<button type="button" data-mi="${i}">${ic(x[2])}<span>${esc(x[0])}</span></button>`).join('')}</div></div>`;
      const L = list.filter(Boolean);
      dialog.querySelectorAll('[data-mi]').forEach(b => b.addEventListener('click', () => { close(); L[+b.dataset.mi][1](); }));
      dialog.showModal();
    }
    dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('[data-x]')) close(); });
    /* Thao tác một chạm, không cần biểu mẫu */
    const quick = fn => { try { const msg = fn(); refresh(); if (msg) toast(msg); } catch (x) { if (!(x instanceof X.CrmError)) throw x; toast(x.message); } };

    const slot = b => ({ day: isoDay(b ? b.when : S.now + X.DAY), time: b ? m.fmtTime(b.when) : '10:00' });
    function bookForm(ref, cid, service, title) {
      const cur = m.openBooking(b => Object.entries(ref).every(([k, v]) => b[k] === v)), s = slot(cur);
      form({ title: cur ? 'Đổi lịch hẹn' : title, sub: `${name(cid)}${cur ? `, đang hẹn ${m.fmtWhen(cur.when)}` : ''}`, ok: cur ? 'Đổi lịch' : 'Đặt lịch',
        fields: [{ k: 'day', label: 'Ngày', type: 'date', value: s.day, min: isoDay(S.now), half: true }, { k: 'time', label: 'Giờ', type: 'time', value: s.time, half: true }, { k: 'service', label: 'Nội dung hẹn', value: cur ? cur.service : service }],
        submit: v => { if (!v.day || !v.time) throw new X.CrmError('Chọn ngày và giờ hẹn.'); const w = toMs(v.day, v.time); m.book(ref, w, v.service.trim() || service, W()); return `Đã đặt lịch cho ${name(cid)} lúc ${m.fmtWhen(w)}`; } });
    }

    const T = id => m.byId('tickets', id), Dl = id => m.byId('deals', id), C = id => m.byId('cares', id), B = id => m.byId('bookings', id), H = id => m.byId('handovers', id);
    const A = {
      newTicket: () => form({ title: 'Ticket mới', sub: 'Trùng số điện thoại thì ticket gắn vào hồ sơ khách đã có', ok: 'Tạo ticket',
        fields: [{ k: 'name', label: 'Tên khách', ph: 'Ví dụ: Nguyễn Thu Hà' }, { k: 'phone', label: 'Số điện thoại', type: 'tel', half: true, ph: '0900 000 000' }, { k: 'src', label: 'Nguồn', type: 'select', options: X.SOURCES, half: true }, { k: 'need', label: 'Nhu cầu', ph: 'Ví dụ: Trị nám' }],
        submit: v => { const r = m.newTicket({ ...v, need: v.need.trim() || 'Chưa rõ', owner: ctx().role === 'page' ? ctx().who : null }, W()); return r.existed ? `Đã có hồ sơ ${r.cust.name}. ${r.ticket.id} gắn vào hồ sơ này` : `Đã tạo ${r.ticket.id}`; } }),
      take: id => quick(() => { m.assign(id, ctx().who, W()); return `Bạn đã nhận ${id}`; }),
      assign: id => form({ title: 'Giao ticket', sub: `${name(T(id).cust)}, nhu cầu ${T(id).need}`, ok: 'Giao việc', fields: [{ k: 's', label: 'Nhân viên Page / Telesale', type: 'pick', value: X.STAFF.page[0], options: X.STAFF.page.map(s => [s, s, `Đang giữ ${S.tickets.filter(t => t.owner === s && !['daden', 'dong'].includes(t.stage)).length} ticket`]) }],
        submit: v => { m.assign(id, v.s, W()); return `Đã giao cho ${v.s}`; } }),
      call: (id, preset) => form({ title: 'Ghi kết quả cuộc gọi', sub: `${name(T(id).cust)}, ${m.byId('cust', T(id).cust).phone}`, ok: 'Lưu',
        fields: [{ k: 'r', label: 'Kết quả', type: 'pick', value: preset || 'nghe', options: [['nghe', 'Khách nghe máy', 'Chuyển sang bước Đang tư vấn'], ['khong', 'Không liên hệ được', T(id).tries ? `Đã gọi ${T(id).tries} lần trước đó` : 'Sẽ nhắc gọi lại']] }, { k: 'note', label: 'Ghi chú', type: 'area', ph: 'Tư vấn spa sẽ đọc được ghi chú này khi khách đến' }],
        submit: v => { m.logCall(id, v.r, v.note.trim(), W()); return 'Đã ghi cuộc gọi'; } }),
      closeTicket: id => form({ title: 'Đóng ticket', sub: name(T(id).cust), ok: 'Đóng ticket', cls: 'dark', fields: [{ k: 'r', label: 'Lý do', type: 'pick', value: X.CLOSE_REASONS[0], options: X.CLOSE_REASONS.map(r => [r, r]) }], submit: v => { m.closeTicket(id, v.r, W()); return `Đã đóng ${id}`; } }),
      bookTicket: id => bookForm({ ticket: id }, T(id).cust, `Tư vấn ${T(id).need.toLowerCase()}`, T(id).tag ? 'Đặt lại lịch' : 'Đặt lịch đến spa'),
      bookDeal: id => bookForm({ deal: id }, Dl(id).cust, 'Quay lại tư vấn', 'Hẹn khách quay lại'),
      bookCare: id => { const c = C(id); bookForm({ care: id }, c.cust, c.course ? `Buổi ${Math.min(c.course.total, c.course.used + 1)} ${c.course.name}` : 'Chăm sóc tại spa', 'Đặt buổi tiếp theo'); },
      confirm: id => quick(() => { m.confirmBooking(id, W()); return `${name(B(id).cust)} đã xác nhận lịch`; }),
      cancel: id => quick(() => { m.cancelBooking(id, W()); return 'Đã hủy lịch. Khách nằm ở mục Khách không đến để đặt lại'; }),
      noshow: id => quick(() => { m.noShow(id, W()); return `${name(B(id).cust)} không đến. Page / Telesale tiếp tục chăm sóc`; }),
      checkin: id => quick(() => { const r = m.checkIn(id, W()), n = name(B(id).cust); return r.kind === 'ticket' ? `${n} đã đến. Hồ sơ chuyển sang Tư vấn spa` : r.kind === 'care' ? `${n} đã check-in, trừ 1 buổi liệu trình` : `${n} quay lại tư vấn`; }),
      walkIn: () => form({ title: 'Khách đến trực tiếp', sub: 'Khách vào thẳng công đoạn 02, không cần ticket', ok: 'Thêm vào hàng chờ', fields: [{ k: 'name', label: 'Tên khách' }, { k: 'phone', label: 'Số điện thoại', type: 'tel', half: true, ph: '0900 000 000' }, { k: 'need', label: 'Nhu cầu', half: true, ph: 'Ví dụ: Massage' }],
        submit: v => { const r = m.walkIn({ ...v, need: v.need.trim() || 'Chưa rõ' }, W()); return `${r.cust.name} đang chờ tư vấn${r.existed ? ' (khách đã có hồ sơ)' : ''}`; } }),
      accept: id => { const h = H(id), k = h.to === '02' ? 'tuvan' : 'cskh';
        if (ctx().role !== 'ql') return quick(() => { const r = m.accept(id, ctx().who, W()); return `Đã tiếp nhận ${name(h.cust)}, mở ${r.id}`; });
        form({ title: 'Phân công tiếp nhận', sub: name(h.cust), ok: 'Phân công', fields: [{ k: 's', label: h.to === '02' ? 'Chuyên viên tư vấn' : 'Nhân viên CSKH', type: 'pick', value: X.STAFF[k][0], options: X.STAFF[k].map(s => [s, s, h.to === '02' ? `Đang tư vấn ${S.deals.filter(d => d.owner === s && !['chot', 'thatbai'].includes(d.stage)).length} khách` : `Đang chăm sóc ${S.cares.filter(c => c.owner === s).length} khách`]) }], submit: v => { const r = m.accept(id, v.s, W()); return `${v.s} tiếp nhận ${name(h.cust)}, mở ${r.id}`; } }); },
      decline: id => form({ title: 'Trả lại đề xuất', sub: name(H(id).cust), ok: 'Trả lại CSKH', cls: 'dark', fields: [{ k: 'r', label: 'Lý do', type: 'pick', value: 'Khách chưa sẵn sàng', options: [['Khách chưa sẵn sàng', 'Khách chưa sẵn sàng'], ['Thông tin chưa đủ', 'Thông tin chưa đủ'], ['Trùng với Deal đang mở', 'Trùng với Deal đang mở']] }], submit: v => { m.decline(id, v.r, W()); return 'Đã trả lại cho CSKH'; } }),
      quote: id => { const d = Dl(id), cap = m.discCap(ctx().role); form({ title: d.items.length ? 'Sửa báo giá' : 'Lập báo giá', sub: `${name(d.cust)}, nhu cầu ${d.need}`, ok: 'Lưu báo giá', fields: [{ k: 'items', label: 'Gói và sản phẩm', type: 'items', value: d.items }, { k: 'disc', label: 'Giảm giá (%)', type: 'number', value: d.disc, min: 0, step: 1, hint: `Vai trò của bạn được giảm tối đa ${cap}%` }],
        live: v => { const it = v.items || [], sum = it.reduce((a, i) => a + X.PRICES.find(p => p.n === i.n).p * i.qty, 0), dc = Math.max(0, Math.min(100, +v.disc || 0)); return `Khách trả <b>${m.money(sum * (1 - dc / 100))}</b>`; },
        submit: v => { m.quote(id, v.items || [], Number(v.disc) || 0, W()); return `Đã lưu báo giá ${m.money(m.dealValue(d))}`; } }); },
      win: id => { const d = Dl(id), v0 = m.dealValue(d); if (!d.items.length) return A.quote(id); form({ title: 'Chốt Deal, tạo đơn hàng', sub: `${name(d.cust)}, ${d.items.map(i => i.n).join(', ')}`, ok: 'Chốt và tạo đơn', cls: 'teal', fields: [{ k: 'paid', label: `Khách trả hôm nay (đơn ${m.money(v0)})`, type: 'number', value: v0, min: 0, step: 1000 }],
        live: v => { const o = v0 - (+v.paid || 0); return o > 0 ? `Khách còn nợ <b>${m.money(o)}</b>` : 'Thu đủ. Khách tự chuyển sang CSKH sau khi chốt.'; }, submit: v => { const r = m.win(id, Number(v.paid) || 0, W()); return `Đã tạo ${r.order.id}. ${name(d.cust)} chuyển sang CSKH`; } }); },
      hold: id => form({ title: 'Khách chưa chốt', sub: name(Dl(id).cust), ok: 'Lưu', fields: [{ k: 'r', label: 'Lý do', type: 'pick', value: X.HOLD_REASONS[0], options: X.HOLD_REASONS.map(r => [r, r]) }, { k: 'day', label: 'Liên hệ lại ngày', type: 'date', value: isoDay(S.now + 2 * X.DAY), min: isoDay(S.now), half: true }, { k: 'time', label: 'Giờ', type: 'time', value: '10:00', half: true }],
        submit: v => { if (!v.day || !v.time) throw new X.CrmError('Chọn ngày giờ liên hệ lại.'); m.hold(id, v.r, toMs(v.day, v.time), W()); return 'Đã chuyển sang Khách chưa chốt'; } }),
      lose: id => form({ title: 'Deal thất bại', sub: name(Dl(id).cust), ok: 'Ghi nhận', cls: 'dark', fields: [{ k: 'r', label: 'Lý do', type: 'pick', value: X.LOSE_REASONS[0], options: X.LOSE_REASONS.map(r => [r, r]) }], submit: v => { m.lose(id, v.r, W()); return 'Đã ghi nhận lý do thất bại'; } }),
      sellOnline: id => form({ title: 'Tạo đơn online', sub: `${name(T(id).cust)}. Đơn online chuyển thẳng sang CSKH`, ok: 'Tạo đơn', cls: 'teal', fields: [{ k: 'n', label: 'Sản phẩm hoặc gói', type: 'select', value: 'Serum dưỡng ẩm', options: X.PRICES.map(p => [p.n, `${p.n} · ${m.money(p.p)}`]) }, { k: 'q', label: 'Số lượng', type: 'number', value: 1, min: 1, max: 20, half: true }, { k: 'paid', label: 'Khách đã trả (đ)', type: 'number', value: 650000, min: 0, half: true, step: 1000 }],
        live: v => `Giá trị đơn <b>${m.money(X.PRICES.find(p => p.n === v.n).p * (+v.q || 0))}</b>`, submit: v => { const r = m.sellOnline(id, v.n, Math.floor(+v.q) || 0, Number(v.paid) || 0, W()); return `Đã tạo ${r.order.id}, chuyển sang CSKH`; } }),
      logCare: id => form({ title: 'Ghi chăm sóc', sub: name(C(id).cust), ok: 'Lưu', fields: [{ k: 't', label: 'Nội dung trao đổi', type: 'area', ph: 'Ví dụ: Khách dùng serum 3 ngày, da không kích ứng' }], submit: v => { m.logCare(id, v.t, W()); if (C(id).stage === 'saumua') m.moveCare(id, 'sudung', W()); return 'Đã ghi vào lịch sử chăm sóc'; } }),
      rate: id => form({ title: 'Ghi đánh giá của khách', sub: name(C(id).cust), ok: 'Lưu đánh giá', fields: [{ k: 's', label: 'Mức hài lòng', type: 'pick', value: '5', options: [['5', '5 sao', 'Rất hài lòng'], ['4', '4 sao', 'Hài lòng'], ['3', '3 sao', 'Tạm được, cần xử lý'], ['2', '2 sao', 'Chưa hài lòng'], ['1', '1 sao', 'Rất không hài lòng']] }, { k: 't', label: 'Nhận xét', type: 'area' }], submit: v => { const f = m.rate(id, +v.s, v.t.trim(), W()); return f.status === 'mo' ? 'Đã lưu. Đánh giá thấp nằm ở mục Phản hồi & Khiếu nại' : 'Đã lưu đánh giá'; } }),
      resolve: id => form({ title: 'Xử lý phản hồi', sub: name(m.byId('feedback', id).cust), ok: 'Xong', fields: [{ k: 't', label: 'Đã xử lý thế nào', type: 'area', ph: 'Ví dụ: Gọi xin lỗi, tặng 1 buổi cổ vai gáy' }], submit: v => { m.resolveFeedback(id, v.t, W()); return 'Đã xử lý phản hồi'; } }),
      need: cid => form({ title: 'Khách có nhu cầu mới', sub: name(cid), ok: 'Chuyển', fields: [{ k: 'n', label: 'Khách muốn gì', ph: 'Ví dụ: Gói dưỡng sau trị mụn' }, { k: 't', label: 'Chuyển cho', type: 'pick', value: 'tuvan', options: [['tuvan', 'Tư vấn spa', 'Khách muốn mua. Tư vấn spa nhận thì mới thành Deal'], ['page', 'Page / Telesale', 'Khách mới hỏi thêm. Tạo ticket mới để tư vấn online']] }], submit: v => { const r = m.newNeed(cid, v.t, v.n, W()); return r.kind === 'ticket' ? `Đã tạo ${r.ticket.id} cho Page / Telesale` : 'Đã gửi đề xuất, chờ Tư vấn spa tiếp nhận'; } }),

      ticketMore: id => { const t = T(id), b = m.openBooking(x => x.ticket === id); menu(name(t.cust), [t.stage !== 'moi' && t.stage !== 'lienhe' && ['Ghi cuộc gọi', () => A.call(id), 'phone'], [b ? 'Đổi lịch hẹn' : 'Đặt lịch', () => A.bookTicket(id), 'calendar'], b && ['Khách hủy lịch', () => A.cancel(b.id), 'calx'], b && b.when < S.now && ['Khách không đến', () => A.noshow(b.id), 'calx'], ['Tạo đơn online', () => A.sellOnline(id), 'bag'], ['Đóng ticket', () => A.closeTicket(id), 'x']]); },
      dealMore: id => { const d = Dl(id); menu(name(d.cust), [[d.items.length ? 'Sửa báo giá' : 'Lập báo giá', () => A.quote(id), 'file'], d.items.length && ['Chốt Deal', () => A.win(id), 'check'], ['Khách chưa chốt', () => A.hold(id), 'pause'], ['Hẹn quay lại tư vấn', () => A.bookDeal(id), 'calendar'], ['Thất bại', () => A.lose(id), 'x']]); },
      careMore: id => { const c = C(id); menu(name(c.cust), [['Ghi chăm sóc', () => A.logCare(id), 'phone'], (!c.course || m.left(c) > 0) && ['Đặt lịch', () => A.bookCare(id), 'calendar'], ['Ghi đánh giá', () => A.rate(id), 'heart'], ['Khách có nhu cầu mới', () => A.need(c.cust), 'repeat']]); },
      bookingMore: id => { const b = B(id); menu(name(b.cust), [['Đổi lịch hẹn', () => b.ticket ? A.bookTicket(b.ticket) : b.deal ? A.bookDeal(b.deal) : A.bookCare(b.care), 'calendar'], b.status === 'cho' && ['Khách xác nhận', () => A.confirm(id), 'check'], ['Khách hủy lịch', () => A.cancel(id), 'calx']]); }
    };

    /* Kéo thẻ sang cột khác: chạy đúng thao tác của bước đó, không cho nhảy cóc */
    function drop(kind, id, col) {
      if (kind === 'ticket') {
        const t = T(id), b = m.openBooking(x => x.ticket === id);
        if (t.stage === col) return;
        if (col === 'lienhe') return A.call(id, 'khong');
        if (col === 'tuvan') return A.call(id, 'nghe');
        if (col === 'chotlich') return A.bookTicket(id);
        if (col === 'xacnhan') return b ? A.confirm(b.id) : toast('Cần chốt lịch trước khi xác nhận');
        if (col === 'daden') return b ? A.checkin(b.id) : toast('Khách chưa có lịch hẹn');
        return toast('Không chuyển ngược về Tiếp nhận mới');
      }
      if (kind === 'deal') {
        if (Dl(id).stage === col) return;
        const f = { baogia: A.quote, chuachot: A.hold, chot: A.win, thatbai: A.lose }[col];
        return f ? f(id) : toast('Không chuyển ngược về bước này');
      }
      if (C(id).stage === col) return;
      if (col === 'nhucau' && !C(id).rating) return A.rate(id);
      quick(() => { m.moveCare(id, col, W()); return 'Đã chuyển bước chăm sóc'; });
    }
    return { run: (act, id) => A[act](id), drop, close, form, menu, quick, toMs, isoDay };
  };
})(typeof window !== 'undefined' ? window : globalThis);
