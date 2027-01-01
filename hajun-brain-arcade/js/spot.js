/* 하준이 두뇌 오락실 — 🔍 틀린그림찾기 (Canvas2D 레이어드 일러스트 4스테이지) */
(function () {
  'use strict';
  var HBA = window.HBA, store = HBA.store, Sfx = HBA.Sfx;
  var W = 320, H = 240;

  /* ── 그리기 도우미 ────────────────────────── */
  function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function ell(c, x, y, rx, ry, rot, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function rpath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function rrect(c, x, y, w, h, r, fill, stroke, lw) {
    rpath(c, x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
  }
  function line(c, x1, y1, x2, y2, w, col, cap) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap || 'round'; c.stroke(); c.lineCap = 'butt';
  }
  function poly(c, pts, fill, stroke, lw) {
    c.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) c.lineTo(pts[i][0], pts[i][1]); else c.moveTo(pts[i][0], pts[i][1]); }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineJoin = 'round'; c.stroke(); }
  }
  function starPath(c, cx, cy, R, pts, inner, rot) {
    pts = pts || 5; inner = inner || 0.45; rot = rot === undefined ? -Math.PI / 2 : rot;
    c.beginPath();
    for (var i = 0; i < pts * 2; i++) {
      var rr = i % 2 ? R * inner : R;
      var a = rot + i * Math.PI / pts;
      var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }
  function vgrad(c, y0, y1, stops) {
    var g = c.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  function cloud(c, x, y, s, alpha) {
    c.save(); c.globalAlpha = alpha === undefined ? 0.92 : alpha; c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x, y, 10 * s, 0, Math.PI * 2);
    c.arc(x + 12 * s, y - 5 * s, 12 * s, 0, Math.PI * 2);
    c.arc(x + 26 * s, y - 1 * s, 10 * s, 0, Math.PI * 2);
    c.arc(x + 38 * s, y + 3 * s, 7 * s, 0, Math.PI * 2);
    c.fill();
    rrect(c, x - 2 * s, y + 1 * s, 44 * s, 10 * s, 5 * s, '#ffffff');
    c.restore();
  }

  /* ════════════════════════════════════════════
     STAGE 1 · 괌 에메랄드 해변
     차이: 0 태양 선글라스 · 1 야자 열매 · 2 파라솔 색 · 3 튜브 · 4 서핑보드
     ════════════════════════════════════════════ */
  function drawBeach(c, d) {
    var i;
    // 하늘
    c.fillStyle = vgrad(c, 0, 122, [[0, '#63ccff'], [0.55, '#a6e8ff'], [1, '#fff3d2']]);
    c.fillRect(0, 0, W, 124);
    // 구름
    cloud(c, 34, 34, 0.95, 0.95);
    cloud(c, 142, 24, 0.72, 0.85);
    cloud(c, 292, 74, 0.55, 0.8);
    // 해
    var gl = c.createRadialGradient(270, 36, 8, 270, 36, 52);
    gl.addColorStop(0, 'rgba(255,232,120,.75)'); gl.addColorStop(1, 'rgba(255,232,120,0)');
    c.fillStyle = gl; c.fillRect(210, 0, 120, 96);
    c.fillStyle = '#ffcf3d';
    for (i = 0; i < 12; i++) {
      var a = i * Math.PI / 6 + 0.13;
      var r1 = 20, r2 = i % 2 ? 27 : 31, hw = 0.12;
      poly(c, [[270 + Math.cos(a - hw) * r1, 36 + Math.sin(a - hw) * r1], [270 + Math.cos(a) * r2, 36 + Math.sin(a) * r2], [270 + Math.cos(a + hw) * r1, 36 + Math.sin(a + hw) * r1]], '#ffcf3d');
    }
    circ(c, 270, 36, 16.5, '#ffd93b');
    circ(c, 266, 31, 9, 'rgba(255,242,170,.6)');
    if (d.has(0)) {
      // 선글라스
      rrect(c, 259, 32, 10.5, 7, 3, '#1c2a5c');
      rrect(c, 271.5, 32, 10.5, 7, 3, '#1c2a5c');
      line(c, 269, 34, 272, 34, 2, '#1c2a5c');
      line(c, 256, 33.5, 259.5, 34.5, 2, '#1c2a5c');
      line(c, 282, 33.5, 285, 34, 2, '#1c2a5c');
      line(c, 262, 35, 265, 34, 1.6, 'rgba(255,255,255,.7)');
      line(c, 274.5, 35, 277.5, 34, 1.6, 'rgba(255,255,255,.7)');
    } else {
      circ(c, 265, 36, 1.9, '#8a5a10'); circ(c, 275, 36, 1.9, '#8a5a10');
      c.beginPath(); c.arc(270, 40.5, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = '#8a5a10'; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    }
    // 바다
    c.fillStyle = vgrad(c, 110, 236, [[0, '#45e0d2'], [0.35, '#1bb2e2'], [1, '#0c78c4']]);
    c.fillRect(0, 110, W, H - 110);
    line(c, 0, 111.5, W, 111.5, 2, 'rgba(255,255,255,.55)');
    // 작은 요트
    poly(c, [[198, 84], [198, 108], [212, 108]], '#ffffff');
    poly(c, [[195, 88], [195, 108], [184, 108]], 'rgba(255,255,255,.85)');
    rrect(c, 182, 108, 32, 5, 2.5, '#ff7f9a');
    // 물결
    var wv = [[24, 124, 16], [70, 132, 12], [120, 120, 14], [176, 128, 10], [268, 122, 14], [300, 146, 10], [60, 152, 12], [140, 160, 10], [300, 168, 8]];
    for (i = 0; i < wv.length; i++) {
      c.beginPath(); c.moveTo(wv[i][0] - wv[i][2], wv[i][1]);
      c.quadraticCurveTo(wv[i][0], wv[i][1] - 4, wv[i][0] + wv[i][2], wv[i][1]);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    }
    // 모래사장
    c.beginPath(); c.moveTo(0, 180); c.bezierCurveTo(60, 168, 110, 186, 170, 174); c.bezierCurveTo(220, 165, 270, 173, 320, 162);
    c.lineTo(320, 240); c.lineTo(0, 240); c.closePath();
    c.fillStyle = vgrad(c, 166, 240, [[0, '#ffefbe'], [1, '#f3c778']]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.6; c.stroke();
    // 물고기 두 마리
    drawFish(c, 166, 146, 1, '#ff9a3c', 1);
    drawFish(c, 198, 158, 0.78, '#ffe066', -1);
    // 튜브
    if (!d.has(3)) {
      circ(c, 230, 136, 15, '#ff7fb0');
      c.beginPath(); c.arc(230, 136, 10.6, 0, Math.PI * 2); c.setLineDash([6, 6]); c.strokeStyle = '#ffffff'; c.lineWidth = 3.2; c.stroke(); c.setLineDash([]);
      circ(c, 230, 136, 6.2, '#1aa9dc');
      c.beginPath(); c.arc(230, 136, 12.5, Math.PI * 1.05, Math.PI * 1.55); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    }
    // 야자수
    c.beginPath(); c.moveTo(16, 204); c.bezierCurveTo(28, 172, 33, 130, 44, 100); c.lineTo(56, 102); c.bezierCurveTo(46, 132, 44, 174, 32, 204); c.closePath();
    c.fillStyle = '#8a5a2e'; c.fill();
    c.strokeStyle = '#6b4220'; c.lineWidth = 1.7; c.lineCap = 'round';
    for (i = 0; i < 7; i++) {
      var ry = 196 - i * 14;
      var rcx = 24 + (204 - ry) * 0.25, rhw = 8 - (204 - ry) * 0.02;
      c.beginPath(); c.moveTo(rcx - rhw + 1.6, ry - 1.6); c.quadraticCurveTo(rcx, ry + 1, rcx + rhw - 1.6, ry - 1.6); c.stroke();
    }
    c.lineCap = 'butt';
    var lv = [[-3.02, 35, 9, '#22945a'], [-2.5, 37, 10, '#34b873'], [-2.0, 33, 9, '#1f8f58'], [-1.5, 30, 8, '#34b873'], [-0.98, 34, 10, '#22945a'], [-0.48, 37, 10, '#34b873'], [0.12, 35, 9, '#1f8f58']];
    for (i = 0; i < lv.length; i++) palmLeaf(c, 50, 98, lv[i][0], lv[i][1], lv[i][2], lv[i][3]);
    // 열매
    circ(c, 44, 107, 6.2, '#7a4a24'); circ(c, 42, 104.8, 2.2, '#b07840');
    if (!d.has(1)) { circ(c, 57, 109, 6.2, '#7a4a24'); circ(c, 55, 106.8, 2.2, '#b07840'); }
    // 비치 타월
    c.save(); c.translate(104, 200); c.rotate(-0.07);
    rrect(c, -30, -8, 60, 16, 5, '#fff7ea');
    for (i = 0; i < 5; i++) rrect(c, -28 + i * 12.5, -8, 5.5, 16, 2, '#35e3c2');
    c.restore();
    // 파라솔
    var A = d.has(2) ? '#3d7bff' : '#ff5f6b', B = '#fff7ea';
    line(c, 130, 192, 130, 106, 3.6, '#b07a3a');
    for (i = 0; i < 6; i++) {
      var a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6;
      c.beginPath(); c.moveTo(130, 106); c.arc(130, 106, 44, a0, a1); c.closePath();
      c.fillStyle = i % 2 ? B : A; c.fill();
    }
    for (i = 0; i < 6; i++) {
      var sx = 86 + 7.33 + i * 14.66;
      c.beginPath(); c.arc(sx, 106, 7.33, 0, Math.PI); c.closePath();
      c.fillStyle = i % 2 ? B : A; c.fill();
    }
    c.beginPath(); c.arc(130, 106, 44, Math.PI, 0); c.strokeStyle = 'rgba(60,20,30,.25)'; c.lineWidth = 1.6; c.stroke();
    circ(c, 130, 60, 4.2, '#ffcc3d');
    // 서핑보드
    if (!d.has(4)) {
      c.save(); c.translate(256, 186); c.rotate(0.22);
      ell(c, 0, -4, 11, 31, 0, '#ff5f78');
      rrect(c, -1.8, -32, 3.6, 56, 1.8, '#fff7ea');
      c.beginPath(); c.ellipse(0, -4, 11, 31, 0, Math.PI * 0.75, Math.PI * 1.15); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
      c.restore();
      ell(c, 252, 212, 14, 4.5, 0, 'rgba(214,164,86,.7)');
    }
    // 별사탕
    starPath(c, 18, 224, 9, 5, 0.48, -Math.PI / 2 + 0.2); c.fillStyle = '#ff9a5c'; c.fill();
    circ(c, 18, 224, 2.2, '#ffd7a8');
    // 게
    drawCrab(c, 290, 214);
    // 비치볼
    (function () {
      var bx = 196, by = 226, br = 11;
      circ(c, bx, by, br, '#fff7ea');
      c.save(); c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#35e3c2'; c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, br, -0.4, 0.45); c.closePath(); c.fill();
      c.fillStyle = '#ff5f6b'; c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, br, 0.75, 1.5); c.closePath(); c.fill();
      c.fillStyle = '#ffcc3d'; c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, br, 1.9, 2.7); c.closePath(); c.fill();
      c.restore();
      circ(c, bx, by, 2.4, '#fff7ea');
    })();
    // 조개
    ell(c, 62, 224, 6, 3.5, 0, '#ffe3d0'); ell(c, 300, 230, 5, 3, 0, '#ffe3d0');
  }
  function drawFish(c, x, y, s, col, dir) {
    c.save(); c.translate(x, y); c.scale(dir * s, s);
    poly(c, [[-8, 0], [-16, -5.5], [-16, 5.5]], col);
    ell(c, 0, 0, 9.5, 5.8, 0, col);
    ell(c, -1, -1.4, 6, 2, 0, 'rgba(255,255,255,.28)');
    circ(c, 4.5, -1.4, 1.5, '#ffffff'); circ(c, 4.9, -1.4, 0.8, '#152050');
    c.restore();
  }
  function drawCrab(c, x, y) {
    line(c, x - 11, y + 3, x - 18, y + 7, 1.8, '#e0492e'); line(c, x - 9, y + 5, x - 15, y + 11, 1.8, '#e0492e');
    line(c, x + 11, y + 3, x + 18, y + 7, 1.8, '#e0492e'); line(c, x + 9, y + 5, x + 15, y + 11, 1.8, '#e0492e');
    ell(c, x, y, 12, 8, 0, '#ff6a4a'); ell(c, x, y + 2, 9, 4, 0, '#ff8f6e');
    line(c, x - 5, y - 5, x - 7, y - 11, 1.6, '#e0492e'); line(c, x + 5, y - 5, x + 7, y - 11, 1.6, '#e0492e');
    circ(c, x - 7, y - 12, 2.4, '#ffffff'); circ(c, x + 7, y - 12, 2.4, '#ffffff');
    circ(c, x - 7, y - 12, 1.1, '#152050'); circ(c, x + 7, y - 12, 1.1, '#152050');
    circ(c, x - 15, y - 1, 4.2, '#ff6a4a'); circ(c, x + 15, y - 1, 4.2, '#ff6a4a');
    circ(c, x - 15, y - 2.5, 1.6, '#ffb39e'); circ(c, x + 15, y - 2.5, 1.6, '#ffb39e');
  }
  function palmLeaf(c, x0, y0, ang, len, wid, col) {
    c.save(); c.translate(x0, y0); c.rotate(ang);
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.45, -wid, len, 1);
    c.quadraticCurveTo(len * 0.55, wid * 0.62, 0, 3.5);
    c.closePath(); c.fillStyle = col; c.fill();
    c.beginPath(); c.moveTo(0, 1.5); c.quadraticCurveTo(len * 0.5, wid * 0.06, len - 1, 0.6);
    c.strokeStyle = 'rgba(0,50,20,.35)'; c.lineWidth = 1.1; c.stroke();
    c.restore();
  }

  /* ════════════════════════════════════════════
     STAGE 2 · 수영 경기장
     차이: 0 시계 바늘 · 1 점수판 · 2 트로피 · 3 수모 색 · 4 깃발 하나
     ════════════════════════════════════════════ */
  function drawPool(c, d) {
    var i;
    // 벽
    c.fillStyle = vgrad(c, 0, 92, [[0, '#f6faff'], [1, '#d6e8ff']]);
    c.fillRect(0, 0, W, 94);
    // 벽 타일 줄눈
    c.strokeStyle = 'rgba(90,130,200,.18)'; c.lineWidth = 1;
    for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 16 + i * 16); c.lineTo(W, 16 + i * 16); c.stroke(); }
    for (i = 0; i < 11; i++) { c.beginPath(); c.moveTo(10 + i * 30, 0); c.lineTo(10 + i * 30, 88); c.stroke(); }
    // 시계
    (function () {
      var cx = 42, cy = 42;
      circ(c, cx, cy, 23, '#17309c'); circ(c, cx, cy, 18.5, '#fffaf0');
      for (var k = 0; k < 12; k++) {
        var a = k * Math.PI / 6, r0 = k % 3 === 0 ? 13 : 14.6;
        line(c, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * 16.3, cy + Math.sin(a) * 16.3, k % 3 === 0 ? 1.8 : 1.1, '#17309c');
      }
      var ha = d.has(0) ? Math.PI : 0; // 원본: 3시(오른쪽) / 다른 그림: 9시(왼쪽)
      line(c, cx, cy, cx + Math.cos(ha) * 9, cy + Math.sin(ha) * 9, 3, '#17309c');
      line(c, cx, cy, cx, cy - 13, 2.4, '#ff5f6b');
      circ(c, cx, cy, 2.6, '#ffcc3d');
    })();
    // 점수판
    (function () {
      var x = 108, y = 12, w = 104, h = 46;
      rrect(c, x, y, w, h, 9, '#0c1660', '#3d6bff', 2.2);
      rrect(c, x + 4, y + 4, w - 8, h - 8, 6, 'rgba(53,227,194,.08)');
      c.fillStyle = '#4df0d0'; c.font = '800 29px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(d.has(1) ? '03' : '05', 160, 37);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '700 8px Arial, sans-serif';
      c.fillText('SCORE', 160, 20);
      circ(c, x + 12, y + 12, 2.4, '#ff5f6b'); circ(c, x + w - 12, y + 12, 2.4, '#ffcc3d');
    })();
    // 트로피 선반
    rrect(c, 250, 54, 60, 7, 3, '#9a6a3c');
    if (!d.has(2)) {
      // 손잡이
      c.strokeStyle = '#e8a400'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(268, 35, 6, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
      c.beginPath(); c.arc(292, 35, 6, Math.PI * 1.5, Math.PI * 0.5); c.stroke();
      // 컵
      var tg = vgrad(c, 24, 52, [[0, '#ffe680'], [0.55, '#ffc22e'], [1, '#e08c00']]);
      c.beginPath(); c.moveTo(267, 25); c.lineTo(293, 25); c.lineTo(288, 41); c.quadraticCurveTo(280, 49, 272, 41); c.closePath(); c.fillStyle = tg; c.fill();
      rrect(c, 277, 42, 6, 7, 1, '#e8a400');
      rrect(c, 269, 48, 22, 6, 2.5, '#c98a12');
      starPath(c, 280, 32, 5, 5, 0.46); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
      line(c, 271, 27, 272.5, 34, 2, 'rgba(255,255,255,.55)');
    }
    // 수영장 물
    c.fillStyle = vgrad(c, 92, 240, [[0, '#5fdcf8'], [0.45, '#22a0ea'], [1, '#0e70c4']]);
    c.fillRect(0, 92, W, H - 92);
    // 먼 쪽 가장자리 타일
    rrect(c, -2, 88, W + 4, 10, 3, '#bfe2ff');
    c.strokeStyle = 'rgba(90,130,200,.35)'; c.lineWidth = 1;
    for (i = 0; i < 16; i++) { c.beginPath(); c.moveTo(10 + i * 20, 88); c.lineTo(10 + i * 20, 98); c.stroke(); }
    // 물결 하이라이트
    var ca = [[30, 112, 14], [110, 136, 16], [250, 118, 12], [300, 152, 14], [40, 146, 12], [170, 172, 14], [270, 186, 16], [110, 214, 14], [196, 208, 12], [40, 204, 10], [300, 214, 10]];
    for (i = 0; i < ca.length; i++) {
      c.beginPath(); c.ellipse(ca[i][0], ca[i][1], ca[i][2], 3, 0, Math.PI * 0.1, Math.PI * 0.9);
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.8; c.stroke();
    }
    // 레인 로프 3줄
    drawRope(c, 124, '#ff5f6b');
    drawRope(c, 160, '#3d7bff');
    drawRope(c, 196, '#ffbe2e');
    // 출발대
    drawBlock(c, 64, '1'); drawBlock(c, 160, '2'); drawBlock(c, 256, '3');
    // 수영하는 친구들
    drawSwimmer(c, 270, 110, '#3d7bff', 0.8);
    drawSwimmer(c, 200, 142, d.has(3) ? '#ffd93b' : '#ff5a5a', 1);
    drawSwimmer(c, 86, 178, '#35e3c2', 1);
    // 앞쪽 깃발
    var n = 11, x0 = 20, step = 28;
    c.beginPath(); c.moveTo(0, 206); c.quadraticCurveTo(160, 234, 320, 206); c.strokeStyle = '#fff7ea'; c.lineWidth = 2; c.stroke();
    var cols = ['#ffcc3d', '#35e3c2', '#ff8098', '#8fb2ff'];
    for (i = 0; i < n; i++) {
      if (d.has(4) && i === 3) continue;
      var fx = x0 + i * step, t = fx / W;
      var fy = (1 - t) * (1 - t) * 206 + 2 * t * (1 - t) * 234 + t * t * 206;
      poly(c, [[fx - 9, fy], [fx + 9, fy], [fx, fy + 17]], cols[i % cols.length]);
      c.strokeStyle = 'rgba(4,14,70,.35)'; c.lineWidth = 1.2; c.lineJoin = 'round'; c.stroke();
    }
  }
  function drawRope(c, y, col) {
    line(c, 0, y, W, y, 1.6, 'rgba(255,255,255,.55)');
    for (var x = 8, k = 0; x < W; x += 16, k++) {
      var col2 = k % 2 ? col : '#ffffff';
      ell(c, x, y, 5.2, 4.4, 0, col2);
      ell(c, x - 1.4, y - 1.4, 1.8, 1.1, -0.4, 'rgba(255,255,255,.5)');
      ell(c, x, y, 5.2, 4.4, 0, 'rgba(0,0,0,0)');
    }
  }
  function drawBlock(c, x, num) {
    poly(c, [[x - 20, 66], [x + 12, 66], [x + 16, 72], [x - 24, 72]], '#ff5f6b');
    rrect(c, x - 20, 72, 40, 8, 2, '#ff8098');
    rrect(c, x - 15, 78, 30, 20, 4, '#f4f8ff', '#b9cdee', 1.5);
    rrect(c, x - 15, 88, 30, 10, 3, 'rgba(120,150,210,.22)');
    c.fillStyle = '#17309c'; c.font = '800 12px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(num, x, 87);
  }
  function drawSwimmer(c, x, y, cap, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // 물보라
    c.beginPath(); c.arc(20, 2, 15, Math.PI * 0.95, Math.PI * 1.55); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    // 어깨/물 위 몸
    ell(c, 6, 13, 17, 7, -0.12, '#ffcfa0');
    // 팔
    c.beginPath(); c.moveTo(10, 10); c.quadraticCurveTo(24, 4, 32, 10); c.strokeStyle = '#ffcfa0'; c.lineWidth = 5.2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    circ(c, 34, 10, 3.6, '#ffd9b0');
    // 머리
    circ(c, 0, 0, 8.2, '#ffcfa0');
    // 수모
    c.beginPath(); c.arc(0, -0.5, 8.6, Math.PI * 1.03, Math.PI * 1.97); c.closePath(); c.fillStyle = cap; c.fill();
    ell(c, -2, -5.5, 4.2, 1.8, -0.3, 'rgba(255,255,255,.45)');
    // 고글
    rrect(c, -7.5, -1.6, 15, 3.6, 1.8, 'rgba(20,36,96,.82)');
    rrect(c, 0.6, -1.1, 5.6, 2.4, 1.2, 'rgba(120,220,255,.85)');
    c.restore();
  }

  /* ════════════════════════════════════════════
     STAGE 3 · 우주 탐험 기지
     차이: 0 행성 고리 · 1 큰 별 · 2 로켓 창문 · 3 로봇 안테나 · 4 달 깃발
     ════════════════════════════════════════════ */
  var STARS = [[14, 18, 1.2, 0.9], [30, 96, 1, 0.7], [96, 12, 1.4, 0.8], [108, 54, 0.9, 0.6], [132, 78, 1.1, 0.75], [160, 50, 0.9, 0.6], [210, 12, 1.2, 0.85], [230, 70, 1, 0.7], [252, 44, 0.9, 0.6], [300, 12, 1.1, 0.8], [312, 60, 1.3, 0.85], [306, 96, 0.9, 0.6], [140, 104, 1.1, 0.65], [52, 118, 1, 0.6], [22, 150, 1.2, 0.75], [170, 102, 0.8, 0.55], [236, 108, 1, 0.6], [296, 132, 1.1, 0.7], [120, 64, 0.8, 0.5], [88, 78, 1.1, 0.65], [262, 92, 0.8, 0.5], [38, 70, 0.8, 0.55], [200, 118, 0.8, 0.5], [316, 100, 0.8, 0.5]];
  function drawSpace(c, d) {
    var i;
    c.fillStyle = vgrad(c, 0, 240, [[0, '#130c44'], [0.5, '#281678'], [1, '#42249c']]);
    c.fillRect(0, 0, W, H);
    var ng = c.createRadialGradient(250, 186, 10, 250, 186, 130);
    ng.addColorStop(0, 'rgba(53,227,194,.20)'); ng.addColorStop(1, 'rgba(53,227,194,0)');
    c.fillStyle = ng; c.fillRect(110, 50, 220, 190);
    var ng2 = c.createRadialGradient(40, 150, 10, 40, 150, 120);
    ng2.addColorStop(0, 'rgba(255,110,190,.16)'); ng2.addColorStop(1, 'rgba(255,110,190,0)');
    c.fillStyle = ng2; c.fillRect(0, 20, 180, 220);
    for (i = 0; i < STARS.length; i++) {
      c.globalAlpha = STARS[i][3];
      circ(c, STARS[i][0], STARS[i][1], STARS[i][2], '#ffffff');
    }
    c.globalAlpha = 1;
    // 별자리
    var cp = [[118, 16], [140, 28], [164, 12], [188, 26]];
    c.beginPath(); for (i = 0; i < cp.length; i++) { if (i) c.lineTo(cp[i][0], cp[i][1]); else c.moveTo(cp[i][0], cp[i][1]); }
    c.strokeStyle = 'rgba(160,200,255,.6)'; c.lineWidth = 1.1; c.stroke();
    for (i = 0; i < cp.length; i++) circ(c, cp[i][0], cp[i][1], 2, '#cfe4ff');
    // 행성 + 고리
    c.save(); c.translate(54, 50); c.rotate(-0.3);
    if (!d.has(0)) { c.beginPath(); c.ellipse(0, 0, 42, 11, 0, 0, Math.PI * 2); c.strokeStyle = '#ffd15c'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.ellipse(0, 0, 42, 11, 0, 0, Math.PI * 2); c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
    var pg = c.createRadialGradient(47, 42, 3, 54, 50, 25);
    pg.addColorStop(0, '#b8f6ff'); pg.addColorStop(0.5, '#5c8dff'); pg.addColorStop(1, '#5a36cf');
    c.beginPath(); c.arc(54, 50, 24, 0, Math.PI * 2); c.fillStyle = pg; c.fill();
    c.save(); c.beginPath(); c.arc(54, 50, 24, 0, Math.PI * 2); c.clip();
    ell(c, 54, 40, 28, 6, -0.2, 'rgba(255,255,255,.16)');
    ell(c, 54, 54, 30, 5, -0.2, 'rgba(40,16,150,.28)');
    ell(c, 54, 66, 26, 5, -0.2, 'rgba(255,255,255,.12)');
    c.restore();
    if (!d.has(0)) {
      c.save(); c.translate(54, 50); c.rotate(-0.3);
      c.beginPath(); c.ellipse(0, 0, 42, 11, 0, 0, Math.PI); c.strokeStyle = '#ffd15c'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.ellipse(0, 0, 42, 11, 0, 0, Math.PI); c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 1.6; c.stroke();
      c.restore();
    }
    // 큰 별
    if (!d.has(1)) {
      var sg = c.createRadialGradient(286, 30, 2, 286, 30, 28);
      sg.addColorStop(0, 'rgba(255,214,90,.7)'); sg.addColorStop(1, 'rgba(255,214,90,0)');
      c.fillStyle = sg; c.beginPath(); c.arc(286, 30, 28, 0, Math.PI * 2); c.fill();
      starPath(c, 286, 30, 13.5, 5, 0.46); c.fillStyle = '#ffd15c'; c.fill();
      starPath(c, 286, 30, 7, 5, 0.46); c.fillStyle = '#fff3c0'; c.fill();
    } else {
      circ(c, 286, 30, 2.2, '#ffffff');
    }
    // 위성
    c.save(); c.translate(182, 58); c.rotate(-0.26);
    rrect(c, -37, -6.5, 21, 13, 3, '#3d7bff', '#8fb2ff', 1.2);
    rrect(c, 16, -6.5, 21, 13, 3, '#3d7bff', '#8fb2ff', 1.2);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1;
    line(c, -28, -6, -28, 6, 1, 'rgba(255,255,255,.4)'); line(c, -23, -6, -23, 6, 1, 'rgba(255,255,255,.4)');
    line(c, 27, -6, 27, 6, 1, 'rgba(255,255,255,.4)'); line(c, 32, -6, 32, 6, 1, 'rgba(255,255,255,.4)');
    rrect(c, -11, -8, 22, 16, 5, '#ffd15c', '#c98f12', 1.2);
    rrect(c, -7, -4, 14, 4, 2, 'rgba(255,255,255,.45)');
    line(c, 0, -8, 0, -15, 2.2, '#dbe4ff');
    circ(c, 0, -16, 2.8, '#ff5f6b');
    c.restore();
    // 로켓
    (function () {
      var rx = 104;
      // 연기
      circ(c, 90, 202, 11, 'rgba(220,230,255,.22)'); circ(c, 112, 206, 14, 'rgba(220,230,255,.2)');
      circ(c, 76, 210, 8, 'rgba(220,230,255,.18)'); circ(c, 132, 212, 9, 'rgba(220,230,255,.18)');
      // 불꽃
      var fg = vgrad(c, 164, 204, [[0, '#fff29a'], [0.4, '#ffb02e'], [1, 'rgba(255,90,40,.7)']]);
      c.beginPath(); c.moveTo(95, 164); c.quadraticCurveTo(104, 178, 113, 164); c.quadraticCurveTo(110, 190, 104, 204); c.quadraticCurveTo(98, 190, 95, 164); c.closePath(); c.fillStyle = fg; c.fill();
      c.beginPath(); c.moveTo(100, 164); c.quadraticCurveTo(104, 174, 108, 164); c.quadraticCurveTo(107, 184, 104, 192); c.quadraticCurveTo(101, 184, 100, 164); c.closePath(); c.fillStyle = '#fff7c0'; c.fill();
      // 날개
      poly(c, [[92, 136], [92, 158], [77, 168], [82, 142]], '#ff5f6b');
      poly(c, [[116, 136], [116, 158], [131, 168], [126, 142]], '#ff5f6b');
      // 동체
      var bg = vgrad(c, 0, 0, [[0, '#ffffff'], [1, '#d5e0ff']]);
      rrect(c, 91, 96, 26, 70, 12, bg, '#b9c8f0', 1.2);
      // 노즈콘
      c.beginPath(); c.moveTo(91.5, 106); c.quadraticCurveTo(92, 78, 104, 69); c.quadraticCurveTo(116, 78, 116.5, 106); c.closePath(); c.fillStyle = '#ff5f6b'; c.fill();
      line(c, 96, 96, 100, 82, 2.4, 'rgba(255,255,255,.45)');
      // 띠
      c.save(); rpath(c, 91, 96, 26, 70, 12); c.clip();
      c.fillStyle = '#3d7bff'; c.fillRect(89, 142, 30, 8); c.fillStyle = '#ffcc3d'; c.fillRect(89, 152, 30, 2.6);
      c.restore();
      // 창문
      if (!d.has(2)) {
        circ(c, 104, 122, 8, '#0e2a80');
        c.beginPath(); c.arc(104, 122, 8, 0, Math.PI * 2); c.strokeStyle = '#35e3c2'; c.lineWidth = 3; c.stroke();
        circ(c, 104, 122, 4.4, '#7ff5ff'); circ(c, 102.4, 120.4, 1.5, '#ffffff');
      }
    })();
    // 달 표면
    c.beginPath(); c.moveTo(0, 200); c.quadraticCurveTo(80, 182, 160, 192); c.quadraticCurveTo(240, 202, 320, 184);
    c.lineTo(320, 240); c.lineTo(0, 240); c.closePath();
    c.fillStyle = vgrad(c, 182, 240, [[0, '#d0caec'], [1, '#8a82b8']]); c.fill();
    ell(c, 62, 218, 13, 4.5, 0, 'rgba(80,70,140,.32)'); ell(c, 250, 216, 16, 5, 0, 'rgba(80,70,140,.3)');
    ell(c, 168, 230, 11, 3.8, 0, 'rgba(80,70,140,.28)'); ell(c, 306, 228, 8, 3, 0, 'rgba(80,70,140,.28)');
    // 깃발
    if (!d.has(4)) {
      line(c, 32, 204, 32, 164, 3, '#e8ecff');
      circ(c, 32, 163, 2.6, '#ffcc3d');
      c.beginPath(); c.moveTo(33, 166); c.bezierCurveTo(41, 160, 49, 172, 60, 165); c.lineTo(60, 181); c.bezierCurveTo(49, 188, 41, 176, 33, 182); c.closePath();
      c.fillStyle = '#3d7bff'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.stroke();
      starPath(c, 46, 173, 4, 5, 0.46); c.fillStyle = '#ffd15c'; c.fill();
    }
    // 로봇
    (function () {
      var x = 244;
      ell(c, x, 206, 24, 5, 0, 'rgba(20,10,70,.4)');
      rrect(c, x - 10, 186, 8, 20, 4, '#aeb9e8'); rrect(c, x + 2, 186, 8, 20, 4, '#aeb9e8');
      rrect(c, x - 13, 202, 13, 5.5, 2.7, '#7f8ac8'); rrect(c, x, 202, 13, 5.5, 2.7, '#7f8ac8');
      // 왼팔
      rrect(c, x - 22, 160, 9, 24, 4.5, '#c7d1f5');
      // 오른팔 (손 흔들기)
      c.save(); c.translate(x + 15, 164); c.rotate(-0.55); rrect(c, 0, -20, 9, 26, 4.5, '#dfe6ff'); c.restore();
      circ(c, x + 26, 142, 5.6, '#ffcc3d');
      // 몸통
      rrect(c, x - 14, 154, 28, 36, 9, vgrad(c, 154, 190, [[0, '#f4f7ff'], [1, '#b7c3f0']]), '#93a1d8', 1.2);
      rrect(c, x - 8, 162, 16, 11, 3, '#0e2a80');
      circ(c, x - 4, 167.5, 2, '#4df0d0'); circ(c, x + 4, 167.5, 2, '#ffcc3d');
      line(c, x - 6, 180, x + 6, 180, 2.2, 'rgba(60,80,150,.4)');
      // 머리
      rrect(c, x - 12, 132, 24, 20, 8, vgrad(c, 132, 152, [[0, '#f6f8ff'], [1, '#bcc8f2']]), '#93a1d8', 1.2);
      rrect(c, x - 8, 139, 16, 8, 4, '#0e2a80');
      circ(c, x - 3.2, 143, 2.1, '#4df0d0'); circ(c, x + 3.2, 143, 2.1, '#4df0d0');
      c.beginPath(); c.arc(x, 148.4, 3.4, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = 'rgba(40,60,130,.6)'; c.lineWidth = 1.4; c.stroke();
      // 안테나
      if (!d.has(3)) {
        line(c, x, 132, x, 124, 2.4, '#dbe4ff');
        circ(c, x, 121.5, 3.8, '#ff5f6b'); circ(c, x - 1.2, 120.3, 1.2, 'rgba(255,255,255,.7)');
      }
    })();
  }

  /* ════════════════════════════════════════════
     STAGE 4 · 고성 비밀 서재
     차이: 0 시계 바늘 · 1 촛불 하나 · 2 지구본 대륙 · 3 창문 달 · 4 열쇠
     ════════════════════════════════════════════ */
  function drawStudy(c, d) {
    var i;
    // 벽
    c.fillStyle = vgrad(c, 0, 172, [[0, '#7c4828'], [1, '#5a3220']]);
    c.fillRect(0, 0, W, 172);
    for (i = 1; i < 10; i++) line(c, i * 32, 0, i * 32, 172, 1.4, 'rgba(30,12,4,.18)');
    // 벽난로? 대신 벽 하단 몰딩
    rrect(c, 0, 156, W, 16, 0, '#6e3f24');
    line(c, 0, 157, W, 157, 2, 'rgba(255,220,170,.2)');
    // 바닥
    c.fillStyle = vgrad(c, 170, 240, [[0, '#5c341d'], [1, '#38200f']]);
    c.fillRect(0, 172, W, 68);
    line(c, 0, 192, W, 192, 1.2, 'rgba(0,0,0,.25)'); line(c, 0, 214, W, 214, 1.2, 'rgba(0,0,0,.25)');
    for (i = 0; i < 6; i++) line(c, 30 + i * 56 + (i % 2) * 20, 172, 30 + i * 56 + (i % 2) * 20, 240, 1.2, 'rgba(0,0,0,.2)');
    // 책장
    rrect(c, 6, 26, 78, 138, 5, '#4a2814');
    rrect(c, 11, 31, 68, 128, 3, '#2e180c');
    var rows = [
      [58, [[7, 22, '#d94a55'], [6, 17, '#2fb7a5'], [8, 24, '#e8b23a'], [6, 19, '#4b63d8'], [7, 21, '#f3e2c0'], [5, 16, '#8a56d6'], [8, 23, '#2fb7a5'], [6, 18, '#d94a55'], [7, 20, '#e8b23a']]],
      [88, [[6, 20, '#4b63d8'], [8, 23, '#d94a55'], [6, 18, '#f3e2c0'], [7, 22, '#2fb7a5'], [6, 17, '#e8b23a'], [9, 24, '#8a56d6'], [6, 19, '#2fb7a5'], [7, 21, '#d94a55']]],
      [118, [[8, 22, '#e8b23a'], [6, 19, '#8a56d6'], [7, 23, '#4b63d8'], [6, 18, '#d94a55'], [8, 21, '#f3e2c0'], [6, 20, '#2fb7a5'], [7, 22, '#e8b23a']]],
      [148, [[7, 21, '#2fb7a5'], [6, 18, '#d94a55'], [8, 23, '#8a56d6'], [6, 19, '#e8b23a'], [7, 20, '#4b63d8'], [8, 22, '#f3e2c0']]]
    ];
    for (var r = 0; r < rows.length; r++) {
      var base = rows[r][0], list = rows[r][1], bx = 13;
      for (i = 0; i < list.length; i++) {
        var bw = list[i][0], bh = list[i][1], bc = list[i][2];
        rrect(c, bx, base - bh, bw, bh, 1.5, bc);
        line(c, bx + bw - 1.4, base - bh + 2, bx + bw - 1.4, base - 2, 1, 'rgba(0,0,0,.25)');
        if (i % 2 === 0) rrect(c, bx + bw / 2 - 1.6, base - bh + 4, 3.2, 2.4, 1, 'rgba(255,235,170,.8)');
        bx += bw;
      }
      rrect(c, 9, base, 72, 4.5, 2, '#8a5330');
      line(c, 10, base + 0.8, 80, base + 0.8, 1.2, 'rgba(255,220,170,.3)');
    }
    rrect(c, 4, 22, 82, 7, 3, '#9a6238');
    // 아치 창문
    function archPath(c, inset) {
      var l = 122 + inset, r = 206 - inset, b = 160, cy = 62, R = 42 - inset;
      c.beginPath(); c.moveTo(l, b); c.lineTo(l, cy); c.arc(164, cy, R, Math.PI, 0); c.lineTo(r, b); c.closePath();
    }
    c.save(); archPath(c, -3); c.strokeStyle = '#6e4224'; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); c.restore();
    c.save(); archPath(c, 0); c.fillStyle = vgrad(c, 20, 160, [[0, '#0b1646'], [1, '#273a88']]); c.fill(); c.restore();
    c.save(); archPath(c, 0); c.clip();
    c.globalAlpha = 0.9; circ(c, 138, 44, 1.6, '#fff'); circ(c, 186, 72, 1.4, '#fff'); circ(c, 150, 118, 1.5, '#fff'); circ(c, 190, 124, 1.3, '#fff'); circ(c, 140, 140, 1.2, '#fff'); circ(c, 178, 96, 1.1, '#fff');
    c.globalAlpha = 1;
    if (!d.has(3)) {
      var mg = c.createRadialGradient(160, 56, 3, 164, 60, 22);
      mg.addColorStop(0, 'rgba(255,230,150,.45)'); mg.addColorStop(1, 'rgba(255,230,150,0)');
      c.fillStyle = mg; c.beginPath(); c.arc(164, 60, 22, 0, Math.PI * 2); c.fill();
      circ(c, 164, 60, 13, '#ffe08a');
      circ(c, 170, 55, 11, '#13205e');
      circ(c, 154, 66, 1.8, 'rgba(200,170,90,.5)');
    }
    c.restore();
    // 창 살
    line(c, 164, 22, 164, 160, 3.2, '#9a6238');
    line(c, 122, 104, 206, 104, 3.2, '#9a6238');
    line(c, 122, 134, 206, 134, 3.2, '#9a6238');
    c.save(); archPath(c, 0); c.strokeStyle = '#9a6238'; c.lineWidth = 4; c.stroke(); c.restore();
    rrect(c, 114, 158, 100, 8, 3, '#a06a3c');
    rrect(c, 118, 166, 92, 4, 2, 'rgba(30,12,4,.4)');
    // 벽시계
    (function () {
      var cx = 282, cy = 40;
      circ(c, cx, cy, 23, '#5c3218'); circ(c, cx, cy, 20.5, '#8a5330'); circ(c, cx, cy, 17, '#fff3d6');
      for (var k = 0; k < 12; k++) {
        var a = k * Math.PI / 6;
        line(c, cx + Math.cos(a) * 13.8, cy + Math.sin(a) * 13.8, cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, k % 3 === 0 ? 1.8 : 1, '#5c3218');
      }
      if (d.has(0)) { line(c, cx, cy, cx, cy - 8.5, 2.8, '#3c2010'); line(c, cx, cy, cx, cy + 12.5, 2.2, '#3c2010'); }
      else { line(c, cx, cy, cx - 8.4, cy - 6, 2.8, '#3c2010'); line(c, cx, cy, cx, cy - 12.5, 2.2, '#3c2010'); }
      circ(c, cx, cy, 2.5, '#ffcc3d');
    })();
    // 벽 지도
    c.save(); c.translate(282, 104); c.rotate(-0.06);
    rrect(c, -25, -19, 50, 38, 4, '#f3e2c0', '#c9a878', 1.6);
    c.beginPath(); c.moveTo(-18, -6); c.quadraticCurveTo(-8, -14, 2, -8); c.quadraticCurveTo(10, -2, 4, 6); c.quadraticCurveTo(-6, 12, -14, 4); c.closePath();
    c.fillStyle = '#ecd3a0'; c.fill(); c.strokeStyle = '#c98a3a'; c.lineWidth = 1.4; c.stroke();
    line(c, -8, -4, 4, 2, 1.4, '#d94a55'); line(c, 4, -4, -8, 2, 1.4, '#d94a55');
    c.beginPath(); c.arc(15, -9, 4.5, 0, Math.PI * 2); c.strokeStyle = '#a06a3c'; c.lineWidth = 1.2; c.stroke();
    line(c, 15, -14, 15, -9, 1.4, '#d94a55');
    line(c, -18, 12, 18, 12, 1, 'rgba(120,90,40,.35)');
    c.restore();
    // 열쇠
    circ(c, 102, 50, 2.6, '#e0d2b0');
    if (!d.has(4)) {
      c.beginPath(); c.arc(102, 62, 6, 0, Math.PI * 2); c.strokeStyle = '#ffcc3d'; c.lineWidth = 4.2; c.stroke();
      rrect(c, 100, 68, 4.2, 26, 2, '#ffcc3d');
      rrect(c, 103, 81, 7, 3.6, 1.4, '#ffcc3d'); rrect(c, 103, 87, 5.6, 3.6, 1.4, '#ffcc3d');
      line(c, 105.6, 68, 105.6, 92, 1.2, 'rgba(180,120,0,.55)');
    }
    // 책상
    rrect(c, 8, 166, 304, 26, 7, vgrad(c, 166, 192, [[0, '#a86c3c'], [1, '#7c4828']]));
    line(c, 14, 168, 306, 168, 1.8, 'rgba(255,225,170,.35)');
    rrect(c, 16, 192, 288, 48, 3, vgrad(c, 192, 240, [[0, '#6a3c20'], [1, '#45230f']]));
    rrect(c, 120, 200, 80, 30, 5, '#5c3218', '#8a5330', 2);
    circ(c, 160, 215, 5, '#ffcc3d'); circ(c, 158.6, 213.6, 1.6, 'rgba(255,255,255,.7)');
    // 책 두 권
    rrect(c, 22, 176, 36, 9, 2, '#d94a55'); rrect(c, 24, 178, 32, 2.4, 1, 'rgba(255,255,255,.6)');
    rrect(c, 25, 168, 30, 8, 2, '#2fb7a5'); rrect(c, 27, 170, 26, 2.2, 1, 'rgba(255,255,255,.6)');
    // 촛대
    (function () {
      var x = 104;
      ell(c, x, 185, 15, 4.6, 0, '#c98f12');
      rrect(c, x - 2.4, 148, 4.8, 36, 2, '#ffcc3d');
      circ(c, x, 172, 3.6, '#ffe07a'); circ(c, x, 158, 3.2, '#ffe07a');
      // 팔
      c.strokeStyle = '#ffcc3d'; c.lineWidth = 3.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, 150); c.bezierCurveTo(x, 136, x - 14, 134, x - 18, 142); c.stroke();
      c.beginPath(); c.moveTo(x, 150); c.bezierCurveTo(x, 136, x + 14, 134, x + 18, 142); c.stroke();
      c.lineCap = 'butt';
      // 왼쪽 촛불
      rrect(c, x - 21, 138, 10, 6, 2, '#ffe07a');
      rrect(c, x - 19.4, 120, 6.4, 18, 2, '#fff7ea');
      flame(c, x - 16.2, 113);
      // 오른쪽 촛불
      rrect(c, x + 11, 138, 10, 6, 2, '#ffe07a');
      rrect(c, x + 12.6, 120, 6.4, 18, 2, '#fff7ea');
      flame(c, x + 15.8, 113);
      // 가운데 촛불 (다른 그림에는 없음)
      if (!d.has(1)) {
        rrect(c, x - 5, 143, 10, 6, 2, '#ffe07a');
        rrect(c, x - 3.2, 125, 6.4, 18, 2, '#fff7ea');
        flame(c, x, 118);
      } else {
        rrect(c, x - 5, 143, 10, 6, 2, '#ffe07a');
        line(c, x, 143, x, 149, 2, '#5c3218');
      }
    })();
    // 지구본
    (function () {
      var gx = 236, gy = 158;
      ell(c, gx, 184, 14, 4.4, 0, '#c98f12');
      rrect(c, gx - 3, 170, 6, 13, 2, '#c98f12');
      c.beginPath(); c.arc(gx, gy, 19.5, Math.PI * 0.78, Math.PI * 2.22); c.strokeStyle = '#ffcc3d'; c.lineWidth = 3.2; c.stroke();
      var gg = c.createRadialGradient(gx - 6, gy - 7, 2, gx, gy, 17);
      gg.addColorStop(0, '#9fe4ff'); gg.addColorStop(0.55, '#3f86e8'); gg.addColorStop(1, '#1c46b8');
      c.beginPath(); c.arc(gx, gy, 16, 0, Math.PI * 2); c.fillStyle = gg; c.fill();
      if (!d.has(2)) {
        c.save(); c.beginPath(); c.arc(gx, gy, 16, 0, Math.PI * 2); c.clip();
        ell(c, gx - 6, gy - 6, 6.5, 4.2, -0.5, '#57d68a');
        ell(c, gx + 6, gy + 4, 5.4, 6.4, 0.3, '#57d68a');
        ell(c, gx, gy + 10, 4, 2.6, 0, '#57d68a');
        ell(c, gx + 8, gy - 8, 3, 2.2, 0.2, '#57d68a');
        c.restore();
      }
      c.beginPath(); c.arc(gx, gy, 12.5, Math.PI * 1.1, Math.PI * 1.5); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    })();
    // 고양이
    (function () {
      var x = 168;
      c.strokeStyle = '#2a2c4e'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 12, 182); c.bezierCurveTo(x + 28, 184, x + 31, 172, x + 22, 171); c.stroke(); c.lineCap = 'butt';
      ell(c, x, 178, 13.5, 12, 0, '#2a2c4e');
      ell(c, x - 1, 179, 7.5, 9, 0, '#363a68');
      rrect(c, x - 9, 182, 7, 5.5, 2.7, '#2a2c4e'); rrect(c, x + 1, 182, 7, 5.5, 2.7, '#2a2c4e');
      poly(c, [[x - 10, 152], [x - 9, 142], [x - 1.5, 148]], '#2a2c4e');
      poly(c, [[x + 10, 152], [x + 9, 142], [x + 1.5, 148]], '#2a2c4e');
      poly(c, [[x - 8, 150], [x - 7.4, 145], [x - 3.4, 148.4]], '#ff9fb8');
      poly(c, [[x + 8, 150], [x + 7.4, 145], [x + 3.4, 148.4]], '#ff9fb8');
      circ(c, x, 158, 10, '#2a2c4e');
      ell(c, x - 4, 156.4, 2.7, 3.3, 0, '#ffd15c'); ell(c, x + 4, 156.4, 2.7, 3.3, 0, '#ffd15c');
      ell(c, x - 4, 156.4, 1.1, 2.8, 0, '#1a1030'); ell(c, x + 4, 156.4, 1.1, 2.8, 0, '#1a1030');
      poly(c, [[x - 1.4, 160.4], [x + 1.4, 160.4], [x, 161.8]], '#ff9fb8');
      line(c, x - 6, 162, x - 13, 160.4, 0.9, 'rgba(255,255,255,.5)'); line(c, x - 6, 163.4, x - 13, 164.6, 0.9, 'rgba(255,255,255,.5)');
      line(c, x + 6, 162, x + 13, 160.4, 0.9, 'rgba(255,255,255,.5)'); line(c, x + 6, 163.4, x + 13, 164.6, 0.9, 'rgba(255,255,255,.5)');
      rrect(c, x - 8.4, 165.6, 16.8, 3, 1.5, '#d94a55');
      circ(c, x, 168.6, 2.2, '#ffd15c');
    })();
    // 잉크병과 깃펜
    rrect(c, 282, 172, 13, 12, 3, '#1c2a80'); rrect(c, 284.4, 174.4, 3, 6, 1.4, 'rgba(140,170,255,.55)');
    line(c, 288, 172, 299, 152, 1.8, '#fff7ea');
    c.save(); c.translate(298, 152); c.rotate(-0.55); ell(c, 0, -8, 4.4, 10, 0, '#fff7ea'); c.restore();
  }
  function flame(c, x, y) {
    var fg = c.createRadialGradient(x, y + 2, 1, x, y, 8);
    fg.addColorStop(0, '#fff7c0'); fg.addColorStop(0.5, '#ffc94a'); fg.addColorStop(1, '#ff8a2e');
    c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + 6.5, y - 1, x, y - 8); c.quadraticCurveTo(x - 6.5, y - 1, x, y + 3); c.closePath();
    c.fillStyle = fg; c.fill();
  }

  /* ── 스테이지 데이터 ────────────────────────── */
  var STAGES = [
    {
      id: 1, name: '괌 에메랄드 해변', sub: 'GUAM EMERALD BEACH', draw: drawBeach,
      spots: [
        { x: 270, y: 36, r: 30, name: '선글라스 낀 태양' },
        { x: 52, y: 108, r: 16, name: '야자 열매' },
        { x: 130, y: 88, r: 50, name: '파라솔 색깔' },
        { x: 230, y: 136, r: 18, name: '물에 뜬 튜브' },
        { x: 254, y: 185, r: 35, name: '서핑보드' }
      ]
    },
    {
      id: 2, name: '수영 경기장', sub: 'SWIM STADIUM', draw: drawPool,
      spots: [
        { x: 42, y: 42, r: 26, name: '벽시계 바늘' },
        { x: 160, y: 36, r: 36, name: '점수판 숫자' },
        { x: 280, y: 44, r: 24, name: '트로피' },
        { x: 200, y: 140, r: 18, name: '빨간 수모' },
        { x: 104, y: 225, r: 15, name: '사라진 깃발' }
      ]
    },
    {
      id: 3, name: '우주 탐험 기지', sub: 'SPACE BASE', draw: drawSpace,
      spots: [
        { x: 54, y: 50, r: 46, name: '행성의 고리' },
        { x: 286, y: 30, r: 30, name: '반짝이는 큰 별' },
        { x: 104, y: 122, r: 16, name: '로켓 창문' },
        { x: 244, y: 125, r: 15, name: '로봇 안테나' },
        { x: 42, y: 180, r: 30, name: '달 위의 깃발' }
      ]
    },
    {
      id: 4, name: '고성 비밀 서재', sub: 'CASTLE SECRET STUDY', draw: drawStudy,
      spots: [
        { x: 282, y: 40, r: 26, name: '벽시계 바늘' },
        { x: 104, y: 128, r: 23, name: '가운데 촛불' },
        { x: 236, y: 158, r: 21, name: '지구본 대륙' },
        { x: 164, y: 60, r: 27, name: '창문 밖 달' },
        { x: 102, y: 76, r: 23, name: '벽에 걸린 열쇠' }
      ]
    }
  ];
  var N_DIFF = 5;

  /* 오프스크린 렌더 (2배 해상도) */
  function renderScene(stage, diffSet) {
    var cv = document.createElement('canvas');
    cv.width = W * 2; cv.height = H * 2;
    var c = cv.getContext('2d');
    c.scale(2, 2);
    stage.draw(c, diffSet || new Set());
    return cv;
  }
  function fullDiffSet() { var s = new Set(); for (var i = 0; i < N_DIFF; i++) s.add(i); return s; }
  HBA.SPOT = { W: W, H: H, STAGES: STAGES, renderScene: renderScene };

  /* ── 스테이지 목록 ──────────────────────────── */
  function spotList() {
    var total = 0, i;
    for (i = 1; i <= 4; i++) total += Math.min(3, store.num('spot:' + i, 0));
    var html = '<div class="scr">' + HBA.topHTML('틀린그림찾기', true) +
      '<p class="sp-lead"><span>두 그림에서 다른 곳 <b>5군데</b>를 찾아 눌러!</span><span style="margin-left:auto">⭐ <b>' + total + '</b>/12</span></p>' +
      '<div class="sp-list">';
    for (i = 0; i < STAGES.length; i++) {
      var s = Math.min(3, store.num('spot:' + STAGES[i].id, 0));
      html += '<button class="sp-card" type="button" data-stage="' + STAGES[i].id + '">' +
        '<span class="sp-thumb"><canvas width="184" height="138" data-thumb="' + i + '"></canvas></span>' +
        '<span class="sp-meta"><span class="n">STAGE ' + STAGES[i].id + '</span><span class="t">' + STAGES[i].name + '</span>' +
        '<span class="stars">' + HBA.starsHTML(s, false) + '</span><span class="s">' + (s > 0 ? '클리어! 다시 해도 좋아' : '아직 안 찾아봤어') + '</span></span>' +
        '<span class="sp-chev">›</span></button>';
    }
    html += '</div></div>';
    var node = HBA.el(html);
    // 썸네일
    var ths = node.querySelectorAll('canvas[data-thumb]');
    for (i = 0; i < ths.length; i++) {
      var idx = Number(ths[i].getAttribute('data-thumb'));
      var off = thumbCache(idx);
      var tc = ths[i].getContext('2d');
      tc.drawImage(off, 0, 0, 184, 138);
    }
    node.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-stage]');
      if (!t) return;
      Sfx.unlock(); Sfx.tap();
      HBA.go('spot-play', { stage: Number(t.getAttribute('data-stage')) });
    });
    return node;
  }
  var thumbs = {};
  function thumbCache(idx) {
    if (!thumbs[idx]) {
      var small = document.createElement('canvas'); small.width = 184; small.height = 138;
      var sc = small.getContext('2d');
      sc.imageSmoothingQuality = 'high';
      sc.drawImage(renderScene(STAGES[idx], new Set()), 0, 0, 184, 138);
      thumbs[idx] = small;
    }
    return thumbs[idx];
  }
  HBA.register('spot', spotList);

  /* ── 플레이 화면 ────────────────────────────── */
  function spotPlay(params) {
    var stage = STAGES.filter(function (s) { return s.id === params.stage; })[0] || STAGES[0];
    var baseOrig = renderScene(stage, new Set());
    var baseDiff = renderScene(stage, fullDiffSet());

    var st = { found: {}, foundCount: 0, hearts: 3, hints: 2, hintsUsed: 0, mistakes: 0, done: false, anims: [] };
    var raf = 0, alive = true;

    var html = '<div class="scr">' + HBA.topHTML('틀린그림찾기', true) +
      '<div class="spot">' +
        '<div class="hud">' +
          '<span class="stage">' + stage.id + ' · ' + stage.name + '</span>' +
          '<span class="hearts" aria-label="하트"><span>❤️</span><span>❤️</span><span>❤️</span></span>' +
          '<span class="count"><b>0</b>/5</span>' +
        '</div>' +
        '<div class="spots-wrap">' +
          '<div class="pic a"><canvas></canvas><span class="tag">원본</span></div>' +
          '<div class="pic b"><canvas></canvas><span class="tag">다른 그림</span></div>' +
        '</div>' +
        '<div class="hintbar"><button class="hintbtn" type="button" data-hint>💡 힌트 <span>2</span></button></div>' +
        '<div class="msgline">다른 곳을 찾아 누르면 초록 동그라미가 생겨!</div>' +
      '</div></div>';
    var node = HBA.el(html);
    var wrap = node.querySelector('.spots-wrap');
    var pics = node.querySelectorAll('.pic');
    var canvases = node.querySelectorAll('.pic canvas');
    var countEl = node.querySelector('.count b');
    var heartsEl = node.querySelectorAll('.hearts span');
    var hintBtn = node.querySelector('[data-hint]');
    var msgEl = node.querySelector('.msgline');

    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var cssW = 0, cssH = 0;

    function fit() {
      var availW = wrap.clientWidth, availH = wrap.clientHeight;
      if (!availW || !availH) return;
      var gap = 8;
      var h = (availH - gap) / 2;
      var w = h * W / H;
      if (w > availW) { w = availW; h = w * H / W; }
      cssW = Math.floor(w); cssH = Math.floor(h);
      for (var i = 0; i < pics.length; i++) {
        var cv = canvases[i];
        cv.style.width = cssW + 'px';
        cv.style.height = cssH + 'px';
        cv.width = Math.round(cssW * dpr);
        cv.height = Math.round(cssH * dpr);
        pics[i].style.width = cssW + 'px';
        pics[i].style.height = cssH + 'px';
      }
      paint(performance.now());
    }

    function paint(now) {
      var active = false;
      for (var k = 0; k < 2; k++) {
        var cv = canvases[k], ctx = cv.getContext('2d');
        var sx = cv.width / W, sy = cv.height / H;
        ctx.setTransform(sx, 0, 0, sy, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(k === 0 ? baseOrig : baseDiff, 0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        // 찾은 곳
        for (var i = 0; i < N_DIFF; i++) {
          var f = st.found[i];
          if (!f) continue;
          var sp = stage.spots[i];
          var age = now - f.t;
          var pop = age < 280 ? 1 + 0.35 * (1 - age / 280) : 1;
          var r = sp.r * 0.92 * pop;
          ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(60,230,168,.2)'; ctx.fill();
          ctx.strokeStyle = '#3ce6a8'; ctx.lineWidth = 3.4; ctx.stroke();
          // 체크
          ctx.beginPath();
          ctx.moveTo(sp.x - r * 0.34, sp.y + r * 0.02);
          ctx.lineTo(sp.x - r * 0.08, sp.y + r * 0.3);
          ctx.lineTo(sp.x + r * 0.4, sp.y - r * 0.26);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
          if (age < 760) {
            active = true;
            var t = age / 760;
            for (var q = 0; q < 9; q++) {
              var a = q * Math.PI * 2 / 9 + 0.4;
              var dist = r * 0.5 + t * r * 1.1;
              ctx.globalAlpha = (1 - t) * 0.95;
              circ(ctx, sp.x + Math.cos(a) * dist, sp.y + Math.sin(a) * dist, 2.8 * (1 - t * 0.5), q % 2 ? '#ffcc3d' : '#ffffff');
            }
            ctx.globalAlpha = 1;
          }
        }
        // 힌트 반짝
        for (var h = 0; h < st.anims.length; h++) {
          var an = st.anims[h];
          if (an.type === 'hint') {
            var ht = now - an.t0;
            if (ht < an.dur) {
              active = true;
              var sp2 = stage.spots[an.i];
              var ph = (Math.sin(ht / 150) + 1) / 2;
              var fade = ht > an.dur - 400 ? (an.dur - ht) / 400 : 1;
              ctx.globalAlpha = (0.35 + 0.65 * ph) * fade;
              ctx.beginPath(); ctx.arc(sp2.x, sp2.y, sp2.r * (0.78 + 0.16 * ph), 0, Math.PI * 2);
              ctx.strokeStyle = '#ffcc3d'; ctx.lineWidth = 4.2; ctx.stroke();
              ctx.beginPath(); ctx.arc(sp2.x, sp2.y, sp2.r * (0.42 + 0.1 * ph), 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(255,236,160,.9)'; ctx.lineWidth = 2.4; ctx.stroke();
              ctx.globalAlpha = 1;
            }
          } else if (an.type === 'wrong') {
            var wt = now - an.t0;
            if (wt < 520) {
              active = true;
              var wf = 1 - wt / 520;
              ctx.globalAlpha = wf;
              ctx.strokeStyle = '#ff5d73'; ctx.lineWidth = 4; ctx.lineCap = 'round';
              var ws = 9 + (1 - wf) * 5;
              ctx.beginPath(); ctx.moveTo(an.x - ws, an.y - ws); ctx.lineTo(an.x + ws, an.y + ws); ctx.moveTo(an.x + ws, an.y - ws); ctx.lineTo(an.x - ws, an.y + ws); ctx.stroke();
              ctx.globalAlpha = 1;
            }
          }
        }
        ctx.restore();
      }
      // 지난 애니 정리
      if (st.anims.length) {
        var nowT = now;
        st.anims = st.anims.filter(function (a) { return a.type === 'hint' ? (nowT - a.t0 < a.dur) : (nowT - a.t0 < 560); });
      }
      if (active && alive) {
        if (!raf) raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    }
    function loop(now) { raf = 0; if (!alive) return; paint(now); }
    function kick() { if (!raf && alive) raf = requestAnimationFrame(loop); }

    function updateHud() {
      countEl.textContent = st.foundCount;
      for (var i = 0; i < 3; i++) heartsEl[i].classList.toggle('off', i >= st.hearts);
      hintBtn.querySelector('span').textContent = st.hints;
      hintBtn.disabled = st.hints <= 0 || st.done;
    }

    function tapAt(e, which) {
      if (st.done) return;
      e.preventDefault();
      var cv = canvases[which];
      var rect = cv.getBoundingClientRect();
      if (!rect.width) return;
      var x = (e.clientX - rect.left) / rect.width * W;
      var y = (e.clientY - rect.top) / rect.height * H;
      // 아직 못 찾은 것 중 가장 가까운 후보
      var best = -1, bestRatio = 1e9;
      for (var i = 0; i < N_DIFF; i++) {
        if (st.found[i]) continue;
        var sp = stage.spots[i];
        var dist = Math.hypot(x - sp.x, y - sp.y);
        var ratio = dist / sp.r;
        if (ratio <= 1 && ratio < bestRatio) { best = i; bestRatio = ratio; }
      }
      if (best >= 0) {
        st.found[best] = { t: performance.now() };
        st.foundCount++;
        Sfx.correct();
        updateHud();
        msgEl.textContent = '찾았다! ' + stage.spots[best].name + ' ✨';
        if (st.foundCount >= N_DIFF) {
          st.done = true;
          updateHud();
          setTimeout(function () { if (alive) finish(); }, 780);
        }
        kick();
      } else {
        st.mistakes++;
        st.hearts = Math.max(0, st.hearts - 1);
        Sfx.wrong();
        st.anims.push({ type: 'wrong', x: x, y: y, t0: performance.now() });
        for (var k = 0; k < pics.length; k++) {
          pics[k].classList.remove('shake'); void pics[k].offsetWidth; pics[k].classList.add('shake');
        }
        kick();
        updateHud();
        if (st.hearts <= 0) {
          msgEl.textContent = '앗, 하트를 다 썼어!';
          setTimeout(function () { if (alive && !st.done) showHeartsModal(); }, 420);
        } else {
          msgEl.textContent = '거긴 달라! 다시 잘 살펴봐 👀';
        }
        updateHud();
      }
    }
    canvases[0].addEventListener('pointerdown', function (e) { tapAt(e, 0); });
    canvases[1].addEventListener('pointerdown', function (e) { tapAt(e, 1); });

    hintBtn.addEventListener('click', function () {
      if (st.done || st.hints <= 0) return;
      var target = -1;
      for (var i = 0; i < N_DIFF; i++) { if (!st.found[i]) { target = i; break; } }
      if (target < 0) { Sfx.tap(); return; }
      st.hints--; st.hintsUsed++;
      Sfx.hint();
      st.anims.push({ type: 'hint', i: target, t0: performance.now(), dur: 2800 });
      updateHud();
      msgEl.textContent = '반짝이는 곳을 봐! 💡';
      kick();
    });

    function showHeartsModal() {
      HBA.modal('<div class="big-emoji">💙</div><h3>하트를 다 썼어!</h3><p>찾은 곳은 그대로 있어. 하트를 채우고 이어서 찾자!</p>' +
        '<div class="btns"><button class="btn" type="button" data-act="refill">하트 3개 채우기</button></div>');
      HBA.modalAction = function (act) {
        if (act !== 'refill') return;
        HBA.closeModal(); HBA.modalAction = null;
        st.hearts = 3; updateHud();
        msgEl.textContent = '좋아, 이어서 찾아보자! 💪';
        Sfx.correct();
      };
    }

    function finish() {
      var stars = 3;
      if (st.hintsUsed > 0) stars--;
      if (st.mistakes >= 2) stars--;
      stars = Math.max(1, stars);
      var prev = store.num('spot:' + stage.id, 0);
      var best = Math.max(prev, stars);
      store.set('spot:' + stage.id, best);
      Sfx.clear();
      var isLast = stage.id === STAGES.length;
      var nextStage = STAGES[(stage.id) % STAGES.length];
      var starsHtml = HBA.starsHTML(stars, true);
      // 별 사운드
      for (var i = 0; i < stars; i++) setTimeout((function (ii) { return function () { Sfx.star(ii); }; })(i), 420 + i * 180);
      var sub = st.hintsUsed === 0 && st.mistakes <= 1 ? '완벽해! 실수도 거의 없었어!' : (st.hintsUsed > 0 ? '힌트를 써서 별 하나가 줄었어. 다음엔 혼자 찾아보자!' : '실수가 조금 있었지만 잘 찾았어!');
      HBA.modal('<div class="big-emoji">🎉</div><h3>스테이지 클리어!</h3><p>' + stage.id + ' · ' + stage.name + '</p>' +
        '<div class="stars-big">' + starsHtml + '</div>' +
        '<p class="statline">' + sub + '</p>' +
        (stars < prev ? '' : '<p class="statline">⭐ 내 기록 <b>' + best + '/3</b></p>') +
        '<div class="btns">' +
          (isLast ? '<button class="btn ghost" type="button" data-act="list">스테이지 목록</button>' : '<button class="btn ghost" type="button" data-act="list">목록</button><button class="btn" type="button" data-act="next">다음 스테이지 →</button>') +
        '</div>');
      var timer = 0;
      var btn = document.querySelector('#modal [data-act]');
      // 별이 다 뜬 뒤 버튼이 눌리도록(자동 리다이렉트 없음)
      HBA.modalAction = function (act) {
        if (act === 'next') { HBA.closeModal(); HBA.modalAction = null; HBA.go('spot-play', { stage: nextStage.id }, { replace: true }); }
        else if (act === 'list') { HBA.closeModal(); HBA.modalAction = null; HBA.back(); }
        else if (act === 'home') { HBA.closeModal(); HBA.modalAction = null; HBA.home(); }
      };
    }

    updateHud();
    // 화면에 붙은 뒤 크기 맞추기
    requestAnimationFrame(function () { if (alive) { fit(); } });
    setTimeout(function () { if (alive) fit(); }, 60);

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { if (alive) fit(); });
      ro.observe(wrap);
    }
    var onResize = function () { if (alive) fit(); };
    window.addEventListener('resize', onResize);

    // 화면을 떠나면 정리
    node._cleanup = function () {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
    };

    HBA.debug = HBA.debug || {};
    HBA.debug.spot = {
      stage: stage, state: st, css: function () { return { w: cssW, h: cssH }; },
      logical: function (clientX, clientY) {
        var rect = canvases[1].getBoundingClientRect();
        return { x: (clientX - rect.left) / rect.width * W, y: (clientY - rect.top) / rect.height * H };
      }
    };
    return node;
  }
  HBA.register('spot-play', spotPlay);

  /* 화면 정리 훅 (core의 render에서 호출) */
  HBA._cleanupScreen = function () {
    // 이전 화면 노드에 _cleanup이 있으면 호출
    var scr = document.getElementById('screen');
    if (scr && scr._cleanup) { try { scr._cleanup(); } catch (e) {} scr._cleanup = null; }
  };
})();
