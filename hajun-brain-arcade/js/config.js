/* 하준이 두뇌 오락실 — 중앙 설정 (브랜드 · 상업 모드 · 코인 보상표)
 *
 * 브랜드/상업용 전환은 이 파일 하나만 고치면 된다.
 *  - 브랜드 이름·문구: HAJUN_CONFIG.brand
 *  - 광고·인앱결제 스위치: HAJUN_CONFIG.commercial (자세한 절차는 README 「상업용 전환 체크리스트」)
 *  - 코인 보상표: HAJUN_CONFIG.rewards
 */
(function () {
  'use strict';

  window.HAJUN_CONFIG = {
    /* ── 브랜드 (여기만 바꾸면 앱 전체 문구가 따라온다) ───────────── */
    brand: {
      appTitle: '하준이 두뇌 오락실',   // 문서 <title>, 홈 큰 제목
      shortTitle: '두뇌 오락실',         // 좁은 자리(공유·타이틀 축약)
      subtitle: 'HAJUN BRAIN ARCADE',    // 홈 영문 부제
      defaultName: '하준',               // 별명 기본값 · 입력칸 placeholder
      welcomePrefix: '어서 와'           // 첫 화면 인사 앞말 ("어서 와, 하준!")
    },

    /* ── 상업용 전환 스위치 ─────────────────────────────────────── */
    commercial: {
      mode: false,              // true = 상업 모드(프리미엄 = 잼/유료 전용, 광고·결제 어댑터 활성)
      enableAds: false,         // AdMob 보상형 광고
      enableIAP: false,         // Google Play Billing
      enableGems: false,        // 잼(gem) 재화 노출
      noAdsProductId: 'remove_ads_v1' // "광고 없애기" 상품 ID (원타임)
    },

    /* ── 코인 보상표 ─────────────────────────────────────────────── */
    rewards: {
      spot: { easy: 12, mid: 18, hard: 26 }, // 틀린그림찾기 클리어 기본 코인 (하/중/상)
      slide: 15,                              // 숫자 슬라이딩 3×3 · 4×4
      nono: 15,                               // 네모로직 5×5
      escape: 20,                             // 방탈출 미션 1개
      firstClearBonus: 8,                     // 그 기록을 처음 클리어할 때 추가 보너스
      replayFlat: 5,                          // 이미 클리어한 판을 다시 깰 때 고정 보상
      coinsPerExistingStar: 10,               // v3 이전 별 1개 → 코인 10개 (1회 이전 지급)
      starterGift: 50                         // 신규 유저 시작 선물 코인
    }
  };
})();
