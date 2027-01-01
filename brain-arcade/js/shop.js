/* 브레인 오락실 — 상점 · 옷장 · 지갑(코인) · 첫 캐릭터 온보딩 · StoreAdapter
 *
 * 저장 키 (모두 hajun: 접두사가 붙는다)
 *   coins            코인 잔액 (숫자)
 *   gems             잼 잔액 (숫자, 기본 0 — 상업 모드 전용)
 *   owned            보유 아이템 id JSON 배열
 *   profile          { name, avatar: {skin,hair,hairColor,face,outfit,hat,bg}, createdAt }
 *   wallet:migrated  '1' — v3 까지의 별 → 코인 1회 이전 지급 완료 표시
 *   entitlement:noads '1' — 광고 제거 구매 완료
 */
(function () {
  'use strict';
  var HBA = window.HBA = window.HBA || {};
  var store = HBA.store, Sfx = HBA.Sfx;
  var AV = HBA.AVATAR;

  function cfg() { return window.HAJUN_CONFIG || {}; }
  function brand() { var c = cfg(); return c.brand || {}; }
  function comm() { var c = cfg(); return c.commercial || {}; }
  function rew() { var c = cfg(); return c.rewards || {}; }

  /* ══════════════ 아이템 카탈로그 ══════════════
   * { id, slot, name, icon, tier: 'free' | 'coin' | 'premium', currency: 'coin' | 'gem',
   *   price, gemPrice?, bundleId?, desc }
   *  - tier 'free'    : 처음부터 보유 (무료)
   *  - tier 'coin'    : 코인으로 구매
   *  - tier 'premium' : 비상업 모드에선 👑 스페셜 배지 + 코인 가격(죽은 결제벽 없음),
   *                     상업 모드에선 currency 'gem' + gemPrice 로 팔린다.
   */
  var SHOP_ITEMS = [
    /* ── 옷 (7) ── */
    { id: 'outfit_tee', slot: 'outfit', name: '기본 티셔츠', icon: '👕', tier: 'free', currency: 'coin', price: 0, desc: '흰 티에 민트 별 하나' },
    { id: 'outfit_hoodie', slot: 'outfit', name: '민트 후드티', icon: '🧥', tier: 'coin', currency: 'coin', price: 60, gemPrice: 20, desc: '포근한 민트색 후드티' },
    { id: 'outfit_swim', slot: 'outfit', name: '수영 저지', icon: '🏊', tier: 'coin', currency: 'coin', price: 90, gemPrice: 30, desc: '7번 수영팀 저지' },
    { id: 'outfit_detective', slot: 'outfit', name: '탐정 코트', icon: '🕵️', tier: 'coin', currency: 'coin', price: 130, gemPrice: 45, desc: '나비넥타이 멋쟁이 코트' },
    { id: 'outfit_space', slot: 'outfit', name: '우주복', icon: '🚀', tier: 'coin', currency: 'coin', price: 170, gemPrice: 60, desc: '반짝이는 우주 탐험복' },
    { id: 'outfit_pirate', slot: 'outfit', name: '해적 재킷', icon: '🏴‍☠️', tier: 'coin', currency: 'coin', price: 210, gemPrice: 75, desc: '금단추 해적 선장 재킷' },
    { id: 'outfit_champion', slot: 'outfit', name: '황금 챔피언 망토', icon: '🏆', tier: 'premium', currency: 'coin', price: 320, gemPrice: 120, bundleId: 'bundle_champion', desc: '브레인 오락실 챔피언의 망토' },

    /* ── 모자 · 액세서리 (8) ── */
    { id: 'hat_none', slot: 'hat', name: '없음', icon: '✨', tier: 'free', currency: 'coin', price: 0, desc: '아무것도 안 쓴 깔끔한 모습' },
    { id: 'hat_cap', slot: 'hat', name: '캡 모자', icon: '🧢', tier: 'free', currency: 'coin', price: 0, desc: '별 배지가 달린 파란 캡' },
    { id: 'hat_goggles', slot: 'hat', name: '스포츠 고글', icon: '🥽', tier: 'coin', currency: 'coin', price: 55, gemPrice: 20, desc: '반짝이는 민트 렌즈 고글' },
    { id: 'hat_cat', slot: 'hat', name: '고양이 귀', icon: '🐱', tier: 'coin', currency: 'coin', price: 85, gemPrice: 30, desc: '머리색을 따라가는 고양이 귀' },
    { id: 'hat_deerstalker', slot: 'hat', name: '탐정 모자', icon: '🔎', tier: 'coin', currency: 'coin', price: 120, gemPrice: 40, desc: '체크무늬 명탐정 모자' },
    { id: 'hat_bandana', slot: 'hat', name: '해적 두건', icon: '🏴‍☠️', tier: 'coin', currency: 'coin', price: 150, gemPrice: 50, desc: '물방울 무늬 빨간 두건' },
    { id: 'hat_headset', slot: 'hat', name: '황금 헤드셋', icon: '🎧', tier: 'premium', currency: 'coin', price: 260, gemPrice: 100, desc: '말하기 마이크까지 달린 금색 헤드셋' },
    { id: 'hat_crown', slot: 'hat', name: '별 왕관', icon: '👑', tier: 'premium', currency: 'coin', price: 300, gemPrice: 110, bundleId: 'bundle_champion', desc: '보석 박힌 황금 왕관' },

    /* ── 배경 (5) ── */
    { id: 'bg_arcade', slot: 'bg', name: '코발트 오락실', icon: '🕹️', tier: 'free', currency: 'coin', price: 0, desc: '반짝이는 코발트빛 기본 배경' },
    { id: 'bg_guam', slot: 'bg', name: '괌 에메랄드 해변', icon: '🏝️', tier: 'coin', currency: 'coin', price: 70, gemPrice: 25, desc: '에메랄드 바다와 하얀 모래' },
    { id: 'bg_night', slot: 'bg', name: '밤하늘 별빛', icon: '🌙', tier: 'coin', currency: 'coin', price: 95, gemPrice: 35, desc: '보름달과 별이 뜬 밤하늘' },
    { id: 'bg_study', slot: 'bg', name: '고성 서재', icon: '🏰', tier: 'coin', currency: 'coin', price: 140, gemPrice: 50, desc: '책 냄새 나는 두뇌 성 서재' },
    { id: 'bg_champion', slot: 'bg', name: '골드 챔피언', icon: '🥇', tier: 'premium', currency: 'coin', price: 280, gemPrice: 105, bundleId: 'bundle_champion', desc: '금빛 광선이 쏟아지는 챔피언 무대' }
  ];

  var BUNDLES = [
    { id: 'bundle_champion', name: '황금 챔피언 세트', items: ['outfit_champion', 'hat_crown', 'bg_champion'], gemPrice: 290, desc: '망토 · 왕관 · 골드 배경을 한 번에' }
  ];

  function itemById(id) {
    for (var i = 0; i < SHOP_ITEMS.length; i++) if (SHOP_ITEMS[i].id === id) return SHOP_ITEMS[i];
    return null;
  }
  function itemsOfSlot(slot) {
    return SHOP_ITEMS.filter(function (it) { return it.slot === slot; });
  }
  /* 비상업 모드: 항상 코인 가격. 상업 모드 + 잼 상품: 잼 가격. */
  function priceOf(item) {
    if (!item) return { currency: 'coin', amount: 0 };
    if (item.tier === 'free') return { currency: 'coin', amount: 0 };
    if (comm().mode && item.gemPrice) return { currency: 'gem', amount: item.gemPrice };
    return { currency: item.currency === 'gem' ? 'gem' : 'coin', amount: item.price | 0 };
  }

  /* ══════════════ 지갑 ══════════════ */
  var Wallet = {
    coins: function () { var v = store.num('coins', 0); return v < 0 ? 0 : v; },
    gems: function () { var v = store.num('gems', 0); return v < 0 ? 0 : v; },
    add: function (n) {
      n = Math.max(0, Math.round(Number(n) || 0));
      var v = Wallet.coins() + n;
      store.set('coins', v);
      return v;
    },
    spend: function (n) {
      n = Math.max(0, Math.round(Number(n) || 0));
      var c = Wallet.coins();
      if (c < n) return false;
      store.set('coins', c - n);
      return true;
    },
    addGems: function (n) { var v = Wallet.gems() + Math.max(0, Math.round(Number(n) || 0)); store.set('gems', v); return v; },
    spendGems: function (n) { var c = Wallet.gems(); if (c < (n | 0)) return false; store.set('gems', c - (n | 0)); return true; },
    owned: function () {
      var a = store.json('owned', []);
      return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : [];
    },
    addOwned: function (id) {
      var a = Wallet.owned();
      if (a.indexOf(id) < 0) a.push(id);
      store.setJson('owned', a);
      return a;
    },
    isOwned: function (id) {
      var it = itemById(id);
      if (it && it.tier === 'free') return true;
      return Wallet.owned().indexOf(id) >= 0;
    }
  };

  /* ══════════════ 프로필 ══════════════ */
  var Profile = {
    get: function () {
      var p = store.json('profile', null);
      if (!p || typeof p !== 'object') return null;
      return {
        name: typeof p.name === 'string' && p.name ? p.name : (brand().defaultName || '브레인킹'),
        avatar: AV.normalize(p.avatar),
        createdAt: p.createdAt || 0
      };
    },
    create: function (name, avatar) {
      var p = {
        name: cleanName(name) || brand().defaultName || '브레인킹',
        avatar: AV.normalize(avatar),
        createdAt: Date.now()
      };
      store.setJson('profile', p);
      return p;
    },
    save: function (p) { store.setJson('profile', p); return p; },
    name: function () { var p = Profile.get(); return p ? p.name : (brand().defaultName || '브레인킹'); },
    avatar: function () { var p = Profile.get(); return p ? p.avatar : AV.normalize(null); },
    setAvatar: function (a) { var p = Profile.get() || Profile.create(null, a); p.avatar = AV.normalize(a); Profile.save(p); return p; },
    setName: function (n) { var p = Profile.get() || Profile.create(n, null); p.name = cleanName(n) || brand().defaultName || '브레인킹'; Profile.save(p); return p.name; }
  };
  function cleanName(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 8); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ══════════════ v3 별 → 코인 1회 이전 ══════════════ */
  function clampStar(n) { n = Number(n) || 0; return Math.max(0, Math.min(3, Math.round(n))); }
  function existingStars() {
    var s = 0, i;
    for (i = 1; i <= 8; i++) s += clampStar(store.num('spot:' + i, 0));
    for (i = 1; i <= 8; i++) s += clampStar(store.num('spot:mid:' + i, 0));
    for (i = 1; i <= 8; i++) s += clampStar(store.num('spot:hard:' + i, 0));
    [3, 4].forEach(function (n) { var r = store.json('slide:' + n, null); if (r && r.stars) s += clampStar(r.stars); });
    for (i = 0; i < 4; i++) s += clampStar(store.num('ng:' + i, 0));
    for (i = 1; i <= 5; i++) s += clampStar(store.num('esc:' + i, 0));
    return s;
  }
  var lastMigration = null;
  function migrateWallet() {
    if (store.get('wallet:migrated', '') === '1') return null;
    var R = rew();
    var stars = existingStars();
    var per = R.coinsPerExistingStar || 10;
    var gift = R.starterGift || 50;
    var amount, kind;
    if (stars > 0) { amount = stars * per; kind = 'migration'; }
    else { amount = gift; kind = 'starter'; }
    store.set('coins', Wallet.coins() + amount);
    store.set('wallet:migrated', '1');
    lastMigration = { kind: kind, stars: stars, amount: amount };
    return lastMigration;
  }

  /* ══════════════ 코인 지급 (게임 클리어) ══════════════ */
  function grant(kind, sub, firstClear) {
    var R = rew(), base = 0;
    if (kind === 'spot') {
      var sp = R.spot || {};
      base = sp[sub];
      if (base === undefined) base = sp.easy || 12;
    } else if (kind === 'slide') base = R.slide || 15;
    else if (kind === 'nono') base = R.nono || 15;
    else if (kind === 'escape') base = R.escape || 20;
    var amount = firstClear ? base + (R.firstClearBonus || 0) : (R.replayFlat || 5);
    Wallet.add(amount);
    return amount;
  }
  function coinBadge(amount) {
    return '<div class="coin-gain">🪙 <b>+' + amount + '</b> 코인</div>';
  }

  /* ══════════════ StoreAdapter (광고 · 인앱결제 어댑터) ══════════════
   * 상업 모드로 바꿔도 화면 코드는 그대로다. 실제 SDK 연결 지점은 아래 세 곳:
   *   window.HAJUN_ADMOB_REWARDED.show(placement) → Promise<{ok, rewarded}>
   *   window.HAJUN_BILLING.purchase({type, id, sku}) → Promise<{ok, token}>
   *   window.HAJUN_BILLING.restore() → Promise<{ok, owned:[ids]}>
   */
  var StoreAdapter = {
    isCommercialMode: function () { return !!comm().mode; },
    isAdsEnabled: function () { return !!(comm().mode && comm().enableAds); },
    isIAPEnabled: function () { return !!(comm().mode && comm().enableIAP); },
    hasNoAds: function () { return store.get('entitlement:noads', '0') === '1'; },

    /* 보상형 광고 한 편 → Promise<{ ok, rewarded, mock }> */
    watchRewardedAd: function (placement) {
      placement = placement || 'default';
      return new Promise(function (resolve) {
        if (!StoreAdapter.isAdsEnabled()) {
          resolve({ ok: true, rewarded: true, mock: true, placement: placement });
          return;
        }
        var sdk = window.HAJUN_ADMOB_REWARDED;
        if (sdk && typeof sdk.show === 'function') {
          Promise.resolve(sdk.show(placement)).then(function (res) {
            resolve({ ok: !!(res && res.ok), rewarded: !!(res && res.rewarded), mock: false, placement: placement });
          }, function (err) {
            resolve({ ok: false, rewarded: false, mock: false, error: String((err && err.message) || err), placement: placement });
          });
          return;
        }
        resolve({ ok: false, rewarded: false, mock: true, error: 'AD_SDK_NOT_ATTACHED', placement: placement });
      });
    },

    /* 아이템 단건 인앱결제 → Promise<{ ok, mock, itemId, error? }> */
    purchaseItem: function (itemId) {
      var it = itemById(itemId);
      if (!it) return Promise.resolve({ ok: false, mock: true, error: 'UNKNOWN_ITEM', itemId: itemId });
      if (!StoreAdapter.isIAPEnabled()) {
        return Promise.resolve({ ok: false, mock: true, error: 'IAP_DISABLED', itemId: itemId });
      }
      var sdk = window.HAJUN_BILLING;
      if (sdk && typeof sdk.purchase === 'function') {
        return Promise.resolve(sdk.purchase({ type: 'item', id: itemId, sku: it.sku || itemId })).then(function (res) {
          var ok = !!(res && res.ok);
          if (ok) Wallet.addOwned(itemId);
          return { ok: ok, mock: false, itemId: itemId, token: res && res.token };
        }, function (err) {
          return { ok: false, mock: false, itemId: itemId, error: String((err && err.message) || err) };
        });
      }
      return Promise.resolve({ ok: false, mock: true, error: 'BILLING_SDK_NOT_ATTACHED', itemId: itemId });
    },

    /* 세트(번들) 인앱결제 → Promise<{ ok, mock, bundleId, items? }> */
    purchaseBundle: function (bundleId) {
      var b = null;
      for (var i = 0; i < BUNDLES.length; i++) if (BUNDLES[i].id === bundleId) b = BUNDLES[i];
      if (!b) return Promise.resolve({ ok: false, mock: true, error: 'UNKNOWN_BUNDLE', bundleId: bundleId });
      if (!StoreAdapter.isIAPEnabled()) {
        return Promise.resolve({ ok: false, mock: true, error: 'IAP_DISABLED', bundleId: bundleId, items: b.items.slice() });
      }
      var sdk = window.HAJUN_BILLING;
      if (sdk && typeof sdk.purchase === 'function') {
        return Promise.resolve(sdk.purchase({ type: 'bundle', id: bundleId, sku: 'bundle_' + bundleId })).then(function (res) {
          var ok = !!(res && res.ok);
          if (ok) b.items.forEach(function (id) { Wallet.addOwned(id); });
          return { ok: ok, mock: false, bundleId: bundleId, items: b.items.slice() };
        }, function (err) {
          return { ok: false, mock: false, bundleId: bundleId, error: String((err && err.message) || err) };
        });
      }
      return Promise.resolve({ ok: false, mock: true, error: 'BILLING_SDK_NOT_ATTACHED', bundleId: bundleId });
    },

    /* 구매 복원 + "광고 없애기" 권한 확인 → Promise<{ ok, restored, noAds, mock }> */
    restorePurchases: function () {
      var noAds = StoreAdapter.hasNoAds();
      if (!StoreAdapter.isIAPEnabled()) {
        return Promise.resolve({ ok: true, restored: [], noAds: noAds, mock: true });
      }
      var sdk = window.HAJUN_BILLING;
      if (sdk && typeof sdk.restore === 'function') {
        return Promise.resolve(sdk.restore()).then(function (res) {
          var ids = (res && Array.isArray(res.owned)) ? res.owned : [];
          ids.forEach(function (id) {
            if (id === comm().noAdsProductId) store.set('entitlement:noads', '1');
            else if (itemById(id)) Wallet.addOwned(id);
          });
          return { ok: !!(res && res.ok !== false), restored: ids, noAds: StoreAdapter.hasNoAds(), mock: false };
        }, function (err) {
          return { ok: false, restored: [], noAds: noAds, mock: false, error: String((err && err.message) || err) };
        });
      }
      return Promise.resolve({ ok: false, restored: [], noAds: noAds, mock: true, error: 'BILLING_SDK_NOT_ATTACHED' });
    }
  };

  /* ══════════════ 부팅 훅 ══════════════ */
  function boot() {
    migrateWallet();
  }

  /* ══════════════ 온보딩 (#screen-onboard) ══════════════ */
  var PRESETS = ['브레인킹', '탐정', '스피드', '퍼즐러'];
  function onboardScreen() {
    var a = AV.normalize(null);
    var tab = 'face';
    var brandCfg = brand();

    var node = HBA.el(
      '<div class="scr onb">' +
        '<div class="onb-head">' +
          '<div class="onb-brand">🧠 ' + esc(brandCfg.appTitle || '브레인 오락실') + '</div>' +
          '<h1>' + esc(brandCfg.welcomePrefix || '어서 와') + '! 내 캐릭터 만들자</h1>' +
          '<p class="onb-sub">별명과 캐릭터를 골라 브레인 오락실에 입장! ✨</p>' +
        '</div>' +
        '<div class="onb-prev"><div class="onb-av" data-onb-av></div></div>' +
        '<div class="onb-namecard card">' +
          '<div class="onb-nrow">' +
            '<label class="onb-lbl" for="onb-name">별명 <small>(최대 8글자)</small></label>' +
            '<input id="onb-name" class="txt-in" type="text" maxlength="8" autocomplete="off" placeholder="' + esc(brandCfg.defaultName || '브레인킹') + '" aria-label="별명">' +
          '</div>' +
          '<div class="onb-presets">' + PRESETS.map(function (p) {
            return '<button class="pchip" type="button" data-preset="' + esc(p) + '">' + esc(p) + '</button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="onb-tabs" role="tablist">' +
          '<button class="otab on" type="button" role="tab" data-otab="face">얼굴·헤어</button>' +
          '<button class="otab" type="button" role="tab" data-otab="outfit">옷</button>' +
          '<button class="otab" type="button" role="tab" data-otab="hat">모자</button>' +
          '<button class="otab" type="button" role="tab" data-otab="bg">배경</button>' +
        '</div>' +
        '<div class="onb-opts" data-onb-opts></div>' +
        '<div class="onb-cta"><button class="btn gold block" type="button" data-onb-start>모험 시작! 🚀</button></div>' +
      '</div>');

    var avEl = node.querySelector('[data-onb-av]');
    var optsEl = node.querySelector('[data-onb-opts]');
    var nameIn = node.querySelector('#onb-name');
    var cta = node.querySelector('[data-onb-start]');

    function paintAv() { avEl.innerHTML = AV.render(a, { size: 138, label: "내 캐릭터 미리보기" }); }

    function optionBtn(inner, sel, attrs, extra) {
      return '<button class="obtn' + (extra ? ' ' + extra : '') + (sel ? ' on' : '') + '" type="button" ' + attrs + '>' + inner + '</button>';
    }
    // v4.1: 헤어·표정 미리보기는 머리(모자 포함)만 크게 잘라 보여 준다 — 120×120 아바타의 머리 영역
    var HEAD_VB = '18 0 84 84';
    function freeAvatars(slot) {
      var list = [], i;
      if (slot === 'outfit') list = AV.OUTFITS; else if (slot === 'hat') list = AV.HATS; else list = AV.BGS;
      var html = '<div class="ogrid3">';
      for (i = 0; i < list.length; i++) {
        var it = itemById(list[i]);
        var free = it && it.tier === 'free';
        var name = it ? it.name : list[i];
        if (free) {
          var st = AV.normalize(Object.assign({}, a, slotObj(slot, list[i])));
          html += optionBtn('<span class="ob-av">' + AV.render(st, { size: 56, label: name }) + '</span><span class="ob-nm">' + esc(name) + '</span>', a[slot] === list[i], 'data-part="' + slot + ':' + list[i] + '"');
        } else {
          html += '<span class="obtn locked" aria-disabled="true"><span class="ob-lock">🔒</span><span class="ob-nm">' + esc(name) + '</span></span>';
        }
      }
      html += '</div><p class="onb-hint">🪙 잠긴 아이템은 <b>상점</b>에서 코인으로 열 수 있어! 게임을 깨면 코인을 받아</p>';
      return html;
    }
    function optionHTML() {
      if (tab === 'outfit' || tab === 'hat' || tab === 'bg') return freeAvatars(tab);
      // v4.1: 한 화면에 다 들어가도록 라벨은 줄 왼쪽에 두고, 헤어·표정은 머리만 잘라 보여 주는 한 줄 미니 타일로
      var h = '';
      h += '<div class="osec oline"><span class="olbl">피부</span><div class="orow">' + AV.SKINS.map(function (s) {
        return optionBtn('<span class="sw" style="background:' + s.color + '"></span>', a.skin === s.id, 'data-part="skin:' + s.id + '" aria-label="피부 ' + s.name + '"', 'swb');
      }).join('') + '</div></div>';
      h += '<div class="osec oline"><span class="olbl">머리색</span><div class="orow">' + AV.HAIR_COLORS.map(function (c) {
        return optionBtn('<span class="sw dot" style="background:' + c.color + '"></span>', a.hairColor === c.id, 'data-part="hairColor:' + c.id + '" aria-label="머리색 ' + c.name + '"', 'swb dot');
      }).join('') + '</div></div>';
      h += '<div class="osec oline"><span class="olbl">헤어</span><div class="ogrid6">' + AV.HAIRS.map(function (x) {
        var st = AV.normalize(Object.assign({}, a, { hair: x.id }));
        return optionBtn('<span class="ob-av">' + AV.render(st, { size: 56, vb: HEAD_VB, label: x.name }) + '</span><span class="ob-nm">' + x.name + '</span>', a.hair === x.id, 'data-part="hair:' + x.id + '" aria-label="헤어 ' + x.name + '"', 'mini');
      }).join('') + '</div></div>';
      h += '<div class="osec oline"><span class="olbl">표정</span><div class="ogrid5">' + AV.FACES.map(function (f) {
        var st = AV.normalize(Object.assign({}, a, { face: f.id }));
        return optionBtn('<span class="ob-av">' + AV.render(st, { size: 56, vb: HEAD_VB, label: f.name }) + '</span><span class="ob-nm">' + f.name + '</span>', a.face === f.id, 'data-part="face:' + f.id + '" aria-label="표정 ' + f.name + '"', 'mini');
      }).join('') + '</div></div>';
      return h;
    }
    function slotObj(slot, id) { var o = {}; o[slot] = id; return o; }
    function paintOpts() {
      optsEl.innerHTML = optionHTML();
      var tabs = node.querySelectorAll('[data-otab]');
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute('data-otab') === tab;
        tabs[i].classList.toggle('on', on);
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    paintAv(); paintOpts();

    node.addEventListener('click', function (ev) {
      var t;
      if ((t = ev.target.closest('[data-otab]'))) {
        Sfx.unlock(); Sfx.tap();
        tab = t.getAttribute('data-otab');
        paintOpts();
        optsEl.scrollTop = 0;
        return;
      }
      if ((t = ev.target.closest('[data-preset]'))) {
        Sfx.tap();
        nameIn.value = t.getAttribute('data-preset');
        for (var i = 0; i < node.querySelectorAll('[data-preset]').length; i++) node.querySelectorAll('[data-preset]')[i].classList.remove('on');
        t.classList.add('on');
        return;
      }
      if ((t = ev.target.closest('[data-part]'))) {
        var parts = t.getAttribute('data-part').split(':');
        a[parts[0]] = parts[1];
        Sfx.flip();
        paintAv(); paintOpts();
        return;
      }
      if ((t = ev.target.closest('[data-onb-start]'))) {
        Sfx.unlock(); Sfx.clear();
        var nm = cleanName(nameIn.value);
        var p = Profile.create(nm, a);
        HBA.toast((brand().welcomePrefix || '어서 와') + ', ' + p.name + '! 준비 완료 🎉');
        HBA.home();
        return;
      }
    });
    nameIn.addEventListener('input', function () {
      // 직접 고치기 시작하면 프리셋 칩 강조를 풀어 준다 (저장은 시작 버튼에서)
      var ps = node.querySelectorAll('[data-preset]');
      for (var i = 0; i < ps.length; i++) ps[i].classList.toggle('on', ps[i].getAttribute('data-preset') === cleanName(nameIn.value));
    });
    return node;
  }

  /* ══════════════ 상점 · 옷장 (#screen-shop) ══════════════ */
  var S = { tab: 'shop', filter: 'all', tryOn: null };

  var FILTERS = [
    { id: 'all', name: '전체' },
    { id: 'outfit', name: '옷' },
    { id: 'hat', name: '모자' },
    { id: 'bg', name: '배경' }
  ];
  var SLOT_LABEL = { outfit: '옷', hat: '모자', bg: '배경' };

  function shopScreen() {
    S.tryOn = null;
    var node = HBA.el(
      '<div class="scr shop">' +
        '<div class="top">' +
          '<button class="iconbtn" type="button" data-hba="back" aria-label="뒤로 가기">‹</button>' +
          '<h2>상점 · 옷장</h2>' +
          '<span class="coin-pill big" data-coin-pill aria-label="내 코인">🪙 <b>0</b></span>' +
        '</div>' +
        '<div class="shop-prev card">' +
          '<div class="spv-av" data-prev-av></div>' +
          '<div class="spv-info">' +
            '<div class="spv-row"><b class="spv-name" data-prev-name>브레인킹</b>' +
              '<button class="rename-btn" type="button" data-rename aria-label="별명 바꾸기">✏️ 별명 변경</button></div>' +
            '<div class="spv-try" data-try-label>지금 내 모습</div>' +
            '<div class="spv-trybtns" data-try-btns></div>' +
          '</div>' +
        '</div>' +
        '<div class="tabs shop-tabs" role="tablist">' +
          '<button class="tab" type="button" role="tab" data-shop-tab="shop">🛍️ 상점</button>' +
          '<button class="tab" type="button" role="tab" data-shop-tab="wardrobe">👕 내 옷장</button>' +
        '</div>' +
        '<div class="shop-body" data-shop-body></div>' +
      '</div>');

    var coinEl = node.querySelector('[data-coin-pill]');
    var prevAv = node.querySelector('[data-prev-av]');
    var prevName = node.querySelector('[data-prev-name]');
    var tryLabel = node.querySelector('[data-try-label]');
    var tryBtns = node.querySelector('[data-try-btns]');
    var bodyEl = node.querySelector('[data-shop-body]');

    function avatar() { return Profile.avatar(); }
    function previewAvatar() {
      var a = avatar();
      if (S.tryOn && itemById(S.tryOn.id)) a[S.tryOn.slot] = S.tryOn.id;
      return a;
    }
    function paintCoins() {
      var c = Wallet.coins();
      coinEl.innerHTML = '🪙 <b>' + c + '</b>' + (comm().enableGems && comm().mode ? ' <i>💎 ' + Wallet.gems() + '</i>' : '');
    }
    function paintPreview() {
      var av = previewAvatar();
      prevAv.innerHTML = AV.render(av, { size: 128, label: '캐릭터 미리보기' });
      prevName.textContent = Profile.name();
      if (S.tryOn) {
        var it = itemById(S.tryOn.id);
        tryLabel.innerHTML = '✨ 미리 입어보기 · <b>' + esc(it.name) + '</b>';
        var owned = Wallet.isOwned(it.id);
        tryBtns.innerHTML = (owned ? '<button class="mini-btn mint" type="button" data-equip="' + it.id + '">이걸로 착용</button>' : '') +
          '<button class="mini-btn" type="button" data-try-clear>되돌리기</button>';
      } else {
        tryLabel.textContent = '지금 내 모습';
        tryBtns.innerHTML = '';
      }
    }
    function paintTabs() {
      var tabs = node.querySelectorAll('[data-shop-tab]');
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute('data-shop-tab') === S.tab;
        tabs[i].classList.toggle('on', on);
        tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }
    function isEquipped(it) { return avatar()[it.slot] === it.id; }

    function shopCard(it) {
      var av = avatar();
      av[it.slot] = it.id;
      var owned = Wallet.isOwned(it.id);
      var equipped = isEquipped(it);
      var pr = priceOf(it);
      var trying = S.tryOn && S.tryOn.id === it.id;
      var act;
      if (equipped) act = '<button class="sc-act on" type="button" aria-disabled="true">착용 중 ✓</button>';
      else if (owned) act = '<button class="sc-act eq" type="button" data-equip="' + it.id + '">착용하기</button>';
      else {
        var cur = Wallet.coins(), can = cur >= pr.amount;
        var priceTxt = (pr.currency === 'gem' ? '💎 ' : '🪙 ') + pr.amount;
        act = '<button class="sc-act buy' + (can ? '' : ' cant') + '" type="button" data-buy="' + it.id + '">사기 ' + priceTxt + '</button>';
      }
      return '<div class="sc-card' + (equipped ? ' equipped' : '') + (trying ? ' trying' : '') + '" data-card="' + it.id + '">' +
        '<button class="sc-prev" type="button" data-try="' + it.id + '" aria-label="' + esc(it.name) + ' 미리 입어보기">' + AV.render(av, { size: 84, label: it.name }) + '</button>' +
        '<div class="sc-name">' + esc(it.name) + (it.tier === 'premium' ? ' <span class="sc-special">👑 스페셜</span>' : '') + '</div>' +
        act +
      '</div>';
    }

    function shopList() {
      var list = SHOP_ITEMS.filter(function (it) { return S.filter === 'all' || it.slot === S.filter; });
      var order = { outfit: 0, hat: 1, bg: 2 };
      list.sort(function (a, b) { return (order[a.slot] - order[b.slot]) || (a.price - b.price); });
      var filters = FILTERS.map(function (f) {
        return '<button class="fchip' + (S.filter === f.id ? ' on' : '') + '" type="button" data-filter="' + f.id + '">' + f.name + '</button>';
      }).join('');
      var ownedCount = SHOP_ITEMS.filter(function (it) { return Wallet.isOwned(it.id); }).length;
      return '<div class="fchips" role="tablist" aria-label="상점 분류">' + filters + '</div>' +
        '<div class="sc-grid">' + list.map(shopCard).join('') + '</div>' +
        '<p class="shop-foot">모은 아이템 <b>' + ownedCount + '</b> / ' + SHOP_ITEMS.length + ' · 카드를 누르면 미리 입어 볼 수 있어!</p>';
    }

    function wardSec(title, inner, extra) {
      return '<div class="wd-sec"><div class="wd-h">' + title + (extra ? ' <small>' + extra + '</small>' : '') + '</div>' + inner + '</div>';
    }
    function chipBtn(label, on, attrs) {
      return '<button class="wchip' + (on ? ' on' : '') + '" type="button" ' + attrs + '>' + label + '</button>';
    }
    function ownedGrid(slot) {
      var list = itemsOfSlot(slot).filter(function (it) { return Wallet.isOwned(it.id); });
      var av0 = avatar();
      return '<div class="ogrid3">' + list.map(function (it) {
        var av = Object.assign({}, av0); av[slot] = it.id;
        var on = av0[slot] === it.id;
        return '<button class="obtn' + (on ? ' on' : '') + '" type="button" data-equip="' + it.id + '">' +
          '<span class="ob-av">' + AV.render(av, { size: 56, label: it.name }) + '</span>' +
          '<span class="ob-nm">' + esc(it.name) + '</span></button>';
      }).join('') + '</div>';
    }
    function wardrobe() {
      var a = avatar();
      var h = '';
      h += wardSec('피부', '<div class="orow">' + AV.SKINS.map(function (s) {
        return '<button class="obtn round' + (a.skin === s.id ? ' on' : '') + '" type="button" data-wpart="skin:' + s.id + '" aria-label="피부 ' + s.name + '"><span class="sw" style="background:' + s.color + '"></span></button>';
      }).join('') + '</div>');
      h += wardSec('헤어 스타일', '<div class="wchips">' + AV.HAIRS.map(function (x) {
        return chipBtn(x.name, a.hair === x.id, 'data-wpart="hair:' + x.id + '"');
      }).join('') + '</div>');
      h += wardSec('머리색', '<div class="orow">' + AV.HAIR_COLORS.map(function (c) {
        return '<button class="obtn round' + (a.hairColor === c.id ? ' on' : '') + '" type="button" data-wpart="hairColor:' + c.id + '" aria-label="머리색 ' + c.name + '"><span class="sw dot" style="background:' + c.color + '"></span></button>';
      }).join('') + '</div>');
      h += wardSec('표정', '<div class="wchips">' + AV.FACES.map(function (f) {
        return chipBtn(f.name, a.face === f.id, 'data-wpart="face:' + f.id + '"');
      }).join('') + '</div>');
      h += wardSec('내 옷', ownedGrid('outfit'), Wallet.isOwned('outfit_tee') ? '탭해서 갈아입기' : '');
      h += wardSec('내 모자', ownedGrid('hat'));
      h += wardSec('내 배경', ownedGrid('bg'));
      return h;
    }

    function renderBody() {
      paintTabs();
      bodyEl.innerHTML = S.tab === 'shop' ? shopList() : wardrobe();
    }

    function equip(id) {
      var it = itemById(id);
      if (!it || !Wallet.isOwned(id)) return;
      var a = avatar();
      if (a[it.slot] === id) { if (S.tryOn) { S.tryOn = null; paintPreview(); renderBody(); } return; }
      a[it.slot] = id;
      Profile.setAvatar(a);
      if (S.tryOn && S.tryOn.slot === it.slot) S.tryOn = null;
      Sfx.correct();
      HBA.toast(it.name + ' 착용 완료! ✨');
      paintPreview(); renderBody();
    }

    function buy(id) {
      var it = itemById(id);
      if (!it) return;
      if (Wallet.isOwned(id)) { equip(id); return; }
      var pr = priceOf(it);
      if (pr.currency === 'gem') {
        if (Wallet.gems() >= pr.amount) {
          Wallet.spendGems(pr.amount);
          Wallet.addOwned(id);
          Sfx.coin();
          HBA.toast(it.name + ' 구매 완료! -💎' + pr.amount);
          doEquipAfterBuy(it);
          return;
        }
        // 잼 결제 → StoreAdapter(인앱결제) 로 넘긴다
        StoreAdapter.purchaseItem(id).then(function (res) {
          if (res && res.ok) {
            Sfx.coin(); HBA.toast(it.name + ' 구매 완료! 🎉');
            doEquipAfterBuy(it);
          } else {
            Sfx.wrong();
            HBA.toast(res && res.error === 'IAP_DISABLED' ? '인앱 결제는 아직 준비 중이야!' : '💎 잼이 모자라! (' + pr.amount + '개 필요)');
          }
        });
        return;
      }
      if (!Wallet.spend(pr.amount)) {
        Sfx.wrong();
        HBA.toast('코인이 ' + (pr.amount - Wallet.coins()) + '개 부족해! 게임을 깨서 모아 봐 🪙');
        return;
      }
      Wallet.addOwned(id);
      Sfx.coin();
      HBA.toast(it.name + ' 구매 완료! -🪙' + pr.amount);
      doEquipAfterBuy(it);
    }
    function doEquipAfterBuy(it) {
      var a = avatar();
      a[it.slot] = it.id;
      Profile.setAvatar(a);
      if (S.tryOn && S.tryOn.slot === it.slot) S.tryOn = null;
      paintCoins(); paintPreview(); renderBody();
    }

    function setPart(slot, id) {
      var a = avatar();
      if (a[slot] === id) return;
      a[slot] = id;
      Profile.setAvatar(a);
      Sfx.flip();
      paintPreview();
      renderBody();
    }

    /* 별명 변경 모달 */
    function openRename() {
      var cur = Profile.name();
      HBA.modal(
        '<div class="rn">' +
          '<div class="rn-ic">✏️</div><h3>별명 바꾸기</h3>' +
          '<p class="rn-sub">최대 8글자까지 쓸 수 있어</p>' +
          '<input id="rn-in" class="txt-in" type="text" maxlength="8" autocomplete="off" value="' + esc(cur) + '" placeholder="' + esc(brand().defaultName || '브레인킹') + '" aria-label="새 별명">' +
          '<div class="btns"><button class="btn ghost" type="button" data-act="rn-cancel">취소</button><button class="btn" type="button" data-act="rn-save">저장!</button></div>' +
        '</div>');
      var inp = document.getElementById('rn-in');
      if (inp) { try { inp.focus(); } catch (e) {} inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') save(); }); }
      function save() {
        var nm = cleanName(inp && inp.value);
        if (!nm) { Sfx.wrong(); HBA.toast('별명을 한 글자 이상 써 줘!'); return; }
        Profile.setName(nm);
        HBA.closeModal(); HBA.modalAction = null;
        Sfx.done();
        HBA.toast('이제 내 별명은 ' + nm + '! 😎');
        prevName.textContent = nm;
      }
      HBA.modalAction = function (act) {
        if (act === 'rn-cancel') { HBA.closeModal(); HBA.modalAction = null; }
        else if (act === 'rn-save') { save(); }
      };
    }

    node.addEventListener('click', function (ev) {
      var t;
      if ((t = ev.target.closest('[data-shop-tab]'))) {
        Sfx.tap(); S.tab = t.getAttribute('data-shop-tab'); S.tryOn = null;
        paintPreview(); renderBody();
        return;
      }
      if ((t = ev.target.closest('[data-filter]'))) {
        Sfx.tap(); S.filter = t.getAttribute('data-filter'); renderBody();
        return;
      }
      if ((t = ev.target.closest('[data-try]'))) {
        var id = t.getAttribute('data-try'), it = itemById(id);
        if (!it) return;
        if (S.tryOn && S.tryOn.id === id) S.tryOn = null;
        else S.tryOn = { slot: it.slot, id: id };
        Sfx.flip();
        paintPreview();
        if (S.tab === 'shop') renderBody(); else paintPreview();
        return;
      }
      if ((t = ev.target.closest('[data-try-clear]'))) {
        Sfx.tap(); S.tryOn = null; paintPreview(); renderBody();
        return;
      }
      if ((t = ev.target.closest('[data-buy]'))) {
        buy(t.getAttribute('data-buy'));
        return;
      }
      if ((t = ev.target.closest('[data-equip]'))) {
        equip(t.getAttribute('data-equip'));
        return;
      }
      if ((t = ev.target.closest('[data-wpart]'))) {
        var p = t.getAttribute('data-wpart').split(':');
        setPart(p[0], p[1]);
        return;
      }
      if (ev.target.closest('[data-rename]')) {
        Sfx.tap(); openRename();
        return;
      }
    });

    paintCoins(); paintPreview(); renderBody();
    HBA.debug = HBA.debug || {};
    HBA.debug.shop = {
      tab: function () { return S.tab; },
      filter: function () { return S.filter; },
      tryOn: function () { return S.tryOn; },
      node: function () { return node; }
    };
    return node;
  }

  /* ══════════════ 등록 · 공개 API ══════════════ */
  HBA.register('onboard', onboardScreen);
  HBA.register('shop', shopScreen);

  HBA.Wallet = Wallet;
  HBA.grantCoins = grant;
  HBA.coinBadge = coinBadge;
  HBA.SHOP = {
    ITEMS: SHOP_ITEMS,
    BUNDLES: BUNDLES,
    item: itemById,
    itemsOfSlot: itemsOfSlot,
    priceOf: priceOf,
    wallet: Wallet,
    profile: function () { return Profile.get(); },
    profileName: function () { return Profile.name(); },
    avatar: function () { return Profile.avatar(); },
    isOwned: function (id) { return Wallet.isOwned(id); },
    StoreAdapter: StoreAdapter,
    boot: boot,
    existingStars: existingStars,
    lastMigration: function () { return lastMigration; },
    cleanName: cleanName
  };
})();
