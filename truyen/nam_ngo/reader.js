(() => {
  const root = document.documentElement;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const themes = ['sepia', 'light', 'dark'];
  const theme = read('kalvin_theme');
  root.dataset.theme = themes.includes(theme) ? theme : 'sepia';
  document.querySelector('#theme').onclick = () => {
    root.dataset.theme = themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length];
    save('kalvin_theme', root.dataset.theme);
  };
  const id = document.body.dataset.chapter;
  if (!id) {
    const last = read('namngo_last_read_chapter');
    const link = [...document.querySelectorAll('.toc a')].find(a => a.dataset.id === last);
    if (link) {
      const start = document.querySelector('.start');
      start.href = link.href;
      start.textContent = 'Đọc tiếp chương ' + last;
    }
    return;
  }
  function resize(change) {
    const size = Math.max(16, Math.min(32, (Number(read('namngo_size')) || 20) + change));
    root.style.setProperty('--size', size + 'px');
    save('namngo_size', size);
  }
  resize(0);
  document.querySelector('#smaller').onclick = () => resize(-2);
  document.querySelector('#larger').onclick = () => resize(2);
  function progress() {
    try { return JSON.parse(read('namngo_progress')) || {}; } catch { return {}; }
  }
  const range = () => Math.max(1, root.scrollHeight - innerHeight);
  const pos = progress()[id]?.pos;
  if (pos > 0 && pos < .99 && !location.hash && !scrollY) scrollTo(0, pos * range());
  function record() {
    const all = progress();
    all[id] = {pos: Math.min(1, Math.max(0, scrollY / range()))};
    save('namngo_progress', JSON.stringify(all));
    save('namngo_last_read_chapter', id);
    save('namngo_last_read_at', Date.now());
  }
  let timer;
  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(record, 200);
  }, {passive:true});
  addEventListener('pagehide', () => { clearTimeout(timer); record(); });
  addEventListener('pageshow', record);
})();
