/*!
 * 星河影院 - 分类筛选页
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic;
  var SIZE = 42;
  var SORTS = [['douban', '豆瓣热榜'], ['', '按最新'], ['hits', '按最热'], ['score', '按评分']];

  var t = XH.typeById(U.param('type')) || XH.TYPES[0];
  var st = {
    type: t.id,
    sub: U.param('sub'),
    area: U.param('area'),
    year: U.param('year'),
    lang: U.param('lang'),
    cls: U.param('cls'),
    by: U.param('by'),
    page: Math.max(1, parseInt(U.param('page'), 10) || 1)
  };
  // 参数校验，非法值直接忽略
  if (st.sub && !t.subs.some(function (s) { return String(s.id) === st.sub; })) st.sub = '';
  if (st.area && XH.AREAS.indexOf(st.area) < 0) st.area = '';
  if (st.year && st.year !== 'more' && XH.YEARS.indexOf(st.year) < 0) st.year = '';
  if (st.lang && XH.LANGS.indexOf(st.lang) < 0) st.lang = '';
  if (st.cls && (XH.GENRES[t.id] || []).indexOf(st.cls) < 0) st.cls = '';
  if (!SORTS.some(function (s) { return s[0] === st.by; })) st.by = '';

  U.boot({ nav: String(t.id) });
  var app = document.getElementById('app');
  var subName = st.sub ? (t.subs.filter(function (s) { return String(s.id) === st.sub; })[0] || {}).name : '';
  document.title = (subName || t.name) + (st.area ? '-' + st.area : '') + (st.year ? '-' + (st.year === 'more' ? '更早' : st.year) : '') + ' - 在线观看 - 星河影院';

  function link(patch) {
    var o = {}; Object.keys(st).forEach(function (k) { o[k] = st[k]; });
    Object.keys(patch).forEach(function (k) { o[k] = patch[k]; });
    if (!('page' in patch)) o.page = '';
    if (o.page === 1) o.page = '';
    return U.url.show(o);
  }
  function row(label, key, opts) {
    var cur = st[key];
    return '<div class="filter-row"><span class="label">' + label + '</span><div class="opts">' +
      opts.map(function (o) {
        var p = {}; p[key] = o[0];
        if (key === 'type') { p.sub = ''; p.cls = ''; }
        return '<a class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" href="' + link(p) + '">' + esc(o[1]) + '</a>';
      }).join('') + '</div></div>';
  }

  var list = XH.query({ type: st.type, sub: st.sub, area: st.area, year: st.year, lang: st.lang, cls: st.cls, by: st.by || '' });
  var total = list.length, pages = Math.max(1, Math.ceil(total / SIZE));
  if (st.page > pages) st.page = pages;
  var pageList = list.slice((st.page - 1) * SIZE, st.page * SIZE);

  var h = '<div class="box-width"><div class="filter-box">' +
    row('频道', 'type', XH.TYPES.map(function (x) { return [x.id, x.name]; })) +
    row('分类', 'sub', [['', '全部']].concat(t.subs.map(function (s) { return [String(s.id), s.name]; }))) +
    row('类型', 'cls', [['', '全部']].concat((XH.GENRES[t.id] || []).map(function (g) { return [g, g]; }))) +
    row('地区', 'area', [['', '全部']].concat(XH.AREAS.map(function (a) { return [a, a]; }))) +
    row('年份', 'year', [['', '全部']].concat(XH.YEARS.map(function (y) { return [y, y]; })).concat([['more', '更早']])) +
    row('语言', 'lang', [['', '全部']].concat(XH.LANGS.map(function (l) { return [l, l]; }))) +
    '</div>' +
    '<div class="site-tabs">' + SORTS.map(function (s) { return '<a class="' + (st.by === s[0] ? 'on' : '') + '" href="' + link({ by: s[0] }) + '">' + s[1] + '</a>'; }).join('') + '</div>' +
    '<div class="result-bar"><span>共<b class="hl"> ' + total + ' </b>个筛选结果</span><div class="page-small"><span>' + st.page + ' / ' + pages + '页</span>' +
    '<a class="' + (st.page <= 1 ? 'disabled' : '') + '" href="' + link({ page: Math.max(1, st.page - 1) }) + '" aria-label="上一页">' + ic('chevLeft') + '</a>' +
    '<a class="' + (st.page >= pages ? 'disabled' : '') + '" href="' + link({ page: Math.min(pages, st.page + 1) }) + '" aria-label="下一页">' + ic('chevRight') + '</a></div></div>';

  if (total) {
    h += '<div class="vgrid grid-s">' + pageList.map(function (v) {
      return U.cardHTML(v, { tag: st.by === 'douban' ? function () { return '豆瓣 ' + (v.score ? v.score.toFixed(1) : '--'); } : 'class', note: st.by === 'score' ? 'score' : undefined, sub: 'actors' });
    }).join('') + '</div>';
    if (pages > 1) h += U.pagerHTML(total, st.page, SIZE, function (p) { return link({ page: p }); });
  } else {
    h += '<div class="empty-box">' + ic('inbox') + '<p>暂无符合条件的影片，换个条件试试吧～</p><a class="btn-blue" href="' + U.url.show({ type: st.type }) + '">' + ic('refresh') + '重置筛选</a></div>';
  }
  h += '</div>';
  app.innerHTML = h;

  // 选中项滚动到可见（移动端横向滚动）
  U.$$('.filter-row .opts', app).forEach(function (o) {
    var on = U.$('a.on', o);
    if (on && o.scrollWidth > o.clientWidth) {
      var x = on.getBoundingClientRect().left - o.getBoundingClientRect().left + o.scrollLeft;
      o.scrollLeft = Math.max(0, x - o.clientWidth / 2 + on.offsetWidth / 2);
    }
  });
  U.ready();
})();
