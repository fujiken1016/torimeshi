/* cta.js v1.0.0 (2026-12-04) — 期限の自動消去・A/B の割り当て・追従バーの表示・cta_view（表示）の送信。仕様＝memory/cta_design_spec_2026-12-04.md §5
   正本＝~/Desktop/claude/tools/cta/cta.js。全サイト同一md5で配る。失敗してもページを壊さない（全体 try/catch）。
   🔴 oc_shared.js は変えない（クリック＝aff_click は oc_shared が送る。ここは「表示」cta_view だけ）。
   🔴 既存ページの見た目を変えない：期限の自動消去は cta- 部品（.cta-deal ほか）にだけ効く＝既存の .j18* は触らない（既存のインライン処理が担当）。
   🔴 cta- 部品が無いページでは何も観測せず何も送らない。 */
(function () {
  try {
    var d = document, w = window;
    function $(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
    var now = Date.now();

    /* 1 期限・確認日の自動消去（景表法：古い特典を残さない）。cta- 部品にだけ効かせる */
    var OWN = '.cta-deal,.cta-card,.cta-rank,.cta-lead,.cta-banner,.cta-stores,.cta-bar,[data-cta-expire]';
    function untilMs(v) {
      if (!v) return NaN;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) v += 'T23:59:59+09:00';   // 日付だけなら JST のその日の終わり
      return Date.parse(v);
    }
    $(OWN).forEach(function (e) {
      var u = untilMs(e.getAttribute('data-j18-until') || e.getAttribute('data-cta-until'));
      if (u && now > u) { e.hidden = true; return; }
      var c = e.getAttribute('data-j18-checked') || e.getAttribute('data-cta-checked');
      if (c) {
        var cm = Date.parse(c + 'T00:00:00+09:00'), days = +(e.getAttribute('data-j18-days') || e.getAttribute('data-cta-days')) || 60;
        if (cm && now > cm + days * 864e5) e.hidden = true;
      }
    });

    /* 2 A/B：<div data-cta-exp="E4"><div data-var="A">…</div><div data-var="B" hidden>…</div></div>
       端末ごとに localStorage で固定。使えない端末は A（対照）に固定してページごとの揺れを作らない */
    $('[data-cta-exp]').forEach(function (box) {
      var k = 'cta_ab_' + box.getAttribute('data-cta-exp'), v = null;
      try { v = w.localStorage.getItem(k); } catch (e) { v = 'A'; }
      if (v !== 'A' && v !== 'B') {
        v = Math.random() < 0.5 ? 'A' : 'B';
        try { w.localStorage.setItem(k, v); } catch (e) { v = 'A'; }
      }
      $('[data-var]', box).forEach(function (el) { el.hidden = el.getAttribute('data-var') !== v; });
    });

    /* 3 追従バー：400px スクロール後、本文の主ボタンが画面に無い間だけ出す */
    var bar = $('.cta-bar')[0], visibleMain = new Set(), scrolled = false;
    function upd() { if (bar) bar.classList.toggle('is-on', scrolled && visibleMain.size === 0); }
    if (bar) {
      scrolled = (w.pageYOffset || 0) > 400;
      w.addEventListener('scroll', function () { var s = (w.pageYOffset || 0) > 400; if (s !== scrolled) { scrolled = s; upd(); } }, { passive: true });
      d.body.classList.add('cta-has-bar');
    }

    /* 4 cta_view：主ボタンが50%見えたら slot ごとに1回（CTR の分母）。gtag が未ロードなら最大3回まで後で再試行 */
    function send(slot, tries) {
      if (w.gtag) { try { w.gtag('event', 'cta_view', { slot: slot, from_page: location.pathname }); } catch (e) { } return; }
      if (tries < 3) setTimeout(function () { send(slot, tries + 1); }, 1500);
    }
    if ('IntersectionObserver' in w) {
      var sent = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var b = en.target, inBar = !!b.closest('.cta-bar');
          if (!inBar && !b.classList.contains('cta-btn--sub')) {
            if (en.isIntersecting) visibleMain.add(b); else visibleMain.delete(b);
          }
          var own = b.closest('[data-aff]'), s = own && own.getAttribute('data-aff');
          if (en.isIntersecting && s && !sent[s]) { sent[s] = 1; send(s, 0); }
        });
        upd();
      }, { threshold: 0.5 });
      $('a.cta-btn').forEach(function (b) { if (!b.closest('[hidden]')) io.observe(b); });
    }
    upd();
  } catch (e) { /* 表示用の補助。失敗してもリンクは生きている */ }
})();
