/* 同意バナー＋Google Consent Mode v2＋GA4/AdSense の同意後読み込み。共通版。2026-12-14 新設（J1839）。
 *
 * 正本＝ ~/Desktop/claude/tools/consent_shared.js（各サイト直下 or public/ に consent.js としてコピー。全サイト同一md5）
 * 使い方（<head> の先頭寄りに同期で1本）：
 *   <script src="/consent.js" data-ga="G-XXXX" data-host="(^|\.)example\.com$"></script>
 *   AdSense は <script type="text/plain" async data-sl-ads="https://pagead2.googlesyndication.com/...?client=ca-pub-..." crossorigin="anonymous"></script>
 *   任意：data-legacy="/path1,/path2" … その面だけ従来どおり（同意なしで読み込み・バナーなし）。A/B 凍結面の一時分岐用。凍結解除後に消す。
 *   任意：data-privacy="/privacy" … バナーのリンク先。
 * 動き：既定は analytics/ad すべて denied。「同意する」を押した後にだけ gtag.js と AdSense を読み込む。
 *       選択は localStorage('sl_consent') に保存。撤回＝ /privacy の「同意の設定を開く」(data-sl-consent-open) か slConsentOpen()。
 */
(function () {
  var w = window, d = document;
  var me = d.currentScript;
  if (!me) return;
  var GA = me.getAttribute('data-ga') || '';
  var HOST = new RegExp(me.getAttribute('data-host') || '.');
  var PRIV = me.getAttribute('data-privacy') || '/privacy';
  var LEG = (me.getAttribute('data-legacy') || '').split(',').filter(Boolean);
  var KEY = 'sl_consent';

  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    w.gtag('consent', 'update', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
    if (GA) {
      w.gtag('js', new Date()); w.gtag('config', GA);
      var s = d.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; d.head.appendChild(s);
    }
    var ads = d.querySelectorAll('script[data-sl-ads]');
    for (var i = 0; i < ads.length; i++) {
      var a = d.createElement('script'); a.async = true; a.crossOrigin = 'anonymous';
      a.src = ads[i].getAttribute('data-sl-ads'); d.head.appendChild(a);
    }
  }

  if (!HOST.test(location.hostname)) return; /* 本番ホスト以外は計測も広告も出さない */

  var path = location.pathname.replace(/\/+$/, '') || '/';
  if (LEG.indexOf(path) >= 0) { load(); return; } /* 凍結面の一時分岐（従来どおり） */

  w.gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 });
  var st = get();
  if (st === 'granted') { load(); }

  function hasAds() { return !!d.querySelector('script[data-sl-ads]'); }

  function clearGa() {
    var names = d.cookie.split(';');
    var hosts = [location.hostname, '.' + location.hostname, '.' + location.hostname.split('.').slice(-2).join('.')];
    for (var i = 0; i < names.length; i++) {
      var n = names[i].split('=')[0].replace(/^\s+/, '');
      if (/^_ga|^_gid|^_gat|^__gads|^__gpi/.test(n)) {
        for (var j = 0; j < hosts.length; j++) d.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + hosts[j];
        d.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    }
  }

  var bar = null;
  function close() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; d.documentElement.style.removeProperty('--slc-h'); d.body.style.removeProperty('padding-bottom'); }

  function show() {
    if (bar || !d.body) return;
    if (!d.getElementById('slc-style')) {
      var css = d.createElement('style'); css.id = 'slc-style';
      css.textContent =
        '#slc{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#fff;color:#1a1a1a;border-top:1px solid #c9ced6;box-shadow:0 -4px 16px rgba(0,0,0,.14);padding:10px 16px calc(10px + env(safe-area-inset-bottom));font:14px/1.6 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans JP",sans-serif}' +
        '#slc .slc-in{max-width:760px;margin:0 auto}' +
        '#slc p{margin:0 0 8px;font-size:14px;line-height:1.6;color:#1a1a1a}' +
        '#slc a{color:#0b57d0;text-decoration:underline}' +
        '#slc .slc-b{display:flex;gap:10px}' +
        '#slc button{flex:1 1 0;min-height:48px;padding:0 12px;border:2px solid #1a1a1a;border-radius:8px;background:#fff;color:#1a1a1a;font-weight:700;font-size:15px;line-height:1.2;font-family:inherit;cursor:pointer}' +
        '#slc button:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}' +
        '@media (prefers-reduced-motion:no-preference){#slc{animation:slcin .2s ease-out}}@keyframes slcin{from{transform:translateY(100%)}to{transform:none}}';
      d.head.appendChild(css);
    }
    bar = d.createElement('div'); bar.id = 'slc'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'Cookie等の利用について');
    var what = hasAds() ? 'アクセス解析と広告' : 'アクセス解析';
    bar.innerHTML = '<div class="slc-in"><p>' + what + 'のCookie等を使います。同意するまで読み込みません。<a href="' + PRIV + '">詳しく</a></p>' +
      '<div class="slc-b"><button type="button" id="slc-no">同意しない</button><button type="button" id="slc-yes">同意する</button></div></div>';
    d.body.appendChild(bar);
    d.body.style.paddingBottom = (bar.offsetHeight) + 'px';
    d.getElementById('slc-yes').onclick = function () { set('granted'); close(); load(); };
    d.getElementById('slc-no').onclick = function () {
      var was = get(); set('denied'); close();
      if (was === 'granted') { clearGa(); location.reload(); }
    };
  }

  w.slConsentOpen = function () { show(); };

  function ready() {
    if (st !== 'granted' && st !== 'denied') show();
    var l = d.querySelectorAll('[data-sl-consent-open]');
    for (var i = 0; i < l.length; i++) l[i].addEventListener('click', function (e) { e.preventDefault(); show(); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ready); else ready();
})();
