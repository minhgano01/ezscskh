/* V5 – dữ liệu liên thông: gói đơn thuốc gửi Hệ thống đơn thuốc quốc gia, và hồ sơ bệnh án xuất ra XML, JSON.
   Đơn thuốc: tên trường theo tài liệu API kèm Quyết định 808/QĐ-BYT năm 2022.
   Hồ sơ: phần tổng hợp, thuốc, dịch vụ, diễn biến đặt tên trường theo Quyết định 3176/QĐ-BYT; nhóm EZS_ là phần riêng của phần mềm vì chuẩn chung chưa có trường cho thông số laser.
   Đây là bản nháp để thống nhất dữ liệu. Trước khi dùng thật phải đối chiếu với văn bản đang có hiệu lực và chạy thử với đơn vị tiếp nhận. */
(function (g) {
  const V = g.V5, P = n => String(n).padStart(2, '0');
  const stamp = t => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}${P(d.getMonth() + 1)}${P(d.getDate())}${P(d.getHours())}${P(d.getMinutes())}`; };
  const sqlTime = t => { const d = new Date(t); return `${d.getFullYear()}-${P(d.getMonth() + 1)}-${P(d.getDate())} ${P(d.getHours())}:${P(d.getMinutes())}:${P(d.getSeconds())}`; };
  const born = s => { const [d, m, y] = String(s || '').split('/'); return y ? `${y}${m}${d}0000` : ''; }, icdName = c => V.ICD.find(x => x[0] === c)?.[1] || '';
  /* Hai hệ thống dùng hai bảng mã giới tính khác nhau */
  const SEX_RX = { nam: 2, nu: 3 }, SEX_HS = { nam: 1, nu: 2 }, RESULT = { 'Khỏi': 1, 'Đỡ, giảm': 2, 'Không thay đổi': 3, 'Nặng hơn': 4 };
  const num = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : ''; };

  function payload(r, E) {
    const a = E.bas.find(x => x.id === r.ba), dx = [a.dx.main, ...a.dx.sub].filter(Boolean), o = {
      loai_don_thuoc: 'c', ma_don_thuoc: r.id, ho_ten_benh_nhan: a.adm.name, ma_dinh_danh_cong_dan: a.adm.idk === 'cccd' ? a.adm.idn : '', ngay_sinh_benh_nhan: a.adm.birth, can_nang: num(a.ex.weight), gioi_tinh: SEX_RX[a.adm.sex] || 1, ma_so_the_bao_hiem_y_te: a.adm.bhyt, thong_tin_nguoi_giam_ho: a.adm.kin, dia_chi: a.adm.addr,
      chan_doan: dx.map(c => ({ ma_chan_doan: c, ten_chan_doan: icdName(c), ket_luan: a.dx.note || icdName(c) })), luu_y: '', hinh_thuc_dieu_tri: 1,
      thong_tin_don_thuoc: r.items.map(x => ({ ma_thuoc: x.code, biet_duoc: x.act, ten_thuoc: x.n, don_vi_tinh: x.u, so_luong: x.q, cach_dung: x.how })), loi_dan: r.note, so_dien_thoai_nguoi_kham_benh: a.adm.phone, ngay_tai_kham: r.again ?? '', ngay_gio_ke_don: sqlTime(r.at) };
    /* các trường không bắt buộc mà trống thì bỏ hẳn, không gửi chuỗi rỗng */
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));
  }

  /* Một bệnh án thành một cây dữ liệu, dùng chung cho cả XML và JSON */
  function tree(a, E, now) {
    const c = E.clinics[a.b], sheets = E.sheets.filter(x => x.ba === a.id).sort((x, y) => x.at - y.at), rxs = E.rxs.filter(x => x.ba === a.id && x.st !== 'huy'), dev = i => E.devs.find(x => x.id === i), cert = n => E.staff.find(x => x.n === n)?.cert || '', dx = c2 => c2 ? `${c2} ${icdName(c2)}` : '', full = [a.dx.main, ...a.dx.sub].filter(Boolean).map(dx).join('; ');
    const yn = k => a.cons[k] ? [{ LOAI: V.CONSENTS[k][0], NGUOI_KY: a.cons[k].by, QUAN_HE: a.cons[k].rel, THOI_DIEM_KY: stamp(a.cons[k].at), THOI_DIEM_RUT: stamp(a.cons[k].off), NGUOI_CHUNG_KIEN: a.cons[k].wit }] : [];
    return {
      THONG_TIN_CHUNG: { PHIEN_BAN: 'EZS-V5-NHAP', NGAY_XUAT: stamp(now), MA_CSKCB: c.code, TEN_CSKCB: c.name, SO_GIAY_PHEP: c.no },
      TONG_HOP: { MA_LK: a.id, MA_BN: `KH${a.cust}`, HO_TEN: a.adm.name, SO_CCCD: a.adm.idn, NGAY_SINH: born(a.adm.birth), GIOI_TINH: SEX_HS[a.adm.sex] || 3, DIA_CHI: a.adm.addr, DIEN_THOAI: a.adm.phone, MA_THE_BHYT: a.adm.bhyt, LY_DO_VV: a.ex.why, CHAN_DOAN_VAO: full, CHAN_DOAN_RV: full, MA_BENH_CHINH: a.dx.main, MA_BENH_KT: a.dx.sub.join(';'), NGAY_VAO: stamp(a.at), NGAY_RA: stamp(a.endAt), PP_DIEU_TRI: a.plan.use ? `Laser: ${V.USES[a.plan.use]}` : '', KET_QUA_DTRI: a.end ? RESULT[a.end.res] ?? '' : '', GHI_CHU: a.end?.note || '', CAN_NANG: num(a.ex.weight), MA_HSBA: a.id },
      DSACH_CHI_TIET_THUOC: { CHI_TIET_THUOC: rxs.flatMap(r => r.items.map(x => [r, x])).map(([r, x], i) => ({ MA_LK: a.id, STT: i + 1, MA_THUOC: x.code, TEN_THUOC: x.n, DON_VI_TINH: x.u, SO_LUONG: x.q, CACH_DUNG: x.how, MA_BAC_SI: cert(r.by), NGAY_YL: stamp(r.at), SOPHIEU: r.id })) },
      DSACH_CHI_TIET_DVKT: { CHI_TIET_DVKT: sheets.map((s, i) => ({ MA_LK: a.id, STT: i + 1, TEN_DICH_VU: `Laser: ${V.USES[a.plan.use] || ''}`, SO_LUONG: 1, MA_BAC_SI: cert(s.doc), NGUOI_THUC_HIEN: cert(s.op), MA_BENH: a.dx.main, NGAY_YL: stamp(a.signAt), NGAY_TH_YL: stamp(s.at), VI_TRI_TH_DVKT: s.area, MA_MAY: dev(s.dev)?.sn || '', SOPHIEU: s.id })) },
      DSACH_CHI_TIET_DIEN_BIEN_LAM_SANG: { CHI_TIET_DIEN_BIEN_LAM_SANG: sheets.flatMap(s => [{ t: s.at, x: s.react, n: s.reactNote, w: s.op }, ...s.follow.map(f => ({ t: f.t, x: f.react, n: f.x, w: f.who }))]).map((d, i) => ({ MA_LK: a.id, STT: i + 1, DIEN_BIEN_LS: [V.REACTS.find(z => z[0] === d.x)?.[1], d.n].filter(Boolean).join('. '), THOI_DIEM_DBLS: stamp(d.t), NGUOI_THUC_HIEN: cert(d.w) })) },
      EZS_KHAM: { TIEN_SU_BENH: a.ex.self, DI_UNG: a.ex.allergy, THUOC_DANG_DUNG: a.ex.meds, TIEN_SU_GIA_DINH: a.ex.family, BENH_SU: a.ex.hist, MACH: a.ex.pulse, HUYET_AP: a.ex.bp, NHIET_DO: a.ex.temp, LOAI_DA_FITZPATRICK: a.ex.skin, TON_THUONG: a.ex.lesion, KET_LUAN: a.dx.note },
      EZS_CHI_DINH_LASER: a.plan.use ? { MUC_DICH: V.USES[a.plan.use], TEN_MAY: dev(a.plan.dev)?.n || '', VUNG: a.plan.area, SO_BUOI: a.plan.n, CACH_NGAY: a.plan.gap, GHI_CHU: a.plan.note } : {},
      EZS_PHIEU_LASER: { PHIEU: sheets.map(s => ({ SO_PHIEU: s.id, BUOI: s.no, TONG_BUOI: s.of || '', THOI_DIEM: stamp(s.at), TEN_MAY: dev(s.dev)?.n || '', SO_SE_RI: dev(s.dev)?.sn || '', BUOC_SONG: s.wave, VUNG: s.area, DIEM_MM: s.spot, NANG_LUONG_J_CM2: s.fl, DO_RONG_XUNG: `${s.pulse} ${dev(s.dev)?.pu || ''}`, TAN_SO_HZ: s.hz, SO_LUOT: s.pass, SO_PHAT: s.shots, BAN_THU: s.test, LAM_MAT: s.cool, CAN_XEM_XET: s.flags.map(k => V.RISKS.find(r => r[0] === k)?.[1]).join('; '), BAC_SI_CHO_PHEP: s.nod ? `${s.nod.doc}: ${s.nod.note}` : '', NGUOI_CHI_DINH: s.doc, NGUOI_THUC_HIEN: s.op, DAN_DO: s.care, DINH_CHINH: s.adds.map(x => `${x.x} (lý do: ${x.why}, ${x.who})`).join('; ') })) },
      EZS_DONG_Y: { PHIEU: ['data', 'laser', 'photo'].flatMap(yn) },
      EZS_BO_SUNG: { MUC: a.adds.map(x => ({ PHAN: x.part, NOI_DUNG: x.x, LY_DO: x.why, NGUOI_GHI: x.who, THOI_DIEM: stamp(x.t) })) },
      EZS_KY: { NGUOI_KY: a.signer, SO_GIAY_PHEP_HANH_NGHE: cert(a.signer), THOI_DIEM_KY: stamp(a.signAt), HINH_THUC: 'Ký giả lập trên bản mẫu, không có giá trị pháp lý' }
    };
  }
  /* Bỏ ký tự điều khiển không được phép trong XML 1.0 rồi mới thoát ký tự đặc biệt */
  const xe = s => String(s ?? '').replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
  const node = (k, v, d) => { const p = '  '.repeat(d); if (Array.isArray(v)) return v.map(x => node(k, x, d)).join(''); if (v && typeof v === 'object') { const x = Object.entries(v).map(([a, b]) => node(a, b, d + 1)).join(''); return x ? `${p}<${k}>\n${x}${p}</${k}>\n` : `${p}<${k}/>\n`; } return `${p}<${k}>${xe(v)}</${k}>\n`; };
  const xml = (L, E, now) => `<?xml version="1.0" encoding="UTF-8"?>\n<DSACH_HO_SO>\n${L.map(a => node('HO_SO', tree(a, E, now), 1)).join('')}</DSACH_HO_SO>\n`;
  const json = (L, E, now) => JSON.stringify({ DSACH_HO_SO: L.map(a => tree(a, E, now)) }, null, 2);

  /* Các trường của chuẩn chung mà bản mẫu chưa điền, phải ghép danh mục khi triển khai */
  const TODO = [['MA_LOAI_KCB', 'Loại hình khám bệnh, chữa bệnh'], ['MA_DICH_VU', 'Dịch vụ kỹ thuật theo danh mục dùng chung'], ['MATINH_CU_TRU, MAXA_CU_TRU', 'Địa bàn cư trú'], ['MA_QUOCTICH, MA_DANTOC, MA_NGHE_NGHIEP', 'Quốc tịch, dân tộc, nghề nghiệp'], ['DUONG_DUNG, SO_DANG_KY', 'Đường dùng, số đăng ký thuốc']];
  V.emrx = { payload, tree, xml, json, stamp, icdName, TODO };

  /* Cổng gửi giả lập: không gọi ra mạng. Khi triển khai thay bằng lời gọi tới máy chủ của phần mềm;
     máy chủ giữ mật khẩu, đăng nhập bằng tài khoản liên thông của bác sĩ rồi mới gửi. Trình duyệt không bao giờ giữ mật khẩu này.
     rx(payload, { clinic, doctor }) trả về { ok, ref, err } */
  V.gateway = { demo: true, wait: 700, rx: p => new Promise(ok => { setTimeout(() => { const L = ['ma_don_thuoc', 'ho_ten_benh_nhan', 'ngay_sinh_benh_nhan', 'gioi_tinh', 'dia_chi', 'chan_doan', 'thong_tin_don_thuoc'].filter(k => !p[k] || !String(p[k]).length); ok(L.length ? { ok: false, err: `Thiếu ${L.join(', ')}` } : { ok: true, ref: 'GUI-THU' }); }, V.gateway.wait); }) };
})(globalThis);
