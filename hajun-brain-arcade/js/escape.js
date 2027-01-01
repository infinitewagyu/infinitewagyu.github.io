/* 하준이 두뇌 오락실 — 🕵️ 방탈출 암호 추리 미션 (5스테이지) */
(function () {
  'use strict';
  var HBA = window.HBA, store = HBA.store, Sfx = HBA.Sfx;

  function sym(cls, ch) { return '<span class="sym ' + cls + '">' + ch + '</span>'; }
  function op(ch) { return '<span class="op">' + ch + '</span>'; }

  var MISSIONS = [
    {
      id: 1, title: '신비한 수의 문', skill: '수열 규칙', answer: '16',
      story: '자정이 지난 두뇌 성. 첫 번째 문에는 숫자가 새겨져 있다. 규칙을 깨달은 자만이 문을 열 수 있다!',
      puzzle: function () {
        var seq = [1, 2, 4, 7, 11];
        var h = '<div class="seq">';
        for (var i = 0; i < seq.length; i++) { h += '<span class="num">' + seq[i] + '</span>' + (i < seq.length - 1 ? '<span class="op">,</span>' : '<span class="op">,</span>'); }
        h += '<span class="num q">?</span></div>';
        return h;
      },
      question: '빈칸에 들어갈 수는 무엇일까?',
      hints: [
        '이웃한 두 수의 차이를 차례로 구해 봐. 2−1=1, 4−2=2, 7−4=3 …',
        '차이가 1, 2, 3, 4씩 점점 커지고 있어! 그럼 11 다음은 5만큼 커져. 11+5=?'
      ],
      frag: '①'
    },
    {
      id: 2, title: '상징의 저울', skill: '기호 방정식', answer: '32',
      story: '도서관 복도에 빛나는 상징 방정식이 떠 있다. 세 상징의 값을 밝혀 마지막 식을 풀어라!',
      puzzle: function () {
        return '<div class="eqs">' +
          '<div class="eq">' + sym('s-mint', '▲') + op('+') + sym('s-mint', '▲') + op('+') + sym('s-mint', '▲') + op('=') + '<span class="val">24</span></div>' +
          '<div class="eq">' + sym('s-mint', '▲') + op('+') + sym('s-gold', '■') + op('=') + '<span class="val">14</span></div>' +
          '<div class="eq">' + sym('s-gold', '■') + op('−') + sym('s-rose', '★') + op('=') + '<span class="val">2</span></div>' +
          '<div class="eq last">' + sym('s-mint', '▲') + op('+') + sym('s-gold', '■') + op('×') + sym('s-rose', '★') + op('=') + '<span class="qsym">?</span></div>' +
        '</div>';
      },
      question: '마지막 식의 답은? (똑같은 상징은 똑같은 수!)',
      hints: [
        '▲ 세 개를 더했더니 24가 됐어. 똑같은 수 세 개를 더했으니 ▲ 하나는 24÷3!',
        '▲=8, ■=6, ★=4야. 마지막 식은 8 + 6 × 4! 곱셈을 먼저 계산하는 거 기억하지?'
      ],
      frag: '②'
    },
    {
      id: 3, title: '알파벳 암호 편지', skill: '암호 해독', answer: '79',
      story: '탑 꼭대기 방에서 낯선 편지가 발견됐다. 알파벳을 왼쪽으로 3칸씩 옮기면 비밀 단어가 보인다!',
      puzzle: function () {
        return '<div class="cipher"><span>V</span><span>X</span><span>S</span><span>H</span><span>U</span></div>' +
          '<p class="cap">← 글자들을 알파벳 왼쪽으로 3칸씩 옮기면 비밀 단어! (A=1, B=2, … Z=26)</p>';
      },
      question: '해독한 단어의 알파벳 순서 숫자를 모두 더하면?',
      hints: [
        'V를 왼쪽으로 3칸 옮기면 S! X→U, S→P, H→E, U→R. 다섯 글자를 다 옮겨 봐.',
        '단어는 SUPER! S=19, U=21, P=16, E=5, R=18을 모두 더해 봐.'
      ],
      frag: '③'
    },
    {
      id: 4, title: '세 친구의 진실', skill: '논리 추리', answer: '835',
      story: '금고 앞에 세 친구가 서 있다. 셋 중 딱 한 명만 거짓말을 했다. 누가 어느 자리에 앉았을까?',
      puzzle: function () {
        return '<div class="stmts">' +
          '<div class="stmt"><i class="av a1">하</i><p><b>하준</b><small>5호</small> "나는 1번 자리가 아니야."</p></div>' +
          '<div class="stmt"><i class="av a2">민</i><p><b>민준</b><small>3호</small> "서연이는 2번 자리에 앉았어."</p></div>' +
          '<div class="stmt"><i class="av a3">서</i><p><b>서연</b><small>8호</small> "하준이는 3번 자리에 앉았어."</p></div>' +
        '</div>' +
        '<p class="cap">★ 셋 중 딱 한 명만 거짓말! 자리는 1번·2번·3번이 하나씩.</p>';
      },
      question: '1·2·3번 자리 순서로 앉은 친구의 번호를 이어 붙이면? (세 자리 수)',
      hints: [
        '한 명씩 "이 친구가 거짓말"이라고 가정하고, 나머지 두 말이 모두 맞아떨어지는지 확인해 봐.',
        '서연이 말이 사실이면 하준이는 3번 자리! 그러면 민준이 말은 거짓이 되고, 나머지도 딱 맞아떨어져.'
      ],
      frag: '④'
    },
    {
      id: 5, title: '최종 금고', skill: '종합 추리', answer: '6295',
      story: '마지막 금고 앞! 지금까지 모은 열쇠 조각 네 개를 미션 순서대로 맞춰야 금고가 열린다.',
      puzzle: function () {
        var log = '';
        for (var i = 1; i <= 4; i++) {
          var a = store.get('esc:ans:' + i, '?');
          log += (i > 1 ? ' · ' : '') + '미션' + i + ' <b>' + a + '</b>';
        }
        return '<div class="frags"><span>9</span><span>5</span><span>6</span><span>2</span></div>' +
          '<p class="cap">열쇠 조각이 섞여 있어! 미션 순서대로 줄 세워 봐.</p>' +
          '<div class="log">내가 찾은 답 — ' + log + '<br>규칙: 각 답의 <b>마지막 숫자</b>를 미션 순서대로!</div>';
      },
      question: '금고의 네 자리 비밀번호는?',
      hints: [
        '조각을 미션 순서로 줄 세워 봐. 미션1의 답 16 → 마지막 숫자는 6!',
        '① 6, ② 2, ③ 9, ④ 5. 네 자리 비밀번호는 6295!'
      ],
      frag: '⑤'
    }
  ];
  function missionById(id) { for (var i = 0; i < MISSIONS.length; i++) if (MISSIONS[i].id === id) return MISSIONS[i]; return MISSIONS[0]; }
  function cleared(id) { return store.num('esc:' + id, 0) > 0; }
  function unlocked(id) { return id === 1 || cleared(id - 1); }
  HBA.ESCAPE = { MISSIONS: MISSIONS };

  /* ── 미션 목록 ──────────────────────────────── */
  function escapeList() {
    var total = 0, i;
    for (i = 1; i <= 5; i++) total += Math.min(3, store.num('esc:' + i, 0));
    var html = '<div class="scr">' + HBA.topHTML('방탈출 추리 미션', true) +
      '<div class="esc-list">' +
        '<p class="esc-intro"><b>🏰 두뇌 성의 비밀</b><br>다섯 관문을 차례로 열면 황금 트로피가 기다려! 각 미션의 답에서 <b>열쇠 조각</b>을 얻어.</p>';
    for (i = 0; i < MISSIONS.length; i++) {
      var m = MISSIONS[i], c = cleared(m.id), un = unlocked(m.id), st = Math.min(3, store.num('esc:' + m.id, 0));
      var cls = (c ? ' clear' : '') + (un ? '' : ' locked');
      var right = c ? '<span class="st-row">' + HBA.starsHTML(st, false) + '</span>' : (un ? '<span>도전 ›</span>' : '<span>🔒</span>');
      html += '<button class="ms-card' + cls + '" type="button" data-m="' + m.id + '"' + (un ? '' : ' aria-disabled="true"') + '>' +
        '<span class="ms-no">' + (c ? '✓' : m.id) + '</span>' +
        '<span class="ms-meta"><b>' + m.title + '</b><i>' + m.skill + '</i></span>' +
        '<span class="ms-right">' + right + '</span>' +
      '</button>';
    }
    html += '</div>' +
      '<p class="sp-lead" style="justify-content:center;margin-top:6px">모은 별 ⭐ <b>' + total + '</b>/15</p>' +
    '</div>';
    var node = HBA.el(html);
    node.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-m]');
      if (!t) return;
      var id = Number(t.getAttribute('data-m'));
      if (!unlocked(id)) { Sfx.wrong(); HBA.toast('앞 미션을 먼저 클리어하면 열려! 🔒'); return; }
      Sfx.unlock(); Sfx.tap();
      HBA.go('escape-play', { id: id });
    });
    return node;
  }
  HBA.register('escape', escapeList);

  /* ── 미션 플레이 ────────────────────────────── */
  function escapePlay(params) {
    var m = missionById(params.id);
    var len = m.answer.length;
    var st = { typed: [], hints: 0, wrong: 0, done: false };

    var html = '<div class="scr">' + HBA.topHTML('방탈출 추리 미션', true) +
      '<div class="esc">' +
        '<div class="esc-head">' +
          '<span class="mno">MISSION ' + m.id + ' / 5</span>' +
          '<span class="mtitle">' + m.title + '</span>' +
        '</div>' +
        '<p class="story">' + m.story + '</p>' +
        '<div class="puzzle">' + m.puzzle() + '<p class="qtext">' + m.question + '</p></div>' +
        '<div class="ansrow" data-ans>' +
          '<span class="lbl">정답</span>' +
          (function () { var b = ''; for (var i = 0; i < len; i++) b += '<span class="abox" data-box="' + i + '"></span>'; return b; })() +
        '</div>' +
        '<div class="keys" data-keys>' +
          '<button class="key" type="button" data-k="1">1</button><button class="key" type="button" data-k="2">2</button><button class="key" type="button" data-k="3">3</button>' +
          '<button class="key" type="button" data-k="4">4</button><button class="key" type="button" data-k="5">5</button><button class="key" type="button" data-k="6">6</button>' +
          '<button class="key" type="button" data-k="7">7</button><button class="key" type="button" data-k="8">8</button><button class="key" type="button" data-k="9">9</button>' +
          '<button class="key fn" type="button" data-k="del" aria-label="지우기">⌫</button><button class="key" type="button" data-k="0">0</button><button class="key ok" type="button" data-k="ok">확인</button>' +
        '</div>' +
        '<div class="hintrow">' +
          '<button class="hbtn" type="button" data-hint>💡 힌트 1</button>' +
          '<span class="htext" data-htext></span>' +
        '</div>' +
      '</div>' +
    '</div>';
    var node = HBA.el(html);
    var ansRow = node.querySelector('[data-ans]');
    var boxes = node.querySelectorAll('.abox');
    var keys = node.querySelector('[data-keys]');
    var hintBtn = node.querySelector('[data-hint]');
    var hintText = node.querySelector('[data-htext]');

    function paint() {
      for (var i = 0; i < len; i++) {
        var ch = st.typed[i];
        boxes[i].textContent = ch || '';
        boxes[i].classList.toggle('fill', !!ch);
      }
    }
    function shake() {
      ansRow.classList.remove('shake'); void ansRow.offsetWidth; ansRow.classList.add('shake');
    }
    keys.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-k]');
      if (!t || st.done) return;
      var k = t.getAttribute('data-k');
      if (k === 'del') {
        if (!st.typed.length) return;
        st.typed.pop(); Sfx.tap(); paint(); return;
      }
      if (k === 'ok') { submit(); return; }
      if (st.typed.length >= len) { Sfx.tap(); return; }
      Sfx.tap();
      st.typed.push(k);
      paint();
    });
    hintBtn.addEventListener('click', function () {
      if (st.done || st.hints >= 2) return;
      var idx = st.hints;
      st.hints++;
      Sfx.hint();
      hintText.textContent = '힌트 ' + (idx + 1) + ' · ' + m.hints[idx];
      if (st.hints >= 2) {
        hintBtn.disabled = true; hintBtn.textContent = '💡 힌트 끝';
      } else {
        hintBtn.textContent = '💡 힌트 2';
      }
    });

    function submit() {
      if (st.typed.length < len) {
        Sfx.wrong(); shake();
        HBA.toast('정답은 ' + len + '자리 숫자야! 칸을 모두 채워 봐');
        return;
      }
      var val = st.typed.join('');
      if (val === m.answer) {
        succeed();
      } else {
        st.wrong++;
        Sfx.wrong(); shake();
        HBA.toast(['아직 아니야! 다시 생각해 봐 🤔', '흠, 조금만 더! 힌트를 봐도 좋아 💡', '거의 다 왔어! 하나씩 다시 확인해 봐 🔍'][Math.min(st.wrong - 1, 2)]);
      }
    }

    function succeed() {
      st.done = true;
      Sfx.clear();
      var stars = 3 - (st.hints > 0 ? 1 : 0) - (st.wrong >= 2 ? 1 : 0);
      stars = Math.max(1, stars);
      var prev = store.num('esc:' + m.id, 0);
      var best = Math.max(prev, stars);
      store.set('esc:' + m.id, best);
      store.set('esc:ans:' + m.id, m.answer);
      var gained = HBA.grantCoins ? HBA.grantCoins('escape', m.id, prev === 0) : 0;
      var lastDigit = m.answer.charAt(m.answer.length - 1);
      var isLast = m.id === MISSIONS.length;
      setTimeout(function () {
        for (var i = 0; i < stars; i++) setTimeout((function (ii) { return function () { Sfx.star(ii); }; })(i), 420 + i * 180);
        if (!isLast) {
          var nextM = missionById(m.id + 1);
          HBA.modal('<div class="big-emoji">🔓</div><h3>MISSION CLEAR!</h3><p>' + m.id + ' · ' + m.title + '</p>' +
            '<div class="stars-big">' + HBA.starsHTML(stars, true) + '</div>' +
            (gained ? HBA.coinBadge(gained) : '') +
            '<div class="frag">🔑 열쇠 조각 ' + m.frag + ' = <b>' + lastDigit + '</b></div>' +
            '<p class="statline">이 조각은 최종 금고에서 쓰여! 잘 기억해 둬.</p>' +
            '<div class="btns"><button class="btn ghost" type="button" data-act="list">목록</button><button class="btn" type="button" data-act="next">다음 미션 →</button></div>');
          HBA.modalAction = function (act) {
            if (act === 'next') { HBA.closeModal(); HBA.modalAction = null; HBA.go('escape-play', { id: nextM.id }, { replace: true }); }
            else if (act === 'list') { HBA.closeModal(); HBA.modalAction = null; HBA.back(); }
          };
        } else {
          var total = 0;
          for (var k = 1; k <= 5; k++) total += Math.min(3, store.num('esc:' + k, 0));
          HBA.modal('<div class="big-emoji">🏆</div><h3>금고가 열렸다!</h3><p>두뇌 성의 황금 트로피를 차지했어, 하준!</p>' +
            '<div class="stars-big">' + HBA.starsHTML(stars, true) + '</div>' +
            (gained ? HBA.coinBadge(gained) : '') +
            '<p class="statline">최종 비밀번호 <b>' + m.answer + '</b></p>' +
            '<div class="btns"><button class="btn ghost" type="button" data-act="list">미션 목록</button><button class="btn gold" type="button" data-act="home">홈으로</button></div>');
          HBA.modalAction = function (act) {
            if (act === 'list') { HBA.closeModal(); HBA.modalAction = null; HBA.back(); }
            else if (act === 'home') { HBA.closeModal(); HBA.modalAction = null; HBA.home(); }
          };
        }
      }, 420);
    }
    paint();

    HBA.debug = HBA.debug || {};
    HBA.debug.escape = {
      id: m.id, answer: m.answer, state: st,
      type: function (str) {
        for (var i = 0; i < str.length; i++) {
          var b = keys.querySelector('[data-k="' + str.charAt(i) + '"]');
          if (b) b.click();
        }
      },
      submit: function () { var b = keys.querySelector('[data-k="ok"]'); if (b) b.click(); }
    };
    return node;
  }
  HBA.register('escape-play', escapePlay);
})();
