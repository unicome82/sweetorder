# SweetOrder — 스토어 등록 자료

App Store Connect와 Google Play Console에 그대로 붙여 넣을 문구와 설정이다. 글자 수 제한은 괄호에 적었다.
스크린샷과 대표 이미지는 `docs/store/`에 있다.

## 공통 정보

| 항목 | 값 |
|---|---|
| 앱 이름 | SweetOrder |
| 번들 ID / 패키지 이름 | `com.unicome.sweetorder` |
| 카테고리 | 게임 → 퍼즐 (보조: 캐주얼) |
| 가격 | 무료 (앱 내 구매, 광고 포함) |
| 개인정보처리방침 | https://unicome82.github.io/sweetorder/privacy.html |
| 지원 URL (Apple 필수) | https://unicome82.github.io/sweetorder/privacy.html (문의 이메일이 적혀 있음) |
| 기본 언어 | 한국어 (영어 추가) |

## 앱 내 구매 상품

| 항목 | 값 |
|---|---|
| 상품 ID | `com.unicome.sweetorder.itempack` (코드: `src/monetization/storeConfig.ts`) |
| 종류 | 소모성(Consumable) — Apple "소모품", Google "일회성 제품" |
| 참조 이름 | Premium Pass Item Pack |
| 표시 이름 | 프리미엄 패스 / Premium Pass |
| 설명 | 하트, 트레이 비우기, 퀵오더, 시간 추가, 물음표 제거 아이템 팩 / Hearts, tray clears, quick orders, extra time and peeks. |
| 가격 | ₩1,900 (미국 $1.99) |
| 심사용 스크린샷 (Apple) | `docs/store/ios/ko/04-pass.jpg` |

## 한국어

**부제 (Apple, 30자):** 디저트 주문을 채우는 퍼즐

**짧은 설명 (Google, 80자):** 손님 주문에 맞춰 디저트를 골라 담는 달콤한 퍼즐. 10,000개 스테이지!

**홍보 문구 (Apple, 170자):** 줄 서 있는 디저트 중 맨 앞만 고를 수 있어요. 어떤 줄부터 꺼낼지 생각하며 손님 네 명의 주문을 모두 채워 보세요.

**키워드 (Apple, 100자, 쉼표 구분·띄어쓰기 없이):**
퍼즐,디저트,도넛,주문,카페,베이커리,정렬,매칭,캐주얼,두뇌,브레인,스테이지,힐링,타이머,케이크

**설명 (4,000자):**

```
손님들이 디저트를 주문했어요! 줄 서 있는 디저트를 골라 트레이에 담으면, 필요한 손님에게 알아서 전달돼요.

■ 이렇게 놀아요
• 각 줄의 맨 앞 디저트만 고를 수 있어요.
• 고른 디저트는 트레이로 가고, 주문한 손님에게 자동으로 전달돼요.
• 지금 주문에 없는 디저트는 트레이에 남아 다음 주문을 기다려요.
• 트레이가 가득 차면 끝! 어떤 줄부터 꺼낼지 한 수 앞을 생각해 보세요.

■ 특징
• 10,000개 스테이지 — 모든 스테이지는 클리어할 수 있는지 미리 확인했어요.
• 도넛, 크로플, 마카롱, 티라미수 등 30가지가 넘는 디저트
• 두 가지 모드: 시간 안에 별 3개를 노리는 타이머 모드, 시간 제한 없이 즐기는 여유 모드
• 쉬움 · 보통 · 어려움 스테이지가 번갈아 나와 지루할 틈이 없어요.
• 하루 한 번 열리는 보너스 스테이지
• 트레이 비우기, 퀵오더, 시간 추가, 물음표 제거 아이템
• 인터넷 없이도 플레이할 수 있어요.

■ 광고와 결제
• 광고는 원할 때만 보는 보상형 광고뿐이에요. 강제로 뜨는 광고는 없어요.
• 프리미엄 패스(아이템 팩)는 한 번 사면 기한 없이 쓸 수 있어요.

문의: 개인정보처리방침 페이지의 이메일로 보내 주세요.
```

## English

**Subtitle (Apple, 30):** A sweet dessert-order puzzle

**Short description (Google, 80):** Pick desserts from the queues and fill every order. 10,000 stages of sweet puzzles!

**Promotional text (Apple, 170):** Only the front dessert of each line can be picked. Think one move ahead and fill all four customers' orders before your tray runs out of room.

