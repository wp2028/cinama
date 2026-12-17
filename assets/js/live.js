/*!
 * 星河影院 - 电视直播（演示：频道均使用演示视频循环播放）
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic;
  var DAYS = [[-1, '昨天'], [0, '今天'], [1, '明天']];

  U.boot({ nav: 'live', footer: false });
  var app = document.getElementById('app');
  var CH = XH.CHANNELS;
  var cur = CH.filter(function (c) { return String(c.id) === U.param('ch'); })[0] || CH[0];
  var st = { group: cur.group, view: 'ch', day: 0, replay: null };

  function dayStart(off) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (off || 0)); return d.getTime(); }
  function hm(ts) { var d = new Date(ts); return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); }
  function nowProg(ch) {
    var now = Date.now();
    return XH.epg(ch, dayStart(0)).filter(function (p) { return p.start <= now && p.end > now; })[0] || { name: '精彩节目', start: now, end: now };
  }
  function books() { return U.store.get('xh_book', {}) || {}; }
  function logo(ch) { return '<span class="ch-logo" style="background:linear-gradient(135deg,hsl(' + ch.color + ',70%,48%),hsl(' + ((ch.color + 40) % 360) + ',70%,36%))">' + esc(ch.code) + '</span>'; }

  app.innerHTML =
    '<div class="play-wrap live-wrap"><div class="play-left" id="player"></div>' +
    '<aside class="play-right"><div class="lv-head"><h1 class="lv-name"></h1><p class="lv-now"></p></div>' +
    '<div class="src-tabs lv-tabs"><a data-lt="ch">' + ic('tvbox') + '频道列表</a><a data-lt="epg">' + ic('calendar') + '节目单</a></div>' +
    '<div class="lv-sub"></div><div class="pr-scroll lv-body"></div></aside></div>' +
    '<div class="box-width lv-tip"><p class="cor5">' + ic('alert') + ' 演示说明：直播频道与节目单均为 Mock 数据，画面使用演示视频循环播放。</p></div>';

  var body = U.$('.lv-body', app), sub = U.$('.lv-sub', app);

  function renderHead() {
    var p = nowProg(cur);
    U.$('.lv-name', app).innerHTML = logo(cur) + '<span>' + esc(cur.name) + '</span>';
    U.$('.lv-now', app).textContent = st.replay ? '回看：' + st.replay.name + '（' + hm(st.replay.start) + '-' + hm(st.replay.end) + '）' : '正在直播：' + p.name + '（' + hm(p.start) + '-' + hm(p.end) + '）';
  }
  function renderTabs() { U.$$('.lv-tabs a', app).forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lt') === st.view); }); }
  function renderList() {
    var b = books(), now = Date.now();
    if (st.view === 'ch') {
      sub.innerHTML = '<div class="live-groups">' + XH.LIVE_GROUPS.map(function (g) { return '<a data-g="' + g.id + '" class="' + (g.id === st.group ? 'on' : '') + '">' + esc(g.name) + '</a>'; }).join('') + '</div>';
      body.innerHTML = '<ul class="ch-list">' + CH.filter(function (c) { return c.group === st.group; }).map(function (c) {
        return '<li><a data-ch="' + c.id + '" class="' + (c.id === cur.id ? 'on' : '') + '">' + logo(c) + '<div class="ch-info"><b>' + esc(c.name) + '</b><span>正在播放：' + esc(nowProg(c).name) + '</span></div>' +
          (c.id === cur.id ? '<span class="eq"><i></i><i></i><i></i></span>' : '') + '</a></li>';
      }).join('') + '</ul>';
    } else {
      sub.innerHTML = '<div class="live-groups">' + DAYS.map(function (d) { return '<a data-day="' + d[0] + '" class="' + (d[0] === st.day ? 'on' : '') + '">' + d[1] + '</a>'; }).join('') + '</div>';
      var list = XH.epg(cur, dayStart(st.day));
      body.innerHTML = '<ul class="epg-list">' + list.map(function (p) {
        var key = cur.id + '_' + p.start, cls, btn;
        var replaying = st.replay && st.replay.start === p.start;
        if (p.end <= now) { cls = 'past'; btn = '<span class="st" data-replay="' + p.start + '">' + (replaying ? '回看中' : '回看') + '</span>'; }
        else if (p.start <= now) { cls = 'now'; btn = '<span class="st" data-live="1">' + (st.replay ? '回到直播' : '直播中') + '</span>'; }
        else { cls = ''; btn = '<span class="st' + (b[key] ? ' booked' : '') + '" data-book="' + key + '">' + (b[key] ? '已预约' : '预约') + '</span>'; }
        return '<li class="' + cls + (replaying ? ' now' : '') + '"><span class="tm">' + hm(p.start) + '</span><span class="nm">' + esc(p.name) + '</span>' + btn + '</li>';
      }).join('') + '</ul>';
      var n = U.$('.epg-list li.now', body);
      if (n) body.scrollTop = Math.max(0, n.offsetTop - body.clientHeight / 2);
    }
  }

  var player = new window.XPlayer(U.$('#player'), { live: true });
  function play(ch, replay) {
    cur = ch; st.replay = replay || null;
    var p = nowProg(ch);
    player.load(ch.video, { title: ch.name + '  ' + (replay ? '[回看] ' + replay.name : p.name), autoplay: true });
    player.setLiveText(replay ? '回看中' : '直播中');
    document.title = ch.name + ' 在线直播 - 星河影院';
    try { history.replaceState(null, '', 'live.html?ch=' + ch.id); } catch (e) { /* ignore */ }
    renderHead(); renderList();
  }

  app.addEventListener('click', function (e) {
    var a;
    if ((a = e.target.closest('[data-lt]'))) { st.view = a.getAttribute('data-lt'); if (st.view === 'epg') st.day = 0; renderTabs(); renderList(); body.scrollTop = st.view === 'ch' ? 0 : body.scrollTop; return; }
    if ((a = e.target.closest('[data-g]'))) { st.group = a.getAttribute('data-g'); renderList(); body.scrollTop = 0; return; }
    if ((a = e.target.closest('[data-day]'))) { st.day = +a.getAttribute('data-day'); renderList(); return; }
    if ((a = e.target.closest('[data-ch]'))) {
      var ch = CH.filter(function (c) { return c.id === +a.getAttribute('data-ch'); })[0];
      if (ch && (ch.id !== cur.id || st.replay)) { play(ch); U.toast('已切换至 ' + ch.name); }
      return;
    }
    if ((a = e.target.closest('[data-replay]'))) {
      var start = +a.getAttribute('data-replay');
      var prog = XH.epg(cur, dayStart(st.day)).filter(function (p) { return p.start === start; })[0];
      if (prog) { play(cur, prog); U.toast('开始回看：' + prog.name); }
      return;
    }
    if ((a = e.target.closest('[data-live]'))) { if (st.replay) { play(cur); U.toast('已回到直播'); } return; }
    if ((a = e.target.closest('[data-book]'))) {
      var k = a.getAttribute('data-book'), all = books();
      if (all[k]) { delete all[k]; U.toast('已取消预约'); } else { all[k] = 1; U.toast('预约成功，节目开始前将提醒您（演示）'); }
      U.store.set('xh_book', all); renderList();
    }
  });
  // 每分钟刷新“正在播放”
  setInterval(function () { renderHead(); if (st.view === 'ch') renderList(); }, 60000);

  st.view = 'ch'; renderTabs();
  play(cur);
  U.ready();
})();
