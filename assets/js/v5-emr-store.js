/* V5 – bệnh án điện tử, phiếu buổi laser, đơn thuốc: dữ liệu mẫu và luật nghiệp vụ, không đụng tới giao diện.
   Chỉ chạy ở cơ sở đã khai đủ giấy phép hoạt động và mã cơ sở khám bệnh, chữa bệnh (Cài đặt, Phòng khám và liên thông).
   Bệnh án: nháp → bác sĩ ký → khóa. Sau khi ký chỉ thêm được mục bổ sung, đính chính có lý do; mọi lần xem, sửa, ký, xuất đều vào nhật ký.
   Danh mục bệnh, chống chỉ định, mức phản ứng và giới hạn máy ở đây là mẫu: bác sĩ phụ trách chuyên môn phải duyệt lại trước khi dùng thật. */
(function (g) {
  const V = g.V5, { DAY, HOUR, MIN, day0, plain } = V, must = (ok, msg) => { if (!ok) throw new V.V5Error(msg); };

  /* ---------- Danh mục ---------- */
  const JOBS = { bs: 'Bác sĩ', dd: 'Điều dưỡng', ys: 'Y sĩ', kt: 'Kỹ thuật viên' };
  const USES = { nam: 'Trị nám, sắc tố', long: 'Triệt lông', seo: 'Sẹo, tái tạo bề mặt da' };
  const BA_ST = { nhap: ['Đang lập', '#EA9420'], ky: ['Đã ký', '#3C9A5F'], dong: ['Đã kết thúc', '#8A8178'] };
  const RX_ST = { cho: ['Chờ gửi', '#EA9420'], dang: ['Đang gửi', '#3B82C4'], gui: ['Đã gửi', '#3C9A5F'], loi: ['Gửi lỗi', '#D9483B'], huy: ['Đã hủy', '#8A8178'] };
  const SEX = { '': 'Chưa chọn', nu: 'Nữ', nam: 'Nam' }, SKIN = { 1: 'I, luôn cháy nắng, không sạm', 2: 'II, dễ cháy nắng, ít sạm', 3: 'III, đôi khi cháy nắng, sạm dần', 4: 'IV, ít cháy nắng, dễ sạm', 5: 'V, da nâu, hiếm khi cháy nắng', 6: 'VI, da đen, không cháy nắng' };
  /* Rút gọn từ ICD-10 cho da liễu, laser. Khi triển khai nạp danh mục dùng chung của Bộ Y tế */
  const ICD = [['L81.1', 'Nám da'], ['L81.0', 'Tăng sắc tố sau viêm'], ['L81.2', 'Tàn nhang'], ['L81.3', 'Dát cà phê sữa'], ['L81.4', 'Tăng sắc tố melanin khác'], ['L70.0', 'Trứng cá thường'], ['L90.5', 'Sẹo và xơ hóa da'], ['L91.0', 'Sẹo lồi'], ['L68.0', 'Rậm lông'], ['L82', 'Dày sừng tiết bã'], ['D22.9', 'Nốt ruồi, vị trí không xác định'], ['D18.0', 'U máu'], ['Z41.1', 'Phẫu thuật thẩm mỹ khác'], ['Z41.8', 'Thủ thuật khác không nhằm chữa bệnh']];
  /* stop: không được làm, ask: phải có bác sĩ cho phép trong ngày */
  const RISKS = [['nhiem', 'Vùng điều trị đang viêm, nhiễm trùng hoặc có vết thương hở', 'stop'], ['nghi', 'Có tổn thương nghi ngờ, chưa được bác sĩ khám', 'stop'], ['thai', 'Đang mang thai hoặc cho con bú', 'ask'], ['iso', 'Uống isotretinoin trong 6 tháng gần đây', 'ask'], ['nhay', 'Đang dùng thuốc làm da nhạy ánh sáng', 'ask'], ['nang', 'Phơi nắng hoặc nhuộm da trong 4 tuần gần đây', 'ask'], ['seoloi', 'Cơ địa sẹo lồi', 'ask'], ['dk', 'Động kinh nhạy ánh sáng', 'ask']];
  /* mức 0: theo dõi thường, 1: CSKH gọi hỏi thăm, 2: báo bác sĩ và buổi sau phải có bác sĩ cho phép */
  const REACTS = [['ok', 'Không có gì bất thường', 0], ['do', 'Đỏ nhẹ', 0], ['rat', 'Đỏ rát kéo dài', 1], ['phu', 'Phù nề', 1], ['sam', 'Tăng sắc tố sau viêm', 1], ['nhat', 'Giảm sắc tố', 2], ['bong', 'Nổi bọng nước', 2], ['bo', 'Bỏng', 2]];
  const CARE = { nam: 'Bôi kem dưỡng ẩm phục hồi. Chống nắng kỹ và che chắn khi ra ngoài. Không tẩy da chết, không dùng retinol trong 7 ngày. Thấy phồng rộp, đau rát tăng thì gọi cơ sở ngay.', long: 'Không tắm nước nóng, không xông hơi trong 24 giờ. Không nhổ, không wax giữa hai buổi. Chống nắng vùng điều trị. Thấy phồng rộp, đau rát tăng thì gọi cơ sở ngay.', seo: 'Giữ sạch vùng điều trị, không bóc vảy. Bôi kem theo đơn. Tránh nắng tuyệt đối. Sốt hoặc chảy dịch thì gọi cơ sở ngay.' };
  const CONSENTS = { data: ['Lưu và xử lý dữ liệu sức khỏe', 'Khách đồng ý cho cơ sở lưu, xử lý dữ liệu sức khỏe của mình để khám, điều trị và gửi lên hệ thống của Bộ Y tế khi pháp luật yêu cầu. Khách được xem, xin bản sao và rút lại sự đồng ý.'], laser: ['Điều trị bằng laser', 'Khách đã được bác sĩ giải thích về phương pháp, số buổi dự kiến, cảm giác khi làm, các phản ứng có thể gặp (đỏ, phù nề, bọng nước, bỏng, tăng hoặc giảm sắc tố, sẹo), cách chăm sóc sau buổi và lựa chọn khác. Khách được hỏi và đồng ý điều trị.'], photo: ['Chụp và lưu ảnh điều trị', 'Khách đồng ý cho chụp ảnh vùng điều trị trước và sau buổi để theo dõi kết quả. Ảnh chỉ người điều trị xem được, không dùng để quảng cáo.'] };
  /* Thuốc mẫu. Mã thật do Cục Quản lý Dược cấp. Đơn thuốc không kê mỹ phẩm, thực phẩm bảo vệ sức khỏe */
  const DRUGS = [['MAU-0001', 'Paracetamol 500mg', 'Paracetamol 500mg', 'Viên'], ['MAU-0002', 'Acid fusidic 2%', 'Kem Acid fusidic 2% 10g', 'Tuýp'], ['MAU-0003', 'Cetirizin 10mg', 'Cetirizin 10mg', 'Viên'], ['MAU-0004', 'Hydrocortison 1%', 'Kem Hydrocortison 1% 15g', 'Tuýp'], ['MAU-0005', 'Hydroquinon 4%', 'Kem Hydroquinon 4% 20g', 'Tuýp']];
  const LIMS = { spot: ['Kích thước điểm', 'mm'], fl: ['Năng lượng', 'J/cm²'], pulse: ['Độ rộng xung', ''], hz: ['Tần số', 'Hz'] };
  const AMENDS = ['Hành chính', 'Tiền sử, dị ứng', 'Khám', 'Chẩn đoán', 'Chỉ định laser', 'Khác'];

  const useOf = n => { const k = Object.keys(V.CATALOG).find(x => V.CATALOG[x].laser && String(n || '').startsWith(x)); return k ? V.CATALOG[k].laser : ''; };
  const txt = s => String(s ?? '').trim(), num = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const vn = n => String(n).replace('.', ',');
  const birthOk = s => { const m = txt(s).match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return false; const d = new Date(+m[3], m[2] - 1, +m[1]); return d.getMonth() === m[2] - 1 && d.getDate() === +m[1] && +m[3] > 1900; };

  const ageOf = (s, now) => { const [d, m, y] = txt(s).split('/').map(Number), t = new Date(now); return t.getFullYear() - y - (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d) ? 1 : 0); };

  function createEmr(store) {
    const { S, now, get } = store, P = (s, n = 5) => String(s).padStart(n, '0'), no = { ba: 0, pl: 0, yc: 0, dt: 0, nv: 0, may: 0 }, id = (k, p) => p + P(++no[k]);
    const E = S.emr = { clinics: {}, staff: [], devs: [], bas: [], sheets: [], asks: [], rxs: [], jobs: [] };
    const who = () => store.who(), find = (k, i) => E[k].find(x => x.id === i);

    /* ---------- Cơ sở, người hành nghề, máy ---------- */
    const staffOf = n => E.staff.find(x => x.n === n), certOk = p => !!p && !!txt(p.cert) && (!p.until || p.until > now()), devOk = d => !!d && !d.off && (!d.next || d.next > now());
    /* Lý do cơ sở chưa chạy được bệnh án điện tử. Trả về danh sách rỗng là đủ điều kiện */
    function lack(b, c = E.clinics[b]) {
      const L = []; if (!c) return ['Chưa khai thông tin phòng khám'];
      if (!txt(c.name)) L.push('Tên phòng khám theo giấy phép'); if (!txt(c.no)) L.push('Số giấy phép hoạt động'); if (!/^[0-9A-Za-z]{5}$/.test(txt(c.code))) L.push('Mã cơ sở khám bệnh, chữa bệnh (5 ký tự)');
      const h = staffOf(c.head); if (!h || h.job !== 'bs' || h.b !== b || !certOk(h)) L.push('Người chịu trách nhiệm chuyên môn là bác sĩ có giấy phép hành nghề còn hạn'); return L;
    }
    const licensed = b => !!E.clinics[b]?.on && !lack(b).length;
    /* Thẻ laser ở cơ sở đủ điều kiện chỉ trừ được buổi khi lưu phiếu laser */
    store.setSheetRule((t, x) => !!useOf(x.n) && licensed(t.b));

    /* ---------- Quyền ---------- */
    const me = () => staffOf(who()), isMed = () => store.role() === 'yk', canSee = b => store.role() === 'ql' || (isMed() && V.USERS[who()].b === b), canWrite = b => isMed() && V.USERS[who()].b === b && certOk(me()), isDoc = b => canWrite(b) && me().job === 'bs';
    function actor(b, doc) {
      must(isMed(), 'Chỉ người hành nghề của phòng khám ghi được phần này. Quản lý chỉ xem.'); must(V.USERS[who()].b === b, 'Khách thuộc cơ sở khác, bạn không ghi được.'); must(licensed(b), 'Cơ sở này chưa khai đủ giấy phép và mã cơ sở khám bệnh, chữa bệnh.');
      const p = me(); must(certOk(p), `Giấy phép hành nghề của ${who()} chưa khai hoặc đã hết hạn.`); must(!doc || p.job === 'bs', 'Việc này phải do bác sĩ làm.'); return p;
    }
    const log = (ba, k, x, note = '', w = who(), t = now()) => { ba.aud.unshift({ t, k, x, note, who: w }); return ba; };
    const BA = i => { const a = find('bas', i); must(a, 'Không tìm thấy bệnh án này.'); return a; };
    /* Mở xem cũng ghi nhật ký, mỗi người một lần trong 30 phút */
    function view(i) { const a = BA(i); must(canSee(a.b), 'Bạn không có quyền xem bệnh án này.'); if (!a.aud.some(z => z.k === 'xem' && z.who === who() && now() - z.t < 30 * MIN)) log(a, 'xem', 'Mở xem bệnh án'); return a; }

    /* ---------- Bệnh án ---------- */
    const basOf = c => E.bas.filter(x => x.cust === c), sheetsOf = a => E.sheets.filter(x => x.ba === a.id).sort((x, y) => x.at - y.at), lastSheet = a => sheetsOf(a).at(-1), rxOf = a => E.rxs.filter(x => x.ba === a.id);
    const blank = (cust, b, by, at) => { const c = get.cust(cust); return { id: id('ba', 'BA'), cust, b, st: 'nhap', at, by, signAt: null, signer: '', endAt: null, end: null, adm: { name: c.name, idk: 'cccd', idn: '', sex: '', birth: c.pf.birth || '', addr: '', job: '', nat: 'Việt Nam', phone: c.phone, bhyt: '', kin: '' }, ex: { why: '', hist: '', self: '', allergy: '', meds: '', family: '', pulse: '', bp: '', temp: '', weight: '', skin: '', lesion: '' }, dx: { main: '', sub: [], note: '' }, plan: { use: '', dev: '', area: '', n: '', gap: '', note: '' }, cons: { data: null, laser: null, photo: null }, adds: [], aud: [] }; };
    function open(cust, b) {
      actor(b); const c = get.cust(cust); must(c, 'Không tìm thấy khách này.'); const a = basOf(cust).find(x => x.b === b && x.st !== 'dong'); must(!a, `${c.name} đang có bệnh án ${a?.id}, mở bệnh án đó để ghi tiếp.`);
      const n = blank(cust, b, who(), now()), was = basOf(cust).filter(x => x.st === 'dong').at(-1); if (was) { n.adm = { ...was.adm }; ['self', 'allergy', 'meds', 'family', 'skin'].forEach(k => { n.ex[k] = was.ex[k]; }); }
      E.bas.push(n); log(n, 'lap', 'Lập bệnh án', was ? `Lấy lại hành chính và tiền sử từ ${was.id}` : ''); return n;
    }
    const PART = { adm: 'Hành chính', ex: 'Khám', dx: 'Chẩn đoán', plan: 'Chỉ định laser', cons: 'Phiếu đồng ý' };
    /* Các mục phải có trước khi bác sĩ ký */
    function missing(a) {
      const L = [], q = (ok, p, x) => { if (!ok) L.push({ p, x }); };
      q(txt(a.adm.name), 'adm', 'Họ tên theo giấy tờ'); q(a.adm.idk === 'cccd' ? /^\d{12}$/.test(txt(a.adm.idn)) : txt(a.adm.idn).length > 5, 'adm', a.adm.idk === 'cccd' ? 'Số định danh cá nhân 12 số' : 'Số hộ chiếu'); q(a.adm.sex, 'adm', 'Giới tính'); q(birthOk(a.adm.birth), 'adm', 'Ngày sinh'); if (birthOk(a.adm.birth) && ageOf(a.adm.birth, now()) < 18) q(txt(a.adm.kin), 'adm', 'Người giám hộ của khách dưới 18 tuổi'); q(txt(a.adm.addr), 'adm', 'Địa chỉ');
      q(txt(a.ex.why), 'ex', 'Lý do khám'); q(txt(a.ex.self), 'ex', 'Tiền sử bệnh'); q(txt(a.ex.allergy), 'ex', 'Dị ứng'); q(a.ex.skin, 'ex', 'Loại da'); q(txt(a.ex.lesion), 'ex', 'Mô tả tổn thương'); q(a.dx.main, 'dx', 'Chẩn đoán chính theo ICD-10');
      if (a.plan.use) { q(find('devs', a.plan.dev)?.b === a.b, 'plan', 'Máy được chỉ định'); q(txt(a.plan.area), 'plan', 'Vùng điều trị'); q(num(a.plan.n) > 0, 'plan', 'Số buổi dự kiến'); q(num(a.plan.gap) > 0, 'plan', 'Khoảng cách giữa hai buổi'); }
      q(live(a, 'data'), 'cons', 'Phiếu đồng ý lưu dữ liệu sức khỏe'); return L;
    }
    const live = (a, k) => a.cons[k] && !a.cons[k].off ? a.cons[k] : null;
    /* Điều dưỡng ghi được hành chính, tiền sử, khám. Chẩn đoán và chỉ định chỉ bác sĩ sửa */
    function save(i, d) {
      const a = BA(i), p = actor(a.b); must(a.st === 'nhap', 'Bệnh án đã ký nên không sửa được. Dùng “Bổ sung, đính chính”.'); const ch = [];
      ['adm', 'ex', 'dx', 'plan'].forEach(k => { if (!d[k]) return; const n = { ...a[k], ...d[k] }; if (JSON.stringify(n) === JSON.stringify(a[k])) return; must(p.job === 'bs' || !['dx', 'plan'].includes(k), 'Chẩn đoán và chỉ định chỉ bác sĩ ghi được.'); a[k] = n; ch.push(PART[k]); });
      if (ch.length) log(a, 'sua', 'Sửa bản nháp', ch.join(', ')); return a;
    }
    function sign(i) {
      const a = BA(i), p = actor(a.b, true), L = missing(a); must(a.st === 'nhap', 'Bệnh án này đã ký.'); must(!L.length, `Còn thiếu: ${L.map(x => x.x.toLowerCase()).join(', ')}.`);
      Object.assign(a, { st: 'ky', signAt: now(), signer: p.n }); return log(a, 'ky', 'Bác sĩ ký, khóa bệnh án', `Giấy phép hành nghề ${p.cert}`);
    }
    function amend(i, { part, x, why }) { const a = BA(i), p = actor(a.b, true); must(a.st !== 'nhap', 'Bệnh án chưa ký, bạn sửa trực tiếp được.'); must(AMENDS.includes(part), 'Chọn phần cần bổ sung.'); must(txt(x), 'Nhập nội dung bổ sung.'); must(txt(why), 'Nhập lý do bổ sung.'); a.adds.push({ t: now(), who: p.n, part, x: txt(x), why: txt(why) }); return log(a, 'bosung', `Bổ sung, đính chính: ${part}`, txt(why)); }
    function finish(i, { res, note }) { const a = BA(i); actor(a.b, true); must(a.st === 'ky', 'Chỉ kết thúc được bệnh án đã ký.'); must(txt(res), 'Chọn kết quả điều trị.'); Object.assign(a, { st: 'dong', endAt: now(), end: { res, note: txt(note) } }); return log(a, 'dong', 'Kết thúc đợt điều trị', res); }
    /* by: người ký, rel: quan hệ với khách, ink: ảnh nét ký chỉ giữ trong trình duyệt */
    function consent(i, k, { by, rel, ink }) {
      const a = BA(i), p = actor(a.b); must(CONSENTS[k], 'Không có loại phiếu này.'); must(a.st !== 'dong', 'Bệnh án đã kết thúc.'); must(txt(by), 'Nhập họ tên người ký.'); must(ink, 'Khách chưa ký vào ô chữ ký.'); must(k !== 'laser' || a.plan.use, 'Bác sĩ chưa chỉ định laser nên chưa có gì để khách đồng ý.');
      a.cons[k] = { at: now(), by: txt(by), rel: txt(rel) || 'Chính khách', ink, wit: p.n, off: null }; return log(a, 'dongy', `Khách ký đồng ý: ${CONSENTS[k][0]}`, a.cons[k].by);
    }
    function revoke(i, k, why) { const a = BA(i), c = a.cons[k]; actor(a.b); must(c && !c.off, 'Khách chưa ký phiếu này.'); must(txt(why), 'Nhập lý do khách rút lại.'); c.off = now(); return log(a, 'rut', `Khách rút lại đồng ý: ${CONSENTS[k][0]}`, txt(why)); }

    /* ---------- Phiếu buổi laser ---------- */
    const lvl = k => REACTS.find(x => x[0] === k)?.[2] ?? 0, reactN = k => REACTS.find(x => x[0] === k)?.[1] || '', worst = s => [s.react, ...s.follow.map(f => f.react)].sort((x, y) => lvl(y) - lvl(x))[0];
    /* Gói laser của khách còn buổi, đúng mục đích bác sĩ chỉ định. Trả về [vị trí thẻ, thẻ] */
    const cardsFor = a => get.cust(a.cust).pf.cards.map((x, i) => [i, x]).filter(([, x]) => x.used < x.total && useOf(x.n) && useOf(x.n) === a.plan.use);
    const grant = (a, L) => E.asks.find(q => q.ba === a.id && q.st === 'duoc' && !q.used && day0(q.docAt) === day0(now()) && L.every(x => q.ks.includes(x.k)));
    /* stop: không được làm, ask: phải có bác sĩ cho phép, miss: chưa điền đủ */
    function check(d) {
      const a = BA(d.ba), v = find('devs', d.dev), l = lastSheet(a), op = staffOf(d.op), stop = [], ask = [], miss = [], range = (k, n, u) => { const x = num(d[k]), [lo, hi] = v.lim[k]; if (x === null) miss.push(n); else if (x < lo || x > hi) stop.push({ k, x: `${n} ${vn(x)} ${u} nằm ngoài giới hạn của máy (${vn(lo)} đến ${vn(hi)} ${u})` }); };
      if (a.st !== 'ky') stop.push({ k: 'ba', x: a.st === 'dong' ? 'Bệnh án đã kết thúc' : 'Bệnh án chưa được bác sĩ ký' }); if (!a.plan.use) stop.push({ k: 'plan', x: 'Bác sĩ chưa chỉ định laser' }); if (!live(a, 'laser')) stop.push({ k: 'cons', x: 'Khách chưa ký đồng ý điều trị bằng laser' });
      if (!op) miss.push('Người thực hiện'); else if (!certOk(op)) stop.push({ k: 'op', x: `Giấy phép hành nghề của ${op.n} chưa khai hoặc đã hết hạn` }); else if (!op.laser || op.b !== a.b) stop.push({ k: 'op', x: `${op.n} chưa được phân công vận hành máy laser ở cơ sở này` });
      if (!v || v.b !== a.b) miss.push('Máy laser'); else {
        if (!devOk(v)) stop.push({ k: 'may', x: v.off ? `Máy ${v.n} đang ngừng sử dụng` : `Máy ${v.n} đã quá hạn bảo dưỡng, kiểm định` }); if (v.id !== a.plan.dev) ask.push({ k: 'may', x: 'Khác máy bác sĩ đã chỉ định' });
        if (!v.waves.includes(d.wave)) miss.push('Bước sóng'); range('spot', 'Kích thước điểm', 'mm'); range('fl', 'Năng lượng', 'J/cm²'); range('pulse', 'Độ rộng xung', v.pu); range('hz', 'Tần số', 'Hz');
        if (!E.sheets.some(s => s.ba === a.id && s.dev === v.id && s.wave === d.wave) && !d.test) miss.push('Bắn thử (lần đầu dùng máy và bước sóng này)');
      }
      if (!(num(d.shots) > 0)) miss.push('Số phát bắn'); if (!txt(d.area)) miss.push('Vùng điều trị'); if (!d.eyes) miss.push('Đeo kính bảo hộ cho khách và người làm'); if (!d.asked) miss.push('Hỏi khách các mục chống chỉ định'); if (!d.react) miss.push('Phản ứng ngay sau buổi');
      RISKS.filter(r => (d.flags || []).includes(r[0])).forEach(r => (r[2] === 'stop' ? stop : ask).push({ k: r[0], x: r[1] }));
      if (l) { const n = Math.round((day0(now()) - day0(l.at)) / DAY), gap = num(a.plan.gap); if (gap && n < gap) ask.push({ k: 'som', x: `Mới cách buổi trước ${n} ngày, bác sĩ chỉ định ${gap} ngày` }); if (lvl(worst(l)) > 1) ask.push({ k: 'phanung', x: `Buổi trước có phản ứng nặng: ${reactN(worst(l)).toLowerCase()}` }); }
      return { stop, ask, miss, ok: ask.length ? grant(a, ask) || null : null };
    }
    /* Kỹ thuật viên, điều dưỡng gửi bác sĩ xem trước khi làm */
    function ask(d, note) { const a = BA(d.ba), p = actor(a.b), r = check(d); must(r.ask.length, 'Buổi này không có mục nào cần hỏi bác sĩ.'); must(!r.stop.some(x => RISKS.some(z => z[0] === x.k)), 'Khách có chống chỉ định, không làm được buổi này.'); must(!E.asks.some(q => q.ba === a.id && q.st === 'cho'), 'Đã gửi bác sĩ, đang chờ trả lời.'); const q = { id: id('yc', 'YC'), ba: a.id, ks: r.ask.map(x => x.k), xs: r.ask.map(x => x.x), note: txt(note), by: p.n, at: now(), st: 'cho', doc: '', docNote: '', docAt: null, used: '' }; E.asks.push(q); log(a, 'hoi', 'Gửi bác sĩ xem trước buổi laser', q.xs.join('; ')); return q; }
    function answer(i, ok, note) { const q = find('asks', i); must(q && q.st === 'cho', 'Yêu cầu này đã được trả lời.'); const a = BA(q.ba), p = actor(a.b, true); must(txt(note), 'Nhập ý kiến của bác sĩ.'); Object.assign(q, { st: ok ? 'duoc' : 'khong', doc: p.n, docNote: txt(note), docAt: now() }); log(a, 'hoi', ok ? 'Bác sĩ cho phép làm trong hôm nay' : 'Bác sĩ không cho làm', q.docNote); return q; }
    function saveSheet(d) {
      const a = BA(d.ba), p = actor(a.b), r = check(d); must(!r.stop.length, `Chưa làm được: ${r.stop.map(x => x.x).join('; ')}.`); must(!r.miss.length, `Còn thiếu: ${r.miss.join(', ')}.`);
      let nod = r.ok; if (r.ask.length && !nod && p.job === 'bs') { must(txt(d.docNote), 'Nhập ý kiến của bác sĩ cho các mục cần xem xét.'); nod = { doc: p.n, docNote: txt(d.docNote) }; } must(!r.ask.length || nod, `Cần bác sĩ cho phép trước khi làm: ${r.ask.map(x => x.x.toLowerCase()).join('; ')}.`);
      const x = d.card === '' || d.card == null ? null : get.cust(a.cust).pf.cards[+d.card]; must(d.card === '' || d.card == null || (x && useOf(x.n) === a.plan.use), 'Gói đã chọn không phải gói laser đúng chỉ định.'); must(!x || x.used < x.total, 'Gói này đã dùng hết số buổi.');
      const ph = d.photos || {}; must(!(ph.a || ph.b) || live(a, 'photo'), 'Khách chưa đồng ý chụp và lưu ảnh.');
      const s = { id: id('pl', 'PL'), ba: a.id, cust: a.cust, b: a.b, at: now(), by: p.n, doc: a.signer, op: d.op, card: x ? x.n : '', no: x ? x.used + 1 : sheetsOf(a).length + 1, of: x ? x.total : 0, dev: d.dev, wave: d.wave, area: txt(d.area), spot: num(d.spot), fl: num(d.fl), pulse: num(d.pulse), hz: num(d.hz), shots: num(d.shots), pass: num(d.pass) || 1, test: d.test ? txt(d.testNote) || 'Đã bắn thử, da đáp ứng bình thường' : '', cool: txt(d.cool), flags: [...(d.flags || [])], nod: nod ? { doc: nod.doc, note: nod.docNote, xs: r.ask.map(z => z.x) } : null, react: d.react, reactNote: txt(d.reactNote), care: txt(d.care), photos: { a: ph.a || '', b: ph.b || '' }, follow: [], adds: [] };
      E.sheets.push(s); if (r.ok) r.ok.used = s.id; find('devs', s.dev).shots += s.shots; log(a, 'laser', `Lưu phiếu laser ${s.id}, buổi ${s.no}${s.of ? '/' + s.of : ''}`, `${find('devs', s.dev).n}, ${s.wave}, ${vn(s.fl)} J/cm², ${s.shots} phát`);
      store.laserDone(a.cust, a.b, x ? +d.card : null, { sheet: s.id, late: callFor(s.react, s) }); return s;
    }
    const callFor = (k, s) => lvl(k) > 1 ? [2, `Gọi hỏi phản ứng sau buổi laser (${reactN(k).toLowerCase()}), báo ngay cho bác sĩ ${s.doc.replace(/^BS\.? /, '')}`] : lvl(k) === 1 ? [24, `Gọi hỏi phản ứng sau buổi laser (${reactN(k).toLowerCase()})`] : null;
    const SH = i => { const s = find('sheets', i); must(s, 'Không tìm thấy phiếu này.'); return s; };
    function follow(i, { react, x }) { const s = SH(i), a = BA(s.ba), p = actor(a.b); must(REACTS.some(z => z[0] === react), 'Chọn tình trạng da.'); s.follow.push({ t: now(), who: p.n, react, x: txt(x) }); log(a, 'laser', `Theo dõi sau buổi, phiếu ${s.id}`, reactN(react)); const c = callFor(react, s); if (c) store.laserCall(a.cust, a.b, c); return s; }
    function amendSheet(i, { x, why }) { const s = SH(i), a = BA(s.ba), p = actor(a.b); must(txt(x), 'Nhập nội dung đính chính.'); must(txt(why), 'Nhập lý do đính chính.'); s.adds.push({ t: now(), who: p.n, x: txt(x), why: txt(why) }); log(a, 'bosung', `Đính chính phiếu laser ${s.id}`, txt(why)); return s; }
    /* Lịch hẹn có dịch vụ laser ở cơ sở đủ điều kiện, từ hôm nay trở đi */
    const visits = (days = 7) => store.recs().filter(t => t.booking && !t.closed && licensed(t.b) && canSee(t.b) && ['cho', 'den'].includes(t.booking.st) && t.booking.at >= day0(now()) && t.booking.at < day0(now()) + days * DAY).map(t => ({ t, items: store.guestsOf(t.booking)[0].items.filter(x => useOf(x.sv)) })).filter(x => x.items.length).sort((x, y) => x.t.booking.at - y.t.booking.at);
    /* Phần CSKH, tư vấn được xem: không có chẩn đoán, tiền sử, số định danh, ảnh */
    function brief(c) { must(store.lv('emr') !== '0' || isMed(), 'Tài khoản của bạn không được xem phần này.'); return basOf(c).map(a => { const L = sheetsOf(a), l = L.at(-1), gap = num(a.plan.gap); return { id: a.id, b: a.b, st: a.st, use: a.plan.use, done: L.length, n: num(a.plan.n), next: a.st === 'ky' && l && gap ? l.at + gap * DAY : null, last: l ? { at: l.at, op: l.op, react: worst(l), care: l.care } : null }; }); }

    /* ---------- Đơn thuốc ---------- */
    const codeOf = b => { const n = (++no.dt * 1299709 + 7919) % 36 ** 6; return `${E.clinics[b].code}${'m' + n.toString(36).padStart(6, '0')}-c`; };
    const RX = i => { const r = find('rxs', i); must(r, 'Không tìm thấy đơn thuốc này.'); return r; };
    /* Lỗi dữ liệu phải sửa trước khi gửi lên Hệ thống đơn thuốc quốc gia */
    function rxLack(r) { const a = BA(r.ba), c = E.clinics[a.b], p = staffOf(r.by), L = []; if (!licensed(a.b)) L.push('Cơ sở chưa đủ điều kiện liên thông'); if (!c?.rx) L.push('Chưa bật gửi đơn thuốc cho cơ sở này'); if (!txt(c?.acc)) L.push('Mã liên thông của cơ sở'); if (!txt(p?.link)) L.push(`Mã liên thông của ${r.by}`); if (!a.adm.sex) L.push('Giới tính của khách'); if (!birthOk(a.adm.birth)) L.push('Ngày sinh của khách'); if (!txt(a.adm.addr)) L.push('Địa chỉ của khách'); if (!a.dx.main) L.push('Chẩn đoán'); r.items.forEach(x => { if (!x.code || !(x.q > 0) || !txt(x.how)) L.push(`Mã, số lượng hoặc cách dùng của ${x.n}`); }); return L; }
    function prescribe(i, { items, note, again }) {
      const a = BA(i), p = actor(a.b, true); must(a.st === 'ky', 'Ký bệnh án trước khi kê đơn.'); const L = (items || []).filter(x => x.code).map(x => { const d = DRUGS.find(z => z[0] === x.code); must(d, 'Thuốc không có trong danh mục.'); must(num(x.q) > 0, `Nhập số lượng ${d[2]}.`); must(txt(x.how), `Nhập cách dùng ${d[2]}.`); return { code: d[0], act: d[1], n: d[2], u: d[3], q: num(x.q), how: txt(x.how) }; });
      must(L.length, 'Chọn ít nhất một thuốc.'); must(new Set(L.map(x => x.code)).size === L.length, 'Một thuốc chỉ kê một dòng.'); const n = again === '' || again == null ? null : num(again); must(n === null || (n > 0 && n <= 180), 'Số ngày tái khám từ 1 đến 180.');
      const r = { id: codeOf(a.b), ba: a.id, cust: a.cust, b: a.b, at: now(), by: p.n, items: L, note: txt(note), again: n, st: 'cho', tries: 0, err: '', sentAt: null, ref: '' }; E.rxs.push(r); log(a, 'thuoc', `Kê đơn thuốc ${r.id}`, L.map(x => x.n).join(', ')); return r;
    }
    function dropRx(i, why) { const r = RX(i), a = BA(r.ba); actor(a.b, true); must(['cho', 'loi'].includes(r.st), 'Đơn đã gửi thì không hủy ở đây được.'); must(txt(why), 'Nhập lý do hủy đơn.'); r.st = 'huy'; r.err = txt(why); log(a, 'thuoc', `Hủy đơn thuốc ${r.id}`, txt(why)); return r; }
    const job = (k, ref, ok, x, demo) => E.jobs.unshift({ t: now(), k, ref, ok, x, demo: !!demo, who: who() });
    /* Kiểm tra xong mới gửi; lỗi mạng hay lỗi dữ liệu đều giữ đơn trong hàng đợi để gửi lại */
    function send(i) {
      const r = RX(i), a = BA(r.ba); must(canSee(a.b), 'Bạn không có quyền gửi đơn này.'); must(['cho', 'loi'].includes(r.st), r.st === 'dang' ? 'Đơn đang được gửi.' : 'Đơn này đã gửi hoặc đã hủy.'); const L = rxLack(r); must(!L.length, `Chưa gửi được, còn thiếu: ${L.join('; ').toLowerCase()}.`); must(V.gateway?.rx, 'Chưa cài kết nối gửi đơn thuốc.');
      r.st = 'dang'; r.tries++; const by = who();
      return Promise.resolve().then(() => V.gateway.rx(V.emrx.payload(r, E), { clinic: E.clinics[a.b].acc, doctor: staffOf(r.by).link })).catch(e => ({ ok: false, err: e?.message || 'Mất kết nối' })).then(z => {
        if (z?.ok) Object.assign(r, { st: 'gui', sentAt: now(), err: '', ref: txt(z.ref) }); else Object.assign(r, { st: 'loi', err: txt(z?.err) || 'Hệ thống không trả lời' });
        job('Đơn thuốc', r.id, r.st === 'gui', r.st === 'gui' ? 'Đã gửi' : r.err, V.gateway.demo); log(a, 'gui', r.st === 'gui' ? `Gửi đơn thuốc ${r.id}` : `Gửi đơn thuốc ${r.id} bị lỗi`, r.st === 'gui' ? (V.gateway.demo ? 'Gửi thử trên bản mẫu' : r.ref) : r.err, by); return r;
      });
    }
    /* Xuất hồ sơ: chỉ bệnh án đã ký, ghi vào nhật ký của từng bệnh án */
    function exported(L, kind) { L.forEach(a => { must(canSee(a.b), 'Bạn không có quyền xuất bệnh án này.'); must(a.st !== 'nhap', `Bệnh án ${a.id} chưa ký nên chưa xuất được.`); }); L.forEach(a => log(a, 'xuat', `Xuất hồ sơ ra ${kind}`)); job('Xuất hồ sơ', L.length === 1 ? L[0].id : `${L.length} bệnh án`, true, `Tệp ${kind}`); }

    /* ---------- Cài đặt: chỉ quản lý ---------- */
    const boss = () => must(store.role() === 'ql', 'Chỉ quản lý sửa được phần này.');
    function saveClinic(b, d) { boss(); must(V.BRANCHES[b], 'Không có cơ sở này.'); const c = { on: !!d.on, name: txt(d.name), no: txt(d.no), day: txt(d.day), code: txt(d.code).toUpperCase(), head: d.head || '', rx: !!d.rx, acc: txt(d.acc) }; must(!c.code || /^[0-9A-Z]{5}$/.test(c.code), 'Mã cơ sở khám bệnh, chữa bệnh gồm 5 ký tự chữ hoặc số.'); const L = lack(b, c); must(!c.on || !L.length, `Chưa bật được, còn thiếu: ${L.map(x => x[0].toLowerCase() + x.slice(1)).join('; ')}.`); must(!c.rx || (c.on && c.acc), 'Muốn gửi đơn thuốc thì phải bật bệnh án điện tử và nhập mã liên thông của cơ sở.'); E.clinics[b] = c; return c; }
    function saveStaff(d) { boss(); must(txt(d.n), 'Nhập họ tên người hành nghề.'); must(JOBS[d.job], 'Chọn chức danh.'); must(V.BRANCHES[d.b], 'Chọn cơ sở.'); must(!d.laser || txt(d.cert), 'Người vận hành máy laser phải có giấy phép hành nghề.'); must(!E.staff.some(x => x.n === txt(d.n) && x.id !== d.id), 'Đã có người hành nghề tên này.'); const o = d.id ? find('staff', d.id) : null, p = { n: o ? o.n : txt(d.n), b: d.b, job: d.job, cert: txt(d.cert), until: d.until || null, laser: !!d.laser, link: txt(d.link), sign: txt(d.sign) }; if (o) return Object.assign(o, p); const z = { id: id('nv', 'NV'), ...p }; E.staff.push(z); return z; }
    function saveDev(d) { boss(); must(txt(d.n), 'Nhập tên máy.'); must(txt(d.sn), 'Nhập số sê-ri của máy.'); must(V.BRANCHES[d.b], 'Chọn cơ sở.'); must(!E.devs.some(x => x.sn === txt(d.sn) && x.id !== d.id), 'Số sê-ri này đã có.'); const waves = [...new Set((d.waves || []).map(txt).filter(Boolean))]; must(waves.length, 'Nhập ít nhất một bước sóng.'); const lim = {}; Object.entries(LIMS).forEach(([k, [n]]) => { const [lo, hi] = (d.lim?.[k] || []).map(num); must(lo !== null && hi !== null && lo >= 0 && hi >= lo && lo !== undefined && hi !== undefined, `Nhập giới hạn ${n.toLowerCase()} từ nhỏ đến lớn.`); lim[k] = [lo, hi]; }); const o = d.id ? find('devs', d.id) : null, p = { b: d.b, n: txt(d.n), sn: txt(d.sn), waves, pu: d.pu === 'ms' ? 'ms' : 'ns', lim, next: d.next || null, off: !!d.off }; if (o) return Object.assign(o, p); const z = { id: id('may', 'MAY'), shots: 0, ...p }; E.devs.push(z); return z; }

    /* ---------- Dữ liệu mẫu: người, giấy phép, số định danh và mã đều là giả ---------- */
    (function seed() {
      const T0 = now(), cid = n => S.custs.find(c => c.name === n)?.id, ink = 'mau';
      const nv = (n, b, job, cert, days, laser, link = '') => E.staff.push({ id: id('nv', 'NV'), n, b, job, cert, until: days === null ? null : T0 + days * DAY, laser, link, sign: job === 'bs' ? 'Chữ ký số mẫu' : 'Tài khoản và mã xác nhận' });
      nv('BS. Quốc Huy', 'hn', 'bs', 'MAU-0001', 900, true, 'MAU-BS-01'); nv('Bích Liên', 'hn', 'dd', 'MAU-0002', 640, true); nv('Thanh Mai', 'hn', 'dd', 'MAU-0003', -12, true); nv('Thúy Vy', 'hn', 'kt', '', null, false); nv('BS. Lan Chi', 'sg', 'bs', 'MAU-0101', 400, true); nv('Hồng Đào', 'sg', 'dd', '', null, false);
      const may = (b, n, sn, waves, pu, lim, days) => E.devs.push({ id: id('may', 'MAY'), b, n, sn, waves, pu, lim, next: T0 + days * DAY, off: false, shots: 0 });
      may('hn', 'Laser Nd:YAG Q-switched', 'MAU-QS-01', ['1064 nm', '532 nm'], 'ns', { spot: [2, 10], fl: [0.5, 12], pulse: [5, 20], hz: [1, 10] }, 64); may('hn', 'Laser diode triệt lông', 'MAU-DI-01', ['808 nm'], 'ms', { spot: [8, 20], fl: [2, 40], pulse: [5, 400], hz: [1, 10] }, 118); may('hn', 'Laser CO2 vi điểm', 'MAU-CO-01', ['10600 nm'], 'ms', { spot: [0.1, 1], fl: [5, 60], pulse: [0.1, 10], hz: [1, 50] }, -5); may('sg', 'Laser Nd:YAG Q-switched', 'MAU-QS-02', ['1064 nm', '532 nm'], 'ns', { spot: [2, 10], fl: [0.5, 12], pulse: [5, 20], hz: [1, 10] }, 90);
      E.clinics = { hn: { on: true, name: 'Phòng khám Da liễu Spa Demo Hà Nội', no: 'MAU-000/HNO-GPHĐ', day: '2025-03-12', code: '01MAU', head: 'BS. Quốc Huy', rx: true, acc: 'MAU-CS-01' }, sg: { on: false, name: '', no: '', day: '', code: '', head: '', rx: false, acc: '' } };

      const DOC = 'BS. Quốc Huy', KT = 'Bích Liên', mk = (n, at, adm, ex, dx, plan) => { const a = blank(cid(n), 'hn', KT, at); Object.assign(a.adm, adm); Object.assign(a.ex, ex); Object.assign(a.dx, dx); Object.assign(a.plan, plan); E.bas.push(a); log(a, 'lap', 'Lập bệnh án', '', KT, at); return a; };
      const yes = (a, k, at) => { a.cons[k] = { at, by: a.adm.name, rel: 'Chính khách', ink, wit: KT, off: null }; log(a, 'dongy', `Khách ký đồng ý: ${CONSENTS[k][0]}`, a.adm.name, KT, at); };
      const ky = (a, at) => { Object.assign(a, { st: 'ky', signAt: at, signer: DOC }); log(a, 'ky', 'Bác sĩ ký, khóa bệnh án', 'Giấy phép hành nghề MAU-0001', DOC, at); };
      const pl = (a, card, i, at, o = {}) => { const v = find('devs', a.plan.dev), s = { id: id('pl', 'PL'), ba: a.id, cust: a.cust, b: a.b, at, by: KT, doc: DOC, op: KT, card: card.n, no: i + 1, of: card.total, dev: v.id, wave: '1064 nm', area: a.plan.area, spot: 6, fl: 2, pulse: 8, hz: 10, shots: 1500, pass: 2, test: i ? '' : 'Bắn thử góc hàm trái, da ửng hồng nhẹ', cool: 'Đắp mặt nạ lạnh 15 phút', flags: [], nod: null, react: 'do', reactNote: '', care: CARE.nam, photos: { a: '', b: '' }, follow: [], adds: [], ...o }; E.sheets.push(s); v.shots += s.shots; log(a, 'laser', `Lưu phiếu laser ${s.id}, buổi ${s.no}/${s.of}`, `${v.n}, ${s.wave}, ${vn(s.fl)} J/cm², ${s.shots} phát`, KT, at); return s; };
      const NAM = { use: 'nam', dev: 'MAY00001', area: 'Hai má, trán', n: 10, gap: 14, note: 'Bắt đầu năng lượng thấp, tăng dần theo đáp ứng của da' };
      {
        const n = 'Lưu Hồng Vân', x = get.cust(cid(n)).pf.cards[0], t = x.uses[0] - 40 * MIN, a = mk(n, t, { idn: '000000000143', sex: 'nu', birth: '27/12/1985', addr: 'Số 0 phố Mẫu, Hà Nội', job: 'Kinh doanh' }, { why: 'Nám hai má, sậm hơn sau sinh', hist: 'Nám khoảng 4 năm, đã bôi kem ngoài, đậm lại khi ngưng', self: 'Không có bệnh mạn tính', allergy: 'Không ghi nhận', meds: 'Không', family: 'Mẹ bị nám', pulse: '76', bp: '115/75', temp: '36.6', weight: '54', skin: '4', lesion: 'Dát nâu lan tỏa hai má, giới hạn không rõ, không ngứa' }, { main: 'L81.1' }, NAM);
        yes(a, 'data', t + 5 * MIN); yes(a, 'laser', t + 20 * MIN); yes(a, 'photo', t + 21 * MIN); ky(a, t + 25 * MIN); x.uses.forEach((d, i) => pl(a, x, i, d, { fl: Math.round((1.6 + i * .1) * 10) / 10, shots: 1400 + i * 60, react: i % 3 ? 'ok' : 'do' })); const z = x.uses.at(-1) + HOUR; Object.assign(a, { st: 'dong', endAt: z, end: { res: 'Đỡ, giảm', note: 'Nám mờ rõ, duy trì chống nắng và tái khám sau 3 tháng' } }); log(a, 'dong', 'Kết thúc đợt điều trị', 'Đỡ, giảm', DOC, z);
      }
      {
        const n = 'Phùng Ngọc Hân', x = get.cust(cid(n)).pf.cards[0], t = x.uses[0] - 45 * MIN, a = mk(n, t, { idn: '000000000141', sex: 'nu', birth: '16/05/1990', addr: 'Số 0 ngõ Mẫu, Hà Nội', job: 'Kế toán' }, { why: 'Nám hai bên gò má', hist: 'Nám khoảng 2 năm, tăng vào mùa hè', self: 'Viêm dạ dày, đã ổn định', allergy: 'Dị ứng phấn hoa, da dễ đỏ', meds: 'Không', family: 'Không ghi nhận', pulse: '78', bp: '110/70', temp: '36.7', weight: '51', skin: '3', lesion: 'Dát nâu nhạt đối xứng hai gò má, đường kính 2 đến 3 cm' }, { main: 'L81.1', sub: ['L81.4'] }, { ...NAM, area: 'Hai gò má' });
        yes(a, 'data', t + 4 * MIN); yes(a, 'laser', t + 22 * MIN); ky(a, t + 30 * MIN); pl(a, x, 0, x.uses[0], { fl: 1.8, shots: 1200 }); const s = pl(a, x, 1, x.uses[1], { fl: 2.2, shots: 1350, react: 'rat', reactNote: 'Đỏ hai má, hơi rát, đã làm mát thêm 10 phút' }); s.follow.push({ t: x.uses[1] + 26 * HOUR, who: KT, react: 'do', x: 'Khách báo còn đỏ nhẹ, hết rát' });
        E.rxs.push({ id: '01MAUm0a1b2c-c', ba: a.id, cust: a.cust, b: 'hn', at: x.uses[1] + 20 * MIN, by: DOC, items: [{ code: 'MAU-0004', act: 'Hydrocortison 1%', n: 'Kem Hydrocortison 1% 15g', u: 'Tuýp', q: 1, how: 'Bôi lớp mỏng vùng đỏ, ngày 2 lần, trong 3 ngày' }], note: 'Tránh nắng, tái khám nếu đỏ tăng', again: 14, st: 'gui', tries: 1, err: '', sentAt: x.uses[1] + 21 * MIN, ref: 'MAU' }); log(a, 'thuoc', 'Kê đơn thuốc 01MAUm0a1b2c-c', 'Kem Hydrocortison 1% 15g', DOC, x.uses[1] + 20 * MIN); log(a, 'gui', 'Gửi đơn thuốc 01MAUm0a1b2c-c', 'Gửi thử trên bản mẫu', DOC, x.uses[1] + 21 * MIN); E.jobs.unshift({ t: x.uses[1] + 21 * MIN, k: 'Đơn thuốc', ref: '01MAUm0a1b2c-c', ok: true, x: 'Đã gửi', demo: true, who: DOC });
      }
      {
        const t = T0 - 20 * HOUR, a = mk('Lương Mỹ Linh', t, { idn: '000000000116', sex: 'nu', birth: '03/09/1998', addr: 'Số 0 đường Mẫu, Hà Nội', job: 'Nhân viên văn phòng' }, { why: 'Muốn triệt lông tay, chân', hist: 'Lông tay chân mọc dày từ tuổi dậy thì, hay viêm lỗ chân lông khi cạo', self: 'Không có bệnh mạn tính, kinh nguyệt đều', allergy: 'Không ghi nhận', meds: 'Không', family: 'Không ghi nhận', pulse: '74', bp: '110/70', temp: '36.5', weight: '49', skin: '3', lesion: 'Lông sẫm màu cẳng tay, cẳng chân, vài nốt viêm lỗ chân lông đã lành' }, { main: 'Z41.8' }, { use: 'long', dev: 'MAY00002', area: 'Cẳng tay, cẳng chân', n: 8, gap: 40, note: 'Cạo sạch lông trước buổi một ngày' });
        yes(a, 'data', t + 5 * MIN); log(a, 'sua', 'Sửa bản nháp', 'Chẩn đoán, Chỉ định laser', DOC, t + 30 * MIN);
      }
      mk('Cao Thị Hạnh', T0 - 20 * MIN, { sex: 'nu', birth: '', addr: '' }, { why: 'Nám hai má, muốn trị bằng laser', self: 'Không có bệnh mạn tính', allergy: 'Không ghi nhận', skin: '4' }, {}, {});
      E.bas.sort((a, b) => a.at - b.at);
    })();
    /* Một đơn của hôm qua bị lỗi mạng để thử gửi lại */
    { const a = E.bas.find(x => x.adm.name === 'Phùng Ngọc Hân'), t = now() - 21 * HOUR; E.rxs.push({ id: '01MAUm0a1b2d-c', ba: a.id, cust: a.cust, b: 'hn', at: t, by: 'BS. Quốc Huy', items: [{ code: 'MAU-0002', act: 'Acid fusidic 2%', n: 'Kem Acid fusidic 2% 10g', u: 'Tuýp', q: 1, how: 'Bôi lớp mỏng, ngày 2 lần, trong 5 ngày' }], note: 'Rửa mặt nhẹ, không chà xát', again: 7, st: 'loi', tries: 1, err: 'Hết thời gian chờ hệ thống trả lời', sentAt: null, ref: '' }); log(a, 'thuoc', 'Kê đơn thuốc 01MAUm0a1b2d-c', 'Kem Acid fusidic 2% 10g', 'BS. Quốc Huy', t); log(a, 'gui', 'Gửi đơn thuốc 01MAUm0a1b2d-c bị lỗi', 'Hết thời gian chờ hệ thống trả lời', 'BS. Quốc Huy', t + MIN); E.jobs.unshift({ t: t + MIN, k: 'Đơn thuốc', ref: '01MAUm0a1b2d-c', ok: false, x: 'Hết thời gian chờ hệ thống trả lời', demo: true, who: 'BS. Quốc Huy' }); }

    return { E, find, staffOf, certOk, devOk, lack, licensed, canSee, canWrite, isDoc, view, basOf, sheetsOf, lastSheet, rxOf, open, missing, live, save, sign, amend, finish, consent, revoke, lvl, reactN, worst, cardsFor, check, ask, answer, saveSheet, follow, amendSheet, visits, brief, rxLack, prescribe, dropRx, send, exported, saveClinic, saveStaff, saveDev };
  }

  Object.assign(V, { createEmr, useOf, JOBS, USES, BA_ST, RX_ST, SEX, SKIN, ICD, RISKS, REACTS, CARE, CONSENTS, DRUGS, AMENDS, LIMS });
})(globalThis);
