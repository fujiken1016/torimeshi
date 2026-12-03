/* table-num.js v1（WP-7・J1259・2026-12-04）＝数値だけの列を右揃え＋tabular-nums にする（J1237 T3a/T3b・表・グラフの暗黙ルール10）
   判定は tools/table_rules_probe.js と同じ（列の60%以上が数値＋単位だけのセル）。表の中身・HTMLは変えない。クラス tn-num を足すだけ。
   カード化する表（.t-cards）・入れ子の表・非表示の表は触らない。JS が無くても表は読める（右揃えにならないだけ）。戻し方＝このファイルの <script> を外す。 */
(function () {
  try {
    var NUM = /^[\s+\-−±]*[¥￥$]?\d[\d,]*(\.\d+)?(\s*[〜~–\-−]\s*[¥￥$]?\d[\d,]*(\.\d+)?)?\s*(%|％|円|万円|万|億|点|位|人|件|問|回|倍|分|秒|時間|日|年|歳|枚|個|本|店|台|kg|g|km|m|cm|mm|ml|mL|L|kcal|GB|MB|pt|px)?\s*$/;
    var st = document.createElement('style');
    st.textContent = 'td.tn-num,th.tn-num{text-align:right;font-variant-numeric:tabular-nums}';
    document.head.appendChild(st);
    function tx(el) { return (el.textContent || '').replace(/[​⁠]/g, '').replace(/\s+/g, ' ').trim(); }
    var tables = document.querySelectorAll('table');
    for (var ti = 0; ti < tables.length; ti++) {
      var t = tables[ti];
      if (t.classList.contains('t-cards') || t.querySelector('table') || t.closest('table') !== t) continue;
      var rows = Array.prototype.slice.call(t.rows);
      var maxc = 0; rows.forEach(function (r) { if (r.cells.length > maxc) maxc = r.cells.length; });
      var body = rows.filter(function (r) { return r.cells.length === maxc && !(r.parentElement && r.parentElement.tagName === 'THEAD') && Array.prototype.some.call(r.cells, function (x) { return x.tagName === 'TD'; }); });
      if (body.length < 2 || maxc < 1 || maxc > 14) continue;
      for (var ci = 0; ci < maxc; ci++) {
        var cells = body.map(function (r) { return r.cells[ci]; }).filter(function (x) { return x && x.tagName === 'TD' && tx(x) !== ''; });
        if (cells.length < 2) continue;
        var nums = cells.filter(function (x) { return NUM.test(tx(x)); });
        if (nums.length / cells.length < 0.6) continue;
        rows.forEach(function (r) { var c = r.cells[ci]; if (c && r.cells.length === maxc) c.classList.add('tn-num'); });
      }
    }
  } catch (e) { /* 表示の補助だけ。失敗しても何もしない */ }
})();
