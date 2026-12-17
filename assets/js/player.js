/*!
 * 星河影院 - 自定义 HTML5 播放器
 */
(function () {
  'use strict';
  var U = window.UI, ic = U.ic, fmt = U.fmtTime;
  var SPEEDS = [2, 1.5, 1.25, 1, 0.75, 0.5];

  function XPlayer(container, opt) {
    var self = this;
    opt = opt || {};
    this.opt = opt;
    var el = this.el = document.createElement('div');
    el.className = 'xp' + (opt.live ? ' live' : '');
    el.tabIndex = 0;
    el.innerHTML =
      '<video playsinline webkit-playsinline preload="metadata"' + (opt.live ? ' loop' : '') + '></video>' +
      '<div class="xp-poster"></div><div class="xp-top"></div><div class="xp-loading"></div>' +
      '<div class="xp-big" title="播放">' + ic('play') + '</div><div class="xp-notice"></div>' +
      '<div class="xp-error">' + ic('alert') + '<p>视频加载失败，请检查网络或切换线路</p><div class="btns"><a class="btn-line" href="javascript:;" data-x="retry">' + ic('refresh') + '重试</a>' +
      (opt.onSwitch ? '<a class="btn-line" href="javascript:;" data-x="switch">' + ic('swap') + '切换线路</a>' : '') + '</div></div>' +
      '<div class="xp-ad"><div class="ad-skip" data-x="skip-ad"><b class="ad-sec">5</b><span>跳过广告</span></div><h4>星河影院 · VIP会员</h4><p>开通会员 免广告 · 4K超清 · 海量片库抢先看</p>' +
      '<a class="ad-cta" href="user.html#vip">了解会员特权</a><span class="ad-tag">广告</span></div>' +
      '<div class="xp-ctrl">' +
      (opt.live ? '' : '<div class="xp-progress"><div class="rail"><div class="buf"></div><div class="played"></div></div><div class="knob"></div><div class="xp-tip">00:00</div></div>') +
      '<div class="xp-bar"><div class="l"><button class="xp-btn" type="button" data-x="toggle" title="播放/暂停 (空格)">' + ic('play') + '</button>' +
      (opt.live ? '<span class="xp-live"><i></i><span class="xp-live-txt">直播中</span></span>' : '<button class="xp-btn" type="button" data-x="next" title="下一集">' + ic('next') + '</button><span class="xp-time">00:00 / 00:00</span>') + '</div>' +
      '<div class="r">' + (opt.live ? '' : '<div class="xp-pop xp-speed"><button class="xp-btn" type="button" data-x="speed-btn">倍速</button><div class="xp-menu">' +
        SPEEDS.map(function (s) { return '<a data-speed="' + s + '" class="' + (s === 1 ? 'on' : '') + '">' + (s === 1 ? '1.0' : s) + 'x</a>'; }).join('') + '</div></div>') +
      '<div class="xp-pop xp-volume"><button class="xp-btn" type="button" data-x="mute" title="静音 (M)">' + ic('vol') + '</button><div class="xp-menu xp-vol-panel"><span class="xp-vol-val">100</span><div class="xp-vol-track"><div class="xp-vol-fill"></div><div class="xp-vol-knob"></div></div></div></div>' +
      '<button class="xp-btn pc" type="button" data-x="pip" title="画中画">' + ic('pip') + '</button>' +
      '<button class="xp-btn pc" type="button" data-x="webfs" title="网页全屏">' + ic('webfs') + '</button>' +
      '<button class="xp-btn" type="button" data-x="fs" title="全屏 (F)">' + ic('fs') + '</button></div></div></div>';
    container.appendChild(el);

    var v = this.video = el.querySelector('video');
    this.q = function (s) { return el.querySelector(s); };
    this.src = '';
    this.pendingSeek = 0;
    this.dragging = false;
    this.adLeft = 0;

    // 音量记忆
    var vol = U.store.get('xh_vol', { v: 1, m: false });
    v.volume = Math.min(1, Math.max(0, +vol.v || 0));
    v.muted = !!vol.m;

    /* ---- 视频事件 ---- */
    v.addEventListener('loadstart', function () { if (self.src) el.classList.add('loading'); });
    v.addEventListener('waiting', function () { el.classList.add('loading'); });
    v.addEventListener('canplay', function () { el.classList.remove('loading'); });
    v.addEventListener('playing', function () { el.classList.remove('loading', 'error'); el.classList.add('playing', 'started'); self.syncBtn(); self.showUI(); if (opt.onState) opt.onState(true); });
    v.addEventListener('play', function () { el.classList.add('started'); self.syncBtn(); });
    function idle() { if (!self.wantPlay || v.readyState >= 3) el.classList.remove('loading'); }
    v.addEventListener('loadeddata', idle);
    v.addEventListener('suspend', idle);
    v.addEventListener('pause', function () { self.wantPlay = false; el.classList.remove('playing'); self.syncBtn(); self.showUI(true); if (opt.onState) opt.onState(false); if (opt.onPause) opt.onPause(); });
    v.addEventListener('loadedmetadata', function () {
      if (self.pendingSeek && v.duration && self.pendingSeek < v.duration - 5) {
        v.currentTime = self.pendingSeek;
        if (!self.quietSeek) {
          var msg = '已为您定位至上次观看位置 ' + fmt(self.pendingSeek) + '<a data-x="restart">从头播放</a>';
          if (el.classList.contains('ad')) self.deferred = msg; else self.notice(msg, 5000);
        }
      }
      self.pendingSeek = 0; self.updateTime(); idle();
    });
    v.addEventListener('timeupdate', function () { self.updateTime(); if (opt.onTime) opt.onTime(v.currentTime, v.duration || 0); });
    v.addEventListener('progress', function () { self.updateBuffer(); });
    v.addEventListener('durationchange', function () { self.updateTime(); });
    v.addEventListener('ended', function () { el.classList.remove('playing'); self.syncBtn(); if (opt.onEnded) opt.onEnded(); });
    v.addEventListener('error', function () {
      if (!self.src || !v.error) return;
      var d = v.duration || 0, c = v.currentTime || 0;
      if (v.error.code === 3 && d && c > d - 3) { // 片尾解码异常：按播放结束处理
        self.wantPlay = false; el.classList.remove('loading', 'playing'); self.syncBtn();
        if (opt.onEnded) opt.onEnded();
        return;
      }
      if (v.error.code === 3 && !self.retried && d) { // 解码异常：跳过坏帧重试一次
        self.retried = true;
        self.load(self.src, { title: self.q('.xp-top').textContent, startAt: Math.min(d - 4, c + 1), autoplay: true, quiet: true });
        return;
      }
      self.wantPlay = false; el.classList.remove('loading', 'playing'); el.classList.add('error');
      if (opt.onError) opt.onError(v.error);
    });
    v.addEventListener('volumechange', function () { self.syncVol(); U.store.set('xh_vol', { v: v.volume, m: v.muted }); });
    v.addEventListener('ratechange', function () {
      Array.prototype.forEach.call(el.querySelectorAll('[data-speed]'), function (a) { a.classList.toggle('on', +a.getAttribute('data-speed') === v.playbackRate); });
      var b = el.querySelector('[data-x="speed-btn"]'); if (b) b.textContent = v.playbackRate === 1 ? '倍速' : v.playbackRate + 'x';
    });

    /* ---- 点击：单击播放/暂停，双击全屏 ---- */
    var clickT = null;
    v.addEventListener('click', function (e) {
      if (e.pointerType === 'touch' || self.touchTap) { self.touchTap = false; return; }
      clearTimeout(clickT);
      clickT = setTimeout(function () { self.toggle(); }, 220);
    });
    v.addEventListener('dblclick', function () { clearTimeout(clickT); self.toggleFs(); });
    v.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'touch') return;
      self.touchTap = true;
      if (el.classList.contains('hide-ui') || !el.classList.contains('playing')) self.showUI(); else el.classList.add('hide-ui');
    });
    this.q('.xp-big').addEventListener('click', function () { self.play(); });
    this.q('.xp-poster').addEventListener('click', function () { self.play(); });

    /* ---- 控制栏按钮 ---- */
    el.addEventListener('click', function (e) {
      var sp = e.target.closest('[data-speed]');
      if (sp) { v.playbackRate = +sp.getAttribute('data-speed'); self.notice('播放速度：' + v.playbackRate + 'x', 1500); closePops(); return; }
      var b = e.target.closest('[data-x]'); if (!b) return;
      var x = b.getAttribute('data-x');
      if (x === 'toggle') self.toggle();
      else if (x === 'next') { if (opt.onNext) opt.onNext(); }
      else if (x === 'mute') v.muted = !v.muted;
      else if (x === 'fs') self.toggleFs();
      else if (x === 'webfs') self.toggleWebFs();
      else if (x === 'pip') self.pip();
      else if (x === 'retry') self.retry();
      else if (x === 'switch') { if (opt.onSwitch) opt.onSwitch(); }
      else if (x === 'skip-ad') self.endAd();
      else if (x === 'restart') { v.currentTime = 0; self.hideNotice(); self.play(); }
      else if (x === 'speed-btn') { var pop = b.parentNode; pop.classList.toggle('open'); }
    });
    function closePops() { Array.prototype.forEach.call(el.querySelectorAll('.xp-pop.open'), function (p) { p.classList.remove('open'); }); }
    document.addEventListener('mousedown', function (e) { if (!e.target.closest || !e.target.closest('.xp-pop')) closePops(); });

    /* ---- 进度条 ---- */
    var prog = this.q('.xp-progress');
    if (prog) {
      var tip = this.q('.xp-tip');
      var ratioAt = function (cx) { var r = prog.getBoundingClientRect(); return Math.min(1, Math.max(0, (cx - r.left) / r.width)); };
      prog.addEventListener('pointermove', function (e) {
        var ra = ratioAt(e.clientX), d = v.duration || 0;
        tip.style.left = (ra * 100) + '%'; tip.textContent = fmt(ra * d);
        if (self.dragging) self.paintProgress(ra);
      });
      prog.addEventListener('pointerdown', function (e) {
        if (!v.duration) return;
        self.dragging = true; prog.classList.add('dragging');
        try { prog.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        self.paintProgress(ratioAt(e.clientX));
      });
      var up = function (e) {
        if (!self.dragging) return;
        self.dragging = false; prog.classList.remove('dragging');
        var ra = ratioAt(e.clientX); if (v.duration) v.currentTime = ra * v.duration;
        self.showUI();
      };
      prog.addEventListener('pointerup', up);
      prog.addEventListener('pointercancel', function () { self.dragging = false; prog.classList.remove('dragging'); self.updateTime(); });
    }

    /* ---- 音量 ---- */
    var track = this.q('.xp-vol-track');
    var volAt = function (cy) { var r = track.getBoundingClientRect(); return Math.min(1, Math.max(0, 1 - (cy - r.top) / r.height)); };
    var vDrag = false;
    track.addEventListener('pointerdown', function (e) { vDrag = true; try { track.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } v.muted = false; v.volume = volAt(e.clientY); });
    track.addEventListener('pointermove', function (e) { if (vDrag) { v.muted = false; v.volume = volAt(e.clientY); } });
    track.addEventListener('pointerup', function () { vDrag = false; });
    track.addEventListener('pointercancel', function () { vDrag = false; });

    /* ---- 控制栏自动隐藏 ---- */
    el.addEventListener('mousemove', function () { self.showUI(); });
    el.addEventListener('mouseleave', function () { if (!v.paused && !self.dragging) el.classList.add('hide-ui'); });

    /* ---- 全屏 ---- */
    var fsChange = function () {
      var on = (document.fullscreenElement || document.webkitFullscreenElement) === el;
      var b = el.querySelector('[data-x="fs"]'); if (b) b.innerHTML = ic(on ? 'fsExit' : 'fs');
    };
    document.addEventListener('fullscreenchange', fsChange);
    document.addEventListener('webkitfullscreenchange', fsChange);

    /* ---- 快捷键 ---- */
    document.addEventListener('keydown', function (e) {
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (document.querySelector('.xh-mask.show') || el.classList.contains('ad') || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key;
      if ((tag === 'BUTTON' || tag === 'A') && (k === ' ' || k === 'Enter')) return;
      if (k === ' ' || k === 'k' || k === 'K') { e.preventDefault(); self.toggle(); }
      else if (k === 'ArrowRight' && !opt.live) { e.preventDefault(); self.seekBy(5); }
      else if (k === 'ArrowLeft' && !opt.live) { e.preventDefault(); self.seekBy(-5); }
      else if (k === 'ArrowUp') { e.preventDefault(); self.volBy(0.1); }
      else if (k === 'ArrowDown') { e.preventDefault(); self.volBy(-0.1); }
      else if (k === 'f' || k === 'F') { e.preventDefault(); self.toggleFs(); }
      else if (k === 'm' || k === 'M') { e.preventDefault(); v.muted = !v.muted; self.notice(v.muted ? '已静音' : '音量 ' + Math.round(v.volume * 100) + '%', 1200); }
      else if (k === 'Escape' && el.classList.contains('webfs')) self.toggleWebFs();
    });

    this.syncVol(); this.syncBtn();
    if (opt.hasNext === false) this.setNext(false);
  }

  var P = XPlayer.prototype;
  P.load = function (src, o) {
    o = o || {};
    var el = this.el, v = this.video;
    if (src !== this.src) this.retried = false;
    this.quietSeek = !!o.quiet;
    this.deferred = null;
    this.src = src;
    el.classList.remove('error', 'playing', 'started');
    this.q('.xp-top').textContent = o.title || '';
    if (o.poster) this.q('.xp-poster').style.backgroundImage = 'url("' + o.poster + '")';
    this.pendingSeek = o.startAt || 0;
    this.hideNotice();
    v.src = src;
    try { v.load(); } catch (e) { /* ignore */ }
    if (o.ad && o.ad > 0) this.startAd(o.ad, !!o.autoplay);
    else if (o.autoplay) this.play();
    this.updateTime(); this.updateBuffer();
  };
  P.play = function () {
    var self = this;
    if (this.el.classList.contains('ad')) return;
    if (this.el.classList.contains('error')) { this.retry(); return; }
    this.wantPlay = true;
    var p = this.video.play();
    if (p && p.catch) p.catch(function (err) {
      if (err && err.name === 'AbortError') return; // 被新的 load() 打断
      self.wantPlay = false;
      self.el.classList.remove('loading');
      if (err && err.name === 'NotAllowedError') self.showUI(true);
    });
  };
  P.pause = function () { this.video.pause(); };
  P.toggle = function () { if (this.video.paused || this.video.ended) this.play(); else this.pause(); };
  P.seekBy = function (s) {
    var v = this.video; if (!v.duration) return;
    v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + s));
    this.notice((s > 0 ? '快进 ' : '快退 ') + Math.abs(s) + ' 秒  ' + fmt(v.currentTime) + ' / ' + fmt(v.duration), 1200);
    this.showUI();
  };
  P.volBy = function (d) {
    var v = this.video; v.muted = false; v.volume = Math.min(1, Math.max(0, Math.round((v.volume + d) * 10) / 10));
    this.notice('音量 ' + Math.round(v.volume * 100) + '%', 1200);
  };
  P.retry = function () {
    var t = this.video.currentTime || 0;
    this.el.classList.remove('error');
    this.load(this.src, { title: this.q('.xp-top').textContent, startAt: t > 1 ? t : 0, autoplay: true });
  };
  P.syncBtn = function () {
    var b = this.el.querySelector('[data-x="toggle"]');
    if (b) b.innerHTML = ic(this.video.paused ? 'play' : 'pause');
  };
  P.syncVol = function () {
    var v = this.video, val = v.muted ? 0 : v.volume;
    var b = this.el.querySelector('[data-x="mute"]'); if (b) b.innerHTML = ic(val === 0 ? 'mute' : 'vol');
    this.q('.xp-vol-fill').style.height = (val * 100) + '%';
    this.q('.xp-vol-knob').style.bottom = (val * 100) + '%';
    this.q('.xp-vol-val').textContent = Math.round(val * 100);
  };
  P.paintProgress = function (ra) {
    var played = this.q('.played'), knob = this.q('.knob');
    if (!played) return;
    played.style.width = (ra * 100) + '%'; knob.style.left = (ra * 100) + '%';
    var tm = this.q('.xp-time'); if (tm) tm.textContent = fmt(ra * (this.video.duration || 0)) + ' / ' + fmt(this.video.duration || 0);
  };
  P.updateTime = function () {
    if (this.dragging) return;
    var v = this.video, d = v.duration || 0, c = v.currentTime || 0;
    var tm = this.q('.xp-time'); if (tm) tm.textContent = fmt(c) + ' / ' + fmt(d);
    if (this.q('.played')) this.paintProgress(d ? c / d : 0);
  };
  P.updateBuffer = function () {
    var v = this.video, buf = this.q('.buf'); if (!buf) return;
    var d = v.duration || 0, end = 0;
    try { for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 1) end = Math.max(end, v.buffered.end(i)); } catch (e) { /* ignore */ }
    buf.style.width = (d ? Math.min(100, end / d * 100) : 0) + '%';
  };
  P.showUI = function (stay) {
    var self = this, el = this.el;
    el.classList.remove('hide-ui'); clearTimeout(this.hideT);
    if (stay) return;
    this.hideT = setTimeout(function () {
      if (!self.video.paused && !self.dragging && !el.querySelector('.xp-pop.open') && !el.querySelector('.xp-pop:hover')) el.classList.add('hide-ui');
    }, 3000);
  };
  P.notice = function (html, ms) {
    var n = this.q('.xp-notice'); n.innerHTML = html; n.classList.add('show');
    clearTimeout(this.noticeT); var self = this;
    this.noticeT = setTimeout(function () { self.hideNotice(); }, ms || 3000);
  };
  P.hideNotice = function () { var n = this.q('.xp-notice'); n.classList.remove('show'); };
  P.setNext = function (has) { var b = this.el.querySelector('[data-x="next"]'); if (b) b.style.display = has ? '' : 'none'; };
  P.setTitle = function (t) { this.q('.xp-top').textContent = t; };
  P.setLiveText = function (t) { var s = this.q('.xp-live-txt'); if (s) s.textContent = t; };
  P.toggleFs = function () {
    var el = this.el, v = this.video;
    var cur = document.fullscreenElement || document.webkitFullscreenElement;
    if (cur) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { var r = req.call(el); if (r && r.catch) r.catch(function () { U.toast('当前环境不支持全屏'); }); }
    else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    else U.toast('当前浏览器不支持全屏');
  };
  P.toggleWebFs = function () {
    var on = !this.el.classList.contains('webfs');
    this.el.classList.toggle('webfs', on); document.body.classList.toggle('xp-webfs', on);
    var b = this.el.querySelector('[data-x="webfs"]'); if (b) b.style.color = on ? 'var(--accent)' : '';
    this.notice(on ? '已进入网页全屏，按 Esc 退出' : '已退出网页全屏', 1500);
  };
  P.pip = function () {
    var v = this.video;
    if (!document.pictureInPictureEnabled || !v.requestPictureInPicture) { U.toast('当前浏览器不支持画中画'); return; }
    if (document.pictureInPictureElement) { document.exitPictureInPicture(); return; }
    if (!v.readyState) { U.toast('视频加载后才能开启画中画'); return; }
    v.requestPictureInPicture().catch(function () { U.toast('画中画开启失败'); });
  };
  P.startAd = function (sec, autoplay) {
    var self = this, el = this.el;
    el.classList.add('ad'); this.adLeft = sec; this.adAutoplay = autoplay;
    var s = this.q('.ad-sec'); s.textContent = sec;
    clearInterval(this.adT);
    this.adT = setInterval(function () {
      self.adLeft--; s.textContent = Math.max(0, self.adLeft);
      if (self.adLeft <= 0) self.endAd();
    }, 1000);
  };
  P.endAd = function () {
    clearInterval(this.adT);
    if (!this.el.classList.contains('ad')) return;
    this.el.classList.remove('ad');
    if (this.adAutoplay) this.play(); else this.showUI(true);
    if (this.deferred) { this.notice(this.deferred, 5000); this.deferred = null; }
  };

  window.XPlayer = XPlayer;
})();
