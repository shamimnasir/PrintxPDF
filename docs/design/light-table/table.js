// shared chrome for the mockups
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
function chrome(page) {
  const cur = (p) => (p === page ? 'aria-current="page"' : '')
  $('#top').innerHTML = `<a class="logo" href="home.html"><i></i>PrintxPDF</a>
  <nav aria-label="Main"><a href="tools.html" ${cur('tools')}>All tools</a><a href="home.html#web">Print a web page</a><a href="tool.html" ${cur('tool')}>Compress PDF</a><a href="home.html#give">Donate</a></nav>
  <a class="pill search-pill" href="tools.html#find">Search<span class="count">&nbsp;${DATA.tools.length} tools</span></a>
  <button class="pill" id="lamp" type="button"></button>`
  $('#bottom').innerHTML = `<span>PrintxPDF design mockup: Light table</span><span>Free, no account needed, no watermark</span>`
  const root = document.documentElement
  const paint = () => ($('#lamp').textContent = root.dataset.light === 'day' ? 'Lamp off' : 'Lamp on')
  try { if (localStorage.lt === 'day') root.dataset.light = 'day' } catch {}
  paint()
  $('#lamp').onclick = () => {
    root.dataset.light = root.dataset.light === 'day' ? '' : 'day'
    try { localStorage.lt = root.dataset.light } catch {}
    paint()
  }
  $$('.amts').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.amt'); if (!b) return
    $$('.amt', g).forEach((x) => x.setAttribute('aria-pressed', x === b))
    const go = g.parentElement.querySelector('.go'); if (go) go.textContent = 'Donate ' + b.textContent
  }))
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
