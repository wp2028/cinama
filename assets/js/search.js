/*!
 * 星河影院 - 搜索页
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic, url = U.url;
  var SIZE = 10;
  var SORTS = [['', '综合'], ['year', '上映时间'], ['time', '更新时间'], ['hits', '总热度'], ['hits_month', '月热度'], ['hits_week', '周热度'], ['hits_day', '日热度']];

  var wd = U.param('wd').trim().slice(0, 30);
  var type = XH.typeById(U.param('type')) ? String(+U.param('type')) : '';
  var by = U.param('by');
  if (!SORTS.some(function (s) { return s[0] === by; })) by = '';
  var page = Math.max(1, parseInt(U.param('page'), 10) || 1);

  U.boot({ nav: '' });
  var app = document.getElementById('app');
  document.title = (wd ? '“' + wd + '”的搜索结果' : '影片搜索') + ' - 星河影院';
  var hsInput = U.$('.hs-input'); if (hsInput) hsInput.value = wd;
  if (wd) U.SearchHist.add(wd);

  function link(o) {
    var p = { wd: wd, type: type, by: by, page: '' };
    Object.keys(o).forEach(function (k) { p[k] = o[k]; });
    if (p.page === 1) p.page = '';
    return url.search(p);
  }
  function hl(text, q) {
    if (!q) return esc(text);
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<em class="hl" style="font-style:normal">' + esc(text.slice(i, i + q.length)) + '</em>' + esc(text.slice(i + q.length));
  }
  function people(list) { return list.map(function (n) { return '<a href="' + url.search(n) + '">' + hl(n, q) + '</a>'; }).join(''); }
  function favBtn(id) { var on = U.Fav.has(id); return '<button class="circle-btn s-fav' + (on ? ' on' : '') + '" type="button" data-id="' + id + '" title="' + (on ? '取消收藏' : '收藏') + '">' + ic(on ? 'star' : 'starLine') + '</button>'; }
  function hotChips() {
    return '<div class="link-sister" style="justify-content:center">' + XH.hotWords.map(function (w) { return '<a href="' + url.search(w) + '">' + esc(w) + '</a>'; }).join('') + '</div>';
  }

  var q = Zh.toSimp(wd);
  var res = wd ? XH.search(q, { type: type, by: by }) : [];
  var total = res.length, pages = Math.max(1, Math.ceil(total / SIZE));
  if (page > pages) page = pages;
  var list = res.slice((page - 1) * SIZE, page * SIZE);

  var h = '<div class="box-width"><div class="search-head"><form class="sform" autocomplete="off" role="search">' +
    '<select name="type" aria-label="分类"><option value="">全部分类</option>' + XH.TYPES.map(function (x) { return '<option value="' + x.id + '"' + (String(x.id) === type ? ' selected' : '') + '>' + x.name + '</option>'; }).join('') + '</select>' +
    '<input name="wd" type="text" maxlength="30" placeholder="支持剧名、拼音、首字母、演员" value="' + esc(wd) + '">' +
    '<button type="submit">' + ic('search') + '搜索</button></form></div>';

  h += '<div class="sort-row"><div class="tabs">' + SORTS.map(function (s) { return '<a class="' + (s[0] === by ? 'on' : '') + '" href="' + link({ by: s[0] }) + '">' + s[1] + '</a>'; }).join('') + '</div>' +
    '<a class="hot" href="rank.html">' + ic('rank') + '热搜榜</a></div>';

  h += '<div class="search-main"><div class="search-list">';
  if (!wd) {
    h += '<div class="empty-box">' + ic('search') + '<p>请输入影片名称、拼音、首字母或演员名进行搜索</p>' + hotChips() + '</div>';
  } else if (!total) {
    h += '<div class="empty-box">' + ic('inbox') + '<p>抱歉，没有找到与“<b class="hl">' + esc(wd) + '</b>”相关的影片' + (type ? '，试试 <a class="hl" href="' + link({ type: '' }) + '">全部分类</a>' : '') + '</p>' +
      '<p style="font-size:13px">大家都在搜：</p>' + hotChips() + '<p style="margin-top:24px"><a class="btn-blue" href="gbook.html?wd=' + encodeURIComponent(wd) + '">' + ic('msg') + '去留言板求片</a></p></div>';
  } else {
    h += '<div class="search-tip">搜索“<b class="hl">' + esc(wd) + '</b>”，共找到 <b class="hl">' + total + '</b> 部相关影片</div>';
    h += list.map(function (v) {
      var t = XH.typeById(v.type);
      return '<div class="sitem">' + U.cardHTML(v, { tag: 'class' }).replace(/<a class="vcard-title"[\s\S]*?<\/a>/, '') +
        '<div class="info"><h3><a href="' + url.detail(v.id) + '">' + hl(v.title, q) + '</a></h3>' +
        '<div class="tags"><a href="' + url.show({ type: v.type }) + '">' + esc(t.name) + '</a><a href="' + url.show({ type: v.type, year: v.year }) + '">' + esc(v.year) + '</a>' +
        '<a href="' + url.show({ type: v.type, area: v.area }) + '">' + esc(v.area) + '</a>' + v.classes.map(function (c) { return '<a href="' + url.show({ type: v.type, cls: c }) + '">' + esc(c) + '</a>'; }).join('') +
        '<span>' + esc(v.remarks) + '</span></div>' +
        '<div class="row">导演：' + people(v.director) + '</div>' +
        '<div class="row">' + (v.type === 3 ? '嘉宾' : '主演') + '：' + people(v.actors) + '</div>' +
        '<div class="row">简介：' + esc(v.blurb) + '</div>' +
        '<div class="acts"><a class="btn-play" href="' + url.play(v.id, 1, 1) + '">' + ic('play') + (v.type === 1 ? '播放正片' : '立即播放') + '</a>' + favBtn(v.id) + '</div></div></div>';
    }).join('');
    if (pages > 1) h += U.pagerHTML(total, page, SIZE, function (p) { return link({ page: p }); });
  }
  h += '</div><aside class="search-side"><div class="side-title"><span>热播影片</span><a href="rank.html">更多' + ic('chevRight') + '</a></div>' +
    '<div class="rank-box"><ul>' + U.rankListHTML(XH.query({ by: 'hits_week', limit: 10 })) + '</ul></div></aside></div></div>';
  app.innerHTML = h;

  var form = U.$('.sform', app), input = form.wd;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var w = input.value.trim();
    if (!w) { U.toast('请输入搜索关键词'); input.focus(); return; }
    U.SearchHist.add(w);
    U.go(url.search({ wd: w, type: form.type.value, by: by }));
  });
  form.type.addEventListener('change', function () { if (input.value.trim()) form.dispatchEvent(new Event('submit', { cancelable: true })); });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('.s-fav'); if (!b) return;
    var id = +b.getAttribute('data-id');
    U.favAction(id, function () { var x = U.$('.s-fav[data-id="' + id + '"]', app); if (x) x.outerHTML = favBtn(id); });
  });
  document.addEventListener('xh:user', function () { U.$$('.s-fav', app).forEach(function (b) { b.outerHTML = favBtn(+b.getAttribute('data-id')); }); });
  if (!wd) setTimeout(function () { input.focus(); }, 100);
  U.ready();
})();
