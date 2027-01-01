/* 하준이 두뇌 오락실 — 레이어드 SVG SD 캐릭터 엔진 (외부 이미지 파일 0개)
 *
 *   HBA.AVATAR.render(state, opts) → <svg> 문자열 (viewBox 0 0 120 120)
 *   HBA.AVATAR.normalize(state)    → 빠진/모르는 값은 기본값으로 채운 사본
 *   HBA.AVATAR.SKINS / HAIRS / HAIR_COLORS / FACES  → 얼굴·헤어 커스터마이즈 목록
 *   HBA.AVATAR.DEFAULT             → 기본 아바타 상태
 *
 * 슬롯: skin · hair · hairColor · face · outfit · hat · bg
 *  - outfit / hat / bg 의 id 와 그리기 코드는 이 파일이 갖고,
 *    이름·가격·보유 여부는 shop.js 의 SHOP_ITEMS 가 갖는다.
 */
(function () {
  'use strict';
  var HBA = window.HBA = window.HBA || {};

  /* ── 목록 ─────────────────────────────────────────────── */
  var SKINS = [
    { id: 'skin_peach', name: '복숭아', color: '#ffe0c2', shade: '#f0bd98' },
    { id: 'skin_milk', name: '밀크', color: '#fff1e4', shade: '#f0cfb6' },
    { id: 'skin_caramel', name: '카라멜', color: '#f2c391', shade: '#d69c69' },
    { id: 'skin_cocoa', name: '코코아', color: '#bb7e50', shade: '#975d34' }
  ];
  var HAIRS = [
    { id: 'hair_short', name: '기본 숏컷' },
    { id: 'hair_sporty', name: '스포티' },
    { id: 'hair_wave', name: '웨이브' },
    { id: 'hair_bang', name: '앞머리 뱅' },
    { id: 'hair_bolt', name: '뾰족 번개' },
    { id: 'hair_curly', name: '곱슬' }
  ];
  var HAIR_COLORS = [
    { id: 'hairc_black', name: '블랙', color: '#2c2c40' },
    { id: 'hairc_brown', name: '브라운', color: '#7b4a28' },
    { id: 'hairc_cobalt', name: '코발트 블루', color: '#2f5cff' },
    { id: 'hairc_mint', name: '민트', color: '#35e3c2' },
    { id: 'hairc_gold', name: '골드', color: '#ffcc3d' },
    { id: 'hairc_coral', name: '코랄 레드', color: '#ff6079' }
  ];
  var FACES = [
    { id: 'face_smile', name: '밝은 미소' },
    { id: 'face_confident', name: '자신만만' },
    { id: 'face_wink', name: '윙크' },
    { id: 'face_sparkle', name: '반짝 눈' },
    { id: 'face_cool', name: '쿨한 미소' }
  ];
  var OUTFITS = ['outfit_tee', 'outfit_hoodie', 'outfit_swim', 'outfit_detective', 'outfit_space', 'outfit_pirate', 'outfit_champion'];
  var HATS = ['hat_none', 'hat_cap', 'hat_goggles', 'hat_deerstalker', 'hat_cat', 'hat_bandana', 'hat_crown', 'hat_headset'];
  var BGS = ['bg_arcade', 'bg_guam', 'bg_night', 'bg_study', 'bg_champion'];

  var DEFAULT = {
    skin: 'skin_peach', hair: 'hair_short', hairColor: 'hairc_black', face: 'face_smile',
    outfit: 'outfit_tee', hat: 'hat_none', bg: 'bg_arcade'
  };

  /* ── 색 도우미 ─────────────────────────────────────────── */
  function clamp01(n) { return Math.max(0, Math.min(1, n)); }
  function hexRgb(h) {
    h = String(h || '').replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var n = parseInt(h, 16);
    if (isNaN(n)) return [0, 0, 0];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbHex(r, g, b) {
    function p(v) { v = Math.round(Math.max(0, Math.min(255, v))); return (v < 16 ? '0' : '') + v.toString(16); }
    return '#' + p(r) + p(g) + p(b);
  }
  function shade(hex, amt) { // amt<0 어둡게, amt>0 밝게 (0~1)
    var c = hexRgb(hex), t = amt < 0 ? 0 : 255, k = Math.abs(amt);
    return rgbHex(c[0] + (t - c[0]) * k, c[1] + (t - c[1]) * k, c[2] + (t - c[2]) * k);
  }

  function pick(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function pickStr(list, id) { return list.indexOf(id) >= 0 ? id : list[0]; }

  function normalize(state) {
    var s = state && typeof state === 'object' ? state : {};
    return {
      skin: pick(SKINS, s.skin).id,
      hair: pick(HAIRS, s.hair).id,
      hairColor: pick(HAIR_COLORS, s.hairColor).id,
      face: pick(FACES, s.face).id,
      outfit: pickStr(OUTFITS, s.outfit),
      hat: pickStr(HATS, s.hat),
      bg: pickStr(BGS, s.bg)
    };
  }

  /* ── 배경 ──────────────────────────────────────────────── */
  function waveLine(y, step, amp, col, w) {
    var d = 'M -4 ' + y, x = -4;
    while (x < 124) { d += ' q ' + (step / 2) + ' ' + (-amp) + ' ' + step + ' 0'; x += step; }
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function star4(cx, cy, r, col, op) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + cx + ' ' + cy + ' ' + (cx + r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + r) +
      ' Q' + cx + ' ' + cy + ' ' + (cx - r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - r) + ' Z" fill="' + col + '" opacity="' + op + '"/>';
  }
  function bgSVG(id, uid) {
    var defs = '', body = '';
    if (id === 'bg_guam') {
      defs = '<linearGradient id="' + uid + 'sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#79d4ff"/><stop offset="0.6" stop-color="#c8f1ff"/><stop offset="1" stop-color="#fff4d6"/></linearGradient>' +
        '<linearGradient id="' + uid + 'sea" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#39d6c8"/><stop offset="1" stop-color="#0e93b0"/></linearGradient>';
      body = '<rect width="120" height="120" fill="url(#' + uid + 'sky)"/>' +
        '<circle cx="97" cy="20" r="16" fill="#ffd45a" opacity=".32"/><circle cx="97" cy="20" r="10" fill="#ffd45a"/>' +
        '<ellipse cx="24" cy="26" rx="13" ry="6" fill="#fff" opacity=".92"/><ellipse cx="32" cy="23" rx="9" ry="6" fill="#fff" opacity=".92"/>' +
        '<rect y="74" width="120" height="28" fill="url(#' + uid + 'sea)"/>' +
        waveLine(79, 20, 3, '#c8fff7', 2) + waveLine(87, 24, 3, '#9df2e8', 1.6) +
        '<path d="M0 98 Q 30 90 60 96 Q 90 102 120 94 L120 120 L0 120 Z" fill="#ffe6ae"/>' +
        '<circle cx="22" cy="106" r="1.6" fill="#f0c477"/><circle cx="88" cy="110" r="1.4" fill="#f0c477"/><circle cx="58" cy="112" r="1.2" fill="#f0c477"/>';
    } else if (id === 'bg_night') {
      defs = '<linearGradient id="' + uid + 'sky" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#0a1244"/><stop offset="1" stop-color="#33399c"/></linearGradient>';
      body = '<rect width="120" height="120" fill="url(#' + uid + 'sky)"/>' +
        '<circle cx="96" cy="22" r="11" fill="#ffe9a0"/><circle cx="100" cy="18" r="2.6" fill="#e8cd80"/><circle cx="92" cy="26" r="1.8" fill="#e8cd80"/>' +
        '<circle cx="16" cy="18" r="1.4" fill="#fff"/><circle cx="36" cy="10" r="1.1" fill="#fff"/><circle cx="54" cy="20" r="1.3" fill="#fff"/>' +
        '<circle cx="22" cy="40" r="1" fill="#fff"/><circle cx="104" cy="52" r="1.2" fill="#fff"/><circle cx="10" cy="66" r="1.1" fill="#fff"/>' +
        '<circle cx="110" cy="86" r="1.3" fill="#fff"/><circle cx="14" cy="94" r="1.1" fill="#fff"/>' +
        star4(70, 12, 4, '#ffe58a', 0.95) + star4(28, 76, 3.4, '#bfe0ff', 0.85) + star4(108, 32, 2.6, '#ffe58a', 0.9) +
        '<path d="M0 104 Q 30 94 60 102 Q 90 110 120 100 L120 120 L0 120 Z" fill="#131a58"/>';
    } else if (id === 'bg_study') {
      defs = '<linearGradient id="' + uid + 'wall" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#6b4130"/><stop offset="1" stop-color="#33202f"/></linearGradient>';
      var books = '', bx = 6, cols = ['#e0a33a', '#3b7fd4', '#c94c4c', '#2fae94', '#d7c07a', '#8d6fd1', '#e08a52'];
      for (var i = 0; i < 15; i++) {
        var w = 3 + (i * 7) % 4, h = 9 + (i * 5) % 6;
        books += '<rect x="' + bx + '" y="' + (15 - h) + '" width="' + w + '" height="' + h + '" rx="1" fill="' + cols[i % cols.length] + '" opacity=".92"/>';
        bx += w + 1;
      }
      body = '<rect width="120" height="120" fill="url(#' + uid + 'wall)"/>' +
        '<rect x="0" y="2" width="120" height="15" fill="#3a2418" opacity=".6"/>' + books +
        '<rect x="0" y="17" width="120" height="3" fill="#8a5a34"/>' +
        '<circle cx="18" cy="84" r="18" fill="#ffcf6b" opacity=".22"/><rect x="15" y="80" width="6" height="14" rx="2" fill="#ffe7b0"/>' +
        '<rect x="0" y="108" width="120" height="12" fill="#2a1a26"/>';
    } else if (id === 'bg_champion') {
      defs = '<radialGradient id="' + uid + 'g" cx="0.5" cy="0.42" r="0.75">' +
        '<stop offset="0" stop-color="#fff3b8"/><stop offset="0.55" stop-color="#ffcc3d"/><stop offset="1" stop-color="#e08f00"/></radialGradient>';
      body = '<rect width="120" height="120" fill="url(#' + uid + 'g)"/>' +
        '<path d="M60 50 L120 0 L120 24 Z" fill="#fff" opacity=".18"/><path d="M60 50 L0 0 L0 24 Z" fill="#fff" opacity=".18"/>' +
        '<path d="M60 50 L120 96 L120 120 L96 120 Z" fill="#fff" opacity=".14"/><path d="M60 50 L0 96 L0 120 L24 120 Z" fill="#fff" opacity=".14"/>' +
        star4(18, 22, 5, '#fff', 0.8) + star4(102, 26, 4, '#fff', 0.75) + star4(104, 100, 4.4, '#fff', 0.6) + star4(16, 98, 3.6, '#fff', 0.6);
    } else { // arcade (무료)
      defs = '<linearGradient id="' + uid + 'g" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#4a74ff"/><stop offset="0.55" stop-color="#1c3cd0"/><stop offset="1" stop-color="#0c1a78"/></linearGradient>' +
        '<radialGradient id="' + uid + 'glow" cx="0.5" cy="0" r="0.7">' +
        '<stop offset="0" stop-color="#a9c4ff" stop-opacity=".75"/><stop offset="1" stop-color="#a9c4ff" stop-opacity="0"/></radialGradient>';
      body = '<rect width="120" height="120" fill="url(#' + uid + 'g)"/>' +
        '<rect width="120" height="60" fill="url(#' + uid + 'glow)"/>' +
        '<path d="M8 0 L34 0 L120 120 L94 120 Z" fill="#fff" opacity=".06"/>' +
        '<circle cx="16" cy="22" r="2.2" fill="#35e3c2"/><circle cx="104" cy="18" r="2" fill="#35e3c2"/>' +
        '<circle cx="14" cy="102" r="1.8" fill="#ffcc3d"/><circle cx="106" cy="98" r="2" fill="#ffcc3d"/>' +
        star4(34, 12, 3, '#ffe58a', 0.9) + star4(92, 40, 2.4, '#c9fff4', 0.85) +
        '<ellipse cx="60" cy="122" rx="72" ry="20" fill="#081356" opacity=".55"/>';
    }
    return '<defs>' + defs + '<clipPath id="' + uid + 'bgc"><rect width="120" height="120" rx="26"/></clipPath></defs>' +
      '<g clip-path="url(#' + uid + 'bgc)">' + body + '</g>' +
      '<rect x="1.4" y="1.4" width="117.2" height="117.2" rx="24.6" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="2.6"/>';
  }

  /* ── 헤어 ──────────────────────────────────────────────── */
  function hairBack(id, col, dark) {
    if (id === 'hair_wave') {
      return '<path d="M30 48 C25 25 44 13 60 13 C78 13 95 25 90 50 C93 62 94 72 90 82 C85 74 82 64 82 54 L38 54 C38 64 35 74 30 82 C26 72 27 62 30 48 Z" fill="' + col + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"/>';
    }
    if (id === 'hair_curly') {
      return '<circle cx="35" cy="42" r="12" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="85" cy="42" r="12" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>';
    }
    return '';
  }
  function hairFront(id, col, dark) {
    var st = ' fill="' + col + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"';
    var shine = '<path d="M44 30 Q55 24 67 26" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.4" stroke-linecap="round"/>';
    if (id === 'hair_sporty') {
      return '<path d="M32 52 C32 41 35 32 40 27 L42 12 L50 24 L56 8 L63 22 L72 10 L77 26 C84 31 88 41 88 52 C85 45 82 41 78 38 C73 43 66 43 60 39 C55 44 47 45 42 39 C38 42 35 47 32 52 Z"' + st + '/>' + shine;
    }
    if (id === 'hair_wave') {
      return '<path d="M32 53 C30 31 44 19 60 19 C79 19 92 32 88 55 C86 47 82 43 76 42 C68 48 50 47 42 40 C38 43 34 48 32 53 Z"' + st + '/>' +
        '<path d="M72 31 C85 34 90 43 86 54 C83 46 79 42 73 39 Z"' + st + '/>' + shine;
    }
    if (id === 'hair_bang') {
      return '<path d="M32 52 C30 29 44 18 60 18 C76 18 90 29 88 52 L87 45 Q80 50 73 45 Q66 51 59 45 Q52 50 45 45 Q38 50 33 45 Z"' + st + '/>' + shine;
    }
    if (id === 'hair_bolt') {
      return '<path d="M32 52 C30 30 44 19 60 19 C76 19 90 30 88 52 C86 44 82 40 78 37 C72 42 64 42 58 38 C52 43 44 43 40 38 C37 42 34 47 32 52 Z"' + st + '/>' +
        '<path d="M63 24 L81 8 L70 8 L79 2 L52 22 L64 22 L57 29 Z"' + st + '/>' + shine;
    }
    if (id === 'hair_curly') {
      return '<circle cx="42" cy="32" r="9.5" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="54" cy="25" r="10" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="67" cy="24" r="10" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="78" cy="31" r="9" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="46" cy="42" r="7.5" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="60" cy="39" r="8.5" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' +
        '<circle cx="73" cy="42" r="7.5" fill="' + col + '" stroke="' + dark + '" stroke-width="1.3"/>' + shine;
    }
    // hair_short (기본 숏컷)
    return '<path d="M32 52 C30 30 44 19 60 19 C76 19 90 30 88 52 C86 45 83 40 79 37 C74 41 68 42 62 39 C58 44 48 44 44 38 C39 41 35 46 32 52 Z"' + st + '/>' + shine;
  }

  /* ── 표정 ──────────────────────────────────────────────── */
  function faceSVG(id, browCol) {
    var g = '';
    var blush = '<ellipse cx="41" cy="63" rx="5.2" ry="3" fill="#ff8fa3" opacity=".5"/><ellipse cx="79" cy="63" rx="5.2" ry="3" fill="#ff8fa3" opacity=".5"/>';
    var nose = '<circle cx="60" cy="59.5" r="1.2" fill="rgba(0,0,0,.16)"/>';
    function eyeBig(cx, cy, rx, ry) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#2a2a46"/>' +
        '<circle cx="' + (cx + 1.7) + '" cy="' + (cy - 2.1) + '" r="' + (ry * 0.34) + '" fill="#fff"/>' +
        '<circle cx="' + (cx - 1.7) + '" cy="' + (cy + 1.9) + '" r="' + (ry * 0.17) + '" fill="#fff" opacity=".75"/>';
    }
    if (id === 'face_confident') {
      g = '<path d="M40 43 L54 47" stroke="' + browCol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M80 43 L66 47" stroke="' + browCol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        eyeBig(48, 55, 5, 5.2) + eyeBig(72, 55, 5, 5.2) +
        '<path d="M52 66 Q61 72 69 64" stroke="#8f2d45" stroke-width="2.8" fill="none" stroke-linecap="round"/>' + blush + nose;
    } else if (id === 'face_wink') {
      g = '<path d="M42 43 Q48 40 54 43" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M66 40 Q72 37 78 41" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        eyeBig(48, 54, 4.8, 6) +
        '<path d="M66 55 Q72 49 78 55" stroke="#2a2a46" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
        '<path d="M53 65 Q60 73 67 65 Z" fill="#8f2d45"/><path d="M56.5 68.3 Q60 71.3 63.5 68.3 Q60 67.3 56.5 68.3 Z" fill="#ff8fa3"/>' +
        star4(84, 44, 3.4, '#ffcc3d', 0.95) + blush + nose;
    } else if (id === 'face_sparkle') {
      g = '<path d="M42 42 Q48 38 54 42" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M66 42 Q72 38 78 42" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        eyeBig(48, 54, 5.6, 7) + eyeBig(72, 54, 5.6, 7) +
        star4(39, 46, 3.2, '#ffcc3d', 0.95) + star4(81, 46, 3.2, '#ffcc3d', 0.95) +
        '<path d="M52 65 Q60 74 68 65 Z" fill="#8f2d45"/><path d="M56 69 Q60 72.5 64 69 Q60 68 56 69 Z" fill="#ff8fa3"/>' + blush + nose;
    } else if (id === 'face_cool') {
      g = '<path d="M41 44 L54 45" stroke="' + browCol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M79 44 L66 45" stroke="' + browCol + '" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M42.5 53 L53.5 53 Q53.5 60 48 60 Q42.5 60 42.5 53 Z" fill="#2a2a46"/>' +
        '<path d="M66.5 53 L77.5 53 Q77.5 60 72 60 Q66.5 60 66.5 53 Z" fill="#2a2a46"/>' +
        '<circle cx="50" cy="55.4" r="1.4" fill="#fff"/><circle cx="74" cy="55.4" r="1.4" fill="#fff"/>' +
        '<path d="M53 67 Q60 71 68 63" stroke="#8f2d45" stroke-width="2.8" fill="none" stroke-linecap="round"/>' + blush + nose;
    } else { // face_smile
      g = '<path d="M42 43 Q48 40 54 43" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M66 43 Q72 40 78 43" stroke="' + browCol + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        eyeBig(48, 54, 4.8, 6) + eyeBig(72, 54, 4.8, 6) +
        '<path d="M53 65 Q60 73 67 65 Z" fill="#8f2d45"/><path d="M56.5 68.3 Q60 71.3 63.5 68.3 Q60 67.3 56.5 68.3 Z" fill="#ff8fa3"/>' + blush + nose;
    }
    return g;
  }

  /* ── 목 ────────────────────────────────────────────────── */
  // 턱(78) 밑에서 셔츠 깃(89~93) 속까지 이어지는 목. 아래쪽은 옷이 덮는다.
  var NECK = 'M51.5 66 C51.5 77 50.5 86 49 93.5 L71 93.5 C69.5 86 68.5 77 68.5 66 Z';

  /* ── 옷 ────────────────────────────────────────────────── */
  var TORSO = 'M30 120 C30 104 41 89 60 89 C79 89 90 104 90 120 Z';
  function outfitBack(id) {
    if (id === 'outfit_champion') {
      return '<path d="M22 120 C20 99 38 86 60 86 C82 86 100 99 98 120 Z" fill="#c81e3a" stroke="#8f1028" stroke-width="1.4"/>';
    }
    if (id === 'outfit_space') {
      return '<ellipse cx="60" cy="96" rx="27" ry="14" fill="#c9d6f5" stroke="#8a9fd6" stroke-width="1.4"/>';
    }
    return '';
  }
  function outfitSVG(id, uid, skin) {
    var clipOpen = '<g clip-path="url(#' + uid + 't)">';
    var body = '';
    if (id === 'outfit_hoodie') {
      body = '<path d="' + TORSO + '" fill="#2fd9ba"/>' +
        '<ellipse cx="60" cy="91" rx="22" ry="10" fill="#12a98d"/>' +
        clipOpen + '<path d="M46 106 Q60 115 74 106" fill="none" stroke="#0e9a80" stroke-width="2.6" stroke-linecap="round"/>' +
        '<rect x="26" y="115" width="68" height="8" fill="#12a98d"/></g>' +
        '<path d="M56 94 L55.5 105" stroke="#eafff9" stroke-width="2" stroke-linecap="round"/><path d="M64 94 L64.5 105" stroke="#eafff9" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="55.5" cy="106" r="1.6" fill="#eafff9"/><circle cx="64.5" cy="106" r="1.6" fill="#eafff9"/>';
    } else if (id === 'outfit_swim') {
      body = '<path d="' + TORSO + '" fill="#2a52ea"/>' + clipOpen +
        '<path d="M26 96 L40 96 L34 120 L20 120 Z" fill="#35e3c2" opacity=".95"/>' +
        '<path d="M94 96 L80 96 L86 120 L100 120 Z" fill="#35e3c2" opacity=".95"/>' +
        '<rect x="26" y="103" width="68" height="4" fill="#fff" opacity=".85"/></g>' +
        '<path d="M52 92 Q60 98 68 92" fill="none" stroke="#9fb8ff" stroke-width="3" stroke-linecap="round"/>' +
        '<text x="60" y="117" text-anchor="middle" font-family="Jua,Arial,sans-serif" font-size="15" fill="#fff">7</text>';
    } else if (id === 'outfit_detective') {
      body = '<path d="' + TORSO + '" fill="#c79a63"/>' + clipOpen +
        '<path d="M52 90 L60 108 L68 90 Z" fill="#fff8ea"/>' +
        '<rect x="26" y="111" width="68" height="5" fill="#7a5326"/></g>' +
        '<path d="M45 90 L59 106 L52 90 Z" fill="#e3c08c" stroke="#8a6337" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M75 90 L61 106 L68 90 Z" fill="#e3c08c" stroke="#8a6337" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M54 100 L60 104 L54 108 Z" fill="#c81e3a"/><path d="M66 100 L60 104 L66 108 Z" fill="#c81e3a"/><circle cx="60" cy="104" r="2.2" fill="#a3132c"/>';
    } else if (id === 'outfit_space') {
      body = '<path d="' + TORSO + '" fill="#eef3ff"/>' + clipOpen +
        '<rect x="26" y="112" width="68" height="6" fill="#c94c62"/>' +
        '<rect x="47" y="99" width="26" height="14" rx="4" fill="#2f5cff"/></g>' +
        '<ellipse cx="60" cy="91" rx="17" ry="6.5" fill="none" stroke="#9aa9d8" stroke-width="4"/>' +
        '<circle cx="53" cy="106" r="2.4" fill="#35e3c2"/><circle cx="60" cy="106" r="2.4" fill="#ffcc3d"/><circle cx="67" cy="106" r="2.4" fill="#ff6079"/>';
    } else if (id === 'outfit_pirate') {
      body = '<path d="' + TORSO + '" fill="#8f2230"/>' + clipOpen +
        '<path d="M54 90 L66 90 L62 108 L58 108 Z" fill="#fff5e6"/>' +
        '<path d="M24 104 L96 116 L96 121 L24 110 Z" fill="#5b3a1e"/></g>' +
        '<rect x="64" y="109" width="7" height="6" rx="1.4" fill="#ffcc3d" stroke="#b57c00" stroke-width="1"/>' +
        '<circle cx="52" cy="102" r="2.2" fill="#ffcc3d"/><circle cx="52" cy="110" r="2.2" fill="#ffcc3d"/><circle cx="52" cy="117" r="2" fill="#ffcc3d"/>';
    } else if (id === 'outfit_champion') {
      var g = '<linearGradient id="' + uid + 'gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#ffb31a"/></linearGradient>';
      body = '<defs>' + g + '</defs><path d="' + TORSO + '" fill="url(#' + uid + 'gold)"/>' + clipOpen +
        '<path d="M26 114 L94 114 L94 121 L26 121 Z" fill="#e08f00"/></g>' +
        '<path d="M38 91 Q60 104 82 91 Q75 85 60 88 Q45 85 38 91 Z" fill="#c81e3a" stroke="#8f1028" stroke-width="1.2"/>' +
        '<circle cx="36" cy="99" r="6" fill="#ffe680" stroke="#c98a00" stroke-width="1.4"/><circle cx="84" cy="99" r="6" fill="#ffe680" stroke="#c98a00" stroke-width="1.4"/>' +
        starAt(60, 110, 7, '#fff6c8', '#c98a00');
    } else { // outfit_tee (무료)
      body = '<path d="' + TORSO + '" fill="#f4f8ff"/>' + clipOpen +
        '<path d="M38 96 Q33 104 32 114" fill="none" stroke="#cfdcff" stroke-width="2.2"/>' +
        '<path d="M82 96 Q87 104 88 114" fill="none" stroke="#cfdcff" stroke-width="2.2"/></g>' +
        '<path d="M51 91 Q60 100 69 91" fill="none" stroke="#bcd0ff" stroke-width="3" stroke-linecap="round"/>' +
        starAt(60, 108, 7, '#35e3c2', '#0f9c86');
    }
    return body;
  }
  function starAt(cx, cy, r, fill, stroke) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.46;
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      pts.push((cx + Math.cos(ang) * rad).toFixed(2) + ',' + (cy + Math.sin(ang) * rad).toFixed(2));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + (stroke || fill) + '" stroke-width="1.2" stroke-linejoin="round"/>';
  }

  /* ── 모자 ──────────────────────────────────────────────── */
  function hatSVG(id, hc) {
    var dark = shade(hc, -0.32);
    if (id === 'hat_cap') {
      return '<path d="M33 40 C33 21 46 13 60 13 C74 13 87 21 87 40 Z" fill="#2f5cff" stroke="#1a3bb5" stroke-width="1.4"/>' +
        '<path d="M84 33 Q107 31 112 44 Q97 49 83 43 Z" fill="#1e3fd0" stroke="#142c9c" stroke-width="1.2"/>' +
        '<path d="M33 39 Q60 44 87 39 L87 35 Q60 40 33 35 Z" fill="#1e3fd0" opacity=".9"/>' +
        '<circle cx="60" cy="13" r="3.2" fill="#ffcc3d" stroke="#b57c00" stroke-width="1"/>' + starAt(60, 28, 5.4, '#ffcc3d', '#b57c00');
    }
    if (id === 'hat_goggles') {
      return '<rect x="27" y="29" width="66" height="9" rx="4.5" fill="#ff7a1a" stroke="#c25400" stroke-width="1.2"/>' +
        '<circle cx="45" cy="34" r="9.4" fill="#35e3c2" stroke="#0d6e86" stroke-width="3"/>' +
        '<circle cx="75" cy="34" r="9.4" fill="#35e3c2" stroke="#0d6e86" stroke-width="3"/>' +
        '<circle cx="45" cy="34" r="5.4" fill="#8ff5e2"/><circle cx="75" cy="34" r="5.4" fill="#8ff5e2"/>' +
        '<path d="M41 30 Q43 28 46 28" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<path d="M71 30 Q73 28 76 28" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<rect x="53.4" y="31" width="13.2" height="6" rx="2" fill="#ff7a1a"/>';
    }
    if (id === 'hat_deerstalker') {
      return '<path d="M32 32 C34 13 46 7 60 7 C74 7 86 13 88 32 Z" fill="#8a5a2b" stroke="#5e3a1a" stroke-width="1.4"/>' +
        '<path d="M30 31 Q60 47 90 31 Q87 41 60 45 Q33 41 30 31 Z" fill="#6d4420" stroke="#4a2c12" stroke-width="1.2"/>' +
        '<path d="M37 24 Q60 16 83 24" fill="none" stroke="#c99a5e" stroke-width="2"/>' +
        '<path d="M48 10 L48 30 M72 10 L72 30" stroke="#6d4420" stroke-width="1.6" opacity=".55"/>' +
        '<circle cx="60" cy="7" r="3.4" fill="#5e3a1a"/>';
    }
    if (id === 'hat_cat') {
      return '<path d="M37 33 L29 7 L55 22 Z" fill="' + hc + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M38 29 L34 14 L49 23 Z" fill="#ff9db0"/>' +
        '<path d="M83 33 L91 7 L65 22 Z" fill="' + hc + '" stroke="' + dark + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M82 29 L86 14 L71 23 Z" fill="#ff9db0"/>';
    }
    if (id === 'hat_bandana') {
      return '<path d="M31 46 C31 25 45 16 60 16 C75 16 89 25 89 46 C82 39 72 34 60 34 C48 34 38 39 31 46 Z" fill="#d23a3a" stroke="#96222a" stroke-width="1.4"/>' +
        '<circle cx="45" cy="30" r="1.7" fill="#fff" opacity=".9"/><circle cx="60" cy="25" r="1.7" fill="#fff" opacity=".9"/><circle cx="75" cy="30" r="1.7" fill="#fff" opacity=".9"/>' +
        '<circle cx="52" cy="37" r="1.4" fill="#fff" opacity=".8"/><circle cx="68" cy="37" r="1.4" fill="#fff" opacity=".8"/>' +
        '<path d="M87 42 Q97 39 99 48 Q92 50 86 46 Z" fill="#b52c2c" stroke="#96222a" stroke-width="1.2"/>';
    }
    if (id === 'hat_crown') {
      return '<path d="M37 31 L32 9 L47 20 L60 5 L73 20 L88 9 L83 31 Z" fill="#ffcc3d" stroke="#c98a00" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="36" y="28" width="48" height="6" rx="2.4" fill="#ffb31a" stroke="#c98a00" stroke-width="1.6"/>' +
        '<circle cx="60" cy="21" r="3" fill="#35e3c2" stroke="#0d6e86" stroke-width="1"/>' +
        '<circle cx="45" cy="25" r="2.2" fill="#ff6079"/><circle cx="75" cy="25" r="2.2" fill="#ff6079"/>';
    }
    if (id === 'hat_headset') {
      return '<path d="M28 52 C28 15 92 15 92 52" stroke="#ffcc3d" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M28 52 C28 15 92 15 92 52" stroke="#fff1b8" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<rect x="19" y="44" width="14" height="24" rx="6" fill="#ffcc3d" stroke="#c98a00" stroke-width="2"/>' +
        '<rect x="87" y="44" width="14" height="24" rx="6" fill="#ffcc3d" stroke="#c98a00" stroke-width="2"/>' +
        '<circle cx="26" cy="56" r="4" fill="#fff1b8"/><circle cx="94" cy="56" r="4" fill="#fff1b8"/>' +
        '<path d="M93 66 Q88 80 73 80" stroke="#c98a00" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="71" cy="80" r="3.2" fill="#ff6079" stroke="#c98a00" stroke-width="1"/>';
    }
    return '';
  }

  /* ── 조립 ──────────────────────────────────────────────── */
  var seq = 0;
  function renderAvatarSVG(state, opts) {
    opts = opts || {};
    var a = normalize(state);
    var uid = 'av' + (++seq) + 'x';
    var sk = pick(SKINS, a.skin);
    var hc = pick(HAIR_COLORS, a.hairColor).color;
    var hcDark = shade(hc, -0.34);
    var brow = shade(hc, -0.5);
    var size = opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '';
    var vb = opts.vb || '0 0 120 120';
    var cls = opts.cls ? ' class="' + opts.cls + '"' : '';
    var label = opts.label || '내 캐릭터';

    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + size + cls + ' role="img" aria-label="' + label + '">';
    s += bgSVG(a.bg, uid);
    s += '<defs><clipPath id="' + uid + 't"><path d="' + TORSO + '"/></clipPath>' +
      '<clipPath id="' + uid + 'n"><path d="' + NECK + '"/></clipPath></defs>';
    s += '<ellipse cx="60" cy="116" rx="34" ry="6" fill="#04103f" opacity=".22"/>';
    s += hairBack(a.hair, hc, hcDark);
    s += outfitBack(a.outfit);
    s += '<circle cx="31" cy="113" r="5.2" fill="' + sk.color + '"/><circle cx="89" cy="113" r="5.2" fill="' + sk.color + '"/>';
    s += '<path d="' + TORSO + '" fill="' + sk.color + '"/>';
    s += '<path d="' + NECK + '" fill="' + sk.color + '"/>';
    s += '<g clip-path="url(#' + uid + 'n)"><ellipse cx="60" cy="56" rx="29" ry="26" fill="' + sk.shade + '" opacity=".62"/></g>';
    s += outfitSVG(a.outfit, uid, sk);
    s += '<circle cx="32.5" cy="55" r="5.5" fill="' + sk.color + '"/><circle cx="87.5" cy="55" r="5.5" fill="' + sk.color + '"/>';
    s += '<circle cx="32.5" cy="55" r="2.6" fill="' + sk.shade + '"/><circle cx="87.5" cy="55" r="2.6" fill="' + sk.shade + '"/>';
    s += '<ellipse cx="60" cy="52" rx="28" ry="26" fill="' + sk.color + '"/>';
    s += '<path d="M44 76 Q60 82 76 76" fill="none" stroke="' + sk.shade + '" stroke-width="0" />';
    s += faceSVG(a.face, brow);
    s += hairFront(a.hair, hc, hcDark);
    s += hatSVG(a.hat, hc);
    s += '</svg>';
    return s;
  }

  HBA.AVATAR = {
    SLOTS: ['skin', 'hair', 'hairColor', 'face', 'outfit', 'hat', 'bg'],
    SKINS: SKINS, HAIRS: HAIRS, HAIR_COLORS: HAIR_COLORS, FACES: FACES,
    OUTFITS: OUTFITS, HATS: HATS, BGS: BGS,
    DEFAULT: DEFAULT,
    normalize: normalize,
    render: renderAvatarSVG,
    shade: shade,
    partName: function (slot, id) {
      if (slot === 'skin') return pick(SKINS, id).name;
      if (slot === 'hair') return pick(HAIRS, id).name;
      if (slot === 'hairColor') return pick(HAIR_COLORS, id).name;
      if (slot === 'face') return pick(FACES, id).name;
      return id;
    }
  };
  HBA.renderAvatarSVG = renderAvatarSVG;
})();
