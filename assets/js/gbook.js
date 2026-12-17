/*!
 * 星河影院 - 留言板（留言保存在本地浏览器）
 */
(function () {
  'use strict';
  var U = window.UI, XH = window.XH, esc = U.esc, ic = U.ic;
  var SIZE = 8, MAX = 200, GAP = 30e3;

  U.boot({ nav: 'gbook' });
  var app = document.getElementById('app');
  var page = Math.max(1, parseInt(U.param('page'), 10) || 1);
  var code = '';

  function mine() { return U.store.get('xh_gbook', []) || []; }
  function all() { return mine().concat(XH.GBOOK).sort(function (a, b) { return b.time - a.time; }); }
  function newCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '';
    for (var i = 0; i < 4; i++) c += chars.charAt(Math.floor(Math.random() * chars.length));
    return c;
  }
  function fmt(ts) { var d = new Date(ts); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()) + ' ' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); }

  function listHTML() {
    var list = all(), total = list.length, pages = Math.max(1, Math.ceil(total / SIZE));
    if (page > pages) page = pages;
    var items = list.slice((page - 1) * SIZE, page * SIZE);
    return '<div class="title-a top40"><h2>全部留言</h2><span class="cor5" style="font-size:13px;margin-left:12px">共 ' + total + ' 条</span></div><ul class="gb-list">' + items.map(function (m) {
      return '<li>' + U.avatarHTML({ name: m.name }) + '<div class="body"><div class="meta"><b>' + esc(m.name) + (m.mine ? ' <span class="hl" style="font-size:12px">（我）</span>' : '') + '</b><span>' + fmt(m.time) + '</span></div>' +
        '<div class="txt">' + esc(m.text) + '</div>' + (m.reply ? '<div class="reply"><b>管理员回复：</b>' + esc(m.reply) + '</div>' : '') + '</div></li>';
    }).join('') + '</ul>' + (pages > 1 ? U.pagerHTML(total, page, SIZE, function (p) { return 'gbook.html' + (p > 1 ? '?page=' + p : ''); }) : '');
  }

  var u = U.User.get(), wd = U.param('wd').slice(0, 30);
  app.innerHTML = '<div class="box-width narrow"><div class="page-title"><h1>留言板</h1><p>问题反馈 · 求片留言 · 意见建议</p></div>' +
    '<form class="gb-form" novalidate><div class="row2"><div class="field"><input name="name" type="text" maxlength="12" placeholder="昵称（选填，默认“游客”）" value="' + esc(u ? u.name : '') + '"></div>' +
    '<div class="field"><select name="kind"><option value="求片">求片</option><option value="报错">播放报错</option><option value="建议">意见建议</option><option value="其他">其他</option></select></div></div>' +
    '<div class="field"><textarea name="text" maxlength="' + MAX + '" placeholder="请输入留言内容（5~' + MAX + ' 字）">' + (wd ? esc('求片：《' + wd + '》') : '') + '</textarea><div class="err"></div></div>' +
    '<div class="gb-foot"><div class="captcha"><div class="field" style="margin:0"><input name="code" type="text" maxlength="4" placeholder="验证码" autocomplete="off"></div><span class="code" title="看不清？点击换一张"></span></div>' +
    '<span class="gb-count">0/' + MAX + '</span><button class="btn-blue" type="submit">' + ic('msg') + '提交留言</button></div></form>' +
    '<div class="gb-wrap">' + listHTML() + '</div></div>';

  var form = U.$('.gb-form', app), err = U.$('.err', form), cnt = U.$('.gb-count', form), codeEl = U.$('.code', form);
  if (wd) form.kind.value = '求片';
  function refreshCode() { code = newCode(); codeEl.textContent = code; }
  function count() { var n = form.text.value.length; cnt.textContent = n + '/' + MAX; cnt.style.color = n > MAX - 20 ? '#ff5a5a' : ''; }
  refreshCode(); count();
  codeEl.addEventListener('click', refreshCode);
  form.text.addEventListener('input', function () { count(); err.textContent = ''; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = form.text.value.trim(), name = form.name.value.trim() || '游客';
    if (text.length < 5) { err.textContent = '留言内容至少 5 个字'; form.text.focus(); return; }
    if (form.code.value.trim().toUpperCase() !== code) { err.textContent = '验证码错误，请重新输入'; form.code.value = ''; refreshCode(); form.code.focus(); return; }
    var last = U.store.get('xh_gbook_last', 0);
    if (Date.now() - last < GAP) { err.textContent = '留言太频繁啦，请 ' + Math.ceil((GAP - (Date.now() - last)) / 1000) + ' 秒后再试'; return; }
    var list = mine();
    list.unshift({ name: name.slice(0, 12), text: '【' + form.kind.value + '】' + text.slice(0, MAX), time: Date.now(), reply: '', mine: true });
    U.store.set('xh_gbook', list.slice(0, 50)); U.store.set('xh_gbook_last', Date.now());
    form.text.value = ''; form.code.value = ''; err.textContent = ''; count(); refreshCode();
    page = 1;
    try { history.replaceState(null, '', 'gbook.html'); } catch (e2) { /* ignore */ }
    U.$('.gb-wrap', app).innerHTML = listHTML();
    U.toast('留言成功，感谢您的反馈！');
    var first = U.$('.gb-list li', app); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  U.ready();
})();
