/* 하준이 두뇌 오락실 — 🔍 틀린그림찾기 (Canvas2D 레이어드 일러스트 8스테이지) */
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
    // [상 k21] 작은 갈매기
    if (d.has(21)) {
      c.strokeStyle = '#2f5a8f'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(213, 57); c.quadraticCurveTo(217.5, 51, 222, 56); c.quadraticCurveTo(226.5, 51, 231, 57); c.stroke(); c.lineCap = 'butt';
    }
    // 해
    var gl = c.createRadialGradient(270, 36, 8, 270, 36, 52);
    gl.addColorStop(0, 'rgba(255,232,120,.75)'); gl.addColorStop(1, 'rgba(255,232,120,0)');
    c.fillStyle = gl; c.fillRect(210, 0, 120, 96);
    c.fillStyle = '#ffcf3d';
    for (i = 0; i < 12; i++) {
      if (d.has(28) && i === 6) continue; // [상 k28] 햇살 한 줄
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
    rrect(c, 182, 108, 32, 5, 2.5, d.has(20) ? '#3d8bff' : '#ff7f9a'); // [k20] 요트 선체 색
    // 물결
    var wv = [[24, 124, 16], [70, 132, 12], [120, 120, 14], [176, 128, 10], [268, 122, 14], [300, 146, 10], [60, 152, 12], [140, 160, 10], [300, 168, 8]];
    for (i = 0; i < wv.length; i++) {
      if (d.has(23) && i === 7) continue; // [k23] 물결 하나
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
    drawFish(c, 198, 158, 0.78, d.has(27) ? '#ff8fb0' : '#ffe066', -1); // [k27] 물고기 색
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
    for (i = 0; i < 5; i++) { if (d.has(22) && i === 2) continue; rrect(c, -28 + i * 12.5, -8, 5.5, 16, 2, '#35e3c2'); } // [k22] 타월 줄무늬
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
    circ(c, 130, 60, 4.2, d.has(26) ? '#ff5f6b' : '#ffcc3d'); // [k26] 파라솔 꼭지 색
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
      c.fillStyle = d.has(25) ? '#8b5cf6' : '#ffcc3d'; c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, br, 1.9, 2.7); c.closePath(); c.fill(); // [k25] 비치볼 조각
      c.restore();
      circ(c, bx, by, 2.4, '#fff7ea');
    })();
    // 조개
    if (!d.has(24)) ell(c, 62, 224, 6, 3.5, 0, '#ffe3d0'); // [k24] 조개껍데기
    ell(c, 300, 230, 5, 3, 0, '#ffe3d0');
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
    // [k25] 벽 위 작은 깃발
    if (d.has(25)) poly(c, [[80, 14], [98, 14], [89, 30]], '#ffcc3d', 'rgba(160,100,0,.5)', 1.2);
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
      circ(c, x + 12, y + 12, 2.4, '#ff5f6b'); circ(c, x + w - 12, y + 12, d.has(24) ? 3.4 : 2.4, d.has(24) ? '#35e3c2' : '#ffcc3d'); // [k24] 표시등 색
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
    if (d.has(20)) rrect(c, 231, 89, 18, 8, 1, 'rgba(100,145,235,.6)'); // [k20] 가장자리 타일 하나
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
    if (d.has(21)) ell(c, 136, 160, 5.2, 4.4, 0, '#35e3c2'); // [k21] 레인 로프 구슬 색
    if (d.has(26)) { circ(c, 150, 118, 7.5, '#ff7fb0'); circ(c, 150, 118, 3.6, '#5fdcf8'); } // [k26] 물에 뜬 튜브
    // 출발대
    drawBlock(c, 64, '1', d.has(28) ? '#ffcc3d' : '#ff8098'); // [k28] 1번 출발대 색
    drawBlock(c, 160, d.has(22) ? '3' : '2'); // [k22] 2번 출발대 숫자
    drawBlock(c, 256, '3');
    // 수영하는 친구들
    drawSwimmer(c, 270, 110, '#3d7bff', 0.8, d.has(27)); // [k27] 물보라 한 줄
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
      poly(c, [[fx - 9, fy], [fx + 9, fy], [fx, fy + 17]], (d.has(23) && i === 1) ? '#ffcc3d' : cols[i % cols.length]); // [k23] 깃발 색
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
  function drawBlock(c, x, num, stripe) {
    poly(c, [[x - 20, 66], [x + 12, 66], [x + 16, 72], [x - 24, 72]], '#ff5f6b');
    rrect(c, x - 20, 72, 40, 8, 2, stripe || '#ff8098');
    rrect(c, x - 15, 78, 30, 20, 4, '#f4f8ff', '#b9cdee', 1.5);
    rrect(c, x - 15, 88, 30, 10, 3, 'rgba(120,150,210,.22)');
    c.fillStyle = '#17309c'; c.font = '800 12px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(num, x, 87);
  }
  function drawSwimmer(c, x, y, cap, s, noSplash) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // 물보라
    if (!noSplash) { c.beginPath(); c.arc(20, 2, 15, Math.PI * 0.95, Math.PI * 1.55); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt'; }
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
    // [k21] 별자리 별 하나 더
    if (d.has(21)) {
      c.beginPath(); c.moveTo(188, 26); c.lineTo(204, 14); c.strokeStyle = 'rgba(160,200,255,.6)'; c.lineWidth = 1.1; c.stroke();
      circ(c, 204, 14, 4.6, 'rgba(160,205,255,.25)'); circ(c, 204, 14, 2, '#cfe4ff');
    }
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
    // [k28] 작은 반짝별
    if (d.has(28)) {
      starPath(c, 70, 102, 7, 4, 0.34, -Math.PI / 2); c.fillStyle = '#ffe58a'; c.fill();
      circ(c, 70, 102, 1.8, '#ffffff');
    }
    // 위성
    c.save(); c.translate(182, 58); c.rotate(-0.26);
    rrect(c, -37, -6.5, 21, 13, 3, '#3d7bff', '#8fb2ff', 1.2);
    rrect(c, 16, -6.5, 21, 13, 3, d.has(24) ? '#2442b8' : '#3d7bff', '#8fb2ff', 1.2); // [k24] 위성 태양판 색
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1;
    line(c, -28, -6, -28, 6, 1, 'rgba(255,255,255,.4)'); line(c, -23, -6, -23, 6, 1, 'rgba(255,255,255,.4)');
    line(c, 27, -6, 27, 6, 1, 'rgba(255,255,255,.4)'); line(c, 32, -6, 32, 6, 1, 'rgba(255,255,255,.4)');
    rrect(c, -11, -8, 22, 16, 5, '#ffd15c', '#c98f12', 1.2);
    rrect(c, -7, -4, 14, 4, 2, 'rgba(255,255,255,.45)');
    line(c, 0, -8, 0, -15, 2.2, '#dbe4ff');
    circ(c, 0, -16, 2.8, d.has(20) ? '#35e3c2' : '#ff5f6b'); // [k20] 위성 안테나 불빛 색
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
      c.fillStyle = '#3d7bff'; c.fillRect(89, 142, 30, 8); c.fillStyle = d.has(22) ? '#35e3c2' : '#ffcc3d'; c.fillRect(89, 152, 30, 2.6); // [k22] 로켓 금색 띠 색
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
    if (!d.has(23)) ell(c, 168, 230, 11, 3.8, 0, 'rgba(80,70,140,.28)'); // [k23] 달 구덩이 하나
    ell(c, 306, 228, 8, 3, 0, 'rgba(80,70,140,.28)');
    // [k27] 달 위 작은 돌
    if (d.has(27)) { ell(c, 120, 224, 7.5, 4.2, 0, '#7f78b4'); ell(c, 118.4, 222.6, 3.2, 1.5, -0.3, '#b9b2e0'); }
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
      rrect(c, x - 13, 202, 13, 5.5, 2.7, d.has(26) ? '#ffcc3d' : '#7f8ac8'); rrect(c, x, 202, 13, 5.5, 2.7, d.has(26) ? '#ffcc3d' : '#7f8ac8'); // [k26] 로봇 발 색
      // 왼팔
      rrect(c, x - 22, 160, 9, 24, 4.5, '#c7d1f5');
      // 오른팔 (손 흔들기)
      c.save(); c.translate(x + 15, 164); c.rotate(-0.55); rrect(c, 0, -20, 9, 26, 4.5, '#dfe6ff'); c.restore();
      circ(c, x + 26, 142, 5.6, d.has(25) ? '#35e3c2' : '#ffcc3d'); // [k25] 로봇 손 공 색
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
      [88, [[6, 20, '#4b63d8'], [8, 23, '#d94a55'], [6, 18, '#f3e2c0'], [7, 22, '#2fb7a5'], [6, 17, '#e8b23a'], [9, 24, '#8a56d6'], [6, 19, '#2fb7a5'], [7, 21, d.has(21) ? '#35e3c2' : '#d94a55']]], // [k21] 책등 색
      [118, [[8, 22, '#e8b23a'], [6, 19, '#8a56d6'], [7, 23, '#4b63d8'], [6, 18, '#d94a55'], [8, 21, '#f3e2c0'], [6, 20, '#2fb7a5'], [7, 22, '#e8b23a']]],
      [148, [[7, 21, '#2fb7a5'], [6, 18, '#d94a55'], [8, 23, '#8a56d6'], [6, 19, '#e8b23a'], [7, 20, '#4b63d8'], [8, 22, d.has(24) ? '#ff9a3c' : '#f3e2c0']]] // [k24] 책등 색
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
    if (d.has(23)) { starPath(c, 190, 90, 5.2, 5, 0.48); c.fillStyle = '#ffe08a'; c.fill(); } // [k23] 창문 밖 반짝별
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
      circ(c, cx, cy, 23, '#5c3218'); circ(c, cx, cy, 20.5, d.has(22) ? '#3a6bd8' : '#8a5330'); circ(c, cx, cy, 17, '#fff3d6'); // [k22] 시계 테두리 색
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
    if (!d.has(20)) { line(c, -8, -4, 4, 2, 1.4, '#d94a55'); line(c, 4, -4, -8, 2, 1.4, '#d94a55'); } // [k20] 지도 위 X 표시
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
    circ(c, 160, 215, 5, d.has(27) ? '#35e3c2' : '#ffcc3d'); circ(c, 158.6, 213.6, 1.6, 'rgba(255,255,255,.7)'); // [k27] 서랍 손잡이 색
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
      ell(c, x - 4, 156.4, 2.7, 3.3, 0, d.has(25) ? '#7ff5d0' : '#ffd15c'); ell(c, x + 4, 156.4, 2.7, 3.3, 0, d.has(25) ? '#7ff5d0' : '#ffd15c'); // [k25] 고양이 눈 색
      ell(c, x - 4, 156.4, 1.1, 2.8, 0, '#1a1030'); ell(c, x + 4, 156.4, 1.1, 2.8, 0, '#1a1030');
      poly(c, [[x - 1.4, 160.4], [x + 1.4, 160.4], [x, 161.8]], '#ff9fb8');
      line(c, x - 6, 162, x - 13, 160.4, 0.9, 'rgba(255,255,255,.5)'); line(c, x - 6, 163.4, x - 13, 164.6, 0.9, 'rgba(255,255,255,.5)');
      line(c, x + 6, 162, x + 13, 160.4, 0.9, 'rgba(255,255,255,.5)'); line(c, x + 6, 163.4, x + 13, 164.6, 0.9, 'rgba(255,255,255,.5)');
      rrect(c, x - 8.4, 165.6, 16.8, 3, 1.5, '#d94a55');
      circ(c, x, 168.6, 2.2, '#ffd15c');
    })();
    // 잉크병과 깃펜
    rrect(c, 282, 172, 13, 12, 3, d.has(26) ? '#7a2aaa' : '#1c2a80'); rrect(c, 284.4, 174.4, 3, 6, 1.4, 'rgba(140,170,255,.55)'); // [k26] 잉크병 색
    line(c, 288, 172, 299, 152, 1.8, '#fff7ea');
    c.save(); c.translate(298, 152); c.rotate(-0.55); ell(c, 0, -8, 4.4, 10, 0, d.has(28) ? '#ffb3c8' : '#fff7ea'); c.restore(); // [k28] 깃펜 깃털 색
  }
  function flame(c, x, y) {
    var fg = c.createRadialGradient(x, y + 2, 1, x, y, 8);
    fg.addColorStop(0, '#fff7c0'); fg.addColorStop(0.5, '#ffc94a'); fg.addColorStop(1, '#ff8a2e');
    c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + 6.5, y - 1, x, y - 8); c.quadraticCurveTo(x - 6.5, y - 1, x, y + 3); c.closePath();
    c.fillStyle = fg; c.fill();
  }

  /* ════════════════════════════════════════════
     STAGE 5 · 공룡 탐험 계곡
     차이: 0 화산 연기 · 1 브라키오 나뭇잎 · 2 티라노 등가시 · 3 하늘의 익룡 · 4 둥지의 알 하나
     ════════════════════════════════════════════ */
  function palmTree(c, bx, by, tx, ty, sc) {
    c.beginPath(); c.moveTo(bx - 4 * sc, by);
    c.quadraticCurveTo((bx + tx) / 2 - 6 * sc, (by + ty) / 2, tx - 2.4 * sc, ty);
    c.lineTo(tx + 2.4 * sc, ty);
    c.quadraticCurveTo((bx + tx) / 2 + 6 * sc, (by + ty) / 2, bx + 4 * sc, by);
    c.closePath(); c.fillStyle = '#8a5a2e'; c.fill();
    c.strokeStyle = 'rgba(70,40,16,.5)'; c.lineWidth = 1.2 * sc; c.lineCap = 'round';
    for (var k = 1; k <= 4; k++) {
      var t = k / 5, mx = bx + (tx - bx) * t, my = by + (ty - by) * t;
      c.beginPath(); c.moveTo(mx - 3.6 * sc, my); c.quadraticCurveTo(mx, my + 1.6 * sc, mx + 3.6 * sc, my); c.stroke();
    }
    c.lineCap = 'butt';
    var lv = [[-2.9, 29, 8, '#1f8f58'], [-2.35, 32, 9, '#34b873'], [-1.85, 29, 8, '#22945a'], [-1.3, 25, 7, '#34b873'], [-0.85, 29, 9, '#1f8f58'], [-0.35, 32, 9, '#34b873'], [0.22, 29, 8, '#22945a']];
    for (var i = 0; i < lv.length; i++) palmLeaf(c, tx, ty, lv[i][0], lv[i][1] * sc, lv[i][2] * sc, lv[i][3]);
  }
  function drawEgg(c, x, y, col, spot) {
    ell(c, x, y, 6.5, 8.5, 0, col);
    ell(c, x - 2, y - 3, 2.4, 3.6, -0.3, 'rgba(255,255,255,.55)');
    circ(c, x + 1.6, y + 1.4, 1.5, spot); circ(c, x - 1.8, y + 3.4, 1.2, spot); circ(c, x + 2.6, y - 2.2, 1.1, spot);
  }
  function drawDino(c, d) {
    var i;
    // 노을 하늘
    c.fillStyle = vgrad(c, 0, 150, [[0, '#ff9b63'], [0.5, '#ffc46e'], [1, '#ffe9a6']]);
    c.fillRect(0, 0, W, 150);
    // 해
    circ(c, 284, 36, 27, 'rgba(255,244,180,.32)');
    circ(c, 284, 36, 15, d.has(20) ? '#ffd98a' : '#fff4b0'); // [k20] 해 색깔
    // 구름
    cloud(c, 104, 78, 0.55, 0.8);
    cloud(c, 232, 66, 0.5, 0.78);
    // [k28] 하늘의 작은 새
    if (d.has(28)) {
      c.strokeStyle = '#7a2f4a'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(132, 46); c.quadraticCurveTo(136, 40, 140, 45); c.quadraticCurveTo(144, 40, 148, 46); c.stroke(); c.lineCap = 'butt';
    }
    // 화산
    poly(c, [[2, 154], [54, 54], [60, 50], [72, 50], [78, 54], [132, 154]], vgrad(c, 50, 154, [[0, '#7d4a72'], [0.6, '#5a3160'], [1, '#3f2250']]));
    line(c, 59, 58, 40, 120, 1.6, 'rgba(255,220,220,.18)');
    line(c, 71, 60, 90, 122, 1.6, 'rgba(255,220,220,.14)');
    // 분화구
    ell(c, 66, 53, 10, 3.8, 0, '#ff7a3c');
    ell(c, 66, 53, 6.4, 2.2, 0, '#ffd166');
    // 용암 줄기
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(60, 56); c.bezierCurveTo(52, 80, 64, 100, 46, 132); c.strokeStyle = '#ff6a38'; c.lineWidth = 4.6; c.stroke();
    if (!d.has(21)) { c.beginPath(); c.moveTo(72, 56); c.bezierCurveTo(74, 78, 82, 92, 76, 114); c.strokeStyle = '#ff8a3c'; c.lineWidth = 3.6; c.stroke(); } // [k21] 용암 줄기 하나
    c.lineCap = 'butt';
    // 연기 (차이 0)
    if (!d.has(0)) {
      circ(c, 66, 27, 6.2, '#f4e9e0');
      circ(c, 57, 20, 4.6, '#ead9d0');
      circ(c, 74, 17, 4.6, '#f8efe8');
      circ(c, 65, 20, 3.2, '#fff7f0');
    }
    // 먼 산
    poly(c, [[126, 154], [160, 116], [186, 136], [226, 104], [262, 134], [296, 112], [320, 140], [320, 154]], '#8f5478');
    poly(c, [[150, 154], [196, 122], [232, 146], [268, 126], [320, 152], [320, 154]], '#713f6a');
    // 땅
    c.beginPath(); c.moveTo(0, 150); c.bezierCurveTo(80, 140, 200, 152, 320, 140);
    c.lineTo(320, 240); c.lineTo(0, 240); c.closePath();
    c.fillStyle = vgrad(c, 142, 240, [[0, '#8fd46a'], [0.45, '#5fb556'], [1, '#3c8a48']]); c.fill();
    // 강
    c.beginPath(); c.moveTo(0, 168); c.bezierCurveTo(70, 158, 150, 176, 220, 166); c.bezierCurveTo(260, 160, 290, 168, 320, 162);
    c.lineTo(320, 180); c.bezierCurveTo(280, 186, 250, 180, 210, 184); c.bezierCurveTo(140, 192, 70, 176, 0, 186); c.closePath();
    c.fillStyle = vgrad(c, 158, 190, [[0, '#8be6f2'], [1, '#4bb9e0']]); c.fill();
    var wv = [[28, 174], [86, 170], [244, 172], [294, 170]];
    for (i = 0; i < wv.length; i++) {
      if (d.has(22) && i === 2) continue; // [k22] 강물 물결 하나
      c.beginPath(); c.moveTo(wv[i][0] - 9, wv[i][1]); c.quadraticCurveTo(wv[i][0], wv[i][1] - 3, wv[i][0] + 9, wv[i][1]);
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke();
    }
    c.lineCap = 'butt';
    // 왼쪽 야자수
    palmTree(c, 20, 190, 30, 134, 0.9);
    // 오른쪽 야자수
    palmTree(c, 312, 200, 300, 148, 0.82);
    // 브라키오사우루스
    (function () {
      var g1 = '#4fa86a', g2 = '#7fd48a', g3 = '#368a56';
      // 꼬리
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(180, 118); c.quadraticCurveTo(152, 112, 138, 96); c.strokeStyle = g1; c.lineWidth = 9; c.stroke();
      c.lineCap = 'butt';
      // 다리
      rrect(c, 183, 130, 13, 44, 6, g3); rrect(c, 215, 130, 13, 44, 6, g3);
      rrect(c, 179, 168, 20, 7, 3.5, '#2f7d4c'); rrect(c, 213, 168, 20, 7, 3.5, '#2f7d4c');
      // 몸통
      ell(c, 206, 118, 34, 22, 0, g1);
      ell(c, 208, 126, 24, 11, 0, d.has(23) ? '#a8e8a6' : g2); // [k23] 브라키오 배 색
      // 목
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(226, 110); c.quadraticCurveTo(254, 96, 263, 62); c.strokeStyle = g1; c.lineWidth = 13; c.stroke();
      c.lineCap = 'butt';
      // 머리
      ell(c, 266, 55, 11, 7, -0.12, g1);
      circ(c, 268, 52.5, 2.1, '#ffffff'); circ(c, 268.9, 52.5, 1.05, '#143020');
      circ(c, 275.2, 53.8, 0.9, '#2a6a40');
      c.beginPath(); c.arc(271, 58, 5, 0.1 * Math.PI, 0.75 * Math.PI); c.strokeStyle = '#2a6a40'; c.lineWidth = 1.4; c.stroke();
      // 등 점무늬
      circ(c, 198, 108, 3, '#3b8f5a'); circ(c, 212, 101, 2.6, '#3b8f5a'); circ(c, 190, 118, 2.2, '#3b8f5a'); circ(c, 220, 114, 2.2, '#3b8f5a');
      // 입에 문 나뭇잎 (차이 1)
      if (!d.has(1)) {
        line(c, 274, 58, 284, 55, 1.8, '#2f7d4c');
        ell(c, 289, 53, 6.2, 3.3, -0.45, '#7be07b');
        line(c, 284, 55.5, 293, 51, 1, 'rgba(20,80,30,.5)');
      }
    })();
    // 티라노사우루스
    (function () {
      var r1 = '#e0653f', r2 = '#ff9a70', r3 = '#b0462a';
      // 꼬리
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(96, 158); c.quadraticCurveTo(72, 150, 54, 132); c.strokeStyle = r1; c.lineWidth = 11; c.stroke();
      c.lineCap = 'butt';
      // 뒷다리
      rrect(c, 116, 168, 11, 30, 5, r3); rrect(c, 113, 192, 19, 8, 4, r3);
      // 몸통
      ell(c, 112, 158, 22, 17, 0, r1);
      ell(c, 117, 164, 12, 9, 0, d.has(25) ? '#ffd166' : r2); // [k25] 티라노 배 색
      // 앞다리
      rrect(c, 102, 174, 12, 28, 5, r1); rrect(c, 99, 196, 20, 8, 4, r1);
      // 작은 팔
      line(c, 128, 154, 136, 160, 4.2, r1); line(c, 136, 160, 133, 165, 3.4, r1);
      // 머리
      ell(c, 130, 136, 14, 11, -0.25, r1);
      // 입 + 아래턱
      poly(c, [[134, 140], [152, 136], [148, 148], [136, 148]], '#7a2a1e');
      poly(c, [[134, 140], [138, 131], [153, 134], [152, 137]], r1);
      poly(c, [[142, 137], [144, 142], [146, 136.5]], '#fff7ea');
      poly(c, [[147, 136.5], [149, 141], [151, 136]], '#fff7ea');
      // 눈
      circ(c, 138, 130.5, 2.2, '#ffffff'); circ(c, 139, 130.5, 1.1, '#141414');
      // 등가시 (차이 2)
      if (!d.has(2)) {
        poly(c, [[92, 148], [90, 137], [99, 146]], '#ffd166');
        poly(c, [[102, 144], [103, 131], [111, 143]], '#ffd166');
        poly(c, [[113, 143], [117, 131], [122, 144]], '#ffd166');
      }
    })();
    // 익룡 (차이 3)
    if (!d.has(3)) {
      c.save(); c.translate(184, 40);
      c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-14, -12, -25, -4); c.quadraticCurveTo(-16, -5, -10, 4); c.closePath();
      c.fillStyle = '#4a2c52'; c.fill();
      c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(14, -12, 25, -4); c.quadraticCurveTo(16, -5, 10, 4); c.closePath(); c.fill();
      ell(c, 0, 3, 5, 4, 0, '#4a2c52');
      circ(c, 4, 1, 3.2, '#4a2c52');
      poly(c, [[6, 0], [15, 2.5], [6, 4]], '#f0a24a');
      poly(c, [[2, -1], [-1, -7], [4, -2]], '#4a2c52');
      c.restore();
    }
    // 둥지 + 알
    ell(c, 164, 214, 27, 8, 0, '#b98a4a');
    ell(c, 164, 212, 21, 5.5, 0, '#8f6631');
    drawEgg(c, 149, 205, d.has(26) ? '#cfe9ff' : '#fff3d6', '#ffb04a'); // [k26] 알 색
    drawEgg(c, 160, 202, '#ffe9c4', '#7fd48a');
    if (!d.has(4)) drawEgg(c, 174, 205, '#fff3d6', '#ff8f6b');
    // 화석 바위
    ell(c, 246, 220, 26, 12, 0, '#8a8f9c');
    ell(c, 246, 216, 18, 8, 0, '#a7adba');
    if (!d.has(27)) { // [k27] 화석 소용돌이
    c.beginPath();
    for (i = 0; i <= 40; i++) { var fa = i * 0.34, fr = 1.5 + i * 0.16; var fx = 246 + Math.cos(fa) * fr, fy = 216 + Math.sin(fa) * fr; if (i) c.lineTo(fx, fy); else c.moveTo(fx, fy); }
    c.strokeStyle = '#5b6170'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    }
    // 풀숲
    var tufts = [[88, 228], [130, 232], [206, 236], [300, 226], [22, 230]];
    for (i = 0; i < tufts.length; i++) {
      if (d.has(24) && i === 1) continue; // [k24] 풀숲 한 포기
      line(c, tufts[i][0], tufts[i][1], tufts[i][0] - 4, tufts[i][1] - 7, 1.8, '#2f7d4c');
      line(c, tufts[i][0], tufts[i][1], tufts[i][0], tufts[i][1] - 9, 1.8, '#3fa45c');
      line(c, tufts[i][0], tufts[i][1], tufts[i][0] + 4, tufts[i][1] - 7, 1.8, '#2f7d4c');
    }
  }

  /* ════════════════════════════════════════════
     STAGE 6 · 별빛 캠핑장
     차이: 0 보름달 · 1 별자리 · 2 텐트 깃발 · 3 마시멜로 · 4 부엉이
     ════════════════════════════════════════════ */
  var CAMP_STARS = [[16, 20, 1.1, .8], [34, 66, 1, .6], [52, 28, .9, .7], [120, 14, 1.2, .8], [146, 52, .9, .6], [162, 26, 1, .75], [186, 64, 1.1, .7], [204, 18, .9, .6], [224, 52, 1, .7], [244, 74, .9, .55], [300, 56, 1.2, .8], [310, 24, 1, .7], [268, 88, .9, .6], [140, 84, 1, .6], [104, 92, .9, .6], [176, 96, 1.1, .7], [236, 20, .8, .5], [70, 98, .9, .55], [20, 104, 1, .6], [304, 96, 1, .6], [46, 12, .9, .6], [188, 34, .8, .5], [298, 78, .9, .55], [150, 112, .8, .5]];
  function pineTree(c, x, top, base, w, col, col2) {
    // 줄기
    rrect(c, x - 3, base - 16, 6, 18, 2, '#3a2416');
    // 잎 3단
    for (var k = 0; k < 3; k++) {
      var y0 = top + k * (base - top - 18) / 3, y1 = top + (k + 1) * (base - top - 12) / 3 + 6;
      poly(c, [[x, y0], [x + w * (0.62 + k * 0.19), y1], [x - w * (0.62 + k * 0.19), y1]], col);
      poly(c, [[x, y0], [x + w * (0.62 + k * 0.19), y1], [x + w * 0.1, y1]], col2);
    }
  }
  function drawBar(c, a, b, r, col) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    var nx = -dy / L * r, ny = dx / L * r;
    poly(c, [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], col);
  }
  function drawCamp(c, d) {
    var i;
    // 밤하늘
    c.fillStyle = vgrad(c, 0, 200, [[0, '#070d36'], [0.5, '#132168'], [1, '#27397e']]);
    c.fillRect(0, 0, W, H);
    // 은하수
    c.save(); c.globalAlpha = 0.14; c.fillStyle = '#9db8ff';
    c.beginPath(); c.ellipse(150, 76, 150, 16, -0.28, 0, Math.PI * 2); c.fill(); c.restore();
    // 별
    for (i = 0; i < CAMP_STARS.length; i++) {
      c.globalAlpha = CAMP_STARS[i][3]; circ(c, CAMP_STARS[i][0], CAMP_STARS[i][1], CAMP_STARS[i][2], '#ffffff');
    }
    c.globalAlpha = 1;
    // [k26] 별똥별 한 줄
    if (d.has(26)) {
      line(c, 210, 36, 233, 21, 2.4, 'rgba(255,240,180,.9)');
      starPath(c, 235, 19, 4.6, 4, 0.36); c.fillStyle = '#fff1b0'; c.fill();
    }
    // 별자리 (차이 1)
    var cp = [[70, 56], [82, 44], [94, 46], [104, 34], [118, 36], [124, 48], [112, 58]];
    if (!d.has(1)) {
      c.beginPath();
      for (i = 0; i < cp.length; i++) { if (i) c.lineTo(cp[i][0], cp[i][1]); else c.moveTo(cp[i][0], cp[i][1]); }
      c.strokeStyle = 'rgba(170,205,255,.85)'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
    }
    for (i = 0; i < cp.length; i++) {
      if (i === 4) {
        if (!d.has(1)) { starPath(c, cp[i][0], cp[i][1], 7, 5, 0.45); c.fillStyle = '#ffe58a'; c.fill(); }
        else circ(c, cp[i][0], cp[i][1], 2, '#ffffff');
      } else circ(c, cp[i][0], cp[i][1], 2.3, '#dbe8ff');
    }
    // 달 (차이 0: 초승달 vs 보름달)
    circ(c, 268, 40, 27, 'rgba(255,240,170,.16)');
    if (d.has(0)) {
      circ(c, 268, 40, 14, '#f7e7a0');
      circ(c, 263, 36, 3.4, 'rgba(210,180,110,.5)'); circ(c, 272, 44, 4.2, 'rgba(210,180,110,.42)'); circ(c, 274, 34, 2.2, 'rgba(210,180,110,.45)');
    } else {
      c.beginPath();
      c.arc(268, 40, 14, 0.205, 4.689, false);
      c.arc(274, 35, 11, 4.100, 0.795, true);
      c.closePath(); c.fillStyle = '#fff4b8'; c.fill();
    }
    // 땅
    c.beginPath(); c.moveTo(0, 198); c.bezierCurveTo(90, 186, 210, 188, 320, 198); c.lineTo(320, 240); c.lineTo(0, 240); c.closePath();
    c.fillStyle = vgrad(c, 186, 240, [[0, '#1e4a48'], [1, '#102c34']]); c.fill();
    // [k27] 나무 그루터기
    if (d.has(27)) { ell(c, 300, 223, 9.5, 4.6, 0, '#6a4428'); ell(c, 300, 221, 7, 3, 0, '#c9965a'); ell(c, 300, 221, 3.4, 1.5, 0, '#8a5c34'); }
    // [k28] 작은 돌멩이
    if (d.has(28)) { ell(c, 18, 228, 8, 3.8, 0, '#3f6f68'); ell(c, 16.4, 226.8, 3.6, 1.5, -0.2, '#5d8f86'); }
    // 소나무 (왼쪽/오른쪽)
    pineTree(c, 20, 118, 206, 26, '#123a38', '#1a4d48');
    if (d.has(22)) { starPath(c, 20, 110, 5.5, 5, 0.46); c.fillStyle = '#ffe58a'; c.fill(); } // [k22] 소나무 위 별
    pineTree(c, 302, 104, 208, 30, '#123a38', '#1a4d48');
    // 부엉이 가지
    drawBar(c, [240, 158], [294, 152], 2.6, '#3a2416');
    // 텐트
    (function () {
      var tx = 78, base = 212, apex = 128;
      ell(c, tx, base + 2, 62, 9, 0, 'rgba(4,10,40,.4)');
      poly(c, [[tx - 58, base], [tx, apex], [tx + 58, base]], vgrad(c, apex, base, [[0, '#ffb347'], [1, '#e07a1f']]));
      poly(c, [[tx, apex], [tx + 58, base], [tx + 16, base]], 'rgba(120,50,0,.28)');
      poly(c, [[tx - 16, base], [tx, apex + 34], [tx + 16, base]], '#3a2410');
      if (!d.has(23)) line(c, tx, apex + 34, tx, base, 1.6, 'rgba(255,220,150,.35)'); // [k23] 텐트 문 가운데 선
      line(c, tx - 58, base, tx - 70, base + 6, 1.6, '#d9c9a0');
      line(c, tx + 58, base, tx + 70, base + 6, 1.6, '#d9c9a0');
      // 깃대
      line(c, tx, apex, tx, apex - 22, 2.2, '#f0e2c0');
      // 깃발 (차이 2)
      if (!d.has(2)) {
        poly(c, [[tx + 1, apex - 22], [tx + 16, apex - 17], [tx + 1, apex - 11]], '#ff5f6b');
      }
    })();
    // 랜턴 (텐트 옆)
    ell(c, 24, 206, 13, 3.6, 0, 'rgba(4,10,40,.4)');
    rrect(c, 17, 190, 14, 17, 5, '#ffd166');
    rrect(c, 19, 192, 10, 11, 3.5, d.has(21) ? '#cfe4ff' : '#fff3b0'); // [k21] 랜턴 불빛 색
    rrect(c, 15.5, 186, 17, 5, 2.4, '#8a6a3a');
    c.beginPath(); c.arc(24, 187, 6, Math.PI, 0); c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.8; c.stroke();
    // [k24] 텐트 옆 버섯
    if (d.has(24)) {
      rrect(c, 50, 218, 4, 8, 1.5, '#fff0d8');
      ell(c, 52, 217, 7, 4.2, 0, '#ff6a6a');
      circ(c, 49.5, 215.8, 1.3, '#fff0d8'); circ(c, 54, 216.4, 1.1, '#fff0d8');
    }
    // 모닥불
    var fg = c.createRadialGradient(160, 198, 4, 160, 198, 64);
    fg.addColorStop(0, 'rgba(255,170,70,.4)'); fg.addColorStop(0.5, 'rgba(255,140,60,.15)'); fg.addColorStop(1, 'rgba(255,140,60,0)');
    c.fillStyle = fg; c.beginPath(); c.arc(160, 198, 64, 0, Math.PI * 2); c.fill();
    ell(c, 160, 217, 28, 7, 0, '#4a4f66');
    ell(c, 160, 215, 22, 5, 0, '#2c3048');
    line(c, 144, 213, 176, 205, 6, '#7a4a24'); line(c, 176, 213, 144, 205, 6, '#8a5a2e');
    poly(c, [[146, 211], [152, 188], [158, 199], [160, 180], [164, 199], [170, 190], [175, 211]], vgrad(c, 180, 211, [[0, '#ffe066'], [0.55, '#ff9f2e'], [1, '#ff5f2e']]));
    poly(c, [[154, 211], [158, 196], [160, 188], [163, 197], [167, 211]], d.has(20) ? '#ffcf5a' : '#fff3a0'); // [k20] 속불꽃 색
    // 마시멜로 꼬치
    line(c, 132, 185, 194, 165, 2, '#d9b98a');
    ell(c, 153, 178.5, 5.4, 4.4, -0.3, d.has(25) ? '#f2b56a' : '#fff7ea'); // [k25] 마시멜로 구운 색
    ell(c, 151.6, 176.8, 2.6, 1.6, -0.3, 'rgba(255,255,255,.7)');
    if (!d.has(3)) {
      ell(c, 174, 171.8, 5.4, 4.4, -0.3, '#fff7ea');
      ell(c, 172.6, 170.1, 2.6, 1.6, -0.3, 'rgba(255,255,255,.7)');
    }
    // 부엉이 (차이 4)
    if (!d.has(4)) {
      var ox = 266, oy = 140;
      ell(c, ox, oy + 5, 11.5, 14.5, 0, '#8a6644');
      ell(c, ox, oy + 8, 7.5, 8.5, 0, '#d9c4a0');
      ell(c, ox - 9.6, oy + 6, 3.8, 8.6, 0.25, '#6e4d30'); ell(c, ox + 9.6, oy + 6, 3.8, 8.6, -0.25, '#6e4d30');
      poly(c, [[ox - 9, oy - 8], [ox - 11, oy - 15], [ox - 2, oy - 11]], '#6e4d30');
      poly(c, [[ox + 9, oy - 8], [ox + 11, oy - 15], [ox + 2, oy - 11]], '#6e4d30');
      circ(c, ox, oy - 4, 10, '#9a7450');
      circ(c, ox - 4, oy - 5, 4.2, '#ffe07a'); circ(c, ox + 4, oy - 5, 4.2, '#ffe07a');
      circ(c, ox - 4, oy - 5, 2, '#1a1208'); circ(c, ox + 4, oy - 5, 2, '#1a1208');
      poly(c, [[ox - 2, oy - 1], [ox + 2, oy - 1], [ox, oy + 3]], '#ff9f2e');
      line(c, ox - 5, oy + 17, ox - 5, oy + 20, 2, '#ffcc3d'); line(c, ox + 5, oy + 17, ox + 5, oy + 20, 2, '#ffcc3d');
    }
  }

  /* ════════════════════════════════════════════
     STAGE 7 · 야시장 푸드 거리
     차이: 0 빠진 홍등 · 1 풍선 색 · 2 시계 · 3 간판 물고기 · 4 강아지
     ════════════════════════════════════════════ */
  function drawLantern(c, x, y) {
    line(c, x, y - 12, x, y - 9, 1.6, '#ffd166');
    ell(c, x, y, 7.6, 9, 0, '#e63946');
    ell(c, x, y, 4.4, 8, 0, '#ff6b74');
    rrect(c, x - 4.4, y - 10.5, 8.8, 3, 1.4, '#ffcc3d');
    rrect(c, x - 4.4, y + 7.5, 8.8, 3, 1.4, '#ffcc3d');
    line(c, x, y + 10.5, x, y + 16, 2, '#ffcc3d');
    ell(c, x, y + 17.5, 2.2, 3.4, 0, '#ffcc3d');
  }
  function drawBalloon(c, x, y, r, col) {
    ell(c, x, y, r * 0.88, r, 0, col);
    ell(c, x - r * 0.28, y - r * 0.3, r * 0.24, r * 0.36, -0.5, 'rgba(255,255,255,.4)');
    poly(c, [[x - r * 0.2, y + r * 0.9], [x + r * 0.2, y + r * 0.9], [x, y + r * 1.12]], col);
  }
  function drawMarket(c, d) {
    var i;
    // 밤하늘
    c.fillStyle = vgrad(c, 0, 132, [[0, '#101650'], [0.55, '#282a80'], [1, '#5a3590']]);
    c.fillRect(0, 0, W, 132);
    // 별
    var st = [[24, 14, 1], [58, 22, .9], [96, 12, 1.1], [134, 18, .8], [206, 16, 1], [250, 12, 1], [286, 22, .9], [312, 42, .8], [40, 44, .8], [126, 34, .8], [290, 62, .8]];
    c.globalAlpha = 0.8;
    for (i = 0; i < st.length; i++) circ(c, st[i][0], st[i][1], st[i][2], '#ffffff');
    c.globalAlpha = 1;
    // 뒷 건물 실루엣
    poly(c, [[0, 132], [0, 84], [36, 84], [36, 66], [74, 66], [74, 96], [110, 96], [110, 60], [150, 60], [150, 90], [192, 90], [192, 70], [236, 70], [236, 50], [268, 50], [268, 84], [300, 84], [300, 66], [320, 66], [320, 132]], '#1c1f66');
    for (i = 0; i < 9; i++) {
      if (d.has(20) && i === 5) continue; // [k20] 뒷 건물 불 켜진 창
      var wx = 12 + i * 34, wy = 74 + (i % 3) * 8;
      rrect(c, wx, wy, 10, 8, 2, i % 2 ? 'rgba(255,214,120,.55)' : 'rgba(255,170,120,.4)');
    }
    // 거리 바닥
    c.fillStyle = vgrad(c, 150, 240, [[0, '#3a2f6a'], [1, '#221a48']]);
    c.fillRect(0, 150, W, 90);
    // [k28] 바닥의 나무 상자
    if (d.has(28)) {
      rrect(c, 11, 218, 20, 14, 3, '#a86c3c');
      line(c, 14, 224.5, 28, 224.5, 1.4, 'rgba(60,30,10,.45)');
      line(c, 14, 228.5, 28, 228.5, 1.4, 'rgba(60,30,10,.45)');
      rrect(c, 11, 218, 20, 4, 2, '#c98a4a');
    }
    // 홍등 줄
    c.beginPath(); c.moveTo(-4, 26); c.quadraticCurveTo(160, 48, 324, 26); c.strokeStyle = 'rgba(255,220,170,.55)'; c.lineWidth = 1.6; c.stroke();
    var lant = [[28, 30], [66, 33], [104, 37], [198, 37], [268, 32], [304, 29]];
    for (i = 0; i < lant.length; i++) {
      line(c, lant[i][0], lant[i][1], lant[i][0], lant[i][1] + 6, 1.4, 'rgba(255,220,170,.65)');
      drawLantern(c, lant[i][0], lant[i][1] + 14);
    }
    // 230 자리 홍등 (차이 0)
    line(c, 230, 35, 230, 40, 1.4, 'rgba(255,220,170,.65)');
    if (!d.has(0)) drawLantern(c, 230, 47);
    // [k26] 홍등 하나 더
    if (d.has(26)) {
      line(c, 140, 38, 140, 44, 1.4, 'rgba(255,220,170,.65)');
      drawLantern(c, 140, 50);
    }
    // 왼쪽 부스 (붕어빵)
    rrect(c, 6, 132, 112, 72, 8, vgrad(c, 132, 204, [[0, '#8a3f5a'], [1, '#5a2440']]));
    rrect(c, 14, 176, 96, 20, 5, 'rgba(255,220,190,.16)');
    for (i = 0; i < 7; i++) {
      var ax = 6 + i * 16;
      var acol = i % 2 ? '#fff4e0' : '#ff5f6b';
      if (d.has(21) && i === 2) acol = '#ffcc3d'; // [k21] 차양 줄무늬 색
      poly(c, [[ax, 132], [ax + 16, 132], [ax + 14, 116], [ax + 2, 116]], acol);
    }
    rrect(c, 4, 112, 116, 5.5, 2.7, '#ffd9a0');
    // 간판 (차이 3: 물고기 그림)
    rrect(c, 38, 148, 72, 28, 6, '#fff3d6', '#e0a24a', 2);
    c.fillStyle = '#7a2a1e'; c.font = '400 9px Jua, Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('붕어빵', 79, 163);
    if (!d.has(3)) drawFish(c, 66, 163, 0.95, '#ff5f4a', 1);
    // 풍선 (차이 1)
    line(c, 36, 118, 29, 94, 1.2, 'rgba(255,255,255,.55)');
    line(c, 36, 118, 44, 86, 1.2, 'rgba(255,255,255,.55)');
    line(c, 36, 118, 38, 108, 1.2, 'rgba(255,255,255,.55)');
    drawBalloon(c, 28, 86, 10, '#4b8bff');
    drawBalloon(c, 44, 76, 11, d.has(1) ? '#35d98a' : '#ff5f6b');
    drawBalloon(c, 38, 100, 9, d.has(22) ? '#ff7fb0' : '#ffcc3d'); // [k22] 노란 풍선 색
    // 가운데 부스 (타코야키)
    rrect(c, 122, 136, 92, 68, 8, vgrad(c, 136, 204, [[0, '#2a4a9a'], [1, '#1a2c66']]));
    rrect(c, 130, 176, 76, 20, 5, 'rgba(200,225,255,.14)');
    for (i = 0; i < 6; i++) {
      var bx = 122 + i * 15.34;
      var bcol = i % 2 ? '#ffe28a' : '#3d7bff';
      if (d.has(23) && i === 1) bcol = '#ff9a4a'; // [k23] 차양 줄무늬 색
      poly(c, [[bx, 136], [bx + 15.34, 136], [bx + 13.6, 120], [bx + 1.7, 120]], bcol);
    }
    rrect(c, 120, 116, 96, 5.5, 2.7, '#ffe9b0');
    c.fillStyle = 'rgba(255,243,214,.88)'; c.font = '400 11px Jua, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('타코야키', 168, 158);
    // 시계 기둥 + 시계 (차이 2)
    line(c, 168, 62, 168, 116, 4, '#c9a25a');
    if (!d.has(2)) {
      circ(c, 168, 44, 18, '#8a5a2e');
      circ(c, 168, 44, 15, '#fff3c0');
      for (i = 0; i < 12; i++) { var ca = i * Math.PI / 6; line(c, 168 + Math.cos(ca) * 11.4, 44 + Math.sin(ca) * 11.4, 168 + Math.cos(ca) * 13.4, 44 + Math.sin(ca) * 13.4, i % 3 === 0 ? 1.8 : 1, '#8a5a2e'); }
      line(c, 168, 44, 168, 35, 2.4, '#5c3218');
      line(c, 168, 44, 176, 44, 2, '#5c3218');
      circ(c, 168, 44, 2, '#ffcc3d');
    }
    // 오른쪽 부스
    rrect(c, 220, 134, 94, 70, 8, vgrad(c, 134, 204, [[0, '#1f7a6a'], [1, '#12524a']]));
    rrect(c, 228, 176, 78, 20, 5, 'rgba(220,255,240,.14)');
    for (i = 0; i < 6; i++) {
      var cx2 = 220 + i * 15.67;
      var ccol = i % 2 ? '#7ff0d2' : '#1a8a76';
      if (d.has(25) && i === 2) ccol = '#35e3c2'; // [k25] 차양 줄무늬 색
      poly(c, [[cx2, 134], [cx2 + 15.67, 134], [cx2 + 13.9, 119], [cx2 + 1.8, 119]], ccol);
    }
    rrect(c, 218, 115, 98, 5.5, 2.7, '#b9fff0');
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '400 11px Jua, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('호떡', 268, 162);
    // 테이블 + 타코야키 접시
    rrect(c, 118, 204, 92, 8, 4, '#c98a4a');
    line(c, 126, 212, 126, 232, 4, '#8a5a2e'); line(c, 202, 212, 202, 232, 4, '#8a5a2e');
    ell(c, 158, 201, 18, 5.5, 0, '#fff7ea');
    if (!d.has(24)) circ(c, 150, 197, 4.4, '#b5651d'); // [k24] 타코야키 한 알
    circ(c, 158, 195.5, 4.4, '#b5651d'); circ(c, 166, 197, 4.4, '#b5651d');
    circ(c, 154, 194, 1.4, '#7be07b'); circ(c, 162, 193.5, 1.4, '#7be07b');
    // [k27] 테이블 위 소스병
    if (d.has(27)) {
      rrect(c, 192, 189, 8, 13, 2, '#d94a3a');
      rrect(c, 194, 185, 4, 5, 1.5, '#ffcc3d');
    }
    // 강아지 (차이 4)
    if (!d.has(4)) {
      ell(c, 258, 220, 13, 9, 0, '#fff7ea');
      rrect(c, 248, 220, 4.5, 8, 2, '#fff7ea'); rrect(c, 262, 220, 4.5, 8, 2, '#fff7ea');
      circ(c, 250, 198, 9.5, '#fff7ea');
      ell(c, 243, 193, 3.2, 5.2, -0.4, '#e8d9c0'); ell(c, 257, 193, 3.2, 5.2, 0.4, '#e8d9c0');
      circ(c, 247, 198, 1.4, '#2a2018'); circ(c, 253, 198, 1.4, '#2a2018');
      circ(c, 250, 202, 2, '#2a2018');
      rrect(c, 244, 206, 12, 3.4, 1.7, '#e63946');
      c.beginPath(); c.moveTo(270, 218); c.quadraticCurveTo(276, 212, 273, 206); c.strokeStyle = '#fff7ea'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt';
    }
  }

  /* ════════════════════════════════════════════
     STAGE 8 · 해적의 보물섬
     차이: 0 해적 깃발 · 1 앵무새 · 2 보물상자 뚜껑 · 3 나침반 · 4 동굴 보물
     ════════════════════════════════════════════ */
  function drawPirate(c, d) {
    var i;
    // 하늘
    c.fillStyle = vgrad(c, 0, 116, [[0, '#5fc4ff'], [0.6, '#a8e6ff'], [1, '#fff1c8']]);
    c.fillRect(0, 0, W, 118);
    circ(c, 292, 30, 26, 'rgba(255,240,160,.3)');
    circ(c, 292, 30, 14, '#fff0a0');
    cloud(c, 30, 30, 0.7, 0.9);
    if (!d.has(27)) cloud(c, 164, 24, 0.55, 0.82); // [k27] 하늘 구름 하나
    // 바다
    c.fillStyle = vgrad(c, 108, 240, [[0, '#3fb9e0'], [0.45, '#1a86c8'], [1, '#0d5a9a']]);
    c.fillRect(0, 108, W, 132);
    line(c, 0, 110, W, 110, 2, 'rgba(255,255,255,.55)');
    var wv = [[24, 128, 16], [86, 148, 14], [196, 128, 16], [280, 112, 12], [300, 132, 10], [40, 166, 14], [66, 178, 12], [24, 206, 12], [58, 224, 12], [128, 230, 12], [40, 240, 10]];
    for (i = 0; i < wv.length; i++) {
      if (d.has(22) && i === 0) continue; // [k22] 바다 물결 하나
      c.beginPath(); c.moveTo(wv[i][0] - wv[i][2], wv[i][1]); c.quadraticCurveTo(wv[i][0], wv[i][1] - 4, wv[i][0] + wv[i][2], wv[i][1]);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke();
    }
    c.lineCap = 'butt';
    // 해적선
    (function () {
      line(c, 74, 136, 74, 34, 4, '#5a3a20');
      // 돛
      c.beginPath(); c.moveTo(78, 58); c.quadraticCurveTo(112, 74, 104, 104); c.lineTo(78, 104); c.closePath();
      c.fillStyle = '#fff4e0'; c.fill(); c.strokeStyle = 'rgba(120,90,50,.4)'; c.lineWidth = 1.4; c.stroke();
      c.beginPath(); c.moveTo(70, 64); c.quadraticCurveTo(40, 80, 46, 104); c.lineTo(70, 104); c.closePath();
      c.fillStyle = d.has(21) ? '#ffcf9a' : '#ffe9c8'; c.fill(); c.strokeStyle = 'rgba(120,90,50,.35)'; c.lineWidth = 1.4; c.stroke(); // [k21] 왼쪽 돛 색
      // 선체
      c.beginPath(); c.moveTo(18, 118); c.lineTo(126, 118); c.quadraticCurveTo(112, 148, 82, 150); c.lineTo(36, 150); c.quadraticCurveTo(22, 140, 18, 118); c.closePath();
      c.fillStyle = vgrad(c, 118, 152, [[0, '#9a5a2e'], [1, '#5e3218']]); c.fill();
      rrect(c, 20, 122, 104, 7, 2, '#c98a3a');
      circ(c, 44, 136, 4, '#2a1608'); if (!d.has(20)) circ(c, 72, 136, 4, '#2a1608'); circ(c, 100, 136, 4, '#2a1608'); // [k20] 창문 하나
      // 망원경 (갑판 위 장식)
      rrect(c, 104, 112, 20, 5, 2.4, '#ffcc3d');
      // 깃발 (차이 0)
      if (!d.has(0)) {
        c.beginPath(); c.moveTo(75, 34); c.quadraticCurveTo(84, 32, 92, 38); c.lineTo(92, 50); c.quadraticCurveTo(84, 46, 75, 48); c.closePath();
        c.fillStyle = '#1a1a28'; c.fill();
        circ(c, 84, 41, 4.2, '#ffffff');
        rrect(c, 81.8, 43.4, 4.4, 3.8, 1.2, '#ffffff');
        circ(c, 82.7, 41, 1.05, '#1a1a28'); circ(c, 85.3, 41, 1.05, '#1a1a28');
        line(c, 78.5, 49.5, 90, 45.5, 1.2, '#ffffff'); line(c, 78.5, 45.5, 90, 49.5, 1.2, '#ffffff');
      } else {
        c.beginPath(); c.moveTo(75, 34); c.quadraticCurveTo(84, 32, 92, 38); c.lineTo(92, 50); c.quadraticCurveTo(84, 46, 75, 48); c.closePath();
        c.fillStyle = '#ff5f6b'; c.fill();
      }
    })();
    // 섬 모래
    c.beginPath(); c.moveTo(96, 240); c.bezierCurveTo(112, 208, 132, 176, 176, 162);
    c.bezierCurveTo(216, 150, 268, 148, 320, 148); c.lineTo(320, 240); c.closePath();
    c.fillStyle = vgrad(c, 148, 240, [[0, '#ffe7ad'], [1, '#e8b467']]); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; c.stroke();
    // 모래 점
    ell(c, 160, 186, 8, 2.4, 0, 'rgba(200,150,80,.35)'); ell(c, 244, 176, 7, 2.2, 0, 'rgba(200,150,80,.35)'); ell(c, 210, 232, 9, 2.6, 0, 'rgba(200,150,80,.3)');
    // X 표시
    line(c, 186, 190, 196, 200, 3, d.has(23) ? '#3a6bd8' : '#c94a3a'); line(c, 196, 190, 186, 200, 3, d.has(23) ? '#3a6bd8' : '#c94a3a'); // [k23] X 표시 색
    // 바위 언덕 + 동굴
    poly(c, [[226, 168], [244, 122], [268, 110], [296, 116], [318, 146], [320, 168]], vgrad(c, 110, 170, [[0, '#8a7f96'], [1, '#5a506e']]));
    ell(c, 280, 128, 10, 4, -0.4, 'rgba(255,255,255,.12)');
    c.beginPath(); c.moveTo(250, 158); c.lineTo(250, 143); c.arc(264, 143, 14, Math.PI, 0); c.lineTo(278, 158); c.closePath();
    c.fillStyle = '#1c1630'; c.fill();
    // 동굴 속 보물 (차이 4)
    if (!d.has(4)) {
      c.save();
      c.beginPath(); c.moveTo(250, 158); c.lineTo(250, 143); c.arc(264, 143, 14, Math.PI, 0); c.lineTo(278, 158); c.closePath(); c.clip();
      circ(c, 264, 153, 8, '#ffcc3d');
      circ(c, 256, 154, 4.5, '#ffb02e'); circ(c, 271, 155, 4.5, '#ffd95e');
      starPath(c, 264, 146, 4.2, 4, 0.42); c.fillStyle = '#fff3b0'; c.fill();
      c.restore();
    }
    // 야자수
    palmTree(c, 204, 190, 212, 126, 0.85);
    // [k25] 야자 열매
    if (d.has(25)) {
      circ(c, 206, 131, 3.4, '#7a4a24'); circ(c, 214, 132, 3.4, '#7a4a24');
      circ(c, 205, 129.8, 1.2, '#b07840'); circ(c, 213, 130.8, 1.2, '#b07840');
    }
    // 앵무새 (차이 1)
    if (!d.has(1)) {
      var px = 218, py = 138;
      poly(c, [[px - 2, py + 8], [px + 3, py + 8], [px - 5, py + 16], [px - 7, py + 13]], '#3d7bff');
      ell(c, px, py + 3, 6.8, 10, 0, '#ff5f4a');
      ell(c, px + 4, py + 4, 3.6, 7, -0.2, '#ffcc3d');
      circ(c, px + 2, py - 10, 5.8, '#ff5f4a');
      poly(c, [[px + 2, py - 12], [px - 2, py - 17], [px + 5, py - 15]], '#ffcc3d');
      poly(c, [[px + 7, py - 12], [px + 12, py - 9], [px + 7, py - 7]], '#ffb02e');
      circ(c, px + 4, py - 10.5, 1.6, '#ffffff'); circ(c, px + 4.4, py - 10.5, 0.8, '#141414');
      line(c, px - 1, py + 12, px - 1, py + 15, 1.6, '#7a4a20'); line(c, px + 3, py + 12, px + 3, py + 15, 1.6, '#7a4a20');
    }
    // 보물상자 (차이 2)
    (function () {
      var cx = 150, cy = 204;
      ell(c, cx, cy + 16, 30, 6, 0, 'rgba(90,60,20,.32)');
      rrect(c, cx - 22, cy - 6, 44, 24, 5, '#9a5a2e');
      rrect(c, cx - 22, cy - 6, 44, 7, 5, '#b97640');
      rrect(c, cx - 22, cy + 4, 44, 5, 2, '#ffcc3d');
      rrect(c, cx - 4, cy + 6, 8, 16, 2, d.has(26) ? '#c4cde4' : '#ffcc3d'); // [k26] 보물상자 잠금쇠 색
      if (!d.has(2)) {
        poly(c, [[cx - 22, cy - 6], [cx - 20, cy - 16], [cx + 20, cy - 16], [cx + 22, cy - 6]], '#b97640');
        rrect(c, cx - 20, cy - 16, 40, 4, 2, '#ffcc3d');
        circ(c, cx - 10, cy - 8, 6, '#ffcc3d'); circ(c, cx + 4, cy - 9, 6.5, '#ffe07a'); circ(c, cx + 14, cy - 7, 5, '#ffcc3d');
        starPath(c, cx, cy - 14, 4.2, 4, 0.42); c.fillStyle = '#fff3b0'; c.fill();
      } else {
        rrect(c, cx - 22, cy - 12, 44, 9, 4, '#b97640');
        rrect(c, cx - 22, cy - 12, 44, 3.4, 2, '#d9915a');
        rrect(c, cx - 5, cy - 13, 10, 9, 2.5, '#ffcc3d');
        circ(c, cx, cy - 8, 2, '#7a4a10');
      }
    })();
    // 망원경 (모래 위 장식)
    line(c, 200, 230, 194, 238, 2.4, '#8a5a2e'); line(c, 200, 230, 206, 238, 2.4, '#8a5a2e');
    c.save(); c.translate(200, 222); c.rotate(-0.5); rrect(c, -12, -3.4, 24, 6.8, 3, d.has(24) ? '#35e3c2' : '#ffcc3d'); rrect(c, 8, -4.4, 5, 8.8, 2, '#c98a3a'); c.restore(); // [k24] 망원경 색
    // [k28] 모래 위 불가사리
    if (d.has(28)) {
      starPath(c, 222, 206, 6.8, 5, 0.45, -Math.PI / 2 + 0.2); c.fillStyle = '#ff7f6a'; c.fill();
      circ(c, 222, 206, 1.6, '#ffd0c0');
    }
    // 나침반 (차이 3)
    if (!d.has(3)) {
      var kx = 282, ky = 214;
      circ(c, kx, ky, 12, '#c98a3a');
      circ(c, kx, ky, 9.5, '#fff7ea');
      poly(c, [[kx, ky - 8], [kx + 3, ky], [kx - 3, ky]], '#e63946');
      poly(c, [[kx, ky + 8], [kx + 3, ky], [kx - 3, ky]], '#3d7bff');
      circ(c, kx, ky, 1.8, '#c98a3a');
    }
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
      ],
      mid: [
        { x: 52, y: 108, r: 16, k: 1, name: '야자 열매' },
        { x: 254, y: 185, r: 35, k: 4, name: '서핑보드' },
        { x: 198, y: 110, r: 18, k: 20, name: '요트 선체 색' },
        { x: 104, y: 200, r: 14, k: 22, name: '비치 타월 줄무늬' },
        { x: 140, y: 160, r: 13, k: 23, name: '물결 하나' },
        { x: 62, y: 224, r: 10, k: 24, name: '모래 위 조개껍데기' },
        { x: 244, y: 33, r: 11, k: 28, name: '해님 햇살 한 줄' }
      ],
      hard: [
        { x: 198, y: 110, r: 18, k: 20, name: '요트 선체 색' },
        { x: 222, y: 55, r: 11, k: 21, name: '하늘의 갈매기' },
        { x: 104, y: 200, r: 14, k: 22, name: '비치 타월 줄무늬' },
        { x: 140, y: 160, r: 13, k: 23, name: '물결 하나' },
        { x: 62, y: 224, r: 10, k: 24, name: '모래 위 조개껍데기' },
        { x: 196, y: 226, r: 12, k: 25, name: '비치볼 노란 조각 색' },
        { x: 130, y: 60, r: 9, k: 26, name: '파라솔 꼭지 색' },
        { x: 198, y: 158, r: 14, k: 27, name: '노란 물고기 색' },
        { x: 244, y: 33, r: 11, k: 28, name: '해님 햇살 한 줄' }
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
      ],
      mid: [
        { x: 42, y: 42, r: 26, k: 0, name: '벽시계 바늘' },
        { x: 200, y: 140, r: 18, k: 3, name: '빨간 수모' },
        { x: 240, y: 93, r: 12, k: 20, name: '가장자리 타일 하나' },
        { x: 136, y: 160, r: 10, k: 21, name: '레인 로프 구슬 색' },
        { x: 48, y: 220, r: 14, k: 23, name: '깃발 색' },
        { x: 200, y: 24, r: 8, k: 24, name: '점수판 표시등 색' },
        { x: 281, y: 106, r: 14, k: 27, name: '물보라 한 줄' }
      ],
      hard: [
        { x: 240, y: 93, r: 12, k: 20, name: '가장자리 타일 하나' },
        { x: 136, y: 160, r: 10, k: 21, name: '레인 로프 구슬 색' },
        { x: 160, y: 87, r: 12, k: 22, name: '출발대 2번 숫자' },
        { x: 48, y: 220, r: 14, k: 23, name: '깃발 색' },
        { x: 200, y: 24, r: 8, k: 24, name: '점수판 표시등 색' },
        { x: 89, y: 22, r: 14, k: 25, name: '벽 위 작은 깃발' },
        { x: 150, y: 118, r: 10, k: 26, name: '물에 뜬 튜브' },
        { x: 281, y: 106, r: 14, k: 27, name: '물보라 한 줄' },
        { x: 64, y: 76, r: 22, k: 28, name: '출발대 1번 색' }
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
      ],
      mid: [
        { x: 244, y: 125, r: 15, k: 3, name: '로봇 안테나' },
        { x: 42, y: 180, r: 30, k: 4, name: '달 위의 깃발' },
        { x: 178, y: 43, r: 7, k: 20, name: '위성 안테나 불빛 색' },
        { x: 198, y: 19, r: 14, k: 21, name: '별자리 별 하나 더' },
        { x: 208, y: 51, r: 16, k: 24, name: '위성 태양판 색' },
        { x: 270, y: 142, r: 9, k: 25, name: '로봇 손 공 색' },
        { x: 244, y: 205, r: 16, k: 26, name: '로봇 발 색' }
      ],
      hard: [
        { x: 178, y: 43, r: 7, k: 20, name: '위성 안테나 불빛 색' },
        { x: 198, y: 19, r: 14, k: 21, name: '별자리 별 하나 더' },
        { x: 104, y: 151, r: 14, k: 22, name: '로켓 금색 띠 색' },
        { x: 168, y: 228, r: 11.5, k: 23, name: '달 구덩이 하나' },
        { x: 208, y: 51, r: 16, k: 24, name: '위성 태양판 색' },
        { x: 270, y: 142, r: 9, k: 25, name: '로봇 손 공 색' },
        { x: 244, y: 205, r: 16, k: 26, name: '로봇 발 색' },
        { x: 120, y: 224, r: 11, k: 27, name: '달 위 작은 돌' },
        { x: 70, y: 102, r: 12, k: 28, name: '작은 반짝별' }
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
      ],
      mid: [
        { x: 282, y: 40, r: 26, k: 0, name: '벽시계 바늘' },
        { x: 102, y: 76, r: 23, k: 4, name: '벽에 걸린 열쇠' },
        { x: 280, y: 103, r: 13, k: 20, name: '지도 위 X 표시' },
        { x: 64, y: 78, r: 12, k: 21, name: '책장 책등 색' },
        { x: 190, y: 90, r: 10, k: 23, name: '창문 밖 반짝별' },
        { x: 168, y: 156, r: 11, k: 25, name: '고양이 눈 색' },
        { x: 160, y: 215, r: 9, k: 27, name: '서랍 손잡이 색' }
      ],
      hard: [
        { x: 280, y: 103, r: 13, k: 20, name: '지도 위 X 표시' },
        { x: 64, y: 78, r: 12, k: 21, name: '책장 책등 색' },
        { x: 282, y: 40, r: 22, k: 22, name: '벽시계 테두리 색' },
        { x: 190, y: 90, r: 10, k: 23, name: '창문 밖 반짝별' },
        { x: 51, y: 137, r: 12, k: 24, name: '책장 책등 색' },
        { x: 168, y: 156, r: 11, k: 25, name: '고양이 눈 색' },
        { x: 288, y: 178, r: 11, k: 26, name: '잉크병 색' },
        { x: 160, y: 215, r: 9, k: 27, name: '서랍 손잡이 색' },
        { x: 294, y: 145, r: 12, k: 28, name: '깃펜 깃털 색' }
      ]
    },
    {
      id: 5, name: '공룡 탐험 계곡', sub: 'DINO VALLEY', draw: drawDino,
      spots: [
        { x: 66, y: 24, r: 16, name: '화산 연기' },
        { x: 285, y: 56, r: 15, name: '입에 문 나뭇잎' },
        { x: 106, y: 141, r: 20, name: '티라노 등가시' },
        { x: 184, y: 40, r: 28, name: '하늘의 익룡' },
        { x: 174, y: 205, r: 13, name: '둥지의 알 하나' }
      ],
      mid: [
        { x: 285, y: 56, r: 15, k: 1, name: '입에 문 나뭇잎' },
        { x: 106, y: 141, r: 20, k: 2, name: '티라노 등가시' },
        { x: 244, y: 172, r: 13, k: 22, name: '강물 물결 하나' },
        { x: 130, y: 229, r: 10, k: 24, name: '풀숲 한 포기' },
        { x: 149, y: 205, r: 10, k: 26, name: '둥지 알 색' },
        { x: 246, y: 216, r: 11, k: 27, name: '화석 소용돌이 무늬' },
        { x: 140, y: 44, r: 11, k: 28, name: '하늘의 작은 새' }
      ],
      hard: [
        { x: 284, y: 36, r: 17, k: 20, name: '해 색깔' },
        { x: 75, y: 85, r: 33, k: 21, name: '용암 줄기 하나' },
        { x: 244, y: 172, r: 13, k: 22, name: '강물 물결 하나' },
        { x: 208, y: 126, r: 26, k: 23, name: '브라키오 배 색' },
        { x: 130, y: 229, r: 10, k: 24, name: '풀숲 한 포기' },
        { x: 117, y: 164, r: 15, k: 25, name: '티라노 배 색' },
        { x: 149, y: 205, r: 10, k: 26, name: '둥지 알 색' },
        { x: 246, y: 216, r: 11, k: 27, name: '화석 소용돌이 무늬' },
        { x: 140, y: 44, r: 11, k: 28, name: '하늘의 작은 새' }
      ]
    },
    {
      id: 6, name: '별빛 캠핑장', sub: 'STARLIGHT CAMP', draw: drawCamp,
      spots: [
        { x: 268, y: 40, r: 24, name: '초승달과 보름달' },
        { x: 96, y: 44, r: 34, name: '이어진 별자리' },
        { x: 86, y: 112, r: 15, name: '텐트 위 깃발' },
        { x: 174, y: 170, r: 13, name: '모닥불 마시멜로' },
        { x: 266, y: 142, r: 25, name: '가지 위 부엉이' }
      ],
      mid: [
        { x: 86, y: 112, r: 15, k: 2, name: '텐트 위 깃발' },
        { x: 174, y: 170, r: 13, k: 3, name: '모닥불 마시멜로' },
        { x: 160, y: 200, r: 14, k: 20, name: '모닥불 속불꽃 색' },
        { x: 24, y: 197, r: 12, k: 21, name: '랜턴 불빛 색' },
        { x: 20, y: 110, r: 10, k: 22, name: '소나무 위 별' },
        { x: 224, y: 27, r: 19, k: 26, name: '별똥별 한 줄' },
        { x: 18, y: 228, r: 11, k: 28, name: '작은 돌멩이' }
      ],
      hard: [
        { x: 160, y: 200, r: 14, k: 20, name: '모닥불 속불꽃 색' },
        { x: 24, y: 197, r: 12, k: 21, name: '랜턴 불빛 색' },
        { x: 20, y: 110, r: 10, k: 22, name: '소나무 위 별' },
        { x: 78, y: 187, r: 27, k: 23, name: '텐트 문 가운데 선' },
        { x: 52, y: 220, r: 12, k: 24, name: '텐트 옆 버섯' },
        { x: 153, y: 178, r: 8, k: 25, name: '마시멜로 구운 색' },
        { x: 224, y: 27, r: 19, k: 26, name: '별똥별 한 줄' },
        { x: 300, y: 222, r: 12, k: 27, name: '바닥의 나무 그루터기' },
        { x: 18, y: 228, r: 11, k: 28, name: '작은 돌멩이' }
      ]
    },
    {
      id: 7, name: '야시장 푸드 거리', sub: 'NIGHT MARKET', draw: drawMarket,
      spots: [
        { x: 230, y: 47, r: 23, name: '빠진 홍등' },
        { x: 44, y: 76, r: 16, name: '바뀐 풍선 색' },
        { x: 168, y: 44, r: 20, name: '부스 위 시계' },
        { x: 66, y: 163, r: 17, name: '간판 속 물고기' },
        { x: 257, y: 205, r: 26, name: '길가의 강아지' }
      ],
      mid: [
        { x: 230, y: 47, r: 23, k: 0, name: '빠진 홍등' },
        { x: 66, y: 163, r: 17, k: 3, name: '간판 속 물고기' },
        { x: 187, y: 94, r: 10, k: 20, name: '뒷 건물 불 켜진 창' },
        { x: 46, y: 124, r: 13, k: 21, name: '부스 차양 줄무늬 색' },
        { x: 150, y: 197, r: 8, k: 24, name: '타코야키 한 알' },
        { x: 259, y: 126, r: 13, k: 25, name: '호떡 부스 차양 색' },
        { x: 196, y: 195, r: 11, k: 27, name: '테이블 위 소스병' }
      ],
      hard: [
        { x: 187, y: 94, r: 10, k: 20, name: '뒷 건물 불 켜진 창' },
        { x: 46, y: 124, r: 13, k: 21, name: '부스 차양 줄무늬 색' },
        { x: 38, y: 100, r: 11, k: 22, name: '노란 풍선 색' },
        { x: 145, y: 128, r: 13, k: 23, name: '가운데 부스 차양 색' },
        { x: 150, y: 197, r: 8, k: 24, name: '타코야키 한 알' },
        { x: 259, y: 126, r: 13, k: 25, name: '호떡 부스 차양 색' },
        { x: 140, y: 54, r: 20, k: 26, name: '홍등 하나 더' },
        { x: 196, y: 195, r: 11, k: 27, name: '테이블 위 소스병' },
        { x: 21, y: 225, r: 13, k: 28, name: '바닥의 나무 상자' }
      ]
    },
    {
      id: 8, name: '해적의 보물섬', sub: 'PIRATE TREASURE ISLAND', draw: drawPirate,
      spots: [
        { x: 83, y: 42, r: 16, name: '해적선 해골 깃발' },
        { x: 218, y: 138, r: 20, name: '야자나무 앵무새' },
        { x: 150, y: 193, r: 26, name: '열린 보물상자' },
        { x: 282, y: 214, r: 16, name: '모래 위 나침반' },
        { x: 264, y: 143, r: 22, name: '동굴 속 보물' }
      ],
      mid: [
        { x: 83, y: 42, r: 16, k: 0, name: '해적선 해골 깃발' },
        { x: 282, y: 214, r: 16, k: 3, name: '모래 위 나침반' },
        { x: 191, y: 195, r: 12, k: 23, name: 'X 표시 색' },
        { x: 200, y: 222, r: 15, k: 24, name: '모래 위 망원경 색' },
        { x: 210, y: 131, r: 10, k: 25, name: '야자 열매' },
        { x: 150, y: 218, r: 11, k: 26, name: '보물상자 잠금쇠 색' },
        { x: 222, y: 206, r: 10, k: 28, name: '모래 위 불가사리' }
      ],
      hard: [
        { x: 72, y: 136, r: 8, k: 20, name: '배 옆 창문 하나' },
        { x: 58, y: 86, r: 26, k: 21, name: '왼쪽 돛 색' },
        { x: 24, y: 128, r: 18, k: 22, name: '바다 물결 하나' },
        { x: 191, y: 195, r: 12, k: 23, name: 'X 표시 색' },
        { x: 200, y: 222, r: 15, k: 24, name: '모래 위 망원경 색' },
        { x: 210, y: 131, r: 10, k: 25, name: '야자 열매' },
        { x: 150, y: 218, r: 11, k: 26, name: '보물상자 잠금쇠 색' },
        { x: 173, y: 23, r: 16, k: 27, name: '하늘 구름 하나' },
        { x: 222, y: 206, r: 10, k: 28, name: '모래 위 불가사리' }
      ]
    }
  ];

  /* ── 난이도 설정 (하 · 중 · 상) ─────────────── */
  var DIFFS = {
    easy: { id: 'easy', label: '하', sub: '입문', title: '하 · 입문', n: 5, time: 0, hints: 2, hearts: 3, penalty: 0, max: 24,
      desc: '5군데 · 시간 제한 없음 · 💡2 · ❤️3',
      key: function (id) { return 'spot:' + id; } },
    mid: { id: 'mid', label: '중', sub: '도전', title: '중 · 도전', n: 7, time: 90, hints: 1, hearts: 3, penalty: 5, max: 21,
      desc: '7군데 · ⏱90초 · 💡1 · 오답 -5초',
      key: function (id) { return 'spot:mid:' + id; } },
    hard: { id: 'hard', label: '상', sub: '마스터', title: '상 · 마스터', n: 9, time: 75, hints: 0, hearts: 2, penalty: 7, max: 27,
      desc: '9군데 · ⏱75초 · 노힌트 · 오답 -7초',
      key: function (id) { return 'spot:hard:' + id; } }
  };
  var DIFF_ORDER = ['easy', 'mid', 'hard'];
  function difficulty() { var v = store.get('spot:diff', 'mid'); return DIFFS[v] ? v : 'mid'; }
  function setDifficulty(v) { if (DIFFS[v]) store.set('spot:diff', v); }
  function spotsFor(stage, diff) { return diff === 'easy' ? stage.spots : stage[diff]; }
  function diffKey(sp, i) { return sp.k === undefined ? i : sp.k; }
  function fullSet(stage, diff) {
    var arr = spotsFor(stage, diff), s = new Set();
    for (var i = 0; i < arr.length; i++) s.add(diffKey(arr[i], i));
    return s;
  }
  function diffStats(diff) {
    var s = 0, done = 0, i, D = DIFFS[diff];
    for (i = 0; i < STAGES.length; i++) { var v = Math.min(3, store.num(D.key(STAGES[i].id), 0)); s += v; if (v > 0) done++; }
    return { stars: s, done: done, max: D.max };
  }
  HBA.spotDiffStats = function () {
    var out = {};
    for (var i = 0; i < DIFF_ORDER.length; i++) out[DIFF_ORDER[i]] = diffStats(DIFF_ORDER[i]);
    return out;
  };

  /* 오프스크린 렌더 (2배 해상도) */
  function renderScene(stage, diffSet) {
    var cv = document.createElement('canvas');
    cv.width = W * 2; cv.height = H * 2;
    var c = cv.getContext('2d');
    c.scale(2, 2);
    stage.draw(c, diffSet || new Set());
    return cv;
  }
  HBA.SPOT = {
    W: W, H: H, STAGES: STAGES, DIFFS: DIFFS, DIFF_ORDER: DIFF_ORDER, renderScene: renderScene,
    spotsFor: spotsFor, fullSet: fullSet, diffStats: diffStats, difficulty: difficulty
  };

  /* ── 스테이지 목록 ──────────────────────────── */
  function spotList() {
    var diff = difficulty(), df = DIFFS[diff], i;
    var stats = diffStats(diff);
    var tabs = DIFF_ORDER.map(function (d) {
      var D = DIFFS[d], stt = diffStats(d);
      return '<button class="df-tab' + (d === diff ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (d === diff) + '" data-diff="' + d + '">' +
        '<b>' + D.label + '</b><small>' + D.sub + ' ⭐' + stt.stars + '/' + D.max + '</small></button>';
    }).join('');
    var html = '<div class="scr">' + HBA.topHTML('틀린그림찾기', true) +
      '<div class="df-tabs" role="tablist" aria-label="난이도">' + tabs + '</div>' +
      '<p class="sp-lead"><span>' + df.desc + '</span><span class="sp-tot">⭐<b>' + stats.stars + '</b>/' + df.max + '</span></p>' +
      '<div class="sp-list">';
    for (i = 0; i < STAGES.length; i++) {
      var s = Math.min(3, store.num(df.key(STAGES[i].id), 0));
      html += '<button class="sp-card" type="button" data-stage="' + STAGES[i].id + '">' +
        '<span class="sp-thumb"><canvas width="184" height="138" data-thumb="' + i + '"></canvas></span>' +
        '<span class="sp-meta"><span class="sp-top"><span class="n">STAGE ' + STAGES[i].id + '</span>' +
        '<span class="stars">' + HBA.starsHTML(s, false) + '</span></span>' +
        '<span class="t">' + STAGES[i].name + '</span><span class="s">' + (s > 0 ? '클리어! 다시 해도 좋아' : '아직 안 찾아봤어') + '</span></span>' +
        '</button>';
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
      var tb = ev.target.closest('[data-diff]');
      if (tb) {
        Sfx.unlock(); Sfx.tap();
        setDifficulty(tb.getAttribute('data-diff'));
        HBA.refresh();
        return;
      }
      var t = ev.target.closest('[data-stage]');
      if (!t) return;
      Sfx.unlock(); Sfx.tap();
      HBA.go('spot-play', { stage: Number(t.getAttribute('data-stage')), diff: difficulty() });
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
  function fmtTime(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : r);
  }
  function spotPlay(params) {
    var stage = STAGES.filter(function (s) { return s.id === params.stage; })[0] || STAGES[0];
    var diffId = params.diff && DIFFS[params.diff] ? params.diff : difficulty();
    var df = DIFFS[diffId];
    var spots = spotsFor(stage, diffId);
    var N = spots.length;
    var baseOrig = renderScene(stage, new Set());
    var baseDiff = renderScene(stage, fullSet(stage, diffId));

    var st = {
      found: {}, foundCount: 0, hearts: df.hearts, hints: df.hints, hintsUsed: 0, mistakes: 0,
      done: false, failed: false, anims: [], diff: diffId, penalty: df.penalty,
      timeLeft: df.time ? df.time * 1000 : null
    };
    var raf = 0, alive = true;
    var tId = 0, tDeadline = 0, tPaused = false;

    var heartsHtml = '';
    for (var hi = 0; hi < df.hearts; hi++) heartsHtml += '<span>❤️</span>';
    var timerHtml = df.time
      ? '<div class="trow" data-diff="' + diffId + '"><span class="tbar"><i></i></span><span class="ttext">' + fmtTime(df.time * 1000) + '</span></div>'
      : '<div class="trow" data-diff="easy"><span class="tfree">∞ 시간 제한 없음 · 천천히 찾아봐!</span></div>';
    var hintLabel = df.hints > 0 ? '💡 힌트 <span>' + df.hints + '</span>' : '🚫 노힌트';
    var msg0 = diffId === 'easy' ? '다른 곳을 찾아 누르면 초록 동그라미가 생겨!'
      : (diffId === 'mid' ? '까다로운 7곳을 90초 안에 찾아! 오답은 -5초!' : '매의 눈으로 9곳을 75초 안에! 오답은 -7초!');
    var html = '<div class="scr">' + HBA.topHTML('틀린그림찾기', true) +
      '<div class="spot">' +
        '<div class="hud">' +
          '<span class="stage">' + stage.id + ' · ' + stage.name + '</span>' +
          '<span class="df-badge" data-diff="' + diffId + '">' + df.label + ' ' + df.sub + '</span>' +
          '<span class="hearts" aria-label="하트">' + heartsHtml + '</span>' +
          '<span class="count"><b>0</b>/' + N + '</span>' +
        '</div>' +
        timerHtml +
        '<div class="spots-wrap">' +
          '<div class="pic a"><canvas></canvas><span class="tag">원본</span></div>' +
          '<div class="pic b"><canvas></canvas><span class="tag">다른 그림</span></div>' +
        '</div>' +
        '<div class="hintbar"><button class="hintbtn" type="button" data-hint' + (df.hints <= 0 ? ' disabled' : '') + '>' + hintLabel + '</button></div>' +
        '<div class="msgline">' + msg0 + '</div>' +
        '<span class="tflash" aria-hidden="true"></span>' +
      '</div></div>';
    var node = HBA.el(html);
    var wrap = node.querySelector('.spots-wrap');
    var pics = node.querySelectorAll('.pic');
    var canvases = node.querySelectorAll('.pic canvas');
    var countEl = node.querySelector('.count b');
    var heartsEl = node.querySelectorAll('.hearts span');
    var hintBtn = node.querySelector('[data-hint]');
    var msgEl = node.querySelector('.msgline');
    var trowEl = node.querySelector('.trow');
    var tbarEl = node.querySelector('.tbar i');
    var ttextEl = node.querySelector('.ttext');
    var tflashEl = node.querySelector('.tflash');

    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var cssW = 0, cssH = 0;

    /* ── 타이머 ── */
    function updateTimerUi() {
      if (!df.time || !tbarEl || !ttextEl) return;
      var tot = df.time * 1000;
      var left = Math.max(0, st.timeLeft || 0);
      tbarEl.style.width = Math.max(0, Math.min(100, left / tot * 100)) + '%';
      ttextEl.textContent = fmtTime(left);
      if (trowEl) trowEl.classList.toggle('low', left <= 15000);
    }
    function stopTimer() { if (tId) { clearInterval(tId); tId = 0; } }
    function tickTimer() {
      if (st.done || st.failed || tPaused) return;
      var rem = tDeadline - performance.now();
      if (rem <= 0) { st.timeLeft = 0; updateTimerUi(); stopTimer(); timeUp(); return; }
      st.timeLeft = rem;
      updateTimerUi();
    }
    function startTimer() {
      if (!df.time || st.done || st.failed) return;
      tPaused = false;
      tDeadline = performance.now() + st.timeLeft;
      stopTimer();
      tId = setInterval(tickTimer, 100);
      updateTimerUi();
    }
    function pauseTimer() {
      if (!df.time || tPaused || st.done || st.failed) return;
      tPaused = true;
      st.timeLeft = Math.max(0, tDeadline - performance.now());
      stopTimer();
      updateTimerUi();
    }
    function resumeTimer() {
      if (!df.time || st.done || st.failed) return;
      tPaused = false;
      tDeadline = performance.now() + st.timeLeft;
      stopTimer();
      tId = setInterval(tickTimer, 100);
      updateTimerUi();
    }
    function flashPenalty(txt) {
      if (!tflashEl) return;
      tflashEl.textContent = txt;
      tflashEl.classList.remove('on'); void tflashEl.offsetWidth; tflashEl.classList.add('on');
    }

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
        for (var i = 0; i < N; i++) {
          var f = st.found[i];
          if (!f) continue;
          var sp = spots[i];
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
        // 힌트 반짝 / 오답 표시
        for (var h = 0; h < st.anims.length; h++) {
          var an = st.anims[h];
          if (an.type === 'hint') {
            var ht = now - an.t0;
            if (ht < an.dur) {
              active = true;
              var sp2 = spots[an.i];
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
      for (var i = 0; i < heartsEl.length; i++) heartsEl[i].classList.toggle('off', i >= st.hearts);
      var hs = hintBtn.querySelector('span');
      if (hs) hs.textContent = st.hints;
      hintBtn.disabled = df.hints <= 0 || st.hints <= 0 || st.done;
    }

    function tapAt(e, which) {
      if (st.done || st.failed) return;
      e.preventDefault();
      var cv = canvases[which];
      var rect = cv.getBoundingClientRect();
      if (!rect.width) return;
      var x = (e.clientX - rect.left) / rect.width * W;
      var y = (e.clientY - rect.top) / rect.height * H;
      var best = -1, bestRatio = 1e9;
      for (var i = 0; i < N; i++) {
        if (st.found[i]) continue;
        var sp = spots[i];
        var dist = Math.hypot(x - sp.x, y - sp.y);
        var ratio = dist / sp.r;
        if (ratio <= 1 && ratio < bestRatio) { best = i; bestRatio = ratio; }
      }
      if (best >= 0) {
        st.found[best] = { t: performance.now() };
        st.foundCount++;
        Sfx.correct();
        updateHud();
        msgEl.textContent = '찾았다! ' + spots[best].name + ' ✨';
        if (st.foundCount >= N) {
          st.done = true;
          stopTimer();
          updateHud();
          setTimeout(function () { if (alive && !st.failed) finish(); }, 780);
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
        if (df.penalty) {
          st.timeLeft = Math.max(0, st.timeLeft - df.penalty * 1000);
          if (!tPaused) tDeadline = performance.now() + st.timeLeft;
          flashPenalty('-' + df.penalty + '초');
          updateTimerUi();
          kick();
          updateHud();
          if (st.timeLeft <= 0) { stopTimer(); msgEl.textContent = '시간이 다 됐어!'; timeUp(); return; }
        }
        kick();
        updateHud();
        if (st.hearts <= 0) {
          msgEl.textContent = '앗, 하트를 다 썼어!';
          pauseTimer();
          setTimeout(function () { if (alive && !st.done && !st.failed) showHeartsModal(); }, 420);
        } else {
          msgEl.textContent = '거긴 달라! 다시 잘 살펴봐 👀';
        }
        updateHud();
      }
    }
    canvases[0].addEventListener('pointerdown', function (e) { tapAt(e, 0); });
    canvases[1].addEventListener('pointerdown', function (e) { tapAt(e, 1); });

    hintBtn.addEventListener('click', function () {
      if (st.done || st.failed || df.hints <= 0 || st.hints <= 0) return;
      var target = -1;
      for (var i = 0; i < N; i++) { if (!st.found[i]) { target = i; break; } }
      if (target < 0) { Sfx.tap(); return; }
      st.hints--; st.hintsUsed++;
      Sfx.hint();
      st.anims.push({ type: 'hint', i: target, t0: performance.now(), dur: 2800 });
      updateHud();
      msgEl.textContent = '반짝이는 곳을 봐! 💡';
      kick();
    });

    function showHeartsModal() {
      pauseTimer();
      HBA.modal('<div class="big-emoji">💙</div><h3>하트를 다 썼어!</h3><p>찾은 곳은 그대로 있어. 하트를 채우고 이어서 찾자!</p>' +
        '<div class="btns"><button class="btn" type="button" data-act="refill">하트 ' + df.hearts + '개 채우기</button></div>');
      HBA.modalAction = function (act) {
        if (act !== 'refill') return;
        HBA.closeModal(); HBA.modalAction = null;
        st.hearts = df.hearts; updateHud();
        msgEl.textContent = '좋아, 이어서 찾아보자! 💪';
        Sfx.correct();
        resumeTimer();
      };
    }

    function timeUp() {
      if (st.done || st.failed) return;
      st.failed = true; st.done = true;
      stopTimer();
      Sfx.wrong();
      updateHud();
      msgEl.textContent = '시간 초과!';
      HBA.modal('<div class="big-emoji">⏰</div><h3>시간 초과!</h3><p>' + stage.id + ' · ' + stage.name + ' · ' + df.title + '</p>' +
        '<p class="statline">찾은 곳 <b>' + st.foundCount + '/' + N + '</b> · ' + df.time + '초가 다 됐어!</p>' +
        '<div class="btns"><button class="btn ghost" type="button" data-act="list">난이도 바꾸기</button><button class="btn" type="button" data-act="retry">다시 도전</button></div>');
      HBA.modalAction = function (act) {
        if (act === 'retry') { HBA.closeModal(); HBA.modalAction = null; HBA.go('spot-play', { stage: stage.id, diff: diffId }, { replace: true }); }
        else if (act === 'list') { HBA.closeModal(); HBA.modalAction = null; HBA.back(); }
      };
    }

    function finish() {
      if (st.failed) return;
      stopTimer();
      var stars = 3;
      if (st.hintsUsed > 0) stars--;
      if (st.mistakes >= 2) stars--;
      stars = Math.max(1, stars);
      var skey = df.key(stage.id);
      var prev = store.num(skey, 0);
      var best = Math.max(prev, stars);
      store.set(skey, best);
      var gained = HBA.grantCoins ? HBA.grantCoins('spot', diffId, prev === 0) : 0;
      Sfx.clear();
      var isLast = stage.id === STAGES.length;
      var nextStage = STAGES[(stage.id) % STAGES.length];
      var starsHtml = HBA.starsHTML(stars, true);
      for (var i = 0; i < stars; i++) setTimeout((function (ii) { return function () { Sfx.star(ii); }; })(i), 420 + i * 180);
      var sub = st.hintsUsed === 0 && st.mistakes <= 1 ? '완벽해! 실수도 거의 없었어!' : (st.hintsUsed > 0 ? '힌트를 써서 별 하나가 줄었어. 다음엔 혼자 찾아보자!' : '실수가 조금 있었지만 잘 찾았어!');
      var timeLine = df.time ? '<p class="statline">남은 시간 <b>' + fmtTime(st.timeLeft) + '</b> · ' + df.title + '</p>' : '';
      HBA.modal('<div class="big-emoji">🎉</div><h3>스테이지 클리어!</h3><p>' + stage.id + ' · ' + stage.name + ' · ' + df.title + '</p>' +
        '<div class="stars-big">' + starsHtml + '</div>' +
        (gained ? HBA.coinBadge(gained) : '') +
        '<p class="statline">' + sub + '</p>' + timeLine +
        (stars < prev ? '' : '<p class="statline">⭐ 내 기록 <b>' + best + '/3</b></p>') +
        '<div class="btns">' +
          (isLast ? '<button class="btn ghost" type="button" data-act="list">스테이지 목록</button>' : '<button class="btn ghost" type="button" data-act="list">목록</button><button class="btn" type="button" data-act="next">다음 스테이지 →</button>') +
        '</div>');
      HBA.modalAction = function (act) {
        if (act === 'next') { HBA.closeModal(); HBA.modalAction = null; HBA.go('spot-play', { stage: nextStage.id }, { replace: true }); }
        else if (act === 'list') { HBA.closeModal(); HBA.modalAction = null; HBA.back(); }
        else if (act === 'home') { HBA.closeModal(); HBA.modalAction = null; HBA.home(); }
      };
    }

    updateHud();
    updateTimerUi();
    if (df.time) startTimer();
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
      stopTimer();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
    };

    HBA.debug = HBA.debug || {};
    HBA.debug.spot = {
      stage: stage, state: st, diff: diffId, config: df, spots: spots,
      css: function () { return { w: cssW, h: cssH }; },
      running: function () { return !!tId; },
      forceTime: function (ms) {
        if (!df.time) return false;
        st.timeLeft = Math.max(0, ms);
        tPaused = false;
        tDeadline = performance.now() + st.timeLeft;
        stopTimer();
        tId = setInterval(tickTimer, 100);
        updateTimerUi();
        return true;
      },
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
