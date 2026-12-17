/*!
 * 星河影院 - APP 下载页（演示：不提供真实安装包）
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, ic = U.ic;

  U.boot({ nav: 'app' });
  var app = document.getElementById('app');

  // 装饰用二维码图案（非真实可扫码内容）
  function qrSVG(seed) {
    var N = 25, cell = 4, h = 2166136261 >>> 0, s = '';
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % 1000 / 1000; }
    for (var i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
    function finder(x, y) {
      return '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + 7 * cell + '" height="' + 7 * cell + '" fill="#111"/>' +
        '<rect x="' + (x + 1) * cell + '" y="' + (y + 1) * cell + '" width="' + 5 * cell + '" height="' + 5 * cell + '" fill="#fff"/>' +
        '<rect x="' + (x + 2) * cell + '" y="' + (y + 2) * cell + '" width="' + 3 * cell + '" height="' + 3 * cell + '" fill="#111"/>';
    }
    function inFinder(x, y) { return (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9); }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!inFinder(x, y) && rnd() < 0.48) s += '<rect x="' + x * cell + '" y="' + y * cell + '" width="' + cell + '" height="' + cell + '" fill="#111"/>';
    return '<svg viewBox="0 0 ' + N * cell + ' ' + N * cell + '" aria-hidden="true">' + s + finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7) + '</svg>';
  }

  var posters = XH.query({ by: 'hits_week', limit: 9 });
  var feats = [['hd', '4K 超清', '杜比视界 · HDR 高码率，影院级观感'], ['cloud', '多端同步', '手机、平板、电视进度实时同步'], ['bolt', '极速播放', '智能线路调度，秒开不卡顿'], ['shield', '安全纯净', '无捆绑插件，保护个人隐私']];

  app.innerHTML = '<section class="app-hero"><div class="box-width"><div class="app-inner"><div class="app-text">' +
    '<h1>随时随地<br>看<em>好剧</em>，就用星河影院</h1><p>海量影视 · 4K 超清 · 多端同步 —— 手机、平板、电视全平台覆盖</p>' +
    '<div class="app-btns"><a data-dl="Android">' + ic('android') + 'Android 版</a><a data-dl="iOS">' + ic('apple') + 'iPhone / iPad</a><a data-dl="TV">' + ic('tvbox') + '电视 / 盒子</a></div>' +
    '<div class="app-qr">' + qrSVG('xinghe-app') + '<div><b style="color:var(--text);font-size:15px">扫码下载 APP</b><br>支持 Android 7.0+ / iOS 13+<br>（演示二维码，不可扫描）</div></div></div>' +
    '<div class="phone"><div class="phone-screen"><div class="ps-hero"><img src="' + U.Art.get(XH.hero[0], 'h') + '" alt=""></div><div class="ps-grid">' +
    posters.map(function (v) { return '<img src="' + U.Art.get(v, 'p') + '" alt="">'; }).join('') + '</div></div></div></div>' +
    '<div class="app-feats">' + feats.map(function (f) { return '<div class="app-feat wow">' + ic(f[0]) + '<h4>' + f[1] + '</h4><p>' + f[2] + '</p></div>'; }).join('') + '</div></div></section>';

  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-dl]'); if (!a) return;
    U.toast('演示站点暂未提供 ' + a.getAttribute('data-dl') + ' 安装包');
  });
  U.ready();
})();
