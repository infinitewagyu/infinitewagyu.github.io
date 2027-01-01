/* 하준이 두뇌 오락실 — 🧩 논리 퍼즐 (숫자 슬라이딩 3×3·4×4 + 네모로직 5×5) */
(function () {
  'use strict';
  var HBA = window.HBA, store = HBA.store, Sfx = HBA.Sfx;

  /* ══════════════ 슬라이딩 퍼즐 ══════════════ */
  function neighbors(pos, n) {
    var r = Math.floor(pos / n), c = pos % n, out = [];
    if (r > 0) out.push(pos - n);
    if (r < n - 1) out.push(pos + n);
    if (c > 0) out.push(pos - 1);
    if (c < n - 1) out.push(pos + 1);
    return out;
  }
  function isSolved(tiles, n) {
    for (var i = 0; i < n * n - 1; i++) if (tiles[i] !== i + 1) return false;
    return tiles[n * n - 1] === 0;
  }
  /* 풀 수 있는 셔플: 완성 상태에서 합법적인 이동만 K번 섞는다 */
  function makeSlide(n) {
    var N = n * n;
    var tiles = [], i;
    for (i = 1; i < N; i++) tiles.push(i);
    tiles.push(0);
    var blank = N - 1, last = -1, path = [blank];
    var K = n === 3 ? 90 : 170;
    for (var k = 0; k < K; k++) {
      var nb = neighbors(blank, n).filter(function (x) { return x !== last; });
      var p = nb[Math.floor(Math.random() * nb.length)];
      tiles[blank] = tiles[p]; tiles[p] = 0;
      last = blank; blank = p; path.push(blank);
    }
    if (isSolved(tiles, n)) return makeSlide(n);
    return { n: n, tiles: tiles, blank: blank, path: path, moves: 0, t0: 0, timer: 0, solved: false };
  }
  /* 가능한지(홀짝) 검사 — 3×3·4×4 모두 이 규칙으로 판정 */
  function isSolvable(tiles, n) {
    var flat = tiles.filter(function (v) { return v !== 0; }), inv = 0;
    for (var i = 0; i < flat.length; i++) for (var j = i + 1; j < flat.length; j++) if (flat[i] > flat[j]) inv++;
    if (n % 2 === 1) return inv % 2 === 0;
    var blankRowFromBottom = n - Math.floor(tiles.indexOf(0) / n);
    return (inv + blankRowFromBottom) % 2 === 1;
  }
  function slideStars(n, moves) {
    if (n === 3) return moves <= 45 ? 3 : (moves <= 90 ? 2 : 1);
    return moves <= 140 ? 3 : (moves <= 260 ? 2 : 1);
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function saveSlide(n, stars, moves, secs) {
    var rec = store.json('slide:' + n, null) || {};
    var out = {
      stars: Math.max(rec.stars || 0, stars),
      bestMoves: rec.bestMoves ? Math.min(rec.bestMoves, moves) : moves,
      bestTime: rec.bestTime ? Math.min(rec.bestTime, Math.max(1, secs)) : Math.max(1, secs)
    };
    store.setJson('slide:' + n, out);
    return out;
  }

  /* ══════════════ 네모로직 5×5 ══════════════ */
  var NONO = [
    { name: '하트', color: '#ff6f91', rows: ['01010', '11111', '11111', '01110', '00100'] },
    { name: '별', color: '#ffcc3d', rows: ['00100', '01110', '11111', '01110', '01010'] },
    { name: '로켓', color: '#35e3c2', rows: ['00100', '00100', '01110', '01110', '01010'] },
    { name: '고래', color: '#6ca8ff', rows: ['01110', '11111', '11111', '01101', '00101'] }
  ];
  function nonoBits(idx) {
    var out = [], rows = NONO[idx].rows;
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) out.push(rows[r].charAt(c) === '1' ? 1 : 0);
    return out;
  }
  function cluesOf(arr) {
    var out = [], run = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i]) run++;
      else if (run) { out.push(run); run = 0; }
    }
    if (run) out.push(run);
    return out.length ? out : [0];
  }
  function nonoClues(idx) {
    var bits = nonoBits(idx), rows = [], cols = [], r, c;
    for (r = 0; r < 5; r++) rows.push(cluesOf(bits.slice(r * 5, r * 5 + 5)));
    for (c = 0; c < 5; c++) { var col = []; for (r = 0; r < 5; r++) col.push(bits[r * 5 + c]); cols.push(cluesOf(col)); }
    return { rows: rows, cols: cols, bits: bits };
  }

  /* ══════════════ 화면 ══════════════ */
  var P = { tab: 'slide', n: 3, ngIdx: 0 };
  var sl = null, ng = null;
  var rootNode = null, alive = true;

  function ensureState() {
    if (!sl || sl.n !== P.n) { if (sl && sl.timer) clearInterval(sl.timer); sl = makeSlide(P.n); }
    if (!ng || ng.idx !== P.ngIdx) ng = { idx: P.ngIdx, grid: new Array(25).fill(0), solved: false };
  }

  function puzzleScreen() {
    alive = true;
    ensureState();
    var node = HBA.el('<div class="scr">' + HBA.topHTML('논리 퍼즐', true) +
      '<div class="pz-head">' +
        '<div class="tabs" role="tablist">' +
          '<button class="tab" type="button" role="tab" data-tab="slide">숫자 슬라이딩</button>' +
          '<button class="tab" type="button" role="tab" data-tab="ng">네모로직</button>' +
        '</div>' +
        '<button class="helpbtn" type="button" data-help aria-label="하는 법 보기">? 하는 법</button>' +
      '</div>' +
      '<div class="pz-body"></div>' +
    '</div>');
    rootNode = node;
    var tabs = node.querySelectorAll('.tab');
    var body = node.querySelector('.pz-body');
    function paintTabs() {
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute('data-tab') === P.tab;
        tabs[i].classList.toggle('on', on);
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    node.addEventListener('click', function (ev) {
      var h = ev.target.closest('[data-help]');
      if (h) { Sfx.tap(); openTut(P.tab); return; }
      var t = ev.target.closest('[data-tab]');
      if (!t) return;
      Sfx.tap();
      P.tab = t.getAttribute('data-tab');
      paintTabs();
      renderBody(body, false);
    });
    paintTabs();
    // 화면에 붙은 뒤(레이아웃 크기를 읽을 수 있을 때) 그리기
    requestAnimationFrame(function () { if (alive && rootNode === node) renderBody(body, false); });
    // 처음 들어오면 "하는 법"을 한 번 자동으로 보여 준다
    if (store.get('tut:puzzle', '') !== '1') {
      store.set('tut:puzzle', '1');
      setTimeout(function () { if (alive && rootNode === node) openTut(P.tab); }, 280);
    }

    var rzT = 0, resized = false;
    var onRz = function () {
      if (!resized) { resized = true; return; }
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (alive && rootNode === node) { renderBody(body, true); } }, 140);
    };
    window.addEventListener('resize', onRz);
    node._cleanup = function () { alive = false; window.removeEventListener('resize', onRz); clearTimeout(rzT); };
    return node;
  }

  /* ── ? 하는 법 튜토리얼 ────────────────────── */
  function tutSlideHTML() {
    var goal = ['1', '2', '3', '4', '5', '6', '7', '8', ''] .map(function (v) {
      return v === '' ? '<span class="tut-cell blank">□</span>' : '<span class="tut-cell">' + v + '</span>';
    }).join('');
    return '<div class="tut-body">' +
      '<div class="tut-goal-wrap"><span class="tut-cap">목표 그림</span><div class="tut-goal">' + goal + '</div></div>' +
      '<ol class="tut-steps">' +
        '<li><b>빈칸 옆에 있는 숫자만</b> 누를 수 있어요. 누르면 그 숫자가 빈칸 쪽으로 쏙 밀려요!</li>' +
        '<li>숫자를 <b>1부터 8까지 차례대로</b> 만들어 보면 완성! 위 목표 그림처럼요.</li>' +
        '<li><b>3×3</b>부터 시작해 보자! 익숙해지면 <b>4×4</b>에 도전!</li>' +
      '</ol>' +
      '<p class="tut-tip">💡 빈칸에서 멀리 떨어진 숫자는 안 움직여요. 빈칸 옆 숫자부터 차근차근!</p>' +
    '</div>';
  }
  function tutCells(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += '<span class="tut-mc ' + (ch === 'F' ? 'on' : (ch === 'X' ? 'x' : '')) + '">' + (ch === 'X' ? '✕' : '') + '</span>';
    }
    return out;
  }
  function tutNgHTML() {
    var ex = [
      { clue: '5', cells: 'FFFFF', text: '한 줄 5칸을 전부 채워요' },
      { clue: '3', cells: 'FFF..', text: '연속된 3칸을 채워요' },
      { clue: '1 1', cells: 'F.F..', text: '사이에 1칸 이상 비우고 1칸씩!' },
      { clue: '0', cells: 'XXXXX', text: '한 칸도 채우지 않아요 (전부 ✕)' }
    ];
    var cards = ex.map(function (e) {
      return '<div class="tut-ex"><div class="tut-ex-row"><span class="tut-clue">' + e.clue + '</span>' +
        '<span class="tut-mrow">' + tutCells(e.cells) + '</span></div>' +
        '<p class="tut-extxt">' + e.text + '</p></div>';
    }).join('');
    return '<div class="tut-body">' +
      '<div class="tut-exs">' + cards + '</div>' +
      '<div class="tut-sec">조작법</div>' +
      '<div class="tut-ops">' +
        '<div><b>1번 탭</b> <span class="tut-dot on"></span> 채우기 (🟦)</div>' +
        '<div><b>2번 탭</b> <span class="tut-dot x">✕</span> 비워두기</div>' +
        '<div><b>3번 탭</b> <span class="tut-dot off"></span> 지우기 (빈칸으로)</div>' +
      '</div>' +
      '<p class="tut-tip">💡 큰 숫자 줄(5, 4, 3+1)부터 채우면 쉬워요! 맞는 칸은 2번 탭해서 ✕ 표시하며 풀어요.</p>' +
    '</div>';
  }
  function openTut(kind) {
    var tab = kind === 'ng' ? 'ng' : 'slide';
    var tabs = '<div class="tut-tabs">' +
      '<button type="button" class="tut-tab' + (tab === 'slide' ? ' on' : '') + '" data-act="tut-slide">숫자 슬라이딩</button>' +
      '<button type="button" class="tut-tab' + (tab === 'ng' ? ' on' : '') + '" data-act="tut-ng">네모로직</button>' +
      '</div>';
    HBA.modal('<div class="tut">' +
      '<h3>🧩 논리 퍼즐 하는 법</h3>' + tabs + (tab === 'ng' ? tutNgHTML() : tutSlideHTML()) +
      '<div class="btns"><button class="btn" type="button" data-act="tut-close">알겠어요!</button></div>' +
      '</div>');
    HBA.modalAction = function (act) {
      if (act === 'tut-close') { HBA.closeModal(); HBA.modalAction = null; }
      else if (act === 'tut-slide') { openTut('slide'); }
      else if (act === 'tut-ng') { openTut('ng'); }
    };
  }
  HBA.openPuzzleTut = openTut;

  function renderBody(body, keepSlideNoModal) {
    if (P.tab === 'slide') renderSlide(body);
    else renderNg(body);
  }

  /* ── 슬라이딩 렌더 ─────────────────────────── */
  function renderSlide(body) {
    var st = sl, n = st.n, N = n * n;
    var rec = store.json('slide:' + n, null) || {};
    var chips = [3, 4].map(function (k) {
      return '<button class="chip' + (k === n ? ' on' : '') + '" type="button" data-n="' + k + '">' + k + '×' + k + ' ' + (k === 3 ? '워밍업' : '마스터') + '</button>';
    }).join('');
    body.innerHTML =
      '<div class="chips">' + chips + '</div>' +
      '<div class="statrow">' +
        '<div class="stat"><small>이동</small><b data-sl="moves">' + st.moves + '</b></div>' +
        '<div class="stat"><small>시간</small><b data-sl="time">' + fmtTime(st.t0 ? (Date.now() - st.t0) / 1000 : 0) + '</b></div>' +
        '<div class="stat"><small>최고 기록</small><b class="hl" data-sl="best">' + (rec.bestMoves ? rec.bestMoves + '수' : '—') + '</b></div>' +
      '</div>' +
      '<div class="board-wrap"><div class="sl-board" data-board><div class="sl-doneglow" hidden></div></div></div>' +
      '<div class="pz-actions"><button class="btn ghost" type="button" data-act="sl-new">새로 섞기</button></div>';

    var wrap = body.querySelector('.board-wrap');
    var board = body.querySelector('.sl-board');
    var glow = body.querySelector('.sl-doneglow');
    var movesEl = body.querySelector('[data-sl="moves"]');
    var timeEl = body.querySelector('[data-sl="time"]');
    var bestEl = body.querySelector('[data-sl="best"]');

    var gap = n === 3 ? 8 : 6;
    var availW = wrap.clientWidth, availH = wrap.clientHeight;
    var size = Math.floor(Math.min(availW || 320, (availH || 320) - 2, 350));
    size = Math.max(220, size);
    var cell = Math.floor((size - gap * (n + 1)) / n);
    var boardSize = n * cell + gap * (n + 1);
    board.style.width = boardSize + 'px';
    board.style.height = boardSize + 'px';

    var els = {};
    for (var v = 1; v < N; v++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sl-tile';
      b.setAttribute('data-v', String(v));
      b.setAttribute('aria-label', '숫자 ' + v + ' 타일');
      b.style.width = cell + 'px'; b.style.height = cell + 'px';
      b.style.fontSize = Math.round(cell * 0.44) + 'px';
      b.textContent = v;
      board.appendChild(b);
      els[v] = b;
    }
    function posOf(v) { return st.tiles.indexOf(v); }
    function place(v) {
      var p = posOf(v), r = Math.floor(p / n), c = p % n;
      var x = gap + c * (cell + gap), y = gap + r * (cell + gap);
      els[v].style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    for (var vv = 1; vv < N; vv++) place(vv);
    if (st.solved) { for (var v2 = 1; v2 < N; v2++) els[v2].classList.add('done'); glow.hidden = false; }

    function refreshStats() {
      movesEl.textContent = st.moves;
      var secs = st.t0 ? (Date.now() - st.t0) / 1000 : 0;
      timeEl.textContent = fmtTime(st.solved && st.finalSecs !== undefined ? st.finalSecs : secs);
    }
    function tickInterval() {
      if (st.timer) clearInterval(st.timer);
      st.timer = setInterval(function () {
        if (!alive || P.tab !== 'slide' || sl !== st) return;
        if (!st.t0 || st.solved) return;
        timeEl.textContent = fmtTime((Date.now() - st.t0) / 1000);
      }, 250);
    }
    if (st.t0 && !st.solved) tickInterval();
    refreshStats();

    function onTileClick(ev) {
      var t = ev.target.closest('.sl-tile');
      if (!t || st.solved) return;
      var v = Number(t.getAttribute('data-v'));
      var p = posOf(v);
      var nb = neighbors(st.blank, n);
      if (nb.indexOf(p) < 0) { return; }
      // 이동
      st.tiles[st.blank] = v; st.tiles[p] = 0; st.blank = p;
      st.moves++;
      if (!st.t0) { st.t0 = Date.now(); tickInterval(); }
      Sfx.flip();
      place(v);
      refreshStats();
      if (isSolved(st.tiles, n)) finishSlide();
    }
    board.addEventListener('click', onTileClick);

    body.querySelector('[data-act="sl-new"]').addEventListener('click', function () {
      Sfx.tap();
      startNewSlide(n);
    });
    body.querySelectorAll('.chip[data-n]').forEach(function (ch) {
      ch.addEventListener('click', function () {
        var nn = Number(ch.getAttribute('data-n'));
        if (nn === P.n) return;
        Sfx.tap();
        P.n = nn;
        if (sl && sl.timer) clearInterval(sl.timer);
        sl = null; ensureState();
        renderSlide(body);
      });
    });

    function finishSlide() {
      st.solved = true;
      st.finalSecs = Math.max(1, Math.round((Date.now() - st.t0) / 1000));
      if (st.timer) clearInterval(st.timer); st.timer = 0;
      for (var v = 1; v < N; v++) els[v].classList.add('done');
      glow.hidden = false;
      refreshStats();
      timeEl.textContent = fmtTime(st.finalSecs);
      Sfx.clear();
      var stars = slideStars(n, st.moves);
      var prevRec = store.json('slide:' + n, null) || {};
      var rec2 = saveSlide(n, stars, st.moves, st.finalSecs);
      var gained = HBA.grantCoins ? HBA.grantCoins('slide', n, !(prevRec.stars > 0)) : 0;
      bestEl.textContent = rec2.bestMoves + '수';
      var newBest = !prevRec.bestMoves || st.moves < prevRec.bestMoves;
      setTimeout(function () {
        if (!alive) return;
        for (var i = 0; i < stars; i++) setTimeout((function (ii) { return function () { Sfx.star(ii); }; })(i), 420 + i * 180);
        HBA.modal('<div class="big-emoji">🧩</div><h3>퍼즐 완성!</h3><p>' + n + '×' + n + ' ' + (n === 3 ? '워밍업' : '마스터') + ' · ' + st.moves + '번 이동</p>' +
          '<div class="stars-big">' + HBA.starsHTML(stars, true) + '</div>' +
          (gained ? HBA.coinBadge(gained) : '') +
          '<p class="statline">시간 <b>' + fmtTime(st.finalSecs) + '</b> · 이동 <b>' + st.moves + '번</b>' + (newBest ? ' · 🏆 신기록!' : '') + '</p>' +
          '<div class="btns"><button class="btn ghost" type="button" data-act="again">한 번 더</button><button class="btn" type="button" data-act="ng">네모로직 도전</button></div>');
        HBA.modalAction = function (act) {
          if (act === 'again') { HBA.closeModal(); HBA.modalAction = null; startNewSlide(n); }
          else if (act === 'ng') { HBA.closeModal(); HBA.modalAction = null; P.tab = 'ng'; ensureState(); renderPuzzleRoot(); }
        };
      }, 640);
    }
  }
  function startNewSlide(n) {
    if (sl && sl.timer) clearInterval(sl.timer);
    P.n = n;
    sl = makeSlide(n);
    if (rootNode) renderPuzzleRoot();
  }
  function renderPuzzleRoot() {
    if (!rootNode) return;
    var tabs = rootNode.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === P.tab;
      tabs[i].classList.toggle('on', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    renderBody(rootNode.querySelector('.pz-body'));
  }

  /* ── 네모로직 렌더 ─────────────────────────── */
  function renderNg(body) {
    ensureState();
    var st = ng, idx = st.idx;
    var info = nonoClues(idx);
    var puzzle = NONO[idx];
    var chips = NONO.map(function (p, i) {
      var cleared = store.num('ng:' + i, 0) > 0;
      return '<button class="chip' + (i === idx ? ' on' : '') + '" type="button" data-ng="' + i + '">' +
        (cleared ? '★ ' : '') + p.name + '</button>';
    }).join('');
    var clearedStars = Math.min(3, store.num('ng:' + idx, 0));

    body.innerHTML =
      '<div class="chips">' + chips + '</div>' +
      '<div class="ng-wrap">' +
        '<div class="cap">칸을 누르면 <b>채우기 → ✕ → 지우기</b> · 완성하면 그림이 빛나!</div>' +
        '<div class="ng-holder"></div>' +
      '</div>' +
      '<div class="pz-actions">' +
        '<button class="btn ghost" type="button" data-act="ng-reset">지우기</button>' +
        '<button class="btn ghost" type="button" data-act="ng-prev">◀ 이전 그림</button>' +
      '</div>';

    var holder = body.querySelector('.ng-holder');
    var wrap = body.querySelector('.ng-wrap');

    // 크기 계산
    var gap = 4, clueW = 46, clueH = 40;
    var availW = wrap.clientWidth || 320;
    var availH = (wrap.clientHeight || 340) - 22;
    var cell = Math.floor(Math.min(54, (availW - clueW - gap * 5) / 5, (availH - clueH - gap * 5) / 5));
    cell = Math.max(34, cell);
    var clueFont = Math.round(cell * 0.32) + 'px';
    var grid = document.createElement('div');
    grid.className = 'ng-grid';
    grid.style.gridTemplateColumns = clueW + 'px repeat(5, ' + cell + 'px)';
    grid.style.gridTemplateRows = clueH + 'px repeat(5, ' + cell + 'px)';
    grid.style.gap = gap + 'px';
    grid.style.setProperty('--pc', puzzle.color);
    if (st.solved) grid.classList.add('solved');

    // 모서리
    var corner = document.createElement('div');
    grid.appendChild(corner);
    // 열 힌트
    for (var c = 0; c < 5; c++) {
      var cc = document.createElement('div');
      cc.className = 'ng-clue colc';
      cc.style.fontSize = clueFont;
      cc.innerHTML = info.cols[c].map(function (v) { return '<span>' + v + '</span>'; }).join('');
      grid.appendChild(cc);
    }
    // 행들
    var cellEls = [];
    for (var r = 0; r < 5; r++) {
      var rc = document.createElement('div');
      rc.className = 'ng-clue';
      rc.style.fontSize = clueFont;
      rc.innerHTML = info.rows[r].map(function (v) { return '<span>' + v + '</span>'; }).join('');
      grid.appendChild(rc);
      for (var c2 = 0; c2 < 5; c2++) {
        var i = r * 5 + c2;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ng-cell';
        b.setAttribute('data-i', String(i));
        b.style.width = cell + 'px'; b.style.height = cell + 'px';
        b.style.fontSize = Math.round(cell * 0.5) + 'px';
        b.setAttribute('aria-label', r + 1 + '행 ' + (c2 + 1) + '열');
        grid.appendChild(b);
        cellEls.push(b);
      }
    }
    holder.appendChild(grid);

    function paintCell(i) {
      var el = cellEls[i], v = st.grid[i];
      el.classList.toggle('on', v === 1);
      el.classList.toggle('x', v === 2);
    }
    for (var i = 0; i < 25; i++) paintCell(i);
    if (st.solved) cellEls.forEach(function (el, k) { el.classList.add('ngc-done'); el.style.animationDelay = ((Math.floor(k / 5) + k % 5) * 30) + 'ms'; });

    function isComplete() {
      for (var k = 0; k < 25; k++) if ((st.grid[k] === 1 ? 1 : 0) !== info.bits[k]) return false;
      return true;
    }
    grid.addEventListener('click', function (ev) {
      var t = ev.target.closest('.ng-cell');
      if (!t || st.solved) return;
      var i = Number(t.getAttribute('data-i'));
      st.grid[i] = (st.grid[i] + 1) % 3;
      Sfx.flip();
      paintCell(i);
      if (isComplete()) {
        solve();
      } else if (st.grid.every(function (v) { return v !== 0; })) {
        HBA.toast('칸이 꽉 찼는데 아직 그림이 안 보여! ✕ 표시를 다시 확인해 봐');
      }
    });

    function solve() {
      st.solved = true;
      grid.classList.add('solved');
      cellEls.forEach(function (el, k) {
        el.classList.add('ngc-done');
        el.style.animationDelay = ((Math.floor(k / 5) + k % 5) * 30) + 'ms';
      });
      Sfx.clear();
      var prev = store.num('ng:' + idx, 0);
      store.set('ng:' + idx, Math.max(prev, 3));
      var gained = HBA.grantCoins ? HBA.grantCoins('nono', idx, prev === 0) : 0;
      setTimeout(function () {
        if (!alive || ng !== st) return;
        for (var s = 0; s < 3; s++) setTimeout((function (ii) { return function () { Sfx.star(ii); }; })(s), 420 + s * 180);
        var nextIdx = (idx + 1) % NONO.length;
        HBA.modal('<div class="big-emoji">🎨</div><h3>그림 완성! ' + puzzle.name + '</h3><p>5×5 네모로직 · ' + puzzle.name + ' 도트 그림</p>' +
          '<div class="stars-big">' + HBA.starsHTML(3, true) + '</div>' +
          (gained ? HBA.coinBadge(gained) : '') +
          '<div class="btns"><button class="btn ghost" type="button" data-act="again">한 번 더</button><button class="btn" type="button" data-act="next">' + NONO[nextIdx].name + ' 도전 →</button></div>');
        HBA.modalAction = function (act) {
          if (act === 'again') { HBA.closeModal(); HBA.modalAction = null; ng = { idx: idx, grid: new Array(25).fill(0), solved: false }; P.ngIdx = idx; renderPuzzleRoot(); }
          else if (act === 'next') { HBA.closeModal(); HBA.modalAction = null; P.ngIdx = nextIdx; ng = { idx: nextIdx, grid: new Array(25).fill(0), solved: false }; renderPuzzleRoot(); }
        };
      }, 920);
    }

    body.querySelector('[data-act="ng-reset"]').addEventListener('click', function () {
      Sfx.tap();
      if (st.solved) return;
      ng = { idx: idx, grid: new Array(25).fill(0), solved: false };
      renderNg(body);
    });
    body.querySelector('[data-act="ng-prev"]').addEventListener('click', function () {
      Sfx.tap();
      var p = (idx + NONO.length - 1) % NONO.length;
      P.ngIdx = p; ng = { idx: p, grid: new Array(25).fill(0), solved: false };
      renderNg(body);
    });
    body.querySelectorAll('.chip[data-ng]').forEach(function (ch) {
      ch.addEventListener('click', function () {
        var i = Number(ch.getAttribute('data-ng'));
        if (i === idx) return;
        Sfx.tap();
        P.ngIdx = i; ng = { idx: i, grid: new Array(25).fill(0), solved: false };
        renderNg(body);
      });
    });
  }

  HBA.register('puzzle', puzzleScreen);
  HBA.PUZZLE = { NONO: NONO, nonoBits: nonoBits, nonoClues: nonoClues, isSolvable: isSolvable, slideStars: slideStars };
  HBA.debug = HBA.debug || {};
  HBA.debug.puzzle = {
    slide: function () { return sl ? { n: sl.n, tiles: sl.tiles.slice(), blank: sl.blank, moves: sl.moves, solved: sl.solved, path: sl.path.slice() } : null; },
    ng: function () { return ng ? { idx: ng.idx, grid: ng.grid.slice(), solved: ng.solved } : null; },
    tab: function () { return P.tab; }
  };
})();
