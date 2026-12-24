/* V5 – Chat đa kênh: tin nhắn và bình luận từ Facebook, TikTok, Zalo, Shopee trong một hộp thư. */
(function (V) {
  const { $, $$, esc, ic, mark, ava, chip, store, S, ago, opts } = V.ui, ui = V.ui, { A, C, I, F } = V;
  const st = { kind: '', ch: '', flt: '', q: '', id: null, mode: {}, draft: {}, img: {}, side: false };
  const chOf = c => V.PAGES[c.page].ch, cur = () => store.get.conv(st.id), wide = () => innerWidth > 860;
  const FLT = [['', 'Tất cả'], ['unread', 'Chưa đọc'], ['wait', 'Chưa trả lời'], ['nophone', 'Chưa có số điện thoại'], ['done', 'Đã xong']];
  const passF = (c, f) => f === 'unread' ? c.unread > 0 : f === 'wait' ? store.waiting(c) : f === 'nophone' ? !c.done && !(c.cust && store.get.cust(c.cust).phone) : f === 'done' ? c.done : !c.done;
  const base = () => S.convs.filter(c => store.seeConv(c)); /* theo quyền: khách của mình, và hội thoại mới nếu được tiếp nhận */
  const list = () => base().filter(c => (!st.kind || c.kind === st.kind) && (!st.ch || chOf(c) === st.ch) && passF(c, st.flt) && (!st.q || V.plain(c.name + ' ' + c.msgs.map(m => m.x).join(' ') + (c.cust ? store.get.cust(c.cust).phone : '')).includes(V.plain(st.q)))).sort((a, b) => store.lastMsg(b).t - store.lastMsg(a).t);

  V.views.chat = (el, arg) => {
    if (arg && store.get.conv(arg) && store.seeConv(store.get.conv(arg))) st.id = arg; else if (!arg && !wide()) st.id = null; else if ((!cur() || !store.seeConv(cur())) && wide()) st.id = list()[0]?.id || null;
    if (arg && cur()) { cur().unread = 0; if (!list().includes(cur())) { st.kind = st.ch = st.q = ''; st.flt = cur().done ? 'done' : ''; } }
    el.innerHTML = `<section class="zcard zinbox" aria-label="Danh sách hội thoại"></section><section class="zcard zthread" aria-label="Nội dung hội thoại"></section><aside class="zside" aria-label="Thông tin khách"></aside>`;
    el.classList.toggle('opened', !!st.id && !wide()); inbox(); thread(); side();
  };

  function inbox() {
    const B = base(), un = f => B.filter(c => c.unread && f(c)).length;
    $('.zinbox').innerHTML = `<div class="zin-h">
      <div class="zseg" role="group" aria-label="Loại hội thoại">${[['', 'Tất cả'], ['msg', 'Tin nhắn'], ['cmt', 'Bình luận']].map(([k, n]) => `<button type="button" data-a="ckind" data-v="${k}" aria-pressed="${st.kind === k}">${n}</button>`).join('')}</div>
      <div class="zchs" role="group" aria-label="Kênh"><button type="button" data-a="cch" data-v="" aria-pressed="${!st.ch}">Mọi kênh</button>${Object.entries(V.CHANNELS).map(([k, c]) => { const n = un(x => chOf(x) === k); return `<button type="button" data-a="cch" data-v="${k}" aria-pressed="${st.ch === k}" aria-label="${c.n}${n ? `, ${n} chưa đọc` : ''}" title="${c.n}">${mark(k)}${n ? `<b>${n}</b>` : ''}</button>`; }).join('')}</div>
      <div class="zrow"><label class="zinp">${ic('search')}<input id="z-cq" type="search" value="${esc(st.q)}" placeholder="Tìm trong hội thoại" aria-label="Tìm trong hội thoại" data-i="cq"></label><select class="zsel" data-c="cflt" aria-label="Lọc hội thoại">${opts(FLT, st.flt)}</select></div>
    </div><div class="zlist"></div>`; rows();
  }
  function rows() {
    const L = list();
    $('.zlist').innerHTML = L.map(c => { const l = store.lastMsg(c), hidden = l.hidden; return `<button type="button" class="zconv${c.id === st.id ? ' on' : ''}${c.unread ? ' un' : ''}" data-a="copen" data-v="${c.id}"${c.id === st.id ? ' aria-current="true"' : ''}>${ava(c.name, chOf(c))}<span class="zconv-b"><span class="zconv-t"><b>${esc(c.name)}</b><time>${ago(l.t)}</time></span><span class="zconv-x">${l.f === 'out' ? 'Bạn: ' : ''}${esc(hidden ? 'Bình luận đã ẩn' : l.x || 'Hình ảnh')}</span><span class="zconv-m">${c.kind === 'cmt' ? chip(ic('cmt') + V.CHANNELS[chOf(c)].cmt, 'line') : ''}${c.owner ? chip(esc(c.owner)) : chip('Chưa giao', 'warn')}</span></span>${c.unread ? `<b class="zcount">${c.unread}</b>` : ''}</button>`; }).join('') || `<div class="zempty">${ic('chat')}<p>Không có hội thoại nào khớp bộ lọc.</p><button class="zbtn sm" type="button" data-a="cclear">Bỏ lọc</button></div>`;
  }

  /* ---------- Nội dung ---------- */
  const modes = c => c.kind === 'msg' ? [['pub', 'Trả lời'], ['note', 'Ghi chú nội bộ']] : [['pub', 'Trả lời công khai'], ...(V.CHANNELS[chOf(c)].dm ? [['dm', 'Nhắn riêng']] : []), ['note', 'Ghi chú nội bộ']];
  const HINT = { pub: 'Nhập nội dung, Enter để gửi, Shift + Enter để xuống dòng', dm: 'Khách nhận được trong tin nhắn riêng, không hiện công khai', note: 'Chỉ nhân viên thấy ghi chú này' };
  function thread() {
    const c = cur(), el = $('.zthread'); if (!c) { el.innerHTML = `<div class="zempty">${ic('chat')}<p>Chọn một hội thoại để xem nội dung.</p></div>`; return; }
    const ch = chOf(c), m = st.mode[c.id] || 'pub';
    el.innerHTML = `<header class="zth-h"><button class="zsq bare zback" type="button" data-a="cback" aria-label="Về danh sách">${ic('left')}</button>${ava(c.name, ch)}<div class="zth-n"><h2>${esc(c.name)}</h2><small>${V.CHANNELS[ch].n}, ${esc(V.PAGES[c.page].n)}</small></div>
      <select class="zsel" data-c="cowner" aria-label="Người phụ trách hội thoại">${opts([['', 'Chưa giao'], ...V.STAFF], c.owner).replace(/>([^<]+)<\/option>/g, (m, n) => V.USERS[n] ? `>${n}, ${V.DEPTS[V.USERS[n].r]}</option>` : m)}</select>
      <button class="zbtn" type="button" data-a="cdone">${ic(c.done ? 'undo' : 'check')}<span>${c.done ? 'Mở lại' : 'Đánh dấu xong'}</span></button><button class="zsq zside-t" type="button" data-a="cside" aria-label="Thông tin khách">${ic('panel')}</button></header>
      <div class="zmsgs" tabindex="0" aria-label="Tin nhắn"></div>
      <form class="zcomp ${m}" data-f="csend"><div class="ztabs">${modes(c).map(([k, n]) => `<button type="button" data-a="cmode" data-v="${k}" aria-pressed="${m === k}">${k === 'note' ? ic('lock') : ''}${n}</button>`).join('')}</div><div class="zimgs"></div>
      <textarea id="z-msg" rows="2" data-i="cdraft" placeholder="${HINT[m]}" aria-label="Nội dung trả lời">${esc(st.draft[c.id] || '')}</textarea>
      <div class="zcomp-b"><button class="zbtn sm" type="button" data-a="cquick">${ic('bolt')}<span>Mẫu trả lời</span></button><label class="zsq bare" title="Gửi ảnh">${ic('img')}<input type="file" accept="image/*" class="zsr" data-c="cimg" aria-label="Gửi ảnh"></label><button class="zsq bare" type="button" data-a="cemoji" aria-label="Biểu tượng cảm xúc">${ic('smile')}</button><span class="zgrow"></span><button class="zbtn pri" type="submit">${ic(m === 'note' ? 'note' : 'send')}<span>${m === 'note' ? 'Lưu ghi chú' : 'Gửi'}</span></button></div></form>`;
    msgs(); imgs();
  }
  const mark2 = x => esc(x).replace(/(?:\+?84|0)(?:[ .-]?\d){9}(?!\d)/g, p => `<button type="button" class="zph" data-a="cphone" data-v="${V.digits(p)}" title="Lưu số điện thoại này">${p}</button>`);
  function msgs() {
    const c = cur(), ch = chOf(c), box = $('.zmsgs'); let day = '';
    const post = c.post && `<article class="zpost"><span class="zthumb ${ch}">${ic(c.post.k === 'Video' ? 'play' : c.post.k === 'Sản phẩm' ? 'bag' : 'img')}</span><div><small>${c.post.k} của ${esc(V.PAGES[c.page].n)}, ${V.dm(c.post.t)}</small><p>${esc(c.post.x)}</p><small>${c.post.like ? `${c.post.like.toLocaleString('vi-VN')} lượt thích, ` : ''}${c.post.cmt} ${V.CHANNELS[ch].cmt.toLowerCase()}</small></div></article>`;
    const last = c.msgs.filter(m => m.f === 'in').at(-1), old = c.kind === 'msg' && ch === 'fb' && last && store.now() - last.t > V.DAY;
    box.innerHTML = (post || '') + c.msgs.map(m => {
      const d = V.dm(m.t), sep = d !== day ? `<div class="zday">${V.day0(m.t) === V.day0(store.now()) ? 'Hôm nay' : V.day0(m.t) === V.day0(store.now()) - V.DAY ? 'Hôm qua' : d}</div>` : ''; day = d;
      if (m.f === 'sys') return `${sep}<div class="zsys">${ic('bolt')}${esc(m.x)}</div>`;
      const body = `${m.stars ? `<span class="zstars" aria-label="${m.stars} sao">${'★'.repeat(m.stars)}<i>${'★'.repeat(5 - m.stars)}</i></span>` : ''}${m.img ? `<img src="${esc(m.img)}" alt="Ảnh đã gửi">` : ''}${m.x ? `<p>${m.f === 'in' ? mark2(m.x) : esc(m.x)}</p>` : ''}`;
      if (c.kind === 'cmt' && m.f !== 'note') return `${sep}<div class="zcm ${m.f}${m.hidden ? ' hid' : ''}">${ava(m.f === 'in' ? c.name : 'EZS')}<div><div class="zbub"><b>${esc(m.f === 'in' ? c.name : V.PAGES[c.page].n)}</b>${body}</div><div class="zcm-a"><time>${ago(m.t)}</time>${m.f === 'in' ? `<button type="button" data-a="cto" data-v="pub">Trả lời</button>${ch !== 'shopee' ? `<button type="button" data-a="clike" data-v="${m.id}" aria-pressed="${!!m.liked}">${m.liked ? 'Đã thích' : 'Thích'}</button><button type="button" data-a="chide" data-v="${m.id}">${m.hidden ? 'Hiện lại' : 'Ẩn'}</button>` : ''}${V.CHANNELS[ch].dm ? '<button type="button" data-a="cto" data-v="dm">Nhắn riêng</button>' : ''}` : `<span>${esc(m.who)}</span>`}${m.hidden ? '<span>Đã ẩn với người khác</span>' : ''}</div></div></div>`;
      return `${sep}<div class="zmsg ${m.f}"><div class="zbub">${m.f === 'note' ? `<b>${ic('lock')}Ghi chú nội bộ</b>` : ''}${body}</div><small>${V.hm(m.t)}${m.who ? `, ${esc(m.who)}` : ''}${m.st ? `, ${m.st.toLowerCase()}` : ''}</small></div>`;
    }).join('') + (old ? `<div class="zwarn">${ic('info')}Khách nhắn lần cuối đã hơn 24 giờ. Facebook giới hạn gửi tin ngoài khung này, nên gọi điện cho khách.</div>` : '');
    box.scrollTop = box.scrollHeight;
  }
  function imgs() { const c = cur(), u = c && st.img[c.id]; $('.zimgs').innerHTML = u ? `<img src="${esc(u)}" alt="Ảnh sắp gửi"><button class="zsq bare" type="button" data-a="cunimg" aria-label="Bỏ ảnh">${ic('x')}</button>` : ''; }

  /* ---------- Thông tin khách ---------- */
  function side() {
    const c = cur(), el = $('.zside'); el.classList.toggle('show', st.side); if (!c) { el.innerHTML = ''; return; }
    const k = c.cust && store.get.cust(c.cust), open = k ? store.openRecs(k.id) : [], busy = open.some(t => t.k !== 'cskh'), old = k && !open.length && store.recsOf(k.id).at(-1), found = !k?.phone && c.msgs.filter(m => m.f === 'in').map(m => V.findPhone(m.x)).filter(Boolean).at(-1), others = k ? store.convsOf(k.id).filter(x => x.id !== c.id && store.seeConv(x)) : [];
    const tags = k ? k.tags : c.tags;
    el.innerHTML = `<div class="zcard zcus"><button class="zsq bare zside-x" type="button" data-a="cside" aria-label="Đóng thông tin khách">${ic('x')}</button><div class="zcus-h">${ava(c.name, null, 'big')}<div><h3>${esc(k ? k.name : c.name)}</h3>${k?.phone ? `<a href="tel:${k.phone}">${V.phoneFmt(k.phone)}</a>` : '<small>Chưa có số điện thoại</small>'}</div></div>
      <div class="ztags">${k ? chip('#' + k.id, 'id') : ''}${tags.map(x => ui.tag(x, `<button type="button" data-a="cuntag" data-v="${esc(x)}" aria-label="Bỏ nhãn ${esc(x)}">${ic('x')}</button>`)).join('')}<button class="zchip add" type="button" data-a="ctag">${ic('plus')}Nhãn</button></div>
      ${k?.phone ? '' : `<form class="zphone" data-f="cphone">${found ? `<p>${ic('info')}Khách có nhắn số ${V.phoneFmt(found)}</p>` : ''}<div class="zrow"><input id="z-phone" class="zin" inputmode="tel" name="phone" value="${found ? V.phoneFmt(found) : ''}" placeholder="Số điện thoại" aria-label="Số điện thoại"><button class="zbtn pri" type="submit">Lưu số</button></div></form>`}</div>
      ${open.map(t => `<div class="zcard"><button type="button" class="zitem" data-a="rgo" data-v="${t.id}"><span class="zib">${ic(ui.ICON[t.k])}</span><span><b>${V.KIND[t.k]} ${t.id}</b><small>${esc(t.need || 'Chưa ghi nhu cầu')}</small></span>${ic('right')}</button><dl class="zkv"><div><dt>Bộ phận</dt><dd>${V.DEPTS[t.k]}</dd></div><div><dt>Trạng thái</dt><dd><i class="zdot" style="--c:${ui.stat(t)[1]}"></i>${esc(ui.stat(t)[0])}</dd></div><div><dt>Phụ trách</dt><dd>${esc(t.owner || 'Chưa giao')}</dd></div><div><dt>Việc tiếp theo</dt><dd>${esc(store.nextTask(t)?.x || 'Chưa có')}</dd></div>${t.booking?.st === 'cho' ? `<div><dt>Lịch hẹn</dt><dd>${ui.when(t.booking.at)}</dd></div>` : ''}${t.k === 'cskh' && store.cardOf(t) ? `<div><dt>Liệu trình</dt><dd>${ui.bar(store.cardOf(t).used, store.cardOf(t).total)}</dd></div>` : ''}</dl></div>`).join('')}
      ${busy ? '' : `<div class="zcard zpad"><h4>${open.length ? 'Khách có nhu cầu mới' : old ? `Hồ sơ trước: ${old.id}` : 'Chưa có ticket'}</h4><p class="zmut">${open.length ? 'Tạo ticket để Page/Telesales tư vấn và đặt lịch.' : old ? esc(ui.stat(old)[0]) : 'Tạo ticket để Page/Telesales gọi và theo dõi khách này.'}</p><button class="zbtn full" type="button" data-a="cticket">${ic('plus')}Tạo ticket</button></div>`}
      ${k ? `<div class="zcard zpad"><h4><label for="z-cnote">Ghi chú về khách</label></h4><textarea id="z-cnote" class="zin" rows="3" data-c="cnote" placeholder="Tình trạng da, sở thích, lưu ý khi tư vấn">${esc(k.note)}</textarea></div>` : ''}
      ${others.length ? `<div class="zcard"><h4 class="zpad b0">Hội thoại khác của khách</h4>${others.map(x => `<button type="button" class="zitem" data-a="copen" data-v="${x.id}">${mark(chOf(x))}<span><b>${esc(V.PAGES[x.page].n)}</b><small>${esc(store.lastMsg(x).x)}</small></span>${ic('right')}</button>`).join('')}</div>` : ''}`;
  }
  const all = () => { rows(); msgs(); side(); ui.counts(); };

  A.ckind = el => { st.kind = el.dataset.v; inbox(); }; A.cch = el => { st.ch = el.dataset.v; inbox(); }; A.cclear = () => { st.kind = st.ch = st.flt = st.q = ''; inbox(); };
  C.cflt = el => { st.flt = el.value; rows(); }; I.cq = el => { st.q = el.value; rows(); };
  A.copen = el => { st.side = false; const id = el.dataset.v; if (ui.arg === id) { st.id = id; ui.render(); } else ui.go('chat', id); if (wide()) $('#z-msg')?.focus({ preventScroll: true }); };
  A.cback = () => { st.id = null; ui.go('chat'); };
  A.cside = () => { st.side = !st.side; $('.zside').classList.toggle('show', st.side); };
  C.cowner = el => { cur().owner = el.value; rows(); ui.toast(el.value ? `Đã giao hội thoại cho ${el.value}` : 'Hội thoại chưa có người phụ trách'); };
  A.cdone = () => { const c = cur(); c.done = !c.done; c.unread = 0; rows(); thread(); ui.counts(); ui.toast(c.done ? 'Đã chuyển vào mục Đã xong' : 'Đã mở lại hội thoại'); };
  A.cmode = el => { st.mode[st.id] = el.dataset.v; thread(); $('#z-msg').focus(); }; A.cto = A.cmode;
  I.cdraft = el => { st.draft[st.id] = el.value; el.style.height = 'auto'; el.style.height = Math.min(160, el.scrollHeight) + 'px'; };
  C.cimg = el => { const f = el.files[0]; if (f) { st.img[st.id] = URL.createObjectURL(f); imgs(); } }; A.cunimg = () => { delete st.img[st.id]; imgs(); };
  F.csend = () => {
    const c = cur(), m = st.mode[c.id] || 'pub', x = $('#z-msg').value, img = st.img[c.id]; let to = null;
    if (m === 'dm') to = store.privateReply(c.id, x); else store.send(c.id, x, { note: m === 'note', img });
    delete st.draft[c.id]; delete st.img[c.id]; if (m !== 'pub') st.mode[c.id] = 'pub'; thread(); rows(); side(); ui.counts(); $('#z-msg').focus();
    if (to) ui.toast('Đã nhắn riêng. Khách trả lời sẽ vào mục Tin nhắn.');
  };
  V.ui.root.addEventListener('keydown', e => { if (e.target.id === 'z-msg' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } });
  const insert = x => { const t = $('#z-msg'), a = t.selectionStart, b = t.selectionEnd; t.value = t.value.slice(0, a) + x + t.value.slice(b); t.selectionStart = t.selectionEnd = a + x.length; I.cdraft(t); t.focus(); };
  /* Mẫu trả lời: mẫu của bộ phận đang giữ khách lên trước */
  A.cquick = el => { const k = store.openRecs(cur().cust)[0]?.k || 'page', L = V.QUICK.map((q, i) => [q, i]), g = (n, f) => { const M = L.filter(([q]) => f(q)); return M.length ? `<div class="zpop-h">${n}</div><div class="zpop-l">${M.map(([q, i]) => `<button type="button" data-a="cuse" data-v="${i}"><span><b>${esc(q.n)}</b><small>${esc(q.x)}</small></span></button>`).join('')}</div>` : ''; }; ui.pop(el, g(`Mẫu của ${V.DEPTS[k]}`, q => q.d === k) + g('Dùng chung', q => !q.d) + g('Mẫu khác', q => q.d && q.d !== k), 380); };
  A.cuse = el => { ui.unpop(); insert(V.QUICK[el.dataset.v].x); };
  A.cemoji = el => ui.pop(el, `<div class="zemo">${[...'😊😍🥰😘👍🙏🌸🌷💐✨❤️🎁'.match(/\p{Extended_Pictographic}\uFE0F?/gu)].map(x => `<button type="button" data-a="cemo" data-v="${x}">${x}</button>`).join('')}</div>`, 232); A.cemo = el => { ui.unpop(); insert(el.dataset.v); };
  A.clike = el => { const m = cur().msgs.find(x => x.id === el.dataset.v); m.liked = !m.liked; msgs(); }; A.chide = el => { const m = cur().msgs.find(x => x.id === el.dataset.v); m.hidden = !m.hidden; rows(); msgs(); ui.toast(m.hidden ? 'Đã ẩn bình luận' : 'Đã hiện lại bình luận'); };
  const save = p => { const r = store.savePhone(st.id, p); all(); ui.toast(r.existed ? `Số này đã có, đã gắn hội thoại vào khách ${r.cust.name}` : r.ticket ? `Đã lưu số. Khách có ticket ${r.ticket.id}` : 'Đã lưu số điện thoại'); };
  F.cphone = f => save(f.phone.value); A.cphone = el => { const k = cur().cust && store.get.cust(cur().cust); if (k?.phone === el.dataset.v) return ui.toast('Số này đã được lưu'); save(el.dataset.v); };
  const tagsOf = () => { const c = cur(); return c.cust ? store.get.cust(c.cust).tags : c.tags; };
  A.ctag = el => { const G = S.labels.map(g => [g.n, g.items.filter(x => !tagsOf().includes(x.n))]).filter(g => g[1].length); ui.pop(el, G.map(([n, L]) => `<div class="zpop-h">${esc(n)}</div><div class="zpop-l">${L.map(x => `<button type="button" data-a="caddtag" data-v="${esc(x.n)}"><i class="zdot" style="--c:${x.color}"></i><span>${esc(x.n)}</span></button>`).join('')}</div>`).join('') || '<p class="znone">Đã gắn hết các nhãn.</p>', 220); };
  A.caddtag = el => { tagsOf().push(el.dataset.v); ui.unpop(); side(); }; A.cuntag = el => { const L = tagsOf(); L.splice(L.indexOf(el.dataset.v), 1); side(); };
  C.cnote = el => { store.get.cust(cur().cust).note = el.value; ui.toast('Đã lưu ghi chú'); };
  A.cticket = () => { const c = cur(), k = c.cust && store.get.cust(c.cust), ph = k?.phone || c.msgs.map(m => V.findPhone(m.x)).filter(Boolean).at(-1) || ''; V.ticketForm({ name: k?.name || c.name, phone: ph, src: V.CHANNELS[chOf(c)].n, owner: c.owner, b: V.PAGES[c.page].b, conv: c.id }); };
})(globalThis.V5);
