/*!
 * 星河影院 - 排行榜
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, url = U.url;
  var TABS = [['hot', '热映排行', 'hits_month', '新鲜热播好剧 · 按本月热度排序'], ['douban', '豆瓣热榜', 'douban', '高分口碑佳作 · 按豆瓣评分排序'], ['new', '最新更新', '', '追更不迷路 · 按更新时间排序']];

  U.boot({ nav: 'rank' });
  var app = document.getElementById('app');
  var tab = U.param('tab');
  if (!TABS.some(function (x) { return x[0] === tab; })) tab = 'hot';

  function fmtHot(n) { return n >= 10000 ? (n / 10000).toFixed(1) + '万' : String(n); }
  function cardHTML(type, def) {
    var list = XH.query({ type: type.id, by: def[2], limit: 10 });
    return '<div class="rank-card wow"><h3>' + esc(type.name) + '榜</h3><ul>' + list.map(function (v, i) {
      var right;
      if (def[0] === 'hot') right = '<span class="f">' + U.flames(i) + '</span>本月热度 ' + fmtHot(v.hitsMonth);
      else if (def[0] === 'douban') right = '<span class="f" style="letter-spacing:0;font-size:16px;color:#ffb400;font-weight:700">' + (v.score ? v.score.toFixed(1) : '--') + '</span>豆瓣评分';
      else right = '<span class="f" style="letter-spacing:0;font-size:13px;color:var(--text)">' + esc(v.updated.slice(5, 10)) + '</span>更新日期';
      return '<li class="ri"><a href="' + url.detail(v.id) + '" title="' + esc(v.title) + '"><span class="ri-num">' + (i + 1) + '</span>' +
        '<span class="ri-pic"><img src="' + U.Art.get(v, 'p') + '" alt="' + esc(v.title) + '" loading="lazy"></span>' +
        '<div class="ri-info"><b>' + esc(v.title) + '</b><span class="st">' + esc(v.type === 1 ? v.remarks : v.status + ' · ' + v.remarks) + '</span><p>' + esc(v.actors.join(' / ')) + '</p></div>' +
        '<div class="ri-hot">' + right + '</div></a></li>';
    }).join('') + '</ul></div>';
  }
  function render() {
    var def = TABS.filter(function (x) { return x[0] === tab; })[0];
    document.title = def[1] + '_最新热门电影电视剧综艺动漫排行 - 星河影院';
    app.innerHTML = '<section class="rank-banner"><span class="en">RANKING</span><h1>' + def[1] + '</h1><p>' + def[3] + '</p></section>' +
      '<div class="box-width"><div class="rank-tabs">' + TABS.map(function (x) { return '<a class="' + (x[0] === tab ? 'on' : '') + '" href="rank.html?tab=' + x[0] + '" data-tab="' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div>' +
      '<div class="rank-grid">' + XH.TYPES.map(function (t) { return cardHTML(t, def); }).join('') + '</div></div>';
    U.initWow(app);
  }
  app.addEventListener('click', function (e) {
    var a = e.target.closest('.rank-tabs a[data-tab]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var nt = a.getAttribute('data-tab'); if (nt === tab) return;
    tab = nt;
    try { history.replaceState(null, '', 'rank.html?tab=' + tab); } catch (err) { /* ignore */ }
    var y = window.pageYOffset;
    render();
    window.scrollTo(0, y);
  });
  render();
  U.ready();
})();
