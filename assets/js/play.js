/*!
 * 星河影院 - 播放页
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic, url = U.url;

  var v = XH.byId(U.param('id'));
  U.boot({ nav: v ? String(v.type) : '', footer: false });
  var app = document.getElementById('app');
  if (!v) { document.title = '影片不存在 - 星河影院'; U.notFound(app, '影片不存在或已下架'); U.ready(); return; }

  var t = XH.typeById(v.type);
  var sources = XH.sourcesFor(v);
  var st = { sid: 0, nid: 0, viewSid: 0, desc: false, single: false, playing: false };
  var adShown = false, lastSave = 0, lastT = 0, lastD = 0;

  function srcOf(sid) { return sources.filter(function (s) { return s.id === sid; })[0]; }
  function norm(sid, nid) {
    sid = +sid; if (!srcOf(sid)) sid = sources[0].id;
    var n = XH.episodes(v, sid).length;
    nid = Math.min(Math.max(1, parseInt(nid, 10) || 1), n);
    return { sid: sid, nid: nid };
  }
  function epLabel(sid, nid, short) {
    var name = XH.episodes(v, sid)[nid - 1] || '';
    if (v.type === 1 || v.type === 3) return name;
    return short ? name : '第' + name + '集';
  }

  /* ---------- 页面骨架 ---------- */
  var metaLinks = '<a href="' + url.show({ type: v.type }) + '">' + esc(t.name) + '</a> · <a href="' + url.show({ type: v.type, year: v.year }) + '">' + esc(v.year) + '</a> · <a href="' + url.show({ type: v.type, area: v.area }) + '">' + esc(v.area) + '</a> · ' +
    v.classes.map(function (c) { return '<a href="' + url.show({ type: v.type, cls: c }) + '">' + esc(c) + '</a>'; }).join(' / ');
  var likes = XH.query({ type: v.type, exclude: v.id, by: 'hits_week', limit: 9 });

  app.innerHTML =
    '<div class="play-wrap" id="pw"><div class="play-left" id="player"><a class="player-switch" href="javascript:;" title="收起侧栏">' + ic('chevRight') + '</a></div>' +
    '<aside class="play-right"><div class="pr-scroll">' +
    '<div class="pr-title"><h1><a href="' + url.detail(v.id) + '" title="' + esc(v.title) + '">' + esc(v.title) + '</a></h1><a class="pr-fav" href="javascript:;" title="收藏"></a></div>' +
    '<div class="pr-meta">' + metaLinks + ' · <a class="more" data-pa="details">详情' + ic('chevRight') + '</a></div>' +
    '<a class="vip-bar" href="user.html#vip">' + ic('crown') + '<span class="vip-txt"></span></a>' +
    '<div class="pr-section"><div class="anthology-head"><h3>播放器<a href="javascript:;" data-pa="download" title="下载">' + ic('download') + '</a></h3>' +
    '<div class="ah-tools"><a data-pa="sort">' + ic('sort') + '<span>排序</span></a><a data-pa="single">' + ic('list') + '<span>单列</span></a></div></div>' +
    '<div class="src-tabs"></div><div class="pr-eps"></div></div>' +
    '<div class="pr-section"><div class="anthology-head"><h3>猜你喜欢</h3></div><div class="pr-like">' +
    likes.map(function (x) { return U.cardHTML(x, { tag: false }); }).join('') + '</div></div>' +
    '</div>' +
    '<div class="pr-details"><div class="pd-head" data-pa="details-close">' + ic('chevLeft') + '详情</div><div class="pd-body">' +
    '<div class="pd-card"><div class="pic"><img src="' + U.Art.get(v, 'p') + '" alt="' + esc(v.title) + '"></div><div><h4>' + esc(v.title) + '</h4>' +
    '<p>' + esc(t.name) + ' · ' + esc(v.year) + ' · ' + esc(v.area) + ' · ' + esc(v.lang) + '</p><p>评分：<b class="hl">' + (v.score ? v.score.toFixed(1) : '暂无') + '</b></p>' +
    '<p>' + esc(v.remarks) + '</p><p>更新：' + esc(v.updated.slice(0, 10)) + '</p></div></div>' +
    '<p class="cor5" style="font-size:13px;line-height:22px;margin-bottom:6px">导演：' + esc(v.director.join(' / ')) + '</p>' +
    '<p class="cor5" style="font-size:13px;line-height:22px;margin-bottom:12px">' + (v.type === 3 ? '嘉宾' : '主演') + '：' + esc(v.actors.join(' / ')) + '</p>' +
    '<span class="tab-pill">简介</span><div class="intro-text">' + esc(v.blurb) + '</div>' +
    '<a class="btn-orange" href="' + url.detail(v.id) + '" style="margin-top:20px">查看影片详情</a></div></div>' +
    '</aside></div>';

  var pw = U.$('#pw'), scroller = U.$('.pr-scroll', app), epsBox = U.$('.pr-eps', app), tabsBox = U.$('.src-tabs', app);

  function renderFav() {
    var on = U.Fav.has(v.id), b = U.$('.pr-fav', app);
    b.classList.toggle('on', on); b.innerHTML = ic(on ? 'star' : 'starLine'); b.title = on ? '取消收藏' : '收藏';
  }
  function renderVip() {
    var u = U.User.get();
    U.$('.vip-txt', app).textContent = u && u.vip ? '尊贵的VIP会员，已为您跳过广告并开启 4K 超清线路' : '开通VIP会员，跳过广告 · 解锁 4K 超清画质 · 多端同步';
  }
  function renderTabs() {
    tabsBox.innerHTML = sources.map(function (s) {
      return '<a data-sid="' + s.id + '" class="' + (s.id === st.viewSid ? 'on' : '') + '">' + esc(s.name.replace(/\[.*\]/, '')) + (s.badge ? '<sup>' + esc(s.badge) + '</sup>' : '') + '</a>';
    }).join('');
  }
  function renderEps() {
    var eps = XH.episodes(v, st.viewSid);
    var items = eps.map(function (n, i) { return i + 1; });
    if (st.desc) items.reverse();
    var long = eps[0] && eps[0].length > 4;
    epsBox.className = 'pr-eps' + (st.single ? ' single' : long ? ' wide' : '') + (st.playing ? '' : ' paused');
    epsBox.innerHTML = items.map(function (nid) {
      var on = st.viewSid === st.sid && nid === st.nid;
      var label = st.single ? v.title + ' ' + epLabel(st.viewSid, nid) : epLabel(st.viewSid, nid, true);
      return '<a class="' + (on ? 'on' : '') + '" href="' + url.play(v.id, st.viewSid, nid) + '" data-nid="' + nid + '" title="' + esc(epLabel(st.viewSid, nid)) + '">' +
        (on ? '<span class="eq"><i></i><i></i><i></i></span>' : '') + esc(label) + '</a>';
    }).join('');
  }
  function revealActive() {
    var a = U.$('a.on', epsBox); if (!a) return;
    if (scroller.scrollHeight <= scroller.clientHeight) return;
    var top = a.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    if (top < scroller.scrollTop || top + a.offsetHeight > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = Math.max(0, top - scroller.clientHeight / 2);
  }

  /* ---------- 播放记录 ---------- */
  function save(force) {
    if (!st.sid) return;
    var now = Date.now();
    if (!force && now - lastSave < 5000) return;
    lastSave = now;
    U.Hist.save({ id: v.id, sid: st.sid, nid: st.nid, ep: epLabel(st.sid, st.nid), t: Math.floor(lastT), d: Math.floor(lastD) });
  }

  /* ---------- 播放器 ---------- */
  var player = new window.XPlayer(U.$('#player'), {
    onSwitch: function () {
      var i = sources.indexOf(srcOf(st.sid)), ns = sources[(i + 1) % sources.length];
      if (ns.id === st.sid) { U.toast('暂无其他线路'); return; }
      U.toast('已切换至「' + ns.name.replace(/\[.*\]/, '') + '」线路');
      go(ns.id, st.nid, true);
    },
    onState: function (playing) { st.playing = playing; epsBox.classList.toggle('paused', !playing); },
    onPause: function () { save(true); },
    onTime: function (cur, dur) { lastT = cur; lastD = dur; if (cur > 0) save(false); },
    onEnded: function () {
      lastT = 0; save(true);
      var n = XH.episodes(v, st.sid).length;
      if (st.nid < n) {
        player.notice('即将为您播放：' + epLabel(st.sid, st.nid + 1), 2000);
        setTimeout(function () { go(st.sid, st.nid + 1, true); }, 1500);
      } else player.notice('已播放完毕，去看看猜你喜欢吧～', 4000);
    },
    onNext: function () {
      var n = XH.episodes(v, st.sid).length;
      if (st.nid < n) go(st.sid, st.nid + 1, true); else U.toast('已经是最后一集了');
    }
  });

  function go(sid, nid, push) {
    var p = norm(sid, nid);
    if (st.sid) save(true);
    st.sid = p.sid; st.nid = p.nid; st.viewSid = p.sid; lastT = 0; lastD = 0;
    var label = epLabel(st.sid, st.nid), n = XH.episodes(v, st.sid).length;
    document.title = v.title + (v.type === 1 ? '' : ' ' + label) + ' 在线播放 - 星河影院';
    if (push) {
      try { history.pushState({ sid: st.sid, nid: st.nid }, '', url.play(v.id, st.sid, st.nid)); } catch (e) { /* file:// 下可能失败 */ }
    }
    var h = U.Hist.get(v.id), startAt = 0;
    if (h && h.sid === st.sid && h.nid === st.nid && h.t > 5 && (!h.d || h.t < h.d - 5)) startAt = h.t;
    var u = U.User.get(), ad = !adShown && !(u && u.vip) ? 5 : 0;
    adShown = true;
    player.load(XH.sampleVideo(v, st.sid, st.nid), {
      title: v.title + (v.type === 1 ? '' : '  ' + label) + '  [' + srcOf(st.sid).name.replace(/\[.*\]/, '') + ']',
      poster: U.Art.get(v, 'h'), startAt: startAt, autoplay: true, ad: ad
    });
    player.setNext(st.nid < n);
    lastT = startAt;
    U.Hist.save({ id: v.id, sid: st.sid, nid: st.nid, ep: label, t: Math.floor(startAt), d: h && h.sid === st.sid && h.nid === st.nid ? h.d || 0 : 0 });
    lastSave = Date.now();
    renderTabs(); renderEps(); revealActive();
  }

  /* ---------- 交互 ---------- */
  app.addEventListener('click', function (e) {
    var a;
    if ((a = e.target.closest('.pr-eps a[data-nid]'))) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      var nid = +a.getAttribute('data-nid');
      if (st.viewSid === st.sid && nid === st.nid) { player.play(); return; }
      go(st.viewSid, nid, true); return;
    }
    if ((a = e.target.closest('.src-tabs a[data-sid]'))) { st.viewSid = +a.getAttribute('data-sid'); renderTabs(); renderEps(); return; }
    if (e.target.closest('.player-switch')) {
      var wide = pw.classList.toggle('wide');
      document.body.classList.toggle('pw-wide', wide);
      U.$('.player-switch', app).title = wide ? '展开侧栏' : '收起侧栏'; return;
    }
    if (e.target.closest('.pr-fav')) { U.favAction(v.id, renderFav); return; }
    if ((a = e.target.closest('[data-pa]'))) {
      e.preventDefault();
      var pa = a.getAttribute('data-pa');
      if (pa === 'details') U.$('.pr-details', app).classList.add('show');
      else if (pa === 'details-close') U.$('.pr-details', app).classList.remove('show');
      else if (pa === 'sort') { st.desc = !st.desc; a.classList.toggle('on', st.desc); U.$('span', a).textContent = st.desc ? '倒序' : '排序'; renderEps(); }
      else if (pa === 'single') { st.single = !st.single; a.classList.toggle('on', st.single); U.$('span', a).textContent = st.single ? '宫格' : '单列'; renderEps(); revealActive(); }
      else if (pa === 'download') U.toast('离线缓存请使用星河影院 APP（演示）');
    }
  });
  window.addEventListener('popstate', function () {
    var p = norm(U.param('sid'), U.param('nid'));
    if (p.sid !== st.sid || p.nid !== st.nid) go(p.sid, p.nid, false);
  });
  window.addEventListener('pagehide', function () { save(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(true); });
  document.addEventListener('xh:user', function () { renderFav(); renderVip(); });
  document.addEventListener('xh:history', function () { lastSave = Date.now(); });

  renderFav(); renderVip();
  var start = norm(U.param('sid') || (U.Hist.get(v.id) || {}).sid || sources[0].id, U.param('nid') || (!U.param('sid') && U.Hist.get(v.id) ? U.Hist.get(v.id).nid : 1));
  try { history.replaceState({ sid: start.sid, nid: start.nid }, '', url.play(v.id, start.sid, start.nid)); } catch (e) { /* ignore */ }
  go(start.sid, start.nid, false);
  U.ready();
})();
