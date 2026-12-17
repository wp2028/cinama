/*!
 * 星河影院 - 影片详情页
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic, url = U.url;
  var RATE_TEXT = ['', '很差', '较差', '还行', '推荐', '力荐'];

  var v = XH.byId(U.param('id'));
  U.boot({ nav: v ? String(v.type) : '' });
  var app = document.getElementById('app');
  if (!v) { document.title = '影片不存在 - 星河影院'; U.notFound(app, '影片不存在或已下架'); U.ready(); return; }

  var t = XH.typeById(v.type), sub = XH.subById(v.sub);
  var sources = XH.sourcesFor(v);
  document.title = v.title + '(' + v.year + ')' + t.name + '在线观看 - 星河影院';
  var st = { sid: sources[0].id, desc: false };
  var hist = U.Hist.get(v.id);
  if (hist && sources.some(function (s) { return s.id === hist.sid; })) st.sid = hist.sid;

  function peopleLinks(list) {
    return list.map(function (n) { return '<a href="' + url.search(n) + '">' + esc(n) + '</a>'; }).join('<span class="sep">/</span>');
  }
  function playBtn() {
    var h = U.Hist.get(v.id);
    if (h) return '<a class="btn-play" href="' + url.play(v.id, h.sid, h.nid) + '">' + ic('play') + '继续播放 ' + esc(h.ep || '') + '</a>';
    return '<a class="btn-play" href="' + url.play(v.id, sources[0].id, 1) + '">' + ic('play') + '立即播放</a>';
  }
  function favBtn() {
    var on = U.Fav.has(v.id);
    return '<button class="d-act d-fav' + (on ? ' on' : '') + '" type="button">' + ic(on ? 'star' : 'starLine') + (on ? '已收藏' : '收藏') + '</button>';
  }
  function myRate() { return (U.store.get('xh_rate', {}) || {})[v.id] || 0; }
  function rateStars(n) {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<span data-rate="' + i + '" class="' + (i <= n ? 'on' : '') + '" title="' + RATE_TEXT[i] + '">' + ic('star') + '</span>';
    return h;
  }

  /* ---------- 选集 ---------- */
  function epsHTML() {
    var eps = XH.episodes(v, st.sid), h = U.Hist.get(v.id);
    var items = eps.map(function (name, i) { return { name: name, nid: i + 1 }; });
    if (st.desc) items.reverse();
    var wide = eps[0] && eps[0].length > 4;
    return '<div class="ep-grid' + (wide ? ' wide' : '') + '">' + items.map(function (e) {
      var on = h && h.sid === st.sid && h.nid === e.nid;
      return '<a class="' + (on ? 'on' : '') + '" href="' + url.play(v.id, st.sid, e.nid) + '" title="' + esc(v.title + ' ' + e.name) + '">' + esc(e.name) + '</a>';
    }).join('') + '</div>';
  }
  function srcTabs() {
    return sources.map(function (s) {
      var n = XH.episodes(v, s.id).length;
      var nm = s.name.replace(/\[.*\]/, '');
      return '<a data-sid="' + s.id + '" class="' + (s.id === st.sid ? 'on' : '') + '">' + ic(s.id === 3 ? 'hd' : s.id === 2 ? 'tvbox' : 'bolt') + esc(nm) + (s.badge ? '<sup>' + esc(s.badge) + '</sup>' : '') + (v.type === 1 ? '' : '<sup>' + n + '</sup>') + '</a>';
    }).join('');
  }

  /* ---------- 相关影片 ---------- */
  var related = XH.query({ type: v.type, sub: v.sub === 53 ? '' : v.sub, exclude: v.id, by: 'hits', limit: 16 });
  if (related.length < 16) {
    XH.query({ type: v.type, exclude: v.id, by: 'hits' }).forEach(function (x) { if (related.length < 16 && related.indexOf(x) < 0) related.push(x); });
  }

  var rate = myRate();
  var cover = v.cover || U.Art.get(v, 'p'); // 轮播影片用对应的轮播图做封面
  app.innerHTML =
    '<section class="detail-top"><div class="detail-bg"></div><div class="box-width"><div class="detail-main">' +
    '<div class="detail-poster' + (v.cover ? ' is-photo" style="background-image:url(' + cover + ')' : '') + '"><img src="' + cover + '" alt="' + esc(v.title) + '"></div>' +
    '<div class="detail-info"><h1>' + esc(v.title) + '</h1>' +
    '<div class="d-tags"><a href="' + url.show({ type: v.type }) + '">' + esc(t.name) + '</a>' +
    (sub && sub.sub.id !== 53 ? '<a href="' + url.show({ type: v.type, sub: v.sub }) + '">' + esc(sub.sub.name) + '</a>' : '') +
    (v.is4k ? '<a href="' + url.show({ type: 1, sub: 53 }) + '">4K</a>' : '') +
    '<a href="' + url.show({ type: v.type, year: v.year }) + '">' + esc(v.year) + '</a>' +
    '<a href="' + url.show({ type: v.type, area: v.area }) + '">' + esc(v.area) + '</a>' +
    '<a href="' + url.show({ type: v.type, lang: v.lang }) + '">' + esc(v.lang) + '</a>' +
    v.classes.map(function (c) { return '<a href="' + url.show({ type: v.type, cls: c }) + '">' + esc(c) + '</a>'; }).join('') + '</div>' +
    '<div class="d-row"><span class="lbl">备注：</span>' + esc(v.remarks) + (v.type !== 1 ? '<span class="sep">/</span>' + esc(v.status) : '') + '</div>' +
    '<div class="d-row"><span class="lbl">导演：</span>' + peopleLinks(v.director) + '</div>' +
    '<div class="d-row"><span class="lbl">' + (v.type === 3 ? '嘉宾' : '演员') + '：</span>' + peopleLinks(v.actors) + '</div>' +
    '<div class="d-row"><span class="lbl">更新：</span>' + esc(v.updated) + '</div>' +
    '<div class="d-actions"><span class="play-slot">' + playBtn() + '</span><span class="fav-slot">' + favBtn() + '</span><button class="d-act d-share" type="button">' + ic('share') + '分享</button></div></div>' +
    '<div class="detail-score"><div class="ds-top"><div class="ds-num">' + (v.score ? v.score.toFixed(1) : '--') + '<small>' + (v.score ? '分' : '暂无评分') + '</small></div>' + U.starsHTML(v.score) + '</div>' +
    '<div class="ds-cnt" style="margin-top:8px">' + (v.scoreNum ? v.scoreNum.toLocaleString('en-US') + ' 人评分' : '评分人数不足') + '</div>' +
    '<div class="ds-mine"><p><span>我的评分</span><span class="rate-label">' + (rate ? '已评：' + RATE_TEXT[rate] : '点击星星评分') + '</span></p><div class="rate-stars">' + rateStars(rate) + '</div></div></div>' +
    '</div></div></section>' +
    '<div class="box-width">' +
    '<div class="d-intro"><span class="tab-pill">简介</span><div class="intro-text">' + esc(v.blurb) + '</div></div>' +
    '<div class="top40" id="playlist"><div class="anthology-head"><h3>播放列表</h3><div class="ah-tools"><a class="ep-sort">' + ic('sort') + '<span>正序</span></a></div></div>' +
    '<div class="src-tabs">' + srcTabs() + '</div><div class="ep-box">' + epsHTML() + '</div></div>' +
    '<div class="top40"><div class="title-a"><h2>相关影片</h2><a class="more" href="' + url.show({ type: v.type, sub: v.sub }) + '">更多' + ic('chevRight') + '</a></div>' +
    '<div class="vgrid grid-s rows2">' + related.map(function (x) { return U.cardHTML(x, { sub: 'actors' }); }).join('') + '</div></div>' +
    '</div>';

  U.$('.detail-bg', app).style.backgroundImage = 'url("' + cover + '")';

  /* ---------- 简介折叠 ---------- */
  var intro = U.$('.intro-text', app);
  if (intro.scrollHeight > 82) {
    intro.classList.add('fold');
    var tg = document.createElement('a'); tg.className = 'intro-toggle'; tg.innerHTML = '<span>展开全部</span>' + ic('chevDown');
    intro.parentNode.appendChild(tg);
    tg.addEventListener('click', function () {
      var open = intro.classList.toggle('fold') === false;
      tg.classList.toggle('open', open); U.$('span', tg).textContent = open ? '收起' : '展开全部';
    });
  }

  /* ---------- 收藏 / 分享 ---------- */
  function renderFav() { U.$('.fav-slot', app).innerHTML = favBtn(); if (U.Lang.mode === 't') U.Lang.apply(); }
  app.addEventListener('click', function (e) {
    if (e.target.closest('.d-fav')) { U.favAction(v.id, renderFav); return; }
    if (e.target.closest('.d-share')) { U.openShare(v.title, location.href); return; }
    var s = e.target.closest('.src-tabs a[data-sid]');
    if (s) {
      st.sid = +s.getAttribute('data-sid');
      U.$$('.src-tabs a', app).forEach(function (a) { a.classList.toggle('on', a === s); });
      U.$('.ep-box', app).innerHTML = epsHTML(); return;
    }
    var so = e.target.closest('.ep-sort');
    if (so) {
      st.desc = !st.desc; so.classList.toggle('on', st.desc);
      U.$('span', so).textContent = st.desc ? '倒序' : '正序';
      U.$('.ep-box', app).innerHTML = epsHTML(); return;
    }
    var r = e.target.closest('[data-rate]');
    if (r) {
      var n = +r.getAttribute('data-rate'), all = U.store.get('xh_rate', {}) || {};
      all[v.id] = n; U.store.set('xh_rate', all); rate = n;
      U.$('.rate-stars', app).innerHTML = rateStars(n);
      U.$('.rate-label', app).textContent = '已评：' + RATE_TEXT[n];
      U.toast('评分成功：' + RATE_TEXT[n]);
    }
  });
  // 评分悬停预览
  var rs = U.$('.rate-stars', app), rl = U.$('.rate-label', app);
  rs.addEventListener('mouseover', function (e) {
    var r = e.target.closest('[data-rate]'); if (!r) return;
    var n = +r.getAttribute('data-rate');
    U.$$('[data-rate]', rs).forEach(function (s, i) { s.classList.toggle('on', i < n); });
    rl.textContent = RATE_TEXT[n];
  });
  rs.addEventListener('mouseleave', function () {
    U.$$('[data-rate]', rs).forEach(function (s, i) { s.classList.toggle('on', i < rate); });
    rl.textContent = rate ? '已评：' + RATE_TEXT[rate] : '点击星星评分';
  });
  document.addEventListener('xh:user', renderFav);
  document.addEventListener('xh:history', function () {
    U.$('.play-slot', app).innerHTML = playBtn(); U.$('.ep-box', app).innerHTML = epsHTML();
    if (U.Lang.mode === 't') U.Lang.apply();
  });
  // 从其他标签页返回时刷新播放进度
  window.addEventListener('pageshow', function (e) { if (e.persisted) { U.$('.play-slot', app).innerHTML = playBtn(); U.$('.ep-box', app).innerHTML = epsHTML(); } });
  U.ready();
})();
