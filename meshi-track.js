/* meshi-track.js（J1761・2026-12-14）＝読みもの→アプリ送客（read_to_app）と「次に読む1本」クリック（read_next_click）を GA4 に送る。
   送る値は『どのページ→どのページ』だけ（from_page / to_page = URLのパス）。個人を特定する値・入力値は送らない。
   戻し方＝このファイルと各記事の <script src="/meshi-track.js"> を消す。 */
(function () {
  function send(name, params) {
    try { if (typeof window.gtag === 'function') { params.transport_type = 'beacon'; window.gtag('event', name, params); } } catch (e) { }
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var from = location.pathname;
    if (a.hasAttribute('data-next-read')) { send('read_next_click', { from_page: from, to_page: '/read/' + a.getAttribute('data-next-read') }); return; }
    if (a.classList.contains('cta') && a.getAttribute('href') === '/') send('read_to_app', { from_page: from });
  }, true);
})();
