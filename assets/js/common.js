/*!
 * 星河影院 - 公共脚本
 * 布局（导航/页脚/悬浮按钮/弹窗）、图标、海报生成、卡片模板、本地存储、轮播组件等
 */
(function () {
  'use strict';
  var XH = window.XH;
  document.documentElement.classList.add('js');

  /* ================= 工具 ================= */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式忽略 */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  function qs(o) {
    var p = new URLSearchParams();
    Object.keys(o).forEach(function (k) { var v = o[k]; if (v !== '' && v != null && v !== false) p.set(k, v); });
    return p.toString();
  }
  function param(k) { return new URLSearchParams(location.search).get(k) || ''; }
  var url = {
    detail: function (id) { return 'detail.html?id=' + id; },
    play: function (id, sid, nid) { return 'play.html?' + qs({ id: id, sid: sid || 1, nid: nid || 1 }); },
    show: function (o) { return 'show.html?' + qs(o || {}); },
    search: function (o) { return 'search.html?' + qs(typeof o === 'string' ? { wd: o } : o); }
  };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(s) {
    s = Math.max(0, Math.floor(s || 0));
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ':' + pad(m) : pad(m)) + ':' + pad(x);
  }
  function timeAgo(ts) {
    var d = (Date.now() - ts) / 1000;
    if (d < 60) return '刚刚';
    if (d < 3600) return Math.floor(d / 60) + '分钟前';
    if (d < 86400) return Math.floor(d / 3600) + '小时前';
    if (d < 86400 * 30) return Math.floor(d / 86400) + '天前';
    var dt = new Date(ts); return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  }
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  }
  function hash32(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function isMobile() { return window.matchMedia('(max-width: 767px)').matches; }

  /* ================= 图标 ================= */
  var I = {
    film: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M7.5 4v16M16.5 4v16M2.5 9h5M2.5 15h5M16.5 9h5M16.5 15h5"/>',
    tv: '<rect x="2.5" y="6" width="19" height="14" rx="2.5"/><path d="M8 2.5l4 3.5 4-3.5"/><path d="M10.3 10.3v5.4l4.4-2.7z" fill="currentColor"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v4M8.5 21.5h7"/>',
    anime: '<path d="M5 8.5L4.2 3.6l4.4 2.6A8.6 8.6 0 0 1 12 5.5c1.2 0 2.4.2 3.4.7l4.4-2.6L19 8.5a8 8 0 0 1 1.5 4.8c0 4.4-3.8 7.7-8.5 7.7s-8.5-3.3-8.5-7.7c0-1.8.5-3.4 1.5-4.8z"/><circle cx="9" cy="13" r="1" fill="currentColor"/><circle cx="15" cy="13" r="1" fill="currentColor"/><path d="M10.6 16.2c.9.6 1.9.6 2.8 0"/>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 9.3v5.4l4.3-2.7z" fill="currentColor"/><path d="M11 18.6h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    live: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
    rank: '<rect x="3" y="10" width="4.6" height="10" rx="1.2" fill="currentColor" stroke="none"/><rect x="9.7" y="4" width="4.6" height="16" rx="1.2" fill="currentColor" stroke="none"/><rect x="16.4" y="13" width="4.6" height="7" rx="1.2" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    app: '<rect x="3" y="3" width="18" height="18" rx="4.5"/><path d="M12 7.5v8M8.5 12.3l3.5 3.5 3.5-3.5"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M2.5 6h19v3h-19zM12 6v14.5M12 6C10.8 3.2 7.5 2.8 7.3 4.6 7.1 6 9.8 6 12 6zm0 0c1.2-2.8 4.5-3.2 4.7-1.4.2 1.4-2.5 1.4-4.7 1.4z"/>',
    user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c.8-3.8 4-6 7.5-6s6.7 2.2 7.5 6"/>',
    userFill: '<circle cx="12" cy="8" r="4.5" fill="currentColor" stroke="none"/><path d="M3.5 22c.6-5 4.2-8 8.5-8s7.9 3 8.5 8z" fill="currentColor" stroke="none"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevDown: '<path d="M6 9l6 6 6-6"/>',
    chevRight: '<path d="M9 6l6 6-6 6"/>',
    chevLeft: '<path d="M15 6l-6 6 6 6"/>',
    arrowUp: '<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    crown: '<path d="M3 8l4.6 4.2L12 5l4.4 7.2L21 8l-2 11H5z" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 4.8v14.4L19.2 12z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.2" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    next: '<path d="M5 5.5v13l9.6-6.5z" fill="currentColor" stroke="none"/><rect x="16.2" y="5.5" width="2.8" height="13" rx="1" fill="currentColor" stroke="none"/>',
    vol: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    fsExit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    webfs: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 12.5v-3h3M16.5 11.5v3h-3"/>',
    pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="6.5" height="5" rx="1" fill="currentColor"/>',
    star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z" fill="currentColor" stroke="none"/>',
    starLine: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>',
    share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
    sort: '<path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.8" cy="6" r=".9" fill="currentColor"/><circle cx="3.8" cy="12" r=".9" fill="currentColor"/><circle cx="3.8" cy="18" r=".9" fill="currentColor"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    home: '<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 19.5h15"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    inbox: '<path d="M3 13l2.5-7.5h13L21 13v6H3z"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    diamond: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9.5 4L8 9l4 11 4-11-1.5-5"/>',
    android: '<path d="M6 10h12v8a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18z"/><path d="M6 9a6 6 0 0 1 12 0zM8 4.5l1.3 2M16 4.5l-1.3 2M3.5 11v5M20.5 11v5M9.5 19.5v2M14.5 19.5v2"/>',
    apple: '<path d="M16.5 12.8c0-2.5 2-3.5 2.1-3.6-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.8-1.7 0-3.2 1-4 2.4-1.8 3-.5 7.5 1.2 9.9.8 1.2 1.8 2.5 3.1 2.5 1.2-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-4.1zM14.1 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" fill="currentColor" stroke="none"/>',
    tvbox: '<rect x="2.5" y="5" width="19" height="12" rx="2"/><path d="M8 20.5h8M12 17v3.5"/>',
    bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>',
    shield: '<path d="M12 3l7.5 3v6c0 4.5-3.2 8-7.5 9-4.3-1-7.5-4.5-7.5-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    hd: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M6.5 9v6M6.5 12h3.5M10 9v6M13.5 9v6h2a3 3 0 0 0 0-6z"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.2A3.9 3.9 0 0 1 17.5 18.5z"/>'
  };
  function ic(name, cls) {
    return '<svg class="ic ic-' + name + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[name] || '') + '</svg>';
  }
  var logoSeq = 0;
  function logoMark(cls) {
    var id = 'lgm' + (++logoSeq);
    return '<svg class="logo-mark' + (cls ? ' ' + cls : '') + '" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26b2ff"/><stop offset=".55" stop-color="#7b61ff"/><stop offset="1" stop-color="#ff5ea8"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="13" fill="url(#' + id + ')"/><path d="M19 14.5v19l15-9.5z" fill="#fff"/><circle cx="36.5" cy="11.5" r="2.4" fill="#fff" opacity=".85"/></svg>';
  }

  /* ================= 海报生成（SVG，Mock 图片） ================= */
  var Art = (function () {
    var cache = {};
    var FONT = "'Songti SC','STSong','Noto Serif SC','Source Han Serif SC','SimSun',serif";
    function rng(seed) {
      var s = seed || 1;
      return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
    }
    function hsl(h, s, l, a) { h = ((h % 360) + 360) % 360; return a == null ? 'hsl(' + (h | 0) + ',' + s + '%,' + l + '%)' : 'hsla(' + (h | 0) + ',' + s + '%,' + l + '%,' + a + ')'; }
    function x(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function f(n) { return Math.round(n * 10) / 10; }
    function person(px, py, s, fill) {
      return '<g transform="translate(' + f(px) + ',' + f(py) + ') scale(' + f(s * 100) / 100 + ')" fill="' + fill + '"><circle cx="0" cy="-152" r="23"/><path d="M-50 0C-50-62-42-112 0-121C42-112 50-62 50 0Z"/></g>';
    }
    function ridge(R, W, H, base, amp, step) {
      var d = 'M0 ' + f(H) + ' L0 ' + f(base), xx = 0;
      while (xx < W) { xx += step * (0.6 + R() * 0.8); d += ' L' + f(Math.min(xx, W)) + ' ' + f(base - R() * amp); }
      return d + ' L' + W + ' ' + f(H) + 'Z';
    }
    function scene(R, W, H, hue, style, id) {
      var s = '', i, defs = '';
      var M = Math.min(W, H);
      if (style === 0) { // 山月
        defs += '<linearGradient id="b' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hsl(hue, 45, 34) + '"/><stop offset="1" stop-color="' + hsl(hue + 25, 50, 9) + '"/></linearGradient>';
        defs += '<radialGradient id="g' + id + '"><stop offset="0" stop-color="' + hsl(hue + 40, 90, 88, .55) + '"/><stop offset="1" stop-color="' + hsl(hue + 40, 90, 88, 0) + '"/></radialGradient>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#b' + id + ')"/>';
        var mx = W * (0.25 + R() * 0.5), my = H * (0.2 + R() * 0.12), mr = M * (0.12 + R() * 0.06);
        s += '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(mr * 3) + '" fill="url(#g' + id + ')"/>';
        s += '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(mr) + '" fill="' + hsl(hue + 40, 80, 88) + '" opacity=".92"/>';
        for (i = 0; i < 4; i++) s += '<path d="' + ridge(R, W, H, H * (0.5 + i * 0.11), H * 0.14, W / 7) + '" fill="' + hsl(hue + i * 6, 32, 26 - i * 6) + '" opacity="' + (0.8 + i * 0.05) + '"/>';
        s += '<rect y="' + f(H * 0.62) + '" width="' + W + '" height="' + f(H * 0.08) + '" fill="#fff" opacity=".05"/>';
      } else if (style === 1) { // 城市夜景
        defs += '<linearGradient id="b' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hsl(hue + 200, 55, 9) + '"/><stop offset=".7" stop-color="' + hsl(hue, 60, 26) + '"/><stop offset="1" stop-color="' + hsl(hue + 20, 70, 40) + '"/></linearGradient>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#b' + id + ')"/>';
        for (i = 0; i < 40; i++) s += '<circle cx="' + f(R() * W) + '" cy="' + f(R() * H * 0.45) + '" r="' + f(0.4 + R() * M * 0.006) + '" fill="#fff" opacity="' + f(0.3 + R() * 0.6) + '"/>';
        var bx = 0, ground = H * 0.8;
        while (bx < W) {
          var bw = W * (0.05 + R() * 0.09), bh = H * (0.18 + R() * 0.42), by = ground - bh;
          s += '<rect x="' + f(bx) + '" y="' + f(by) + '" width="' + f(bw + 1) + '" height="' + f(bh + 2) + '" fill="' + hsl(hue + 210, 25, 8 + R() * 6) + '"/>';
          var ws = Math.max(3, bw / 6);
          for (var wy = by + ws; wy < ground - ws; wy += ws * 1.8) for (var wx = bx + ws * 0.6; wx < bx + bw - ws; wx += ws * 1.6) if (R() < 0.33) s += '<rect x="' + f(wx) + '" y="' + f(wy) + '" width="' + f(ws * 0.7) + '" height="' + f(ws * 0.8) + '" fill="' + hsl(42, 95, 70) + '" opacity="' + f(0.35 + R() * 0.5) + '"/>';
          bx += bw;
        }
        s += '<rect y="' + f(ground) + '" width="' + W + '" height="' + f(H - ground) + '" fill="' + hsl(hue + 210, 30, 5) + '"/>';
      } else if (style === 2) { // 聚光双人
        defs += '<radialGradient id="b' + id + '" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="' + hsl(hue, 60, 46) + '"/><stop offset="1" stop-color="' + hsl(hue + 30, 50, 7) + '"/></radialGradient>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#b' + id + ')"/>';
        for (i = 0; i < 3; i++) {
          var cx0 = W * (0.3 + i * 0.2);
          s += '<path d="M' + f(cx0 - W * 0.02) + ' 0L' + f(cx0 + W * 0.02) + ' 0L' + f(cx0 + W * 0.22 - i * W * 0.1) + ' ' + H + 'L' + f(cx0 - W * 0.22 + i * W * 0.05) + ' ' + H + 'Z" fill="#fff" opacity=".06"/>';
        }
        var sc = H / 420 * (0.85 + R() * 0.25), dark = hsl(hue, 40, 6);
        s += person(W * 0.4, H * 0.98, sc, dark) + person(W * 0.62, H * 1.02, sc * 1.08, dark);
      } else if (style === 3) { // 海浪落日
        defs += '<linearGradient id="b' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hsl(hue + 20, 70, 58) + '"/><stop offset=".55" stop-color="' + hsl(hue, 60, 36) + '"/><stop offset="1" stop-color="' + hsl(hue + 200, 45, 10) + '"/></linearGradient>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#b' + id + ')"/>';
        s += '<circle cx="' + f(W * (0.3 + R() * 0.4)) + '" cy="' + f(H * 0.5) + '" r="' + f(M * 0.17) + '" fill="' + hsl(40, 95, 78) + '" opacity=".9"/>';
        for (i = 0; i < 4; i++) {
          var wy0 = H * (0.52 + i * 0.1), a = H * 0.035, seg = W / 3, d = 'M0 ' + f(wy0);
          for (var k = 0; k < 3; k++) d += ' q' + f(seg / 4) + ' ' + f(-a) + ' ' + f(seg / 2) + ' 0 t' + f(seg / 2) + ' 0';
          s += '<path d="' + d + ' L' + W + ' ' + H + ' L0 ' + H + 'Z" fill="' + hsl(hue + 200, 45, 20 - i * 3) + '" opacity=".88"/>';
        }
      } else { // 几何
        defs += '<linearGradient id="b' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + hsl(hue, 55, 27) + '"/><stop offset="1" stop-color="' + hsl(hue + 60, 60, 10) + '"/></linearGradient>';
        s += '<rect width="' + W + '" height="' + H + '" fill="url(#b' + id + ')"/>';
        var gx = W * (0.35 + R() * 0.3), gy = H * 0.38;
        s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(M * 0.3) + '" fill="none" stroke="' + hsl(hue + 180, 80, 66) + '" stroke-width="' + f(M * 0.018) + '" opacity=".65"/>';
        for (i = 0; i < 3; i++) s += '<rect x="' + f(gx - M * (0.16 + i * 0.08)) + '" y="' + f(gy - M * (0.16 + i * 0.08)) + '" width="' + f(M * (0.32 + i * 0.16)) + '" height="' + f(M * (0.32 + i * 0.16)) + '" fill="none" stroke="#fff" stroke-width="1" opacity=".14" transform="rotate(' + (15 + i * 15) + ' ' + f(gx) + ' ' + f(gy) + ')"/>';
        for (i = 0; i < 26; i++) s += '<circle cx="' + f(R() * W) + '" cy="' + f(R() * H) + '" r="' + f(M * 0.006) + '" fill="#fff" opacity=".35"/>';
        s += person(gx, H * 1.0, H / 420 * 1.1, hsl(hue, 40, 7));
      }
      defs += '<radialGradient id="v' + id + '" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>';
      s += '<rect width="' + W + '" height="' + H + '" fill="url(#v' + id + ')"/>';
      return { defs: defs, body: s };
    }
    function make(v, kind) {
      var key = v.id + kind;
      if (cache[key]) return cache[key];
      var W = kind === 'p' ? 300 : kind === 'l' ? 400 : kind === 'm' ? 1200 : 1600;
      var H = kind === 'p' ? 407 : kind === 'l' ? 248 : kind === 'm' ? 690 : 720;
      var seed = hash32(v.title + '#' + v.id), R = rng(seed);
      var hue = seed % 360, style = (seed >>> 9) % 5, id = 'a' + v.id + kind;
      var sc = scene(R, W, H, hue, style, id);
      var t = x(v.title), len = Math.max(2, v.title.length), txt = '';
      var tdef = '<linearGradient id="t' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + hsl(hue + 40, 85, 86) + '"/></linearGradient>';
      var typeName = (XH.typeById(v.type) || {}).name || '';
      var top = v.en ? v.en.toUpperCase() : 'XINGHE  ' + (v.type === 1 ? 'PICTURES' : v.type === 3 ? 'SHOW' : v.type === 4 ? 'ANIMATION' : 'ORIGINAL');
      if (kind === 'p') {
        var fs = Math.min(64, Math.floor(W * 0.84 / len));
        txt += '<text x="' + W / 2 + '" y="' + f(H * 0.77) + '" text-anchor="middle" font-family="' + FONT + '" font-weight="900" font-size="' + fs + '" fill="url(#t' + id + ')" stroke="rgba(0,0,0,.35)" stroke-width="' + f(fs * 0.05) + '" paint-order="stroke" letter-spacing="' + f(fs * 0.06) + '">' + t + '</text>';
        txt += '<text x="' + W / 2 + '" y="' + f(H * 0.77 - fs - 8) + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" letter-spacing="3" fill="#fff" opacity=".75">' + x(top) + '</text>';
        txt += '<text x="' + W / 2 + '" y="' + f(H * 0.9) + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" letter-spacing="2" fill="#fff" opacity=".7">' + x(v.year + ' · ' + typeName) + '</text>';
      } else if (kind === 'l') {
        var fl = Math.min(40, Math.floor(W * 0.62 / len));
        txt += '<text x="' + f(W * 0.07) + '" y="' + f(H * 0.7) + '" font-family="' + FONT + '" font-weight="900" font-size="' + fl + '" fill="url(#t' + id + ')" stroke="rgba(0,0,0,.35)" stroke-width="' + f(fl * 0.05) + '" paint-order="stroke" letter-spacing="' + f(fl * 0.05) + '">' + t + '</text>';
        txt += '<text x="' + f(W * 0.07) + '" y="' + f(H * 0.7 - fl - 6) + '" font-family="Arial,sans-serif" font-size="10" letter-spacing="2.5" fill="#fff" opacity=".75">' + x(top) + '</text>';
      } else if (kind === 'm') {
        txt = ''; // 移动端轮播：纯画面，标题由页面叠加显示
      } else {
        var fh = Math.min(130, Math.floor(W * 0.4 / len));
        var tl = typeName + ' · ' + (v.classes[0] || '') + ' · ' + v.year;
        txt += '<rect x="' + f(W * 0.08) + '" y="' + f(H * 0.36) + '" width="6" height="40" fill="#26b2ff"/>';
        txt += '<text x="' + f(W * 0.08 + 20) + '" y="' + f(H * 0.36 + 31) + '" font-family="Arial,sans-serif" font-weight="700" font-size="28" letter-spacing="8" fill="#fff" opacity=".92">' + x(tl) + '</text>';
        txt += '<text x="' + f(W * 0.08) + '" y="' + f(H * 0.36 + 60 + fh) + '" font-family="' + FONT + '" font-weight="900" font-size="' + fh + '" fill="url(#t' + id + ')" stroke="rgba(0,0,0,.3)" stroke-width="' + f(fh * 0.04) + '" paint-order="stroke" letter-spacing="' + f(fh * 0.06) + '">' + t + '</text>';
        txt += '<text x="' + f(W * 0.08) + '" y="' + f(H * 0.36 + 110 + fh) + '" font-family="Arial,sans-serif" font-size="24" letter-spacing="6" fill="#fff" opacity=".7">' + x(top) + '</text>';
      }
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice"><defs>' + sc.defs + tdef + '</defs>' + sc.body + txt + '</svg>';
      return (cache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    }
    return { get: make };
  })();

  /* ================= 本地数据：历史 / 收藏 / 用户 / 搜索记录 ================= */
  var Hist = {
    all: function () { return store.get('xh_history', []).filter(function (r) { return r && XH.byId(r.id); }); },
    get: function (id) { return Hist.all().filter(function (r) { return r.id === +id; })[0] || null; },
    save: function (rec) {
      var list = Hist.all().filter(function (r) { return r.id !== rec.id; });
      rec.at = Date.now(); list.unshift(rec); store.set('xh_history', list.slice(0, 50));
    },
    remove: function (id) { store.set('xh_history', Hist.all().filter(function (r) { return r.id !== +id; })); },
    clear: function () { store.set('xh_history', []); }
  };
  var Fav = {
    all: function () { return store.get('xh_fav', []).filter(function (id) { return XH.byId(id); }); },
    has: function (id) { return Fav.all().indexOf(+id) >= 0; },
    toggle: function (id) {
      id = +id; var list = Fav.all(), i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.unshift(id);
      store.set('xh_fav', list); return i < 0;
    }
  };
  var User = {
    get: function () { return store.get('xh_user', null); },
    set: function (u) { store.set('xh_user', u); },
    login: function (name) {
      var u = User.get();
      if (!u || u.name !== name) u = { name: name, vip: false, points: 0, joined: Date.now() };
      User.set(u); return u;
    },
    logout: function () { store.del('xh_user'); }
  };
  var SearchHist = {
    all: function () { return store.get('xh_search', []); },
    add: function (wd) {
      wd = String(wd || '').trim(); if (!wd) return;
      var list = SearchHist.all().filter(function (w) { return w !== wd; }); list.unshift(wd); store.set('xh_search', list.slice(0, 10));
    },
    clear: function () { store.set('xh_search', []); }
  };

  /* ================= 模板：卡片 / 榜单 / 分页 ================= */
  function cardHTML(v, o) {
    o = o || {};
    var img = Art.get(v, o.kind === 'a' ? 'l' : 'p');
    var href = o.href ? o.href(v) : url.detail(v.id);
    var tag = '';
    if (o.tag !== false) {
      var tt = typeof o.tag === 'function' ? o.tag(v) : o.tag === 'class' ? v.classes[0] : v.tag;
      tag = '<span class="vcard-tag ' + (o.tagStyle || 'cr') + (o.tagColor || v.color) + '">' + esc(tt) + '</span>';
    }
    var note = '';
    if (o.note === 'score') note = '<span class="vcard-note"><i>' + (v.score ? v.score.toFixed(1) : '未出分') + '</i></span>';
    else if (o.note !== false) note = '<span class="vcard-note">' + esc(v.remarks) + '</span>';
    var sub = '';
    if (o.sub) {
      var st = typeof o.sub === 'function' ? o.sub(v) : o.sub === 'actors' ? v.actors.join(',') : o.sub === 'blurb' ? v.blurb : '';
      sub = '<div class="vcard-sub">' + esc(st) + '</div>';
    }
    return '<div class="vcard' + (o.cls ? ' ' + o.cls : '') + '"><a class="vcard-pic" href="' + href + '" title="' + esc(v.title) + '" draggable="false">' +
      '<img src="' + img + '" alt="' + esc(v.title) + '" loading="lazy" decoding="async" draggable="false"><span class="vcard-shade"></span>' + tag + note +
      '<span class="vcard-play">' + ic('play') + '</span></a><a class="vcard-title" href="' + href + '" title="' + esc(v.title) + '">' + esc(v.title) + '</a>' + sub + '</div>';
  }
  function flames(i) { return new Array((i < 3 ? 5 : i < 6 ? 4 : 3) + 1).join('🔥'); }
  function rankListHTML(list, o) {
    o = o || {};
    return list.map(function (v, i) {
      var href = o.href ? o.href(v) : url.detail(v.id);
      return '<li class="rk-item"><a class="rk-link" href="' + href + '" title="' + esc(v.title) + '"><span class="rk-no">NO</span><span class="rk-num k' + (i + 1) + '">' + (i + 1) + '</span>' +
        '<div class="rk-center"><span class="rk-title">' + esc(v.title) + '</span>' + (o.sub === false ? '' : '<div class="rk-sub">' + esc(o.sub ? o.sub(v) : (v.type === 1 ? v.status : v.remarks)) + '</div>') + '</div>' +
        (o.flames === false ? '' : '<span class="rk-flames">' + flames(i) + '</span>') + '</a></li>';
    }).join('');
  }
  function pagerHTML(total, page, size, href) {
    var pages = Math.max(1, Math.ceil(total / size));
    page = Math.min(Math.max(1, page), pages);
    var s = Math.max(1, page - 2), e = Math.min(pages, s + 4); s = Math.max(1, e - 4);
    var h = '<div class="pager"><div class="pager-tip">共' + total + '条数据,当前' + page + '/' + pages + '页</div><div class="pager-links">';
    h += '<a class="' + (page === 1 ? 'disabled' : '') + '" href="' + href(1) + '">首页</a>';
    h += '<a class="' + (page === 1 ? 'disabled' : '') + '" href="' + href(Math.max(1, page - 1)) + '">上一页</a>';
    for (var i = s; i <= e; i++) h += '<a class="' + (i === page ? 'on' : '') + '" href="' + href(i) + '">' + i + '</a>';
    h += '<a class="' + (page === pages ? 'disabled' : '') + '" href="' + href(Math.min(pages, page + 1)) + '">下一页</a>';
    h += '<a class="' + (page === pages ? 'disabled' : '') + '" href="' + href(pages) + '">尾页</a>';
    return h + '</div></div>';
  }
  function avatarHTML(u, cls) {
    if (!u) return '<span class="avatar' + (cls ? ' ' + cls : '') + '">' + ic('userFill') + '</span>';
    var hue = hash32(u.name) % 360;
    return '<span class="avatar' + (cls ? ' ' + cls : '') + '" style="background:linear-gradient(135deg,hsl(' + hue + ',75%,58%),hsl(' + ((hue + 50) % 360) + ',75%,48%))">' + esc(u.name.charAt(0).toUpperCase()) + '</span>';
  }
  function starsHTML(score) { // 10 分制 -> 5 星
    var s = score / 2, h = '<span class="stars">';
    for (var i = 1; i <= 5; i++) h += '<span class="' + (s >= i ? 'on' : s >= i - 0.5 ? 'half' : '') + '">' + ic('star') + '</span>';
    return h + '</span>';
  }

  /* ================= 简繁 / 主题 ================= */
  var Lang = {
    mode: store.get('xh_lang', 's'),
    obs: null,
    convert: function (root, fn) {
      if (!root) return;
      if (root.nodeType === 3) { var v0 = fn(root.nodeValue); if (v0 !== root.nodeValue) root.nodeValue = v0; return; }
      if (root.nodeType !== 1 && root.nodeType !== 9) return;
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        var p = n.parentNode && n.parentNode.nodeName;
        if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
        var v = fn(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
      }
      var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[alt],[aria-label]') : [];
      Array.prototype.forEach.call(els, function (el) {
        ['placeholder', 'title', 'alt', 'aria-label'].forEach(function (a) {
          var val = el.getAttribute(a); if (val) { var nv = fn(val); if (nv !== val) el.setAttribute(a, nv); }
        });
      });
    },
    apply: function () {
      var trad = Lang.mode === 't';
      var fn = trad ? Zh.toTrad : Zh.toSimp;
      Lang.convert(document.body, fn);
      document.title = fn(document.title);
      $$('.tb-lang').forEach(function (a) { a.textContent = trad ? '简' : '繁'; a.title = trad ? '切換為簡體' : '切换为繁体'; });
      if (trad && !Lang.obs && window.MutationObserver) {
        Lang.obs = new MutationObserver(function (ms) {
          ms.forEach(function (m) {
            if (m.type === 'characterData') Lang.convert(m.target, Zh.toTrad);
            else for (var i = 0; i < m.addedNodes.length; i++) Lang.convert(m.addedNodes[i], Zh.toTrad);
            if (m.type === 'attributes') Lang.convert(m.target, Zh.toTrad);
          });
          var dt = Zh.toTrad(document.title); if (dt !== document.title) document.title = dt;
        });
        Lang.obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'alt'] });
      } else if (!trad && Lang.obs) { Lang.obs.disconnect(); Lang.obs = null; }
    },
    toggle: function () {
      Lang.mode = Lang.mode === 't' ? 's' : 't'; store.set('xh_lang', Lang.mode); Lang.apply();
      toast(Lang.mode === 't' ? '已切換為繁體中文' : '已切换为简体中文');
    }
  };
  var Theme = {
    get: function () { return document.documentElement.classList.contains('theme1') ? 'theme1' : 'theme2'; },
    set: function (t) {
      var h = document.documentElement; h.classList.remove('theme1', 'theme2'); h.classList.add(t); store.set('xh_theme', t);
      $$('.tb-theme').forEach(function (a) { a.innerHTML = ic(t === 'theme1' ? 'moon' : 'sun'); a.title = t === 'theme1' ? '切换深色模式' : '切换浅色模式'; });
    },
    toggle: function () { Theme.set(Theme.get() === 'theme1' ? 'theme2' : 'theme1'); }
  };

  /* ================= 提示 ================= */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('.xh-toast');
    if (!t) { t = document.createElement('div'); t.className = 'xh-toast'; document.body.appendChild(t); }
    t.textContent = Lang.mode === 't' ? Zh.toTrad(msg) : msg;
    t.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2000);
  }

  /* ================= 弹层管理 ================= */
  var Layer = {
    open: function (el) {
      if (!el) return;
      Layer.closeAll(true);
      el.classList.add('show'); $('.xh-mask').classList.add('show'); document.body.classList.add('lock');
      Layer.cur = el;
    },
    closeAll: function (keepMask) {
      $$('.drawer.show, .xh-modal.show').forEach(function (d) { d.classList.remove('show'); });
      if (!keepMask) { var m = $('.xh-mask'); if (m) m.classList.remove('show'); document.body.classList.remove('lock'); }
      Layer.cur = null;
    },
    modal: function (cls, html) {
      var el = $('.xh-modal.' + cls);
      if (!el) { el = document.createElement('div'); el.className = 'xh-modal ' + cls; document.body.appendChild(el); }
      el.innerHTML = '<a class="dr-close" data-close href="javascript:;" aria-label="关闭">' + ic('close') + '</a>' + html;
      Layer.open(el); return el;
    }
  };

  /* ================= 布局渲染 ================= */
  var NAVS = XH.TYPES.map(function (t) { return { key: String(t.id), name: t.name, icon: t.icon, href: url.show({ type: t.id }) }; })
    .concat([{ key: 'live', name: '直播', icon: 'live', href: 'live.html' }]);

  function headerHTML(nav) {
    var items = NAVS.map(function (n) { return '<li class="nav-item' + (nav === n.key ? ' on' : '') + '"><a href="' + n.href + '">' + ic(n.icon) + n.name + '</a></li>'; }).join('');
    var dups = NAVS.map(function (n) { return '<a class="nav-link nav-dup' + (nav === n.key ? ' on' : '') + '" href="' + n.href + '">' + ic(n.icon) + n.name + '</a>'; }).join('');
    var extra = '<a class="nav-link' + (nav === 'rank' ? ' on' : '') + '" href="rank.html">' + ic('rank') + '排行榜</a>' +
      '<a class="nav-link' + (nav === 'gbook' ? ' on' : '') + '" href="gbook.html">' + ic('msg') + '留言板</a>' +
      '<a class="nav-link" href="javascript:;" data-act="checkin">' + ic('gift') + '签到活动</a>' +
      '<a class="nav-link' + (nav === 'app' ? ' on' : '') + '" href="app.html">' + ic('app') + 'APP</a>';
    var u = User.get();
    return '<header class="head" id="head">' +
      '<div class="head-left"><h1 class="logo"><a href="index.html" title="星河影院">' + logoMark() + '<span class="logo-txt"><b>星河影院</b><i>XINGHE VOD</i></span></a></h1>' +
      '<ul class="head-nav">' + items + '<li class="nav-more"><a href="javascript:;" class="more-btn">更多' + ic('chevDown', 'chev') + '</a><div class="head-more">' + dups + extra + '</div></li></ul></div>' +
      '<div class="head-right">' +
      '<div class="head-search" id="hs"><form class="hs-form" action="search.html" method="get" autocomplete="off" role="search">' +
      '<input class="hs-input" name="wd" type="text" placeholder="支持剧名、拼音、首字母" maxlength="30" aria-label="搜索">' +
      '<a class="hs-hot" href="rank.html" title="排行榜">' + ic('rank') + '</a>' +
      '<button class="hs-btn" type="submit" aria-label="搜索">' + ic('search') + '</button></form><div class="hs-drop"></div></div>' +
      '<a class="head-icon m-only" href="javascript:;" data-act="msearch" aria-label="搜索">' + ic('search') + '</a>' +
      '<a class="head-icon" href="javascript:;" data-act="history">' + ic('clock') + '<em>历史</em></a>' +
      '<a class="head-icon pc-only" href="app.html">' + ic('app') + '<em>APP</em></a>' +
      '<a class="head-icon pc-only" href="javascript:;" data-act="checkin" title="签到活动">' + ic('gift') + (Checkin.doneToday() ? '' : '<span class="dot"></span>') + '<em>活动</em></a>' +
      '<a class="head-icon m-only" href="javascript:;" data-act="menu" aria-label="菜单">' + ic('menu') + '</a>' +
      '<div class="head-user"><a href="' + (u ? 'user.html' : 'javascript:;') + '" data-act="' + (u ? '' : 'login') + '" title="个人中心">' + avatarHTML(u) + '</a>' +
      (u ? '<div class="account-menu"><div class="am-top">' + avatarHTML(u) + '<div><b>' + esc(u.name) + '</b><small>' + (u.vip ? 'VIP会员' : '普通会员') + ' · 积分 ' + (u.points || 0) + '</small></div></div>' +
        '<div class="am-links"><a href="user.html">' + ic('user') + '用户中心</a><a href="user.html#fav">' + ic('starLine') + '我的收藏</a><a href="javascript:;" data-act="history">' + ic('clock') + '播放记录</a><a href="user.html#vip">' + ic('crown') + '开通VIP</a><a href="javascript:;" data-act="logout">' + ic('logout') + '退出登录</a></div></div>' : '') +
      '</div></div></header>';
  }
  function footerHTML() {
    var k4 = XH.query({ type: 1, sub: 53, by: 'hits', limit: 1 })[0];
    return '<footer class="footer"><p class="links"><a href="index.html">星河影院</a>' +
      XH.TYPES.slice(0, 5).map(function (t) { return '<a href="' + url.show({ type: t.id }) + '">' + t.name + '</a>'; }).join('') +
      '<a href="gbook.html">问题反馈</a><a href="' + (k4 ? url.play(k4.id, 3, 1) : 'index.html') + '">4K播放测试</a><a href="rank.html?tab=new">网站地图</a></p>' +
      '<p>星河影院 — 前端演示站点：电影、电视剧、综艺、动漫、短剧、纪录片在线观看（页面数据均为 Mock 演示数据）。</p>' +
      '<p class="disclaimer">** 免责声明：** 本站为前端交互演示项目，所有影片名称、海报、演职员与简介均由程序随机生成，与任何真实作品无关；播放器使用程序生成的演示视频，仅用于演示播放交互。</p>' +
      '<p>Copyright © 2024~2026 <a href="index.html">星河影院</a> All rights reserved.</p></footer>';
  }
  function floatHTML() {
    var t = Theme.get();
    return '<div class="top-back"><a class="tb-top" href="javascript:;" title="返回顶部">' + ic('arrowUp') + '</a>' +
      '<a class="tb-vip" href="user.html#vip" title="开通VIP会员">' + ic('crown') + '</a>' +
      '<a class="tb-lang" href="javascript:;">' + (Lang.mode === 't' ? '简' : '繁') + '</a>' +
      '<a class="tb-theme" href="javascript:;" title="切换主题">' + ic(t === 'theme1' ? 'moon' : 'sun') + '</a></div>';
  }
  function bnavHTML(nav) {
    var items = [['home', '首页', 'home', 'index.html'], ['2', '追剧', 'tv', url.show({ type: 2 })], ['live', '直播', 'live', 'live.html'], ['user', '我的', 'user', 'user.html']];
    return '<nav class="bnav">' + items.map(function (n) {
      var on = nav === n[0] || (n[0] === '2' && /^\d+$/.test(nav));
      return '<a class="' + (on ? 'on' : '') + '" href="' + n[3] + '">' + ic(n[2]) + '<span>' + n[1] + '</span></a>';
    }).join('') + '</nav>';
  }
  function popupsHTML() {
    return '<div class="xh-mask"></div>' +
      '<aside class="drawer history-drawer" aria-label="播放记录"><div class="dr-head"><div class="dr-tabs"><a class="on" data-htab="local">本地记录</a><a data-htab="cloud">云端记录</a></div>' +
      '<a class="dr-close" data-close href="javascript:;" aria-label="关闭">' + ic('close') + '</a></div><div class="dr-body"></div></aside>' +
      '<aside class="drawer left menu-drawer" aria-label="菜单"><div class="dr-head"><a href="index.html" class="logo-inline" style="display:flex;align-items:center;gap:8px;font-weight:900;font-size:18px">' + logoMark('') + '星河影院</a>' +
      '<a class="dr-close" data-close href="javascript:;">' + ic('close') + '</a></div><div class="dr-body menu-body"></div></aside>' +
      '<aside class="drawer full search-pop" aria-label="搜索"><div class="sp-head"><a href="javascript:;" data-close class="sp-back">' + ic('back') + '</a>' +
      '<form class="sp-form" action="search.html" autocomplete="off"><input class="sp-input" name="wd" type="search" placeholder="支持剧名、拼音、首字母" maxlength="30"><button type="submit">' + ic('search') + '</button></form></div><div class="dr-body sp-body"></div></aside>';
  }

  /* ================= 搜索下拉 ================= */
  function hl(title, wd) {
    var i = title.toLowerCase().indexOf(wd.toLowerCase());
    if (!wd || i < 0) return esc(title);
    return esc(title.slice(0, i)) + '<em>' + esc(title.slice(i, i + wd.length)) + '</em>' + esc(title.slice(i + wd.length));
  }
  function searchPanelHTML(wd) {
    wd = (wd || '').trim();
    if (wd) {
      var q = window.Zh ? Zh.toSimp(wd) : wd;
      var res = XH.search(q).slice(0, 8);
      if (!res.length) return '<div class="hs-empty">没有找到与“' + esc(wd) + '”相关的影片，试试拼音或首字母～</div><ul class="hs-suggest"><li><a href="' + url.search(wd) + '" data-wd="' + esc(wd) + '"><span class="t">' + ic('search') + ' 搜索全部“' + esc(wd) + '”</span></a></li></ul>';
      return '<ul class="hs-suggest">' + res.map(function (v) {
        return '<li><a href="' + url.detail(v.id) + '" data-wd="' + esc(v.title) + '"><span class="t">' + hl(v.title, q) + '</span><span class="m">' + esc((XH.typeById(v.type) || {}).name) + ' · ' + v.year + '</span></a></li>';
      }).join('') + '<li><a href="' + url.search(wd) + '" data-wd="' + esc(wd) + '"><span class="t">' + ic('search') + ' 查看全部搜索结果</span></a></li></ul>';
    }
    var hist = SearchHist.all();
    var h = '<div class="hs-title"><span>搜索历史</span>' + (hist.length ? '<a data-act="clear-search">' + ic('trash') + '删除</a>' : '') + '</div>';
    h += hist.length ? '<div class="hs-records">' + hist.map(function (w) { return '<a href="' + url.search(w) + '" data-wd="' + esc(w) + '">' + esc(w) + '</a>'; }).join('') + '</div>' : '<div class="hs-empty">暂无搜索记录</div>';
    h += '<div class="hs-title"><span>热门搜索</span></div><ul class="search-hot">' +
      rankListHTML(XH.hotWords.map(function (t) { return XH.search(t)[0]; }).filter(Boolean), { href: function (v) { return url.search(v.title); }, sub: false, flames: false }) + '</ul>';
    return h;
  }
  function bindSearchBox(form, input, panel, wrap) {
    var active = -1;
    function render() { active = -1; panel.innerHTML = searchPanelHTML(input.value); }
    function links() { return $$('.hs-suggest a', panel); }
    function mark() { links().forEach(function (a, i) { a.classList.toggle('active', i === active); }); }
    input.addEventListener('focus', function () { render(); if (wrap) wrap.classList.add('open'); });
    input.addEventListener('input', debounce(render, 120));
    input.addEventListener('keydown', function (e) {
      var ls = links();
      if (e.key === 'ArrowDown' && ls.length) { e.preventDefault(); active = (active + 1) % ls.length; mark(); }
      else if (e.key === 'ArrowUp' && ls.length) { e.preventDefault(); active = (active - 1 + ls.length) % ls.length; mark(); }
      else if (e.key === 'Enter' && active >= 0 && ls[active]) { e.preventDefault(); SearchHist.add(ls[active].getAttribute('data-wd')); go(ls[active].href); }
      else if (e.key === 'Escape') { if (wrap) wrap.classList.remove('open'); input.blur(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var wd = input.value.trim();
      if (!wd) { toast('请输入搜索关键词'); input.focus(); return; }
      SearchHist.add(wd); go(url.search(wd));
    });
    panel.addEventListener('mousedown', function (e) { if (e.target.closest('[data-act="clear-search"]')) e.preventDefault(); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="clear-search"]')) { e.preventDefault(); SearchHist.clear(); render(); input.focus(); toast('搜索历史已清空'); return; }
      var a = e.target.closest('a[data-wd]'); if (a) SearchHist.add(a.getAttribute('data-wd'));
      var hot = e.target.closest('.search-hot a'); if (hot) SearchHist.add(hot.title);
    });
  }

  /* ================= 历史记录抽屉 ================= */
  function historyHTML(tab) {
    var u = User.get();
    if (tab === 'cloud' && !u) {
      return '<div class="dr-empty">' + ic('cloud') + '<p>登录后播放记录将自动同步至云端</p></div><a class="btn-orange" href="javascript:;" data-act="login">立即登录</a>';
    }
    var list = Hist.all();
    if (!list.length) return '<div class="dr-empty">' + ic('inbox') + '<p>暂无播放记录</p></div>' + (tab === 'local' ? '<a class="btn-orange" href="javascript:;" data-act="clear-history">清空记录</a>' : '<a class="btn-orange" href="user.html">查看更多</a>');
    var h = (tab === 'cloud' ? '<p class="cor5" style="font-size:12px;margin-bottom:12px">' + ic('cloud') + ' 已与云端同步（演示）</p>' : '') + '<ul class="hi-list">' + list.map(function (r) {
      var v = XH.byId(r.id), pct = r.d ? Math.min(100, Math.round(r.t / r.d * 100)) : 0;
      return '<li><a href="' + url.play(r.id, r.sid, r.nid) + '"><div class="hi-pic"><img src="' + Art.get(v, 'l') + '" alt=""><div class="hi-bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="hi-info"><b>' + esc(v.title) + '</b><span>观看至 ' + esc(r.ep || '') + (r.t ? ' ' + fmtTime(r.t) : '') + '</span><span>' + timeAgo(r.at) + '</span></div></a>' +
        (tab === 'local' ? '<span class="hi-del" data-del="' + r.id + '" title="删除">×</span>' : '') + '</li>';
    }).join('') + '</ul>';
    return h + (tab === 'local' ? '<a class="btn-orange" href="javascript:;" data-act="clear-history">清空记录</a>' : '<a class="btn-orange" href="user.html#history">查看更多</a>');
  }
  function openHistory(tab) {
    var d = $('.history-drawer'); tab = tab || 'local';
    $$('.dr-tabs a', d).forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-htab') === tab); });
    $('.dr-body', d).innerHTML = historyHTML(tab);
    d.setAttribute('data-tab', tab);
    if (!d.classList.contains('show')) Layer.open(d);
  }

  /* ================= 移动端菜单 / 搜索 ================= */
  function menuHTML() {
    var u = User.get();
    var links = NAVS.map(function (n) { return '<a href="' + n.href + '">' + ic(n.icon) + n.name + '</a>'; }).join('') +
      '<a href="rank.html">' + ic('rank') + '排行榜</a><a href="gbook.html">' + ic('msg') + '留言板</a><a href="javascript:;" data-act="checkin">' + ic('gift') + '签到活动</a><a href="app.html">' + ic('app') + 'APP下载</a>';
    return '<div class="menu-user">' + avatarHTML(u) + '<div>' + (u ? '<b>' + esc(u.name) + '</b><a href="user.html">进入用户中心</a>' : '<b>未登录</b><a href="javascript:;" data-act="login">登录 / 注册</a>') + '</div></div><div class="menu-links">' + links + '</div>' +
      '<div class="menu-links"><a href="javascript:;" data-act="theme">' + ic(Theme.get() === 'theme1' ? 'moon' : 'sun') + '切换主题</a><a href="javascript:;" data-act="lang">' + ic('swap') + '简体 / 繁体</a></div>';
  }

  /* ================= 登录 ================= */
  function openLogin(tab, after) {
    tab = tab || 'login';
    var el = Layer.modal('login-modal',
      '<div class="m-tabs"><a data-ltab="login" class="' + (tab === 'login' ? 'on' : '') + '">登录</a><a data-ltab="reg" class="' + (tab === 'reg' ? 'on' : '') + '">注册</a></div>' +
      '<form class="login-form" novalidate><div class="field"><input name="name" type="text" placeholder="用户名" maxlength="16" autocomplete="username"></div>' +
      '<div class="field"><input name="pwd" type="password" placeholder="密码（至少 6 位）" maxlength="32" autocomplete="current-password"></div>' +
      '<div class="field reg-only"' + (tab === 'reg' ? '' : ' style="display:none"') + '><input name="pwd2" type="password" placeholder="确认密码" maxlength="32" autocomplete="new-password"></div>' +
      '<div class="field"><div class="err"></div></div><button class="btn-blue block" type="submit">' + (tab === 'reg' ? '注册并登录' : '登录') + '</button>' +
      '<p class="m-tip">演示站点：任意用户名 + 6 位以上密码即可登录，账号信息仅保存在本地浏览器，不会上传。</p></form>');
    var form = $('.login-form', el), err = $('.err', el);
    $$('[data-ltab]', el).forEach(function (a) {
      a.addEventListener('click', function () {
        var reg = a.getAttribute('data-ltab') === 'reg';
        $$('[data-ltab]', el).forEach(function (b) { b.classList.toggle('on', b === a); });
        $('.reg-only', el).style.display = reg ? '' : 'none';
        $('button[type=submit]', el).textContent = reg ? '注册并登录' : '登录';
        form.setAttribute('data-mode', reg ? 'reg' : 'login'); err.textContent = '';
      });
    });
    form.setAttribute('data-mode', tab);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim(), pwd = form.pwd.value, reg = form.getAttribute('data-mode') === 'reg';
      if (name.length < 2) { err.textContent = '请输入至少 2 个字符的用户名'; form.name.focus(); return; }
      if (pwd.length < 6) { err.textContent = '密码至少 6 位'; form.pwd.focus(); return; }
      if (reg && form.pwd2.value !== pwd) { err.textContent = '两次输入的密码不一致'; form.pwd2.focus(); return; }
      User.login(name);
      Layer.closeAll();
      toast(reg ? '注册成功，欢迎加入星河影院' : '登录成功，欢迎回来 ' + name);
      refreshHeader();
      if (typeof after === 'function') setTimeout(after, 300);
      document.dispatchEvent(new CustomEvent('xh:user'));
    });
    setTimeout(function () { try { form.name.focus(); } catch (e2) { /* ignore */ } }, 260);
  }

  /* ================= 签到 ================= */
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var Checkin = {
    days: function () { return store.get('xh_checkin', []); },
    doneToday: function () { return Checkin.days().indexOf(todayKey()) >= 0; },
    streak: function () {
      var set = Checkin.days(), n = 0, d = new Date();
      while (set.indexOf(todayKey(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    sign: function () {
      var list = Checkin.days(); if (list.indexOf(todayKey()) >= 0) return 0;
      list.push(todayKey()); store.set('xh_checkin', list);
      var s = Checkin.streak(), bonus = s === 7 ? 5 : s === 15 ? 15 : s === 20 ? 30 : s === 25 ? 50 : 0, pts = 5 + bonus;
      var u = User.get(); if (u) { u.points = (u.points || 0) + pts; User.set(u); }
      return pts;
    }
  };
  function openCheckin() {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate(), done = Checkin.days(), u = User.get();
    var cells = '日一二三四五六'.split('').map(function (w) { return '<div class="w">' + w + '</div>'; }).join('');
    for (var i = 0; i < first; i++) cells += '<div class="d blank"></div>';
    for (var d = 1; d <= dim; d++) {
      var key = y + '-' + pad(m + 1) + '-' + pad(d);
      cells += '<div class="d' + (done.indexOf(key) >= 0 ? ' done' : '') + (d === now.getDate() ? ' today' : '') + '">' + d + '</div>';
    }
    var signed = Checkin.doneToday();
    var el = Layer.modal('checkin-modal',
      '<div class="ck-top"><h5>每日签到</h5><p>每日签到一次，连续签到奖励更多</p><div class="pts"><b>' + (u ? u.points || 0 : '--') + '</b>我的积分</div><a class="ck-rule-btn" data-act="ck-rules">签到规则</a></div>' +
      '<div class="ck-cal"><div class="ck-month"><b>' + y + '年' + (m + 1) + '月</b><span class="cor5">已连续签到 <b class="hl">' + Checkin.streak() + '</b> 天</span></div><div class="ck-grid">' + cells + '</div></div>' +
      '<button class="btn-blue ck-btn" type="button"' + (signed ? ' disabled' : '') + '>' + (signed ? '今日已签到' : '立即签到') + '</button>' +
      '<div class="ck-rules"><a class="dr-close" data-act="ck-rules-close" href="javascript:;">' + ic('close') + '</a><h4>签到规则</h4><p>1.每日签到可获得 5 积分<br>2.连续签到7天可以获得额外奖励5积分<br>3.连续签到15天可以获得额外奖励15积分<br>4.连续签到20天获得额外奖励30积分<br>5.连续签到25天获得额外奖励50积分<br>6.积分可用于兑换会员时长（演示）</p></div>');
    $('.ck-btn', el).addEventListener('click', function () {
      if (!User.get()) { toast('请先登录后再签到'); openLogin('login', openCheckin); return; }
      var pts = Checkin.sign();
      if (pts) { toast('签到成功，积分 +' + pts); openCheckin(); refreshHeader(); }
    });
  }

  /* ================= 收藏 / 分享 ================= */
  function favAction(id, after) {
    if (!User.get()) { toast('请先登录后再收藏'); openLogin('login', function () { favAction(id, after); }); return; }
    var on = Fav.toggle(id);
    toast(on ? '收藏成功' : '已取消收藏');
    if (typeof after === 'function') after(on);
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }
  function openShare(title, link) {
    link = link || location.href;
    var el = Layer.modal('share-modal', '<h3>分享给好友</h3><p class="cor5" style="font-size:13px;margin-bottom:12px">《' + esc(title) + '》正在星河影院热播，复制链接发送给好友一起看吧～</p>' +
      '<div class="field"><input class="share-input" type="text" readonly value="' + esc(link) + '"></div><button class="btn-blue block share-copy" type="button">' + ic('copy') + '复制链接</button>');
    var inp = $('.share-input', el);
    inp.addEventListener('focus', function () { inp.select(); });
    $('.share-copy', el).addEventListener('click', function () {
      copyText('《' + title + '》' + link).then(function (ok) {
        if (ok) { toast('链接已复制，快去分享吧'); Layer.closeAll(); } else { inp.focus(); inp.select(); toast('复制失败，请手动复制'); }
      });
    });
  }

  /* ================= 头部刷新（登录状态变化） ================= */
  function refreshHeader() {
    var old = $('#head'); if (!old) return;
    var tmp = document.createElement('div'); tmp.innerHTML = headerHTML(state.nav);
    old.parentNode.replaceChild(tmp.firstChild, old);
    bindHeader(); onScroll();
    if (Lang.mode === 't') Lang.apply();
  }

  /* ================= 事件绑定 ================= */
  var state = { nav: '', hero: false };
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var head = $('#head'); if (head) head.classList.toggle('head-b', !state.hero || y > 10);
    var top = $('.tb-top'); if (top) top.classList.toggle('show', y > 400);
  }
  function placeMore(li) {
    var m = $('.head-more', li); if (!m) return;
    m.style.left = '0px';
    var r = li.getBoundingClientRect(), w = m.offsetWidth, left = 0, maxR = window.innerWidth - 20;
    if (r.left + w > maxR) left = maxR - w - r.left;
    if (r.left + left < 20) left = 20 - r.left;
    m.style.left = left + 'px';
  }
  function bindHeader() {
    var more = $('.nav-more');
    if (more) {
      more.addEventListener('mouseenter', function () { placeMore(more); });
      $('.more-btn', more).addEventListener('click', function (e) { e.preventDefault(); placeMore(more); more.classList.toggle('open'); });
    }
    var hs = $('#hs');
    if (hs) bindSearchBox($('.hs-form', hs), $('.hs-input', hs), $('.hs-drop', hs), hs);
    var hu = $('.head-user');
    if (hu && User.get()) {
      // 触屏设备：首次点击展开菜单
      $('a', hu).addEventListener('click', function (e) {
        if (window.matchMedia('(hover: none)').matches && !hu.classList.contains('open')) { e.preventDefault(); hu.classList.add('open'); }
      });
    }
  }
  function bindGlobal() {
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mousedown', function (e) {
      var hs = $('#hs'); if (hs && !hs.contains(e.target)) hs.classList.remove('open');
      var more = $('.nav-more'); if (more && !more.contains(e.target)) more.classList.remove('open');
      var hu = $('.head-user'); if (hu && !hu.contains(e.target)) hu.classList.remove('open');
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.xh-mask') || t.closest('[data-close]')) { e.preventDefault(); Layer.closeAll(); return; }
      var del = t.closest('[data-del]');
      if (del) { e.preventDefault(); e.stopPropagation(); Hist.remove(del.getAttribute('data-del')); openHistory('local'); toast('已删除该条记录'); return; }
      var ht = t.closest('[data-htab]');
      if (ht) { e.preventDefault(); openHistory(ht.getAttribute('data-htab')); return; }
      var act = t.closest('[data-act]');
      if (!act) return;
      var a = act.getAttribute('data-act');
      if (!a) return;
      switch (a) {
        case 'history': e.preventDefault(); openHistory('local'); break;
        case 'clear-history':
          e.preventDefault();
          if (!Hist.all().length) { toast('暂无播放记录'); break; }
          Hist.clear(); openHistory('local'); toast('播放记录已清空'); document.dispatchEvent(new CustomEvent('xh:history')); break;
        case 'checkin': e.preventDefault(); openCheckin(); break;
        case 'ck-rules': e.preventDefault(); $('.ck-rules').classList.add('show'); break;
        case 'ck-rules-close': e.preventDefault(); $('.ck-rules').classList.remove('show'); break;
        case 'login': e.preventDefault(); openLogin('login'); break;
        case 'logout':
          e.preventDefault(); User.logout(); toast('已退出登录'); refreshHeader(); document.dispatchEvent(new CustomEvent('xh:user')); break;
        case 'menu': e.preventDefault(); $('.menu-body').innerHTML = menuHTML(); Layer.open($('.menu-drawer')); break;
        case 'msearch':
          e.preventDefault(); var sp = $('.search-pop'); $('.sp-body', sp).innerHTML = searchPanelHTML(''); Layer.open(sp);
          setTimeout(function () { $('.sp-input', sp).focus(); }, 300); break;
        case 'theme': e.preventDefault(); Theme.toggle(); if ($('.menu-drawer.show')) $('.menu-body').innerHTML = menuHTML(); break;
        case 'lang': e.preventDefault(); Lang.toggle(); break;
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.xh-mask.show')) Layer.closeAll(); });
    var tb = $('.top-back');
    tb.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      if (a.classList.contains('tb-top')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else if (a.classList.contains('tb-lang')) { e.preventDefault(); Lang.toggle(); }
      else if (a.classList.contains('tb-theme')) { e.preventDefault(); Theme.toggle(); toast(Theme.get() === 'theme1' ? '已切换为浅色模式' : '已切换为深色模式'); }
    });
    // 移动端搜索弹层
    var sp = $('.search-pop');
    bindSearchBox($('.sp-form', sp), $('.sp-input', sp), $('.sp-body', sp), null);
    window.addEventListener('resize', debounce(function () { var more = $('.nav-more'); if (more && more.classList.contains('open')) placeMore(more); }, 100));
    // 其他标签页修改了登录/历史时同步
    window.addEventListener('storage', function (e) { if (e.key === 'xh_user') refreshHeader(); });
  }

  /* ================= 进场动画 ================= */
  var io = null;
  function initWow(root) {
    var all = $$('.wow:not(.wow-init)', root), vh = window.innerHeight || 800;
    // 首屏内的元素直接显示（切页无空白），首屏以下的滚动到再做淡入上移
    var rects = all.map(function (e) { return e.getBoundingClientRect(); });
    var els = [];
    all.forEach(function (e, i) {
      e.classList.add('wow-init');
      var r = rects[i];
      if (r.height && r.top < vh && r.bottom > 0) e.classList.add('wow-now', 'animated'); else els.push(e);
    });
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('animated'); }); return; }
    if (!io) io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('animated'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -30px 0px', threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ================= 横向列表 ================= */
  function RowSwiper(root) {
    var track = $('.rs-track', root), prev = $('.rs-prev', root), next = $('.rs-next', root);
    if (!track || !prev || !next) return;
    var page = 0;
    function per() { return Math.max(1, Math.round(parseFloat(getComputedStyle(root).getPropertyValue('--pv')) || 7)); }
    function update(anim) {
      var items = track.children, n = items.length;
      if (isMobile()) { track.style.transform = ''; return; }
      var p = per(), maxStart = Math.max(0, n - p), pages = Math.max(1, Math.ceil(n / p));
      page = Math.min(Math.max(0, page), pages - 1);
      var start = Math.min(page * p, maxStart);
      track.style.transition = anim === false ? 'none' : '';
      track.style.transform = 'translate3d(' + (-start * 100 / p) + '%,0,0)';
      prev.classList.toggle('disabled', start <= 0);
      next.classList.toggle('disabled', start >= maxStart);
      var pic = items[0] && $('.vcard-pic', items[0]);
      if (pic && pic.offsetHeight) prev.style.top = next.style.top = (pic.offsetHeight / 2 + 22) + 'px';
    }
    prev.addEventListener('click', function () {
      var p = per(), n = track.children.length, start = Math.min(page * p, Math.max(0, n - p));
      page = Math.max(0, Math.ceil(start / p) - 1); update();
    });
    next.addEventListener('click', function () { page++; update(); });
    window.addEventListener('resize', debounce(function () { update(false); }, 80));
    update(false);
    return { update: update };
  }

  /* ================= 首页大图轮播 ================= */
  function HeroSlider(root, opt) {
    opt = opt || {};
    var track = $('.hero-track', root), slides = Array.prototype.slice.call(track.children), n = slides.length;
    var navs = $$('.hero-nav li', root), dots = $$('.hero-dots i', root), info = $('.hero-info', root);
    if (n < 1) return;
    var idx = 1, timer = null, delay = opt.delay || 7000;
    if (n > 1) {
      var fc = slides[0].cloneNode(true), lc = slides[n - 1].cloneNode(true);
      fc.classList.add('clone'); lc.classList.add('clone'); fc.setAttribute('aria-hidden', 'true'); lc.setAttribute('aria-hidden', 'true');
      track.appendChild(fc); track.insertBefore(lc, slides[0]);
    } else idx = 0;
    function real() { return n > 1 ? (idx - 1 + n) % n : 0; }
    function setPos(anim, speed, offsetPx) {
      track.style.transition = anim ? 'transform ' + speed + 'ms ease' : 'none';
      track.style.transform = 'translate3d(calc(' + (-idx * 100) + '% + ' + (offsetPx || 0) + 'px),0,0)';
    }
    function mark() {
      var r = real();
      navs.forEach(function (li, i) { li.classList.toggle('on', i === r); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === r); });
      if (info && opt.info) info.innerHTML = opt.info(r);
    }
    function normalize() {
      if (n < 2) return;
      if (idx <= 0) { idx = n; setPos(false); void track.offsetWidth; }
      else if (idx >= n + 1) { idx = 1; setPos(false); void track.offsetWidth; }
    }
    function go(i, speed) { if (n < 2) return; idx = i; setPos(true, speed || 600); mark(); }
    function nextSlide() { normalize(); go(idx + 1); }
    function prevSlide() { normalize(); go(idx - 1); }
    track.addEventListener('transitionend', function (e) { if (e.target === track && e.propertyName === 'transform') normalize(); });
    function play() { stop(); if (n > 1) timer = setInterval(function () { if (!document.hidden && !drag) nextSlide(); }, delay); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    navs.forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { if (real() !== i) { go(i + 1, 1000); play(); } });
    });
    // 拖拽 / 滑动
    var drag = null, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      normalize(); drag = { x: e.clientX, y: e.clientY, w: root.offsetWidth, id: e.pointerId, lock: null }; moved = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (drag.lock === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) drag.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.lock !== 'x') return;
      moved = true; setPos(false, 0, dx);
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var dx = e ? e.clientX - drag.x : 0, lock = drag.lock; drag = null;
      if (lock !== 'x') return;
      if (dx < -60) nextSlide(); else if (dx > 60) prevSlide(); else go(idx, 300);
      play();
    }
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    root.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    root.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { normalize(); play(); } });
    setPos(false); mark(); play();
    return { go: go, next: nextSlide, prev: prevSlide };
  }

  /* ================= 跳转加载提示 ================= */
  // 普通页面跳转：点击后顶部进度条立即出现，稍慢时中央浮出小的“加载中”；
  // 当前页面保持可见（不黑屏），新页面渲染完成后进度条走满再淡出。
  var NavLoad = (function () {
    var KEY = 'xh_nav', el = null, timer = 0, active = false;
    function ensure() {
      if (el) return el;
      el = document.createElement('div');
      el.className = 'nav-load';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="nl-bar"><i></i></div><div class="nl-box"><div class="nl-spin">' + logoMark() + '</div><p>加载中…</p></div>';
      document.body.appendChild(el);
      return el;
    }
    function mark(v) { try { if (v) sessionStorage.setItem(KEY, String(v)); else sessionStorage.removeItem(KEY); } catch (e) { /* 存储不可用时忽略 */ } }
    function start() {
      if (active) return;
      active = true; ensure();
      el.classList.remove('arrive', 'done');
      void el.offsetWidth;
      el.classList.add('on');
      mark(Date.now());
      clearTimeout(timer);
      timer = setTimeout(stop, 12000); // 跳转被取消（如按了停止）时兜底收起
    }
    function stop() {
      active = false; clearTimeout(timer); mark(0);
      if (el) el.classList.remove('on');
    }
    function arrive() {
      var t = 0;
      try { t = +sessionStorage.getItem(KEY) || 0; } catch (e) { /* ignore */ }
      mark(0);
      if (!t || Date.now() - t > 15000) return;
      ensure(); el.classList.add('arrive');
      setTimeout(function () { el.classList.add('done'); }, 60);
      setTimeout(function () { if (!active) el.classList.remove('arrive', 'done'); }, 900);
    }
    function internal(href) {
      var u;
      try { u = new URL(href, location.href); } catch (e) { return false; }
      if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return false;
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return false; // 同页锚点
      return true;
    }
    function init() {
      var nav = window.navigation;
      if (nav && typeof nav.addEventListener === 'function' && 'NavigateEvent' in window) {
        nav.addEventListener('navigate', function (e) {
          if (e.hashChange || e.downloadRequest || e.navigationType === 'reload') return;
          if (!e.destination || e.destination.sameDocument || !internal(e.destination.url)) return;
          start();
        });
      } else {
        // 不支持 Navigation API 的浏览器：拦截站内链接点击
        document.addEventListener('click', function (e) {
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          var a = e.target.closest ? e.target.closest('a[href]') : null;
          if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
          if (/^\s*(javascript:|#)/i.test(a.getAttribute('href')) || !internal(a.href)) return;
          setTimeout(function () { if (!e.defaultPrevented) start(); }, 0);
        });
      }
      window.addEventListener('pageshow', function (e) { if (e.persisted) stop(); });
      if (document.prerendering) document.addEventListener('prerenderingchange', arrive, { once: true });
      else arrive();
    }
    return { init: init, start: start, stop: stop };
  })();
  function go(href) { NavLoad.start(); location.href = href; }

  /* ================= 启动 ================= */
  function boot(o) {
    o = o || {};
    state.nav = o.nav || '';
    state.hero = !!o.hero;
    if (state.hero) document.body.classList.add('has-hero');
    var t = store.get('xh_theme', 'theme2');
    document.documentElement.classList.remove('theme1', 'theme2'); document.documentElement.classList.add(t === 'theme1' ? 'theme1' : 'theme2');
    var head = document.createElement('div'); head.innerHTML = headerHTML(state.nav);
    document.body.insertBefore(head.firstChild, document.body.firstChild);
    var tail = document.createElement('div');
    tail.innerHTML = (o.footer === false ? '' : footerHTML()) + floatHTML() + bnavHTML(o.bnav || state.nav) + popupsHTML();
    while (tail.firstChild) document.body.appendChild(tail.firstChild);
    bindHeader(); bindGlobal(); onScroll();
    NavLoad.init();
  }
  function ready() {
    initWow(document);
    if (Lang.mode === 't') Lang.apply();
  }
  function notFound(el, msg) {
    el.innerHTML = '<div class="box-width"><div class="empty-box">' + ic('alert') + '<p>' + esc(msg || '页面不存在或影片已下架') + '</p><a class="btn-blue" href="index.html">' + ic('home') + '返回首页</a></div></div>';
  }

  window.UI = {
    $: $, $$: $$, esc: esc, store: store, qs: qs, param: param, url: url, pad: pad, fmtTime: fmtTime, timeAgo: timeAgo, debounce: debounce, hash32: hash32, isMobile: isMobile,
    ic: ic, logoMark: logoMark, Art: Art, Hist: Hist, Fav: Fav, User: User, SearchHist: SearchHist, Checkin: Checkin,
    cardHTML: cardHTML, rankListHTML: rankListHTML, pagerHTML: pagerHTML, avatarHTML: avatarHTML, starsHTML: starsHTML, flames: flames,
    favAction: favAction, copyText: copyText, openShare: openShare,
    Lang: Lang, Theme: Theme, toast: toast, Layer: Layer, openLogin: openLogin, openHistory: openHistory, openCheckin: openCheckin, refreshHeader: refreshHeader,
    initWow: initWow, RowSwiper: RowSwiper, HeroSlider: HeroSlider, boot: boot, ready: ready, notFound: notFound, go: go, NavLoad: NavLoad
  };
})();
