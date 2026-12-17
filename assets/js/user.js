/*!
 * 星河影院 - 用户中心（演示：账号数据仅保存在本地浏览器，会员开通不涉及任何支付）
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic, url = U.url;
  var TABS = [['history', '播放记录', 'clock'], ['fav', '我的收藏', 'starLine'], ['points', '签到积分', 'gift'], ['vip', '会员中心', 'crown']];
  var PLANS = [['month', '月卡会员', 15, '30 天', ''], ['season', '季卡会员', 40, '90 天', '超值'], ['year', '年卡会员', 128, '365 天', '推荐'], ['points', '积分兑换', 0, '7 天', '']];
  var PERKS = [['hd', '4K 超清画质'], ['bolt', '极速专线'], ['shield', '跳过广告'], ['cloud', '多端同步'], ['download', '离线缓存'], ['diamond', '尊贵标识'], ['tvbox', '电视投屏'], ['gift', '积分加倍']];

  U.boot({ nav: 'user', bnav: 'user' });
  var app = document.getElementById('app');
  var tab = 'history', plan = 'year';

  function hashTab() { var h = location.hash.replace('#', ''); return TABS.some(function (x) { return x[0] === h; }) ? h : 'history'; }
  function ymd(ts) { var d = new Date(ts); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); }

  function loginView() {
    app.innerHTML = '<div class="box-width"><div class="login-card" style="text-align:center">' + U.avatarHTML(null, 'big') +
      '<h2 style="margin:16px 0 8px;font-size:20px">欢迎来到星河影院</h2><p class="cor5" style="font-size:13px;margin-bottom:22px">登录后可同步播放记录、收藏影片、签到领积分、开通会员</p>' +
      '<button class="btn-blue block" type="button" data-u="login">登录</button><button class="btn-line" type="button" data-u="reg" style="width:100%;height:42px;margin-top:12px;border-radius:21px">注册新账号</button>' +
      '<p class="m-tip">本地播放记录无需登录也可在右上角「历史」中查看</p></div></div>';
  }

  function paneHistory() {
    var list = U.Hist.all();
    if (!list.length) return '<div class="empty-box">' + ic('inbox') + '<p>暂无播放记录，快去看看热门影片吧～</p><a class="btn-blue" href="rank.html">' + ic('rank') + '去排行榜看看</a></div>';
    return '<div class="u-tools"><button class="btn-line" type="button" data-u="clear-history">' + ic('trash') + '清空记录</button></div><div class="vgrid grid-s">' + list.map(function (r) {
      var v = XH.byId(r.id);
      return U.cardHTML(v, { href: function () { return url.play(r.id, r.sid, r.nid); }, tag: false, note: false, sub: function () { return '观看至 ' + (r.ep || '') + (r.t ? ' ' + U.fmtTime(r.t) : '') + ' · ' + U.timeAgo(r.at); } });
    }).join('') + '</div>';
  }
  function paneFav() {
    var list = U.Fav.all();
    if (!list.length) return '<div class="empty-box">' + ic('starLine') + '<p>还没有收藏任何影片</p><a class="btn-blue" href="index.html">' + ic('home') + '去首页逛逛</a></div>';
    return '<div class="vgrid grid-s">' + list.map(function (id) {
      var v = XH.byId(id);
      return U.cardHTML(v, {}).replace(/<\/div>$/, '<div class="vcard-sub"><a class="hl" href="javascript:;" data-unfav="' + id + '">取消收藏</a></div></div>');
    }).join('') + '</div>';
  }
  function panePoints(u) {
    var signed = U.Checkin.doneToday();
    return '<div class="vip-perks" style="margin-top:0"><div>' + ic('gift') + '<span>当前积分<br><b style="font-size:20px">' + (u.points || 0) + '</b></span></div>' +
      '<div>' + ic('calendar') + '<span>连续签到<br><b style="font-size:20px">' + U.Checkin.streak() + '</b> 天</span></div>' +
      '<div>' + ic('star') + '<span>累计签到<br><b style="font-size:20px">' + U.Checkin.days().length + '</b> 天</span></div></div>' +
      '<div style="margin-top:20px"><button class="btn-blue" type="button" data-act="checkin">' + ic('gift') + (signed ? '查看签到日历' : '立即签到 +5 积分') + '</button></div>' +
      '<div class="rank-box" style="margin-top:22px;padding:16px 20px;font-size:13px;line-height:2" ><b>积分规则</b><br>1. 每日签到可获得 5 积分；<br>2. 连续签到 7 / 15 / 20 / 25 天分别额外奖励 5 / 15 / 30 / 50 积分；<br>3. 100 积分可在「会员中心」兑换 7 天 VIP（演示）。</div>';
  }
  function paneVip(u) {
    return (u.vip ? '<div class="vip-bar" style="margin:0 0 18px">' + ic('crown') + '<span>您已是星河VIP会员，有效期至 ' + ymd(u.vipUntil || Date.now()) + '（演示）</span></div>' : '') +
      '<div class="vip-plans">' + PLANS.map(function (p) {
        return '<div class="vip-plan' + (p[0] === plan ? ' on' : '') + '" data-plan="' + p[0] + '">' + (p[4] ? '<span class="badge">' + p[4] + '</span>' : '') + '<h4>' + p[1] + '</h4>' +
          '<div class="price">' + (p[2] ? '<small>¥</small>' + p[2] : '100<small> 积分</small>') + '</div><p>有效期 ' + p[3] + '</p></div>';
      }).join('') + '</div>' +
      '<div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;align-items:center"><button class="btn-blue" type="button" data-u="vip-open">' + ic('crown') + (u.vip ? '续费会员（演示）' : '立即开通（演示）') + '</button>' +
      (u.vip ? '<button class="btn-line" type="button" data-u="vip-cancel">取消会员（演示）</button>' : '') + '<span class="cor5" style="font-size:12px">演示站点：不涉及任何真实支付，点击即可模拟开通</span></div>' +
      '<div class="vip-perks">' + PERKS.map(function (p) { return '<div>' + ic(p[0]) + p[1] + '</div>'; }).join('') + '</div>';
  }

  function render() {
    var u = U.User.get();
    if (!u) { loginView(); return; }
    tab = hashTab();
    app.innerHTML = '<div class="box-width"><div class="u-card top20"><div class="u-head">' + U.avatarHTML(u) +
      '<div><h2>' + esc(u.name) + '<span class="vip-tag' + (u.vip ? '' : ' off') + '">' + (u.vip ? 'VIP会员' : '普通会员') + '</span></h2><p>加入时间 ' + ymd(u.joined || Date.now()) + ' · 积分 ' + (u.points || 0) + '</p></div>' +
      '<button class="btn-line logout" type="button" data-act="logout">' + ic('logout') + '退出登录</button></div>' +
      '<div class="u-stats"><div><b>' + U.Hist.all().length + '</b><span>播放记录</span></div><div><b>' + U.Fav.all().length + '</b><span>我的收藏</span></div><div><b>' + (u.points || 0) + '</b><span>积分</span></div><div><b>' + U.Checkin.streak() + '</b><span>连续签到</span></div></div></div>' +
      '<div class="u-tabs">' + TABS.map(function (x) { return '<a href="#' + x[0] + '" class="' + (x[0] === tab ? 'on' : '') + '">' + x[1] + '</a>'; }).join('') + '</div>' +
      '<div class="u-pane on">' + (tab === 'history' ? paneHistory() : tab === 'fav' ? paneFav() : tab === 'points' ? panePoints(u) : paneVip(u)) + '</div></div>';
  }

  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-u]'), u = U.User.get();
    if (a) {
      var x = a.getAttribute('data-u');
      if (x === 'login' || x === 'reg') U.openLogin(x);
      else if (x === 'clear-history') { U.Hist.clear(); U.toast('播放记录已清空'); render(); }
      else if (x === 'vip-open' && u) {
        if (plan === 'points') {
          if ((u.points || 0) < 100) { U.toast('积分不足 100，先去签到攒积分吧'); return; }
          u.points -= 100;
        }
        var days = { month: 30, season: 90, year: 365, points: 7 }[plan];
        u.vipUntil = Math.max(Date.now(), u.vip && u.vipUntil ? u.vipUntil : 0) + days * 86400e3; u.vip = true;
        U.User.set(u); U.toast('（演示）已开通 ' + days + ' 天VIP会员'); U.refreshHeader(); render();
      } else if (x === 'vip-cancel' && u) { u.vip = false; u.vipUntil = 0; U.User.set(u); U.toast('已取消会员（演示）'); U.refreshHeader(); render(); }
      return;
    }
    var p = e.target.closest('[data-plan]');
    if (p) { plan = p.getAttribute('data-plan'); U.$$('[data-plan]', app).forEach(function (el) { el.classList.toggle('on', el === p); }); return; }
    var uf = e.target.closest('[data-unfav]');
    if (uf) { e.preventDefault(); U.Fav.toggle(+uf.getAttribute('data-unfav')); U.toast('已取消收藏'); render(); }
  });
  window.addEventListener('hashchange', render);
  document.addEventListener('xh:user', render);
  document.addEventListener('xh:history', render);
  // 签到弹窗关闭后刷新积分
  document.addEventListener('click', function (e) { if (e.target.closest('.ck-btn')) setTimeout(render, 50); });
  render();
  U.ready();
})();
