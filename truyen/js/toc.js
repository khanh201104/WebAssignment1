(() => {
  const root = document.documentElement;
  const prefix = document.body.dataset.novel;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const themes = ['sepia', 'light', 'dark'];
  const links = [...document.querySelectorAll('.toc a')];
  const params = new URLSearchParams(location.search);
  const id = params.get('chap') || params.get('chapter') || location.hash.match(/^#chap(\d+)$/i)?.[1];
  const direct = links.find(a => a.dataset.id === id);
  if (direct) { location.replace(direct.href); return; }
  document.querySelector('#theme').onclick = () => {
    root.dataset.theme = themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length];
    try { localStorage.setItem('kalvin_theme', root.dataset.theme); } catch {}
  };
  function refresh() {
    const theme = read('kalvin_theme');
    root.dataset.theme = themes.includes(theme) ? theme : 'sepia';
    const last = read(prefix + '_last_read_chapter');
    const link = links.find(a => a.dataset.id === last);
    const start = document.querySelector('.start');
    links.forEach(a => a.removeAttribute('aria-current'));
    if (!link) return;
    start.href = link.href;
    start.textContent = 'Đọc tiếp chương ' + last;
    link.setAttribute('aria-current', 'step');
  }
  refresh();
  addEventListener('pageshow', refresh);
})();
