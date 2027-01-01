/* 브레인 오락실 — core: 저장소, 효과음, 레벨/칭호, 화면 이동, 홈 */
(function () {
  'use strict';
  var HBA = window.HBA = window.HBA || {};
  var PREFIX = 'hajun:';

  /* ── 저장소 (항목마다 키 하나) ─────────────── */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(PREFIX + k); return v === null ? d : v; } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, String(v)); } catch (e) {}
    },
    num: function (k, d) { var v = parseInt(store.get(k, ''), 10); return isNaN(v) ? (d || 0) : v; },
    json: function (k, d) {
      var raw = store.get(k, null);
      if (raw === null) return d;
      try { return JSON.parse(raw); } catch (e) { return d; }
    },
    setJson: function (k, obj) { store.set(k, JSON.stringify(obj)); }
  };
  HBA.store = store;
  HBA.store.remove = function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} };

  /* ── 효과음 (Web Audio API) ────────────────── */
  var Sfx = (function () {
    var ctx = null, on = store.get('sfx', '1') !== '0', unlocked = false;
    function ensure() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; }
      return ctx;
    }
    function blip(f, t, d, type, v, f2) {
      if (!on) return;
      var c = ensure(); if (!c) return;
      try {
        if (c.state === 'suspended') c.resume();
        var o = c.createOscillator(), g = c.createGain();
        var now = c.currentTime + (t || 0);
        o.type = type || 'sine';
        o.frequency.setValueAtTime(f, now);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + d);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(v || 0.06, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, now + d);
        o.connect(g); g.connect(c.destination);
        o.start(now); o.stop(now + d + 0.04);
      } catch (e) {}
    }
    return {
      get on() { return on; },
      set on(v) { on = !!v; store.set('sfx', on ? '1' : '0'); },
      unlock: function () {
        var c = ensure(); if (!c) return;
        try { if (c.state === 'suspended') c.resume(); } catch (e) {}
        unlocked = true;
      },
      get ready() { return unlocked && !!ctx; },
      tap: function () { blip(660, 0, 0.07, 'sine', 0.045); },
      flip: function () { blip(520, 0, 0.06, 'triangle', 0.045); },
      correct: function () { blip(784, 0, 0.13, 'sine', 0.075); blip(1175, 0.09, 0.2, 'sine', 0.07); },
      wrong: function () { blip(250, 0, 0.2, 'triangle', 0.085, 150); },
      hint: function () { blip(1318, 0, 0.12, 'sine', 0.05); blip(1568, 0.09, 0.16, 'sine', 0.045); },
      star: function (i) { blip(1047 * Math.pow(1.06, i || 0), 0, 0.15, 'sine', 0.07); blip(1568 * Math.pow(1.06, i || 0), 0.03, 0.14, 'sine', 0.035); },
      clear: function () {
        [523, 659, 784, 1047, 1319].forEach(function (f, i) { blip(f, i * 0.075, 0.22, 'sine', 0.07); });
      },
      done: function () { [659, 784, 988, 1319].forEach(function (f, i) { blip(f, i * 0.06, 0.18, 'triangle', 0.055); }); },
      coin: function () { blip(988, 0, 0.08, 'square', 0.03); blip(1319, 0.06, 0.14, 'sine', 0.06); blip(1760, 0.13, 0.22, 'sine', 0.05); }
    };
  })();
  HBA.Sfx = Sfx;

  /* ── 별 · 레벨 · 칭호 ─────────────────────── */
  var MAX_STARS = 57, MAX_LEVEL = 20, SPOT_STAGES = 8;
  HBA.MAX_STARS = MAX_STARS;
  HBA.MAX_LEVEL = MAX_LEVEL;
  var TITLES = [
    { min: 38, name: '브레인 킹', emoji: '👑', tag: 'KING', desc: '브레인 오락실의 진짜 왕! 모든 퍼즐을 정복했어!' },
    { min: 22, name: '퍼즐 마스터', emoji: '🧩', tag: 'MASTER', desc: '어려운 퍼즐도 척척 풀어내는 달인!' },
    { min: 8, name: '추리 탐정', emoji: '🕵️', tag: 'DETECTIVE', desc: '단서를 모아 스스로 추리하는 탐정!' },
    { min: 0, name: '관찰 루키', emoji: '🔍', tag: 'ROOKIE', desc: '작은 차이도 놓치지 않는 눈을 키우는 중!' }
  ];
  HBA.TITLES = TITLES;
  function totalStars() {
    var s = 0, i;
    for (i = 1; i <= SPOT_STAGES; i++) s += clampStar(store.num('spot:' + i, 0));
    [3, 4].forEach(function (n) { var r = store.json('slide:' + n, null); if (r && r.stars) s += clampStar(r.stars); });
    for (i = 0; i < 4; i++) s += clampStar(store.num('ng:' + i, 0));
    for (i = 1; i <= 5; i++) s += clampStar(store.num('esc:' + i, 0));
    return Math.min(s, MAX_STARS);
  }
  function spotStars() {
    var s = 0, done = 0, i;
    for (i = 1; i <= SPOT_STAGES; i++) { var v = clampStar(store.num('spot:' + i, 0)); s += v; if (v > 0) done++; }
    return { stars: s, done: done, max: SPOT_STAGES * 3, stages: SPOT_STAGES };
  }
  function puzzleStars() {
    var s = 0;
    [3, 4].forEach(function (n) { var r = store.json('slide:' + n, null); if (r && r.stars) s += clampStar(r.stars); });
    for (var i = 0; i < 4; i++) s += clampStar(store.num('ng:' + i, 0));
    return s;
  }
  function escapeStars() {
    var s = 0, done = 0;
    for (var i = 1; i <= 5; i++) { var v = clampStar(store.num('esc:' + i, 0)); s += v; if (v > 0) done++; }
    return { stars: s, done: done, max: 15 };
  }
  function clampStar(n) { n = Number(n) || 0; return Math.max(0, Math.min(3, Math.round(n))); }
  function titleFor(stars) { for (var i = 0; i < TITLES.length; i++) if (stars >= TITLES[i].min) return TITLES[i]; return TITLES[TITLES.length - 1]; }
  function nextTitle(stars) {
    var cur = titleFor(stars), better = TITLES.filter(function (t) { return t.min > stars; });
    better.sort(function (a, b) { return a.min - b.min; });
    return better.length ? better[0] : null;
  }
  function levelInfo(stars) {
    var lv = Math.min(MAX_LEVEL, 1 + Math.floor(stars / 3));
    var t = titleFor(stars);
    var nt = nextTitle(stars);
    var into = stars % 3;
    var pct = stars >= MAX_STARS ? 100 : Math.round(((into) / 3) * 100);
    return {
      level: lv, title: t, nextTitle: nt, stars: stars,
      toNextLevel: stars >= MAX_STARS ? 0 : (3 - into),
      toNextTitle: nt ? (nt.min - stars) : 0,
      pct: pct
    };
  }
  function starsHTML(n, big) {
    var h = '';
    for (var i = 0; i < 3; i++) h += '<span class="st' + (i < n ? ' on' : '') + (big ? ' big' : '') + '"' + (big && i < n ? ' style="animation-delay:' + (i * 0.16) + 's"' : '') + '>★</span>';
    return h;
  }
  HBA.totalStars = totalStars;
  HBA.spotStars = spotStars;
  HBA.puzzleStars = puzzleStars;
  HBA.escapeStars = escapeStars;
  HBA.levelInfo = levelInfo;
  HBA.titleFor = titleFor;
  HBA.starsHTML = starsHTML;

  /* ── 화면 이동 ─────────────────────────────── */
  var screens = {};
  var stack = [];       // [{name, params}]
  HBA.register = function (name, fn) { screens[name] = fn; };
  HBA.go = function (name, params, opts) {
    opts = opts || {};
    if (opts.replace && stack.length) stack[stack.length - 1] = { name: name, params: params };
    else if (!opts.root) stack.push({ name: name, params: params });
    render(name, params);
  };
  HBA.back = function () {
    if (stack.length > 1) { stack.pop(); var top = stack[stack.length - 1]; render(top.name, top.params); }
    else { stack = [{ name: 'home' }]; render('home', null); }
  };
  HBA.home = function () { stack = [{ name: 'home' }]; render('home', null); };
  HBA.current = function () { return stack.length ? stack[stack.length - 1] : null; };
  HBA.refresh = function () { var top = HBA.current(); if (top) render(top.name, top.params); };

  var screenEl, modalEl, toastEl, toastTimer = null;
  function render(name, params) {
    if (!screenEl) return;
    var fn = screens[name];
    if (screenEl._cleanup) { try { screenEl._cleanup(); } catch (e) {} screenEl._cleanup = null; }
    HBA.modalAction = null;
    screenEl.innerHTML = '';
    if (!fn) return;
    var node = fn(params || {});
    if (node) {
      screenEl.appendChild(node);
      if (node._cleanup) screenEl._cleanup = node._cleanup;
    }
    screenEl.scrollTop = 0;
  }

  /* 상단바 HTML */
  HBA.topHTML = function (title, back) {
    return '<div class="top">' +
      (back ? '<button class="iconbtn" type="button" data-hba="back" aria-label="뒤로 가기">‹</button>' : '<span class="iconbtn ghost"></span>') +
      '<h2>' + title + '</h2>' +
      '<button class="iconbtn" type="button" data-hba="sfx" aria-label="효과음 켜기 끄기">' + (Sfx.on ? '🔊' : '🔇') + '</button>' +
      '</div>';
  };
  HBA.sfxButtonHTML = function () {
    return '<button class="iconbtn sfxbtn" type="button" data-hba="sfx" aria-label="효과음 켜기 끄기">' + (Sfx.on ? '🔊' : '🔇') + '</button>';
  };

  /* 토스트 */
  HBA.toast = function (msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1700);
  };

  /* 모달 */
  HBA.modal = function (html) {
    if (!modalEl) return;
    modalEl.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    modalEl.hidden = false;
    modalEl.classList.remove('on');
    void modalEl.offsetWidth;
    modalEl.classList.add('on');
  };
  HBA.closeModal = function () {
    if (!modalEl) return;
    modalEl.classList.remove('on');
    modalEl.hidden = true;
    modalEl.innerHTML = '';
  };

  HBA.el = function (html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  };

  /* ── 홈 화면 ──────────────────────────────── */
  function escH(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function home() {
    var B = (window.HAJUN_CONFIG && window.HAJUN_CONFIG.brand) || {};
    var SHOP = HBA.SHOP;
    var prof = (SHOP && SHOP.profile()) || { name: B.defaultName || '브레인킹', avatar: (HBA.AVATAR && HBA.AVATAR.DEFAULT) || {} };
    var nm = prof.name || B.defaultName || '브레인킹';
    var coins = SHOP ? SHOP.wallet.coins() : 0;
    var total = totalStars();
    var info = levelInfo(total);
    var sp = spotStars(), pzSt = puzzleStars(), es = escapeStars();
    var spotStars_ = sp.stars, spotDone = sp.done, pzStars = pzSt, escStars = es.stars, escDone = es.done;

    var nextLine;
    if (info.nextTitle) nextLine = info.nextTitle.emoji + ' 다음 칭호 <b>' + info.nextTitle.name + '</b>까지 별 ' + info.toNextTitle + '개';
    else nextLine = '최고 칭호 달성! 진짜 브레인 킹이야 👑';

    var ladder = TITLES.slice().reverse().map(function (t) {
      var cur = t.name === info.title.name;
      var done = total >= t.min && !cur;
      return '<li class="' + (cur ? 'cur' : (done ? 'done' : '')) + '">' +
        '<button class="lrow" type="button" data-open-report aria-label="' + t.name + ' 칭호 설명 보기">' +
        '<i>' + t.emoji + '</i><b>' + t.name + '</b>' +
        '<span class="th">' + (t.min === 0 ? '처음부터' : '별 ' + t.min + '개') + '</span>' +
        '<em>' + (cur ? '지금 여기' : (done ? '달성' : '도전')) + '</em><span class="chev">›</span></button></li>';
    }).join('');

    var strip =
      '<div class="prof">' +
        '<button class="prof-av" type="button" data-open-shop aria-label="내 캐릭터 · 상점 옷장 열기">' + HBA.renderAvatarSVG(prof.avatar, { size: 44, label: nm + ' 캐릭터' }) + '</button>' +
        '<div class="prof-txt"><b class="prof-name">' + escH(nm) + '</b><span class="prof-hello">' + escH((B.welcomePrefix || '어서 와') + ', ' + nm + '!') + '</span></div>' +
        '<button class="coin-pill" type="button" data-open-shop aria-label="내 코인 · 상점 옷장 열기">🪙 <b>' + coins + '</b></button>' +
        '<button class="shopbtn" type="button" data-open-shop aria-label="상점 옷장 열기">🛍️ 상점·옷장</button>' +
      '</div>';

    var html =
      '<div class="scr home">' +
        strip +
        '<div class="hero">' +
          '<span class="pad" aria-hidden="true"></span>' +
          '<div class="hero-txt">' +
            '<h1><span class="brain">🧠</span> ' + escH(B.appTitle || '브레인 오락실') + '</h1>' +
            '<p class="sub">' + escH(B.subtitle || '') + '</p>' +
          '</div>' +
          HBA.sfxButtonHTML() +
        '</div>' +
        '<button class="card lvl" type="button" data-open-report aria-label="두뇌 레벨 자세히 보기">' +
          '<div class="lvl-top">' +
            '<div class="lvl-badge"><span>LV</span><b>' + info.level + '</b></div>' +
            '<div class="lvl-info">' +
              '<div class="lvl-title">' + info.title.emoji + ' ' + info.title.name + ' <small>' + info.title.tag + '</small></div>' +
              '<div class="lvl-next">' + nextLine + '</div>' +
            '</div>' +
            '<div class="lvl-star"><span>⭐</span><b>' + total + '</b><i>/' + MAX_STARS + '</i></div>' +
          '</div>' +
          '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="' + (total >= MAX_STARS ? 3 : total % 3) + '"><i style="width:' + info.pct + '%"></i></div>' +
          '<span class="lvl-more"><span>📊 내 두뇌 리포트 &amp; 칭호 도감</span><b>›</b></span>' +
        '</button>' +
        '<section class="games">' +
          '<button class="game" type="button" data-go="spot" style="--gc:#35e3c2">' +
            '<span class="g-art">' + SVG_SPOT + '</span>' +
            '<span class="g-txt">' +
              '<b class="g-name">틀린그림찾기 <em>SPOT</em></b>' +
              '<i class="g-desc">상·중·하 난이도! 숨은 5·7·9곳</i>' +
              '<span class="g-prog">' + miniStars(spotStars_, sp.max) + '<em>' + spotDone + '/8 스테이지 · ⭐' + spotStars_ + '/24</em></span>' +
            '</span>' +
            '<span class="g-go">›</span>' +
          '</button>' +
          '<button class="game" type="button" data-go="puzzle" style="--gc:#ffcc3d">' +
            '<span class="g-art">' + SVG_PUZZLE + '</span>' +
            '<span class="g-txt">' +
              '<b class="g-name">논리 퍼즐 <em>PUZZLE</em></b>' +
              '<i class="g-desc">숫자 슬라이딩 3×3·4×4 + 네모로직 5×5</i>' +
              '<span class="g-prog">' + miniStars(pzStars, 18) + '<em>⭐' + pzStars + '/18</em></span>' +
            '</span>' +
            '<span class="g-go">›</span>' +
          '</button>' +
          '<button class="game" type="button" data-go="escape" style="--gc:#7fb2ff">' +
            '<span class="g-art">' + SVG_ESCAPE + '</span>' +
            '<span class="g-txt">' +
              '<b class="g-name">방탈출 추리 미션 <em>ESCAPE</em></b>' +
              '<i class="g-desc">수열·방정식·암호·논리 그리고 금고!</i>' +
              '<span class="g-prog">' + miniStars(escStars, 15) + '<em>' + escDone + '/5 미션 · ⭐' + escStars + '/15</em></span>' +
            '</span>' +
            '<span class="g-go">›</span>' +
          '</button>' +
        '</section>' +
        '<section class="card ladder" aria-label="칭호 사다리">' +
          '<div class="ldr-h">🏅 칭호 사다리 <small>눌러서 칭호 도감 보기</small></div>' +
          '<ul>' + ladder + '</ul>' +
        '</section>' +
        '<div class="foot">오늘도 뇌를 깨워 보자, ' + escH(nm) + '! 💙</div>' +
      '</div>';

    var node = HBA.el(html);
    node.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-open-shop]')) {
        Sfx.unlock(); Sfx.tap();
        HBA.go('shop');
        return;
      }
      if (ev.target.closest('[data-open-report]')) {
        Sfx.unlock(); Sfx.tap();
        openReport();
        return;
      }
      var t = ev.target.closest('[data-go]');
      if (!t) return;
      Sfx.unlock(); Sfx.tap();
      HBA.go(t.getAttribute('data-go'));
    });
    return node;
  }
  function miniStars(got, max) {
    var full = Math.round((got / max) * 3);
    return starsHTML(Math.max(0, Math.min(3, full)), false);
  }

  /* ── 내 두뇌 리포트 & 칭호 도감 ──────────────── */
  function openReport() {
    var total = totalStars();
    var info = levelInfo(total);
    var sp = spotStars(), pz = puzzleStars(), es = escapeStars();
    var nextLine = info.nextTitle
      ? info.nextTitle.emoji + ' 다음 칭호 <b>' + info.nextTitle.name + '</b>까지 별 <b>' + info.toNextTitle + '개</b> 남았어!'
      : '최고 칭호 달성! 진짜 브레인 킹이야 👑';
    var rows = [
      { emoji: '🔍', name: '틀린그림찾기', got: sp.stars, max: sp.max, col: '#35e3c2' },
      { emoji: '🧩', name: '논리 퍼즐', got: pz, max: 18, col: '#ffcc3d' },
      { emoji: '🕵️', name: '방탈출 추리', got: es.stars, max: es.max, col: '#7fb2ff' }
    ].map(function (r) {
      var pct = Math.round(r.got / r.max * 100);
      return '<div class="rep-row"><span class="rep-ic">' + r.emoji + '</span>' +
        '<span class="rep-game"><b>' + r.name + '</b><i class="rep-bar"><i style="width:' + pct + '%;background:' + r.col + '"></i></i></span>' +
        '<span class="rep-num">' + r.got + '<small>/' + r.max + '</small></span></div>';
    }).join('');
    var dfSec = '';
    if (HBA.spotDiffStats) {
      var ds = HBA.spotDiffStats();
      var dfDefs = [['easy', '🔍 하 · 입문', '#35e3c2'], ['mid', '🎯 중 · 도전', '#ffcc3d'], ['hard', '🦅 상 · 마스터', '#ff7f9a']];
      dfSec = '<div class="rep-sec-h">🎯 틀린그림찾기 난이도 정복</div>' + dfDefs.map(function (d) {
        var s = ds[d[0]], pct = Math.round(s.stars / s.max * 100);
        return '<div class="rep-df" data-diff="' + d[0] + '"><b>' + d[1] + '</b><i class="rep-bar"><i style="width:' + pct + '%;background:' + d[2] + '"></i></i>' +
          '<span class="rep-num">' + s.stars + '<small>/' + s.max + '</small></span></div>';
      }).join('');
    }
    var ladder = TITLES.slice().reverse().map(function (t) {
      var cur = t.name === info.title.name;
      var done = total >= t.min && !cur;
      var state = cur ? '도전 중' : (done ? '획득' : '도전');
      return '<li class="' + (cur ? 'cur' : (done ? 'done' : '')) + '">' +
        '<span class="rep-t-ic">' + t.emoji + '</span>' +
        '<span class="rep-t-txt"><b>' + t.name + '</b><small>' + t.desc + '</small></span>' +
        '<span class="rep-t-meta"><i>' + (t.min === 0 ? '0★' : '별 ' + t.min + '개') + '</i><em>' + state + '</em></span></li>';
    }).join('');
    HBA.modal(
      '<div class="rep">' +
        '<div class="rep-head"><div class="rep-big">' + info.title.emoji + '</div>' +
        '<h3>' + info.title.name + '</h3>' +
        '<p class="rep-tag">LV ' + info.level + ' · ' + info.title.tag + ' · ⭐ ' + total + '/' + MAX_STARS + '</p>' +
        '<p class="rep-desc">' + info.title.desc + '</p></div>' +
        '<div class="rep-next">' + nextLine + '</div>' +
        '<div class="rep-sec-h">🎮 게임별 별 현황</div>' + rows + dfSec +
        '<div class="rep-sec-h">🏅 칭호 사다리</div><ul class="rep-ladder">' + ladder + '</ul>' +
        '<div class="btns"><button class="btn" type="button" data-act="rep-close">확인!</button></div>' +
      '</div>');
    HBA.modalAction = function (act) {
      if (act === 'rep-close') { HBA.closeModal(); HBA.modalAction = null; }
    };
  }
  HBA.openReport = openReport;

  /* 카드 그림(인라인 SVG) */
  var SVG_SPOT =
    '<svg viewBox="0 0 52 52" aria-hidden="true">' +
    '<rect x="3" y="5" width="34" height="26" rx="7" fill="#1f8f7c"/>' +
    '<path d="M3 25c5-5 9-2 13-5s8-6 13-2 8 1 8 1v5a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" fill="#35e3c2"/>' +
    '<circle cx="29" cy="19" r="9.5" fill="rgba(6,20,80,.35)" stroke="#fff" stroke-width="3.4"/>' +
    '<path d="M36 26l9.5 9.5" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M26 15.5l1.2 2.7 2.9.3-2.2 2 .6 2.9-2.5-1.5-2.5 1.5.6-2.9-2.2-2 2.9-.3z" fill="#ffcc3d"/>' +
    '</svg>';
  var SVG_PUZZLE =
    '<svg viewBox="0 0 52 52" aria-hidden="true">' +
    '<rect x="5" y="5" width="19" height="19" rx="6" fill="#ffcc3d"/>' +
    '<text x="14.5" y="19.5" text-anchor="middle" font-family="Jua,Arial" font-size="14" fill="#382400">1</text>' +
    '<rect x="28" y="5" width="19" height="19" rx="6" fill="#2f5cff"/>' +
    '<text x="37.5" y="19.5" text-anchor="middle" font-family="Jua,Arial" font-size="14" fill="#fff">2</text>' +
    '<rect x="5" y="28" width="19" height="19" rx="6" fill="#2f5cff"/>' +
    '<text x="14.5" y="42.5" text-anchor="middle" font-family="Jua,Arial" font-size="14" fill="#fff">3</text>' +
    '<rect x="28" y="28" width="19" height="19" rx="6" fill="rgba(255,255,255,.2)" stroke="#35e3c2" stroke-width="2.4" stroke-dasharray="4 3.4"/>' +
    '</svg>';
  var SVG_ESCAPE =
    '<svg viewBox="0 0 52 52" aria-hidden="true">' +
    '<path d="M12 47V24a14 14 0 0 1 28 0v23z" fill="#1b3cc4"/>' +
    '<path d="M12 47V24a14 14 0 0 1 28 0v23" fill="none" stroke="#ffcc3d" stroke-width="3.4" stroke-linejoin="round"/>' +
    '<circle cx="26" cy="26" r="4.2" fill="#ffcc3d"/>' +
    '<path d="M24.6 29h2.8l1.1 9h-5z" fill="#ffcc3d"/>' +
    '<path d="M6 47h40" stroke="#35e3c2" stroke-width="3.4" stroke-linecap="round"/>' +
    '</svg>';

  HBA.register('home', home);

  /* ── 공통 위임 클릭 ─────────────────────────── */
  function wire() {
    screenEl = document.getElementById('screen');
    modalEl = document.getElementById('modal');
    toastEl = document.getElementById('toast');

    document.addEventListener('pointerdown', function () { Sfx.unlock(); }, { passive: true });
    modalEl.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!b) return;
      Sfx.tap();
      if (HBA.modalAction) HBA.modalAction(b.getAttribute('data-act'));
    });
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('[data-hba]') : null;
      if (!t) return;
      var act = t.getAttribute('data-hba');
      if (act === 'back') { HBA.back(); }
      else if (act === 'sfx') {
        Sfx.on = !Sfx.on;
        if (Sfx.on) Sfx.tap();
        var btns = document.querySelectorAll('[data-hba="sfx"]');
        for (var i = 0; i < btns.length; i++) btns[i].textContent = Sfx.on ? '🔊' : '🔇';
      }
    });
  }

  HBA.boot = function () {
    wire();
    var B = (window.HAJUN_CONFIG && window.HAJUN_CONFIG.brand) || {};
    if (B.appTitle) { try { document.title = B.appTitle; } catch (e) {} }
    if (HBA.SHOP && HBA.SHOP.boot) HBA.SHOP.boot();   // 지갑 1회 이전 지급 (별 → 코인 · 신규 선물)
    if (HBA.SHOP && !HBA.SHOP.profile()) {            // 첫 방문: 캐릭터 만들기(온보딩)
      stack = [{ name: 'onboard', params: null }];
      render('onboard', null);
    } else {
      stack = [{ name: 'home', params: null }];
      render('home', null);
    }
  };
})();
