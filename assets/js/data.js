/*!
 * 星河影院 - Mock 数据层
 * 所有影片、演员、简介、海报均为程序随机生成的演示数据（固定随机种子，刷新结果一致）。
 */
(function (global) {
  'use strict';

  /* ---------------- 固定种子随机数 ---------------- */
  var _seed = 20261216;
  function rand() {
    _seed = (_seed + 0x6D2B79F5) | 0;
    var t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function ri(a, b) { return a + Math.floor(rand() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
  function pickN(arr, n) {
    var c = arr.slice(), out = [];
    while (out.length < n && c.length) out.push(c.splice(Math.floor(rand() * c.length), 1)[0]);
    return out;
  }
  function weighted(list) { // [[value, weight], ...]
    var sum = 0, i;
    for (i = 0; i < list.length; i++) sum += list[i][1];
    var r = rand() * sum;
    for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) return list[i][0]; }
    return list[list.length - 1][0];
  }

  /* ---------------- 基础字典 ---------------- */
  var TYPES = [
    { id: 1, name: '电影', icon: 'film', subs: [
      { id: 6, name: '奇幻科幻' }, { id: 10, name: '战争犯罪' }, { id: 8, name: '悬疑恐怖惊悚' },
      { id: 9, name: '爱情喜剧剧情' }, { id: 7, name: '动作冒险灾难' }, { id: 11, name: '动画电影' },
      { id: 12, name: '网络电影' }, { id: 13, name: '其他' }, { id: 53, name: '4K影库' }] },
    { id: 2, name: '电视剧', icon: 'tv', subs: [
      { id: 14, name: '大陆剧' }, { id: 15, name: '港台剧' }, { id: 16, name: '日韩剧' },
      { id: 17, name: '欧美剧' }, { id: 18, name: '泰剧' }, { id: 19, name: '其他剧' }] },
    { id: 3, name: '综艺', icon: 'mic', subs: [
      { id: 20, name: '大陆综艺' }, { id: 21, name: '港台综艺' }, { id: 22, name: '日韩综艺' }, { id: 23, name: '欧美综艺' }] },
    { id: 4, name: '动漫', icon: 'anime', subs: [
      { id: 24, name: '国产动漫' }, { id: 25, name: '日韩动漫' }, { id: 26, name: '欧美动漫' }, { id: 27, name: '其他动漫' }] },
    { id: 5, name: '短剧', icon: 'phone', subs: [
      { id: 28, name: '都市' }, { id: 29, name: '古装' }, { id: 30, name: '甜宠' }, { id: 31, name: '逆袭' }] },
    { id: 42, name: '纪录片', icon: 'globe', subs: [
      { id: 43, name: '自然' }, { id: 44, name: '历史' }, { id: 45, name: '人文' }, { id: 46, name: '科技' }] }
  ];
  var AREAS = ['大陆', '香港', '台湾', '美国', '日本', '韩国', '英国', '法国', '德国', '泰国', '印度', '加拿大', '意大利', '西班牙', '其他'];
  var YEARS = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016'];
  var LANGS = ['国语', '英语', '粤语', '闽南语', '韩语', '日语', '法语', '德语', '泰语', '其它'];
  var AREA_LANG = { '大陆': ['国语'], '香港': ['粤语', '国语'], '台湾': ['国语', '闽南语'], '美国': ['英语'], '英国': ['英语'], '加拿大': ['英语'],
    '日本': ['日语'], '韩国': ['韩语'], '法国': ['法语'], '德国': ['德语'], '泰国': ['泰语'], '印度': ['其它'], '意大利': ['其它'], '西班牙': ['其它'], '其他': ['其它', '英语'] };

  var GENRES = {
    1: ['剧情', '喜剧', '动作', '爱情', '科幻', '悬疑', '惊悚', '恐怖', '犯罪', '战争', '奇幻', '冒险', '动画', '家庭', '灾难', '传记'],
    2: ['古装', '都市', '悬疑', '爱情', '剧情', '家庭', '武侠', '谍战', '刑侦', '喜剧', '青春', '历史'],
    3: ['真人秀', '音乐', '脱口秀', '旅行', '美食', '竞技', '访谈', '情感'],
    4: ['热血', '玄幻', '冒险', '搞笑', '校园', '科幻', '治愈', '机战'],
    5: ['都市', '古装', '甜宠', '逆袭', '重生', '战神', '萌宝', '虐恋'],
    42: ['自然', '历史', '人文', '科技', '美食', '探索']
  };
  var SUB_GENRE = { 6: ['科幻', '奇幻'], 10: ['战争', '犯罪'], 8: ['悬疑', '恐怖', '惊悚'], 9: ['爱情', '喜剧', '剧情'], 7: ['动作', '冒险', '灾难'], 11: ['动画'], 13: ['传记', '家庭'],
    28: ['都市'], 29: ['古装'], 30: ['甜宠'], 31: ['逆袭'], 43: ['自然'], 44: ['历史'], 45: ['人文'], 46: ['科技'] };

  /* ---------------- 片名词库（带拼音，用于拼音/首字母检索） ---------------- */
  function W(str) { // "长夜:chang ye|星河:xing he"
    return str.split('|').map(function (s) { var p = s.split(':'); return { t: p[0], py: p[1].split(' ') }; });
  }
  var WORDS = {
    movieA: W('长夜:chang ye|星河:xing he|雾城:wu cheng|山海:shan hai|南风:nan feng|烈火:lie huo|无声:wu sheng|迷途:mi tu|白夜:bai ye|沧澜:cang lan|明月:ming yue|春潮:chun chao|北境:bei jing|孤岛:gu dao|深海:shen hai|逆光:ni guang|惊蛰:jing zhe|霜降:shuang jiang|暗河:an he|天穹:tian qiong|云端:yun duan|归雁:gui yan|寒山:han shan|破晓:po xiao|极地:ji di|赤焰:chi yan|零点:ling dian|银河:yin he|迷雾:mi wu|星际:xing ji|铁血:tie xue|疾速:ji su|猎鹰:lie ying|暗夜:an ye|边城:bian cheng|雪国:xue guo'),
    movieB: W('追凶:zhui xiong|迷局:mi ju|密码:mi ma|来信:lai xin|少年:shao nian|之城:zhi cheng|谜案:mi an|风云:feng yun|行动:xing dong|营救:ying jiu|危机:wei ji|迷踪:mi zong|猎手:lie shou|特工:te gong|之门:zhi men|任务:ren wu|逃亡:tao wang|奇遇:qi yu|救援:jiu yuan|守望:shou wang|边界:bian jie|回响:hui xiang|重启:chong qi|信号:xin hao'),
    tvA: W('锦绣:jin xiu|青梅:qing mei|长安:chang an|繁花:fan hua|清平:qing ping|九州:jiu zhou|云中:yun zhong|月下:yue xia|春日:chun ri|浮生:fu sheng|盛世:sheng shi|玉楼:yu lou|烟雨:yan yu|琉璃:liu li|桃李:tao li|江南:jiang nan|灯火:deng huo|半城:ban cheng|星火:xing huo|晴空:qing kong|南城:nan cheng|西窗:xi chuang|暮色:mu se|山河:shan he|晚风:wan feng|千灯:qian deng|东宫:dong gong|白鹿:bai lu'),
    tvB: W('传:zhuan|录:lu|令:ling|行:xing|纪:ji|之约:zhi yue|往事:wang shi|人间:ren jian|心事:xin shi|日记:ri ji|故事:gu shi|长歌:chang ge|之恋:zhi lian|秘闻:mi wen|警事:jing shi|江湖:jiang hu|岁月:sui yue|花开:hua kai|如故:ru gu|华章:hua zhang|奇缘:qi yuan|谣:yao|赋:fu|迷案:mi an'),
    varA: W('快乐:kuai le|极限:ji xian|奔跑:ben pao|出发:chu fa|野营:ye ying|欢乐:huan le|声音:sheng yin|舞台:wu tai|美食:mei shi|旅途:lv tu|心动:xin dong|青春:qing chun|星光:xing guang|夏日:xia ri|周末:zhou mo|乡村:xiang cun'),
    varB: W('大作战:da zuo zhan|进行时:jin xing shi|的夏天:de xia tian|研究所:yan jiu suo|俱乐部:ju le bu|之旅:zhi lv|实验室:shi yan shi|来了:lai le|一起来:yi qi lai|大挑战:da tiao zhan|训练营:xun lian ying|小剧场:xiao ju chang'),
    aniA: W('剑域:jian yu|灵界:ling jie|苍穹:cang qiong|星辰:xing chen|万界:wan jie|九霄:jiu xiao|神墓:shen mu|玄天:xuan tian|太古:tai gu|修罗:xiu luo|机甲:ji jia|魔法:mo fa|异世:yi shi|龙族:long zu|妖神:yao shen|天书:tian shu|赤瞳:chi tong|风之:feng zhi'),
    aniB: W('传说:chuan shuo|战纪:zhan ji|之主:zhi zhu|神尊:shen zun|至尊:zhi zun|物语:wu yu|学园:xue yuan|奇谭:qi tan|少年:shao nian|归来:gui lai|风暴:feng bao|纪元:ji yuan'),
    shortA: W('闪婚:shan hun|总裁:zong cai|逆袭:ni xi|重生:chong sheng|千金:qian jin|战神:zhan shen|神医:shen yi|豪门:hao men|萌宝:meng bao|首富:shou fu|王妃:wang fei|夫人:fu ren'),
    shortB: W('归来:gui lai|的秘密:de mi mi|不好惹:bu hao re|驾到:jia dao|是大佬:shi da lao|宠上天:chong shang tian|杀疯了:sha feng le|逆袭记:ni xi ji|的替身:de ti shen|回来了:hui lai le'),
    docA: W('地球:di qiu|海洋:hai yang|丝路:si lu|江河:jiang he|宇宙:yu zhou|森林:sen lin|城市:cheng shi|草原:cao yuan|冰川:bing chuan|极光:ji guang|古城:gu cheng|候鸟:hou niao'),
    docB: W('纪事:ji shi|之美:zhi mei|脉动:mai dong|密码:mi ma|印记:yin ji|漫游:man you|之歌:zhi ge|物语:wu yu|四季:si ji|奇观:qi guan')
  };
  var SEASONS = [{ t: '第二季', py: ['di', 'er', 'ji'] }, { t: '第三季', py: ['di', 'san', 'ji'] }, { t: '第四季', py: ['di', 'si', 'ji'] }];
  var EN_A = ['The Last', 'Silent', 'Midnight', 'Hidden', 'Broken', 'Golden', 'Crimson', 'Endless', 'Frozen', 'Lost', 'Distant', 'Secret'];
  var EN_B = ['Signal', 'Harbor', 'City', 'Road', 'Echo', 'Horizon', 'Code', 'Promise', 'Shadow', 'Garden', 'Frontier', 'Letter'];

  /* ---------------- 人名 ---------------- */
  var SURNAMES = '王李张刘陈杨赵黄周吴徐孙马朱胡郭何林罗高梁宋郑谢韩唐冯董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阎潘杜戴夏钟汪田任姜方石姚谭廖邹熊金陆郝孔白崔康毛邱秦江史顾侯邵孟龙万段雷钱汤尹黎易常武乔贺赖龚文'.split('');
  var GIVEN = ['子轩', '浩然', '雨桐', '思远', '若曦', '一鸣', '晓彤', '佳怡', '嘉琪', '明哲', '欣妍', '宇航', '天佑', '梦瑶', '俊杰', '雅静', '诗涵', '博文', '晨阳', '可馨',
    '志强', '文静', '海涛', '丽娜', '子墨', '沐辰', '星澜', '清欢', '知夏', '南乔', '景行', '书瑶', '亦凡', '安然', '予安', '昭宁', '屿森', '云舒', '芷若', '怀瑾', '承泽', '听雨', '朝暮', '念初'];
  var EN_FIRST = ['约翰', '艾米丽', '迈克尔', '萨拉', '大卫', '杰西卡', '詹姆斯', '艾玛', '托马斯', '安娜', '卢卡斯', '索菲亚', '奥利弗', '露西'];
  var EN_LAST = ['米勒', '戴维斯', '威尔逊', '安德森', '泰勒', '摩尔', '杰克逊', '怀特', '哈里斯', '克拉克', '刘易斯', '沃克', '霍尔', '艾伦'];
  var JP_SUR = ['佐藤', '铃木', '高桥', '田中', '渡边', '伊藤', '山本', '中村', '小林', '加藤'];
  var JP_GIVEN = ['美咲', '健太', '阳菜', '翔太', '结衣', '大辉', '凛', '悠真', '葵', '莲'];
  var KR_SUR = ['金', '朴', '崔', '郑', '姜', '尹', '韩', '徐'];
  var KR_GIVEN = ['世允', '河娜', '道贤', '恩彩', '瑞晶', '俊亨', '多恩', '允熙', '在元', '素妍'];
  var TH_NAMES = ['颂猜·温', '娜塔莎·普', '帕纳·克', '琳达·差', '提拉·蓬', '彭帕·努'];

  function personName(area) {
    if (area === '美国' || area === '英国' || area === '加拿大' || area === '法国' || area === '德国' || area === '意大利' || area === '西班牙') return pick(EN_FIRST) + '·' + pick(EN_LAST);
    if (area === '日本') return pick(JP_SUR) + pick(JP_GIVEN);
    if (area === '韩国') return pick(KR_SUR) + pick(KR_GIVEN);
    if (area === '泰国') return pick(TH_NAMES);
    var g = pick(GIVEN);
    if (rand() < 0.25) g = g.charAt(ri(0, 1));
    return pick(SURNAMES) + g;
  }
  function people(area, n) {
    var set = {}, out = [], guard = 0;
    while (out.length < n && guard++ < 50) { var p = personName(area); if (!set[p]) { set[p] = 1; out.push(p); } }
    return out;
  }

  /* ---------------- 简介模板 ---------------- */
  var JOBS = ['刑警', '律师', '外科医生', '记者', '小镇教师', '退役拳手', '天才少女', '落魄画家', '程序员', '大学生', '茶馆老板', '侦探', '宫廷画师', '镖局少主', '外卖骑手', '气象学家', '民宿老板', '考古学家'];
  var EVENTS = ['一场突如其来的暴雨', '一封匿名来信', '父亲离奇失踪', '一次意外的重逢', '公司突然破产', '一桩尘封多年的旧案', '一次失败的婚礼', '一场跨城比赛', '一段被删除的录像', '祖传老宅即将拆迁'];
  var CONFLICTS = ['层层反转的迷局', '关乎命运的抉择', '啼笑皆非的冒险', '刻骨铭心的爱恋', '惊心动魄的追逐', '牵动人心的家庭风波', '步步惊心的权谋之争', '跨越时空的寻找'];
  var ENDS = ['在真相与人性之间，他们终将找到属于自己的答案。', '这是一个关于成长、友情与勇气的故事。', '他们能否守住心中的光？', '一段温暖又治愈的旅程就此展开。', '当所有线索汇聚，一个惊人的秘密浮出水面。', '笑中带泪，平凡人的不平凡人生。'];
  var VAR_DESC = ['嘉宾们深入山野乡间，体验最纯粹的慢生活。', '全新赛制，高能挑战，笑点泪点不断。', '一群好朋友再度集结，开启全球快乐旅程。', '聚焦音乐舞台，用声音讲述动人故事。', '美食与人情交织，在烟火气中感受生活之美。'];
  function blurbFor(type, actors) {
    if (type === 3) return pick(VAR_DESC) + '本季由' + actors.slice(0, 3).join('、') + '等人共同参与录制，' + pick(['每周五晚准时更新。', '惊喜嘉宾轮番登场。', '收官季更多精彩不容错过。']);
    if (type === 42) return '本片以' + pick(['全新视角', '4K超高清镜头', '跨越四季的拍摄', '大量珍贵影像']) + '记录' + pick(['壮美山河', '城市变迁', '万物生灵', '人类文明', '前沿科技']) + '，' + pick(['带领观众开启一段震撼心灵的探索之旅。', '展现自然与人文交织的独特魅力。', '讲述那些鲜为人知的故事。']);
    var who = actors[0] || '主人公';
    return who + '饰演的' + pick(JOBS) + '，在经历' + pick(EVENTS) + '之后，意外卷入了一场' + pick(CONFLICTS) + '。' + (actors[1] ? actors[1] + '饰演的' + pick(JOBS) + '与其' + pick(['并肩作战', '针锋相对', '相互救赎', '一路同行']) + '，' : '') + pick(ENDS);
  }

  /* ---------------- 生成影片 ---------------- */
  var BASE_TIME = Date.UTC(2026, 11, 16, 0, 30, 0); // 2026-12-16 08:30 (UTC+8)
  var TYPE_PLAN = [
    { type: 1, n: 120, A: 'movieA', B: 'movieB' },
    { type: 2, n: 100, A: 'tvA', B: 'tvB' },
    { type: 3, n: 48, A: 'varA', B: 'varB' },
    { type: 4, n: 60, A: 'aniA', B: 'aniB' },
    { type: 5, n: 40, A: 'shortA', B: 'shortB' },
    { type: 42, n: 32, A: 'docA', B: 'docB' }
  ];
  var TAGS = ['热映推荐', '豆瓣热榜', '独家', '会员', '新片'];
  var LIST = [], BY_ID = {}, usedTitles = {};
  var nextId = 10001;

  function areaFor(type, sub) {
    if (type === 2) {
      return ({ 14: '大陆', 15: pick(['香港', '台湾']), 16: pick(['日本', '韩国']), 17: pick(['美国', '英国', '加拿大']), 18: '泰国', 19: pick(['印度', '其他', '西班牙']) })[sub];
    }
    if (type === 3) return ({ 20: '大陆', 21: pick(['香港', '台湾']), 22: pick(['日本', '韩国']), 23: pick(['美国', '英国']) })[sub];
    if (type === 4) return ({ 24: '大陆', 25: pick(['日本', '韩国']), 26: pick(['美国', '法国']), 27: '其他' })[sub];
    if (type === 5) return weighted([['大陆', 9], ['台湾', 1]]);
    if (type === 42) return weighted([['大陆', 5], ['英国', 2], ['美国', 2], ['日本', 1]]);
    return weighted([['大陆', 6], ['美国', 5], ['香港', 2], ['韩国', 2], ['日本', 2], ['英国', 1], ['法国', 1], ['台湾', 1], ['泰国', 1], ['印度', 1], ['德国', 1], ['西班牙', 1], ['意大利', 1], ['加拿大', 1], ['其他', 1]]);
  }

  function makeTitle(plan) {
    for (var k = 0; k < 60; k++) {
      var a = pick(WORDS[plan.A]), b = pick(WORDS[plan.B]);
      var t = a.t + b.t, py = a.py.concat(b.py);
      if ((plan.type === 2 || plan.type === 3 || plan.type === 4) && rand() < 0.12) { var s = pick(SEASONS); t += s.t; py = py.concat(s.py); }
      if (!usedTitles[t]) { usedTitles[t] = 1; return { t: t, py: py }; }
    }
    var x = { t: pick(WORDS[plan.A]).t + nextId, py: ['x'] }; usedTitles[x.t] = 1; return x;
  }

  function fmtDate(ts) {
    var d = new Date(ts + 8 * 3600e3);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds());
  }
  function ymd(ts) { return fmtDate(ts).slice(0, 10).replace(/-/g, ''); }

  TYPE_PLAN.forEach(function (plan) {
    var type = plan.type, tinfo = TYPES.filter(function (t) { return t.id === type; })[0];
    for (var i = 0; i < plan.n; i++) {
      var sub = pick(tinfo.subs).id;
      var area = areaFor(type, sub);
      var tt = makeTitle(plan);
      var year = type === 5 ? pick(['2026', '2026', '2025', '2024']) : weighted([['2026', 40], ['2025', 22], ['2024', 10], ['2023', 6], ['2022', 5], ['2021', 4], ['2020', 4], ['2019', 3], ['2018', 2], ['2017', 2], ['2016', 2]]);
      var genres = SUB_GENRE[sub] ? pickN(SUB_GENRE[sub], 1).concat(pickN(GENRES[type], 1)) : pickN(GENRES[type], 2);
      genres = genres.filter(function (g, idx) { return genres.indexOf(g) === idx; });
      var actors = people(area, type === 42 ? ri(1, 2) : ri(3, 6));
      var director = people(area, 1);
      var total, isEnd, remarks, status;
      if (type === 1) { total = 1; isEnd = true; remarks = pick(['HD', '正片', 'HD国语', 'HD中字', '4K', 'TC抢先版']); status = pick(['已完结', '正片']); }
      else if (type === 2) { total = ri(12, 48); isEnd = rand() < 0.62; }
      else if (type === 3) { total = ri(6, 14); isEnd = rand() < 0.5; }
      else if (type === 4) { total = rand() < 0.3 ? ri(60, 220) : ri(12, 36); isEnd = rand() < 0.5; }
      else if (type === 5) { total = ri(60, 100); isEnd = true; }
      else { total = ri(3, 12); isEnd = true; }
      var cur = isEnd ? total : Math.max(1, ri(Math.floor(total * 0.3), total - 1));
      var time = BASE_TIME - ri(0, 60 * 24 * (year === '2026' ? 40 : 300)) * 60e3;
      if (type !== 1) {
        if (type === 3) remarks = ymd(time) + '期';
        else remarks = isEnd ? total + '集全' : '更新至' + cur + '集';
        status = isEnd ? '已完结' : '连载中';
      }
      var hasScore = rand() > 0.12;
      var score = hasScore ? Math.round((5 + rand() * 4.6) * 10) / 10 : 0;
      var hits = ri(2000, 980000);
      var foreign = ['美国', '英国', '加拿大', '法国', '德国', '意大利', '西班牙'].indexOf(area) >= 0;
      var v = {
        id: nextId++, type: type, sub: sub, title: tt.t,
        pinyin: tt.py.join(''), initials: tt.py.map(function (s) { return s.charAt(0); }).join(''),
        en: foreign || type === 4 && rand() < 0.3 ? pick(EN_A) + ' ' + pick(EN_B) : '',
        year: year, area: area, lang: pick(AREA_LANG[area] || ['国语']), classes: genres,
        director: director, actors: actors, blurb: '', remarks: remarks, status: status,
        total: total, cur: cur, isEnd: isEnd, score: score, scoreNum: hasScore ? ri(300, 260000) : 0,
        hits: hits, hitsMonth: Math.floor(hits * (0.05 + rand() * 0.4)), hitsWeek: 0, hitsDay: 0,
        time: time, updated: fmtDate(time), tag: weighted([['热映推荐', 5], ['豆瓣热榜', 4], ['独家', 1], ['会员', 1]]),
        color: ri(1, 8), douban: hasScore && rand() < 0.45, is4k: type === 1 && (sub === 53 || rand() < 0.15)
      };
      v.hitsWeek = Math.floor(v.hitsMonth * (0.2 + rand() * 0.3));
      v.hitsDay = Math.floor(v.hitsWeek * (0.1 + rand() * 0.2));
      v.blurb = blurbFor(type, actors);
      LIST.push(v); BY_ID[v.id] = v;
    }
  });

  /* ---------------- 播放源与集数 ---------------- */
  var SOURCES = [
    { id: 1, name: '高性能', badge: '' },
    { id: 2, name: '投屏版', badge: '' },
    { id: 3, name: '超清4K[限免]', badge: '限免' }
  ];
  // 程序生成的演示片源（随站点一起发布，不依赖外部视频地址）
  var SAMPLE_VIDEOS = [
    'assets/video/clip.mp4'
  ];
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function episodes(v, sid) {
    var out = [], i;
    if (v.type === 1) {
      out.push(sid === 3 ? '4K' : (sid === 2 ? 'HD投屏' : '正片'));
      return out;
    }
    if (v.type === 3) {
      for (i = 0; i < v.cur; i++) out.push(ymd(v.time - (v.cur - 1 - i) * 7 * 86400e3) + '期');
      return out;
    }
    var n = sid === 3 ? Math.max(1, Math.ceil(v.cur * 0.8)) : v.cur;
    for (i = 1; i <= n; i++) out.push(v.total >= 100 ? (i < 10 ? '00' + i : i < 100 ? '0' + i : '' + i) : pad2(i));
    return out;
  }
  function sourcesFor(v) { // 电影只有 4K 影库的片子提供 4K 线路
    return SOURCES.filter(function (s) { return s.id !== 3 || v.type !== 1 || v.is4k; });
  }
  function sampleVideo(v, sid, nid) {
    return SAMPLE_VIDEOS[(v.id + (sid || 1) * 3 + (nid || 1)) % SAMPLE_VIDEOS.length];
  }

  /* ---------------- 查询 ---------------- */
  function typeById(id) { id = +id; for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return null; }
  function subById(id) {
    id = +id;
    for (var i = 0; i < TYPES.length; i++) for (var j = 0; j < TYPES[i].subs.length; j++) if (TYPES[i].subs[j].id === id) return { type: TYPES[i], sub: TYPES[i].subs[j] };
    return null;
  }
  function sorter(by) {
    switch (by) {
      case 'hits': return function (a, b) { return b.hits - a.hits; };
      case 'hits_month': return function (a, b) { return b.hitsMonth - a.hitsMonth; };
      case 'hits_week': return function (a, b) { return b.hitsWeek - a.hitsWeek; };
      case 'hits_day': return function (a, b) { return b.hitsDay - a.hitsDay; };
      case 'score': return function (a, b) { return b.score - a.score || b.scoreNum - a.scoreNum; };
      case 'year': return function (a, b) { return (+b.year) - (+a.year) || b.time - a.time; };
      case 'douban': return function (a, b) { return (b.douban - a.douban) || (b.score * Math.log(b.scoreNum + 2)) - (a.score * Math.log(a.scoreNum + 2)); };
      default: return function (a, b) { return b.time - a.time; };
    }
  }
  function query(o) {
    o = o || {};
    var res = LIST.filter(function (v) {
      if (o.type && v.type !== +o.type) return false;
      if (o.sub && +o.sub !== 53 && v.sub !== +o.sub) return false;
      if (o.sub && +o.sub === 53 && !v.is4k) return false;
      if (o.area && v.area !== o.area) return false;
      if (o.lang && v.lang !== o.lang) return false;
      if (o.cls && v.classes.indexOf(o.cls) < 0) return false;
      if (o.year) {
        if (o.year === 'more') { if (+v.year >= 2016) return false; }
        else if (v.year !== o.year) return false;
      }
      if (o.actor && v.actors.indexOf(o.actor) < 0) return false;
      if (o.director && v.director.indexOf(o.director) < 0) return false;
      if (o.exclude && v.id === +o.exclude) return false;
      return true;
    });
    res.sort(sorter(o.by));
    if (o.limit) res = res.slice(0, o.limit);
    return res;
  }
  function normalize(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
  function search(wd, o) {
    o = o || {};
    var q = normalize(wd);
    if (!q) return [];
    var scored = [];
    LIST.forEach(function (v) {
      if (o.type && v.type !== +o.type) return;
      var s = 0, t = normalize(v.title);
      if (t === q) s = 100;
      else if (t.indexOf(q) === 0) s = 80;
      else if (t.indexOf(q) >= 0) s = 60;
      else if (/^[a-z]+$/.test(q) && v.initials.indexOf(q) === 0) s = 55;
      else if (/^[a-z]+$/.test(q) && v.pinyin.indexOf(q) === 0) s = 50;
      else if (/^[a-z]+$/.test(q) && q.length > 1 && (v.pinyin.indexOf(q) >= 0 || v.initials.indexOf(q) >= 0)) s = 40;
      else if (v.actors.join(',').toLowerCase().indexOf(q) >= 0 || v.director.join(',').toLowerCase().indexOf(q) >= 0) s = 30;
      else if (v.en && normalize(v.en).indexOf(q) >= 0) s = 25;
      else if (v.classes.indexOf(wd) >= 0 || v.area === wd || v.year === wd) s = 10;
      if (s) scored.push({ v: v, s: s });
    });
    var sort = sorter(o.by);
    scored.sort(function (a, b) { return o.by ? sort(a.v, b.v) : (b.s - a.s || b.v.hits - a.v.hits); });
    return scored.map(function (x) { return x.v; });
  }

  /* ---------------- 首页编排 ---------------- */
  var heroPool = query({ by: 'hits_month' }).filter(function (v) { return v.type === 2 || v.type === 3 || v.type === 1; });
  var HERO = [];
  [2, 2, 3, 1, 2, 3, 2, 1, 3, 2, 1, 3].forEach(function (t) {
    for (var i = 0; i < heroPool.length; i++) { var v = heroPool[i]; if (v.type === t && HERO.indexOf(v) < 0) { HERO.push(v); break; } }
  });
  // 轮播图 assets/img/1.jpg ~ 12.jpg 按顺序对应轮播影片，同时作为该片详情页的封面
  HERO.forEach(function (v, i) { v.cover = 'assets/img/' + (i % 12 + 1) + '.jpg'; });

  /* ---------------- 直播频道 ---------------- */
  var LIVE_GROUPS = [
    { id: 'zh', name: '综合' }, { id: 'ys', name: '影视' }, { id: 'ty', name: '体育' },
    { id: 'se', name: '少儿' }, { id: 'sh', name: '生活' }, { id: 'gj', name: '国际' }
  ];
  var CH_DEF = [
    ['zh', '星河综合', 'XH1'], ['zh', '星河新闻', 'XH2'], ['zh', '都市频道', 'DS'], ['zh', '城市之声', 'CS'],
    ['ys', '星河影院台', 'MOV'], ['ys', '经典剧场', 'TV1'], ['ys', '电视剧频道', 'TV2'], ['ys', '喜剧乐园', 'FUN'],
    ['ty', '星河体育', 'SP1'], ['ty', '足球频道', 'SP2'], ['ty', '篮球频道', 'SP3'], ['ty', '户外运动', 'OUT'],
    ['se', '少儿动画', 'KID'], ['se', '亲子成长', 'FAM'],
    ['sh', '美食频道', 'EAT'], ['sh', '旅游频道', 'TRV'], ['sh', '汽车频道', 'CAR'], ['sh', '音乐频道', 'MUS'],
    ['gj', '国际新闻', 'WLD'], ['gj', '环球纪实', 'DOC']
  ];
  var PROG = {
    zh: ['早间新闻', '生活早参考', '健康之路', '午间新闻', '星河剧场', '今日关注', '晚间新闻', '黄金剧场', '星光大道', '夜线观察'],
    ys: ['经典影院', '午夜剧场', '电视剧连播', '星河首映', '喜剧时间', '佳片有约', '影视快报'],
    ty: ['体育新闻', '足球之夜', '篮球公园', '赛事直播', '精彩回放', '健身课堂', '户外探险'],
    se: ['动画乐园', '智慧树', '故事大王', '科学小实验', '动画剧场', '晚安宝贝'],
    sh: ['美食地图', '旅行家', '汽车测评', '音乐现场', '家居改造', '时尚生活'],
    gj: ['环球视线', '世界报道', '纪录长廊', '国际财经', '文化之旅']
  };
  var CHANNELS = CH_DEF.map(function (c, i) {
    return { id: i + 1, group: c[0], name: c[1], code: c[2], color: ri(0, 359), video: SAMPLE_VIDEOS[i % SAMPLE_VIDEOS.length] };
  });
  function epg(ch, dayStart) { // 返回当天节目单
    var list = [], t = 0, k = ch.id * 7, names = PROG[ch.group];
    while (t < 24 * 60) {
      var dur = [30, 45, 60, 60, 90, 120][(k * 13 + t) % 6];
      list.push({ start: dayStart + t * 60e3, end: dayStart + Math.min(24 * 60, t + dur) * 60e3, name: names[(k + list.length) % names.length] });
      t += dur; k++;
    }
    return list;
  }

  /* ---------------- 留言板预置数据 ---------------- */
  var GBOOK = [
    { name: '追剧小能手', text: '网站界面很舒服，夜间模式看剧不刺眼，希望多更新一些悬疑剧！', time: BASE_TIME - 3600e3 * 5, reply: '感谢支持，悬疑专区已经在扩充中～' },
    { name: '电影迷阿杰', text: '4K影库的片子画质很好，投屏版也很流畅。', time: BASE_TIME - 3600e3 * 26, reply: '' },
    { name: '游客', text: '请问APP什么时候支持电视端？', time: BASE_TIME - 3600e3 * 49, reply: '电视端APP已上线，可在APP页面扫码下载。' },
    { name: '小鹿乱撞', text: '求更新《' + LIST[130].title + '》的后续剧集，追到一半好着急～', time: BASE_TIME - 3600e3 * 70, reply: '已加急更新，敬请期待。' },
    { name: '夜猫子', text: '播放记录可以云端同步吗？换手机后记录都没了。', time: BASE_TIME - 3600e3 * 98, reply: '登录账号后播放记录会自动同步到云端。' },
    { name: '路人甲', text: '签到活动的积分可以兑换什么？', time: BASE_TIME - 3600e3 * 130, reply: '' },
    { name: '纪录片爱好者', text: '纪录片频道的内容很赞，尤其是自然类的。', time: BASE_TIME - 3600e3 * 170, reply: '谢谢！后续会引进更多优质纪录片。' },
    { name: '动漫宅', text: '国漫更新速度很快，点赞！', time: BASE_TIME - 3600e3 * 220, reply: '' },
    { name: '游客', text: '搜索支持拼音首字母真方便。', time: BASE_TIME - 3600e3 * 300, reply: '' },
    { name: '阿木', text: '希望增加弹幕功能～', time: BASE_TIME - 3600e3 * 360, reply: '已记录需求，感谢建议！' },
    { name: '晚风', text: '综艺更新很及时，周末下饭必备。', time: BASE_TIME - 3600e3 * 420, reply: '' },
    { name: '星河粉丝', text: '排行榜做得很清晰，每天都来看看有什么新剧。', time: BASE_TIME - 3600e3 * 500, reply: '' }
  ];

  global.XH = {
    TYPES: TYPES, AREAS: AREAS, YEARS: YEARS, LANGS: LANGS, GENRES: GENRES,
    SOURCES: SOURCES, SAMPLE_VIDEOS: SAMPLE_VIDEOS,
    list: LIST, byId: function (id) { return BY_ID[+id] || null; },
    typeById: typeById, subById: subById, query: query, search: search, sorter: sorter,
    episodes: episodes, sampleVideo: sampleVideo, sourcesFor: sourcesFor, fmtDate: fmtDate,
    hero: HERO, hotWords: query({ by: 'hits_month', limit: 10 }).map(function (v) { return v.title; }),
    LIVE_GROUPS: LIVE_GROUPS, CHANNELS: CHANNELS, epg: epg,
    GBOOK: GBOOK, BASE_TIME: BASE_TIME
  };
})(window);
