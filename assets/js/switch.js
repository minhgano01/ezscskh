/* Chuyển V1 / V2 / V3 / V4 và Bảng quản lý ngay trong trang (trình xem không cho chuyển sang trang HTML khác). */
{
  const btns = [...document.querySelectorAll('.vswitch button')], ql = document.querySelector('.ql'), v4 = document.querySelector('.v4');
  let lastHub = 'v3';
  function setVer(v, first, view) {
    document.body.dataset.ver = v;
    btns.forEach(b => { b.classList.toggle('on', b.dataset.ver === v); b.setAttribute('aria-pressed', String(b.dataset.ver === v)); });
    document.querySelectorAll('.stage').forEach(s => { s.hidden = s.dataset.ver !== v; });
    ql.hidden = v !== 'ql';
    if (!v4.hidden && v !== 'v4') window.V4.hide();
    v4.hidden = v !== 'v4';
    if (v === 'ql') {
      document.body.classList.remove('is-open');
      window.CSKH_MANAGER.open(view || 'tong-quan');
    } else if (v === 'v4') {
      document.body.classList.remove('is-open');
      window.V4.show();
    } else {
      lastHub = v;
      const hub = window.HUBS[v], stage = document.querySelector(`.stage[data-ver="${v}"]`);
      stage.classList.add('no-anim');
      hub.render();
      document.body.classList.toggle('is-open', hub.isOpen());
      void stage.offsetWidth;
      requestAnimationFrame(() => stage.classList.remove('no-anim'));
    }
    if (!first) {
      try { history.replaceState(null, '', '#' + (v === 'ql' ? 'quan-ly' : v === 'v4' ? window.V4.hash().slice(1) : v)); } catch (e) { /* bỏ qua nếu trình xem không cho đổi địa chỉ */ }
      window.scrollTo(0, 0);
    }
  }
  window.openManager = view => setVer('ql', false, view);
  document.getElementById('backHub').addEventListener('click', () => setVer(lastHub));
  btns.forEach(b => b.addEventListener('click', () => setVer(b.dataset.ver)));
  setVer(document.body.dataset.ver, true);
}
