/*!
 * 星河影院 - 首页
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic, url = U.url;
  var TAG_COLOR = { '热映推荐': 1, '豆瓣热榜': 2, '独家': 3, '会员': 8 };

  U.boot({ nav: 'home', hero: true, bnav: 'home' });
  var app = document.getElementById('app');

  function more(href, text) { return '<a class="more" href="' + href + '">' + (text || '更多') + ic('chevRight') + '</a>'; }
  function title(name, href, tabs) {
    return '<div class="title-a"><h2>' + esc(name) + '</h2>' + (href ? more(href) : '') + (tabs ? '<div class="tabs">' + tabs + '</div>' : '') + '</div>';
  }
  function typeName(v) { return (XH.typeById(v.type) || {}).name || ''; }

  /* ---------- 轮播 ---------- */
  function heroHTML() {
    var list = XH.hero;
    // 轮播图取 v.cover（data.js 中分配，竖图：模糊放大做背景、原图居中完整显示）
    var slides = list.map(function (v) {
      var img = v.cover || U.Art.get(v, 'h');
      return '<div class="hero-slide hero-photo"><div class="hero-bg" style="background-image:url(' + img + ')"></div><img src="' + img + '" alt="' + esc(v.title) + '" draggable="false"><a class="hero-link" href="' + url.detail(v.id) + '" title="' + esc(v.title) + '" draggable="false"></a></div>';
    }).join('');
    var navs = list.map(function (v) {
      return '<li><a href="' + url.detail(v.id) + '" draggable="false"><span class="t">' + esc(v.title) + '</span><span class="s">' + esc(v.blurb) + '</span></a></li>';
    }).join('');
    var dots = list.map(function () { return '<i></i>'; }).join('');
    return '<section class="hero" id="hero"><div class="hero-track">' + slides + '</div><ul class="hero-nav">' + navs + '</ul><div class="hero-dots">' + dots + '</div><div class="hero-info"></div></section>';
  }

  /* ---------- 热映排行 ---------- */
  function hotHTML() {
    var list = XH.query({ by: 'hits_week', limit: 16 });
    return '<div class="box-width wow top40">' + title('热映排行', 'rank.html') +
      '<a class="promo-banner" href="user.html#vip"><div><b>星河VIP · 4K 超清不限速</b><br><span>开通会员享 4K 影库、跳过片头广告、多端同步等 8 项特权（演示）</span></div><em>立即开通</em></a>' +
      '<div class="vgrid grid-a rows2 center">' + list.map(function (v) {
        return U.cardHTML(v, { kind: 'a', cls: 'pic-a', tagColor: TAG_COLOR[v.tag] || 1 });
      }).join('') + '</div></div>';
  }

  /* ---------- 豆瓣热播电影 ---------- */
  function douHTML() {
    var list = XH.query({ type: 1, by: 'douban', limit: 13 });
    var big = list[0], rest = list.slice(1);
    return '<div class="box-width wow top40">' + title('豆瓣热播电影', url.show({ type: 1, by: 'douban' })) +
      '<div class="dou"><div class="dou-big"><a href="' + url.detail(big.id) + '" title="' + esc(big.title) + '">' +
      '<div class="pic"><img src="' + U.Art.get(big, 'l') + '" alt="' + esc(big.title) + '" loading="lazy"><span class="vcard-note"><i>' + (big.score ? big.score.toFixed(1) : '未出分') + '</i></span></div>' +
      '<div class="info"><b>' + esc(big.title) + '</b><p>' + esc(big.actors.join(',')) + '</p><p>' + esc(big.year) + ' · ' + esc(big.area) + ' · ' + esc(big.classes[0] || '') + '</p></div></a></div>' +
      '<div class="dou-grid"><div class="vgrid grid-a rows2 center">' + rest.map(function (v) {
        return U.cardHTML(v, { kind: 'a', cls: 'pic-a', tag: function () { return '豆瓣热榜'; }, tagStyle: 'ol', tagColor: 3, note: 'score' });
      }).join('') + '</div></div></div></div>';
  }

  /* ---------- 横向滑动列表 ---------- */
  function swiperHTML(name, href, list, o) {
    o = o || {};
    return '<div class="box-width wow top40">' + title(name, href) +
      '<div class="rswiper"><div class="rs-view"><div class="rs-track">' + list.map(function (v) {
        return '<div class="rs-item">' + U.cardHTML(v, { cls: 'center', tag: o.tag || function () { return '热映推荐'; }, tagStyle: 'ol', tagColor: o.tagColor || 4, note: o.note || 'score' }) + '</div>';
      }).join('') + '</div></div>' +
      '<a class="rs-btn rs-prev" href="javascript:;" aria-label="上一组">' + ic('chevLeft') + '</a><a class="rs-btn rs-next" href="javascript:;" aria-label="下一组">' + ic('chevRight') + '</a></div></div>';
  }

  /* ---------- 最新 + 榜单 ---------- */
  function latestHTML(type, name, rankName) {
    var t = XH.typeById(type);
    var tabs = t.subs.filter(function (s) { return s.id !== 53; }).slice(0, 6).map(function (s) { return '<a href="' + url.show({ type: type, sub: s.id }) + '">' + esc(s.name) + '</a>'; }).join('');
    var list = XH.query({ type: type, limit: 12 });
    var rank = XH.query({ type: type, by: 'hits_month', limit: 10 });
    return '<div class="box-width wow top40"><div class="latest"><div class="latest-left">' + title(name, url.show({ type: type }), tabs) +
      '<div class="vgrid grid-b rows2 center">' + list.map(function (v) {
        return U.cardHTML(v, { tag: 'class', tagColor: 3, sub: 'blurb' });
      }).join('') + '</div></div>' +
      '<div class="latest-right"><div class="title-a"><h2>' + esc(rankName) + '</h2></div><div class="rank-box"><ul>' + U.rankListHTML(rank) + '</ul></div></div></div></div>';
  }

  /* ---------- 友情链接 ---------- */
  function linksHTML() {
    var links = [['星河影院', 'index.html'], ['星河电影', url.show({ type: 1 })], ['星河剧场', url.show({ type: 2 })], ['星河综艺', url.show({ type: 3 })],
      ['星河动漫', url.show({ type: 4 })], ['星河短剧', url.show({ type: 5 })], ['星河纪录', url.show({ type: 42 })], ['星河直播', 'live.html'], ['热映排行', 'rank.html'], ['APP下载', 'app.html']];
    return '<div class="box-width top40"><div class="title-a"><h2>友情链接</h2></div><div class="link-sister">' +
      links.map(function (l) { return '<a href="' + l[1] + '" title="' + l[0] + '">' + l[0] + '</a>'; }).join('') + '</div></div>';
  }

  app.innerHTML = heroHTML() + hotHTML() + douHTML() +
    swiperHTML('豆瓣热播电视', url.show({ type: 2, by: 'douban' }), XH.query({ type: 2, by: 'douban', limit: 24 })) +
    swiperHTML('豆瓣热播综艺', url.show({ type: 3, by: 'douban' }), XH.query({ type: 3, by: 'douban', limit: 24 })) +
    swiperHTML('豆瓣热播动漫', url.show({ type: 4, by: 'douban' }), XH.query({ type: 4, by: 'douban', limit: 24 })) +
    latestHTML(1, '最新电影', '最新电影榜单') +
    latestHTML(2, '最新剧集', '最新剧集榜单') +
    latestHTML(3, '最新综艺', '最新综艺榜单') +
    swiperHTML('最热动漫', url.show({ type: 4, by: 'hits' }), XH.query({ type: 4, by: 'hits', limit: 24 }), { tag: function (v) { return v.status; }, tagColor: 2, note: 'remarks' }) +
    linksHTML();

  var hero = document.getElementById('hero');
  U.HeroSlider(hero, {
    delay: 7000,
    info: function (i) { var v = XH.hero[i]; return '<span class="ty">' + esc(typeName(v)) + '</span><b>' + esc(v.title) + '</b>'; }
  });
  U.$$('.rswiper', app).forEach(function (el) { U.RowSwiper(el); });
  U.ready();
})();