**Keywords (Apple, 100, comma-separated, no spaces):**
puzzle,dessert,donut,order,cafe,bakery,sort,match,casual,brain,logic,stage,relax,timer,cake

**Description (4,000):**

```
Your customers are hungry for dessert! Pick desserts from the lines and drop them on your tray — each one goes straight to the customer who ordered it.

HOW TO PLAY
• Only the front dessert of each line can be picked.
• Picked desserts go to your tray and are handed to the customers who need them.
• Desserts nobody has ordered yet wait on the tray for a later order.
• When the tray is full, the game is over — think ahead about which line to open first.

FEATURES
• 10,000 stages, every one checked to be clearable.
• Over 30 desserts: donuts, croffles, macarons, tiramisu and more.
• Two modes: Timed (beat the clock for 3 stars) or Relaxed (no time limit).
• Easy, Normal and Hard stages take turns, so things stay fresh.
• A bonus stage once a day.
• Items: tray clear, quick order, extra time and reveal hidden desserts.
• Plays offline.

ADS AND PURCHASES
• Ads only play when you choose to watch one for a reward. No forced ads.
• The Premium Pass item pack never expires.

Questions? Use the email on our privacy policy page.
```

## 심사 · 정책 설문 답변 (초안)

**연령 등급:** 폭력 · 성적 내용 · 도박 없음. 앱 내 구매 있음, 광고 있음. → 전체 이용가(Apple 4+, Google 전체 이용가 예상).
만 14세 미만을 주 대상으로 하지 않는다(개인정보처리방침 7항). Google Play "타겟층"은 **13세 이상**만 고른다. 어린이를 포함하면 가족 정책 · 광고 제한이 붙는다.

**Apple 앱 개인정보 (App Privacy):** AdMob 때문에 아래를 "수집함"으로 답한다. 게임 자체는 아무것도 보내지 않는다.

| 데이터 | 용도 | 사용자와 연결 | 추적 |
|---|---|---|---|
| 기기 ID (광고 식별자) | 제3자 광고 | 아니요 | 추적 허용 팝업을 넣지 않았으므로 IDFA는 쓰이지 않음 → "아니요" |
| 제품 상호작용 (광고 조회 · 클릭) | 제3자 광고, 분석 | 아니요 | 아니요 |
| 진단 (충돌 · 성능, AdMob SDK) | 앱 기능 | 아니요 | 아니요 |
| 구매 내역 | 앱 기능 | Apple이 처리 (앱은 수집 안 함) | — |

**Google 데이터 보안 (Data safety):**
- 수집: 기기 또는 기타 ID(광고 ID), 앱 활동(앱 상호작용), 앱 정보 및 성능(비정상 종료 로그, 진단). 모두 AdMob SDK가 수집하며 목적은 광고 · 분석 · 사기 방지.
- 공유: Google(AdMob)과 공유.
- 전송 중 암호화: 예. 데이터 삭제 요청: 게임은 서버에 저장하지 않음(앱 삭제 시 기기 데이터도 삭제).
- 광고 포함: 예. 광고 ID 사용: 예(Play Console "광고 ID" 설문에서 "광고 또는 마케팅" 선택).

> 표는 지금 코드(보상형 광고만, 추적 허용 팝업 없음, 서버 없음) 기준이다. 분석 도구나 서버를 붙이면 다시 답해야 한다.

## 그림 자료 (`docs/store/`)

웹 빌드를 폰 크기 화면으로 찍었다(Playwright, 도구는 커밋하지 않음). 저장소 크기를 줄이려고 JPEG(품질 88)로 저장했다. 두 스토어 모두 JPEG를 받는다. 스테이지 60까지 깬 세이브로 찍었다.

| 파일 | 크기 | 쓰는 곳 |
|---|---|---|
| `ios/ko/`, `ios/en/` — `01-start` · `02-game` · `03-stages` · `04-pass` | 1320 × 2868 | App Store 6.9인치 iPhone 스크린샷 (필수, 3~10장) |
| `android/ko/`, `android/en/` — 같은 4장 | 1080 × 2160 | Google Play 휴대전화 스크린샷 (2~8장) |
| `feature-graphic-ko.jpg`, `feature-graphic-en.jpg` | 1024 × 500 | Google Play 그래픽 이미지 (필수) |
| `play-icon-512.png` | 512 × 512 | Google Play 앱 아이콘. Apple은 앱에 든 아이콘을 쓴다 |

`04-pass`는 Apple 앱 내 구매 심사용 스크린샷으로도 쓴다.
