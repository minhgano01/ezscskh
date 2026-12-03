/* Chuyển V1 / V2 ngay trong trang (không chuyển sang trang khác). */
{
  const btns = [...document.querySelectorAll('.vswitch button')];
  function setVer(v, first) {
    document.body.dataset.ver = v;
    btns.forEach(b => { b.classList.toggle('on', b.dataset.ver === v); b.setAttribute('aria-pressed', String(b.dataset.ver === v)); });
    document.querySelectorAll('.stage').forEach(s => { s.hidden = s.dataset.ver !== v; });
    const hub = window.HUBS && window.HUBS[v];
    if (!hub) return;
    const stage = document.querySelector(`.stage[data-ver="${v}"]`);
    stage.classList.add('no-anim');
    hub.render();
    document.body.classList.toggle('is-open', hub.isOpen());
    void stage.offsetWidth;
    requestAnimationFrame(() => stage.classList.remove('no-anim'));
    if (!first) {
      try { history.replaceState(null, '', v === 'v2' ? '#v2' : location.pathname + location.search); } catch (e) { /* bỏ qua nếu trình xem không cho đổi địa chỉ */ }
      window.scrollTo(0, 0);
    }
  }
  btns.forEach(b => b.addEventListener('click', () => setVer(b.dataset.ver)));
  setVer(document.body.dataset.ver, true);
}
