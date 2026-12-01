# SweetOrder 작업 지침

이 파일이 원본이다. `CLAUDE.md`는 이 파일을 불러오기만 한다.

## 답변

- 답변은 한국어로 한다. 용어는 쉽게 풀어 쓴다.

## 배포

- PR 없이 `main`에 바로 올린다. `main`에 올리면 GitHub Pages로 배포된다(`.github/workflows/deploy.yml`).
- 올리기 전에 `npm run lint`, `npm test`, `npm run build`를 모두 통과시킨다.

## 문서

- 결정한 사항은 `docs/SweetOrder_Technical.md`("현재 결정 요약")에 적는다.
- 점검 · 실험 · 진행 경과는 `docs/Worklog.md`에 날짜와 함께 날짜순으로 적는다.
- 수익화 작업은 `docs/Monetization_Plan.md`의 구현 단계 표를 기준으로 한다.

## 스테이지

- 이미 출시한 스테이지는 직접 고치지 않는다. 바꿀 때는 `revision`을 올려서만 바꾼다. 스테이지 ID는 영구 고정이다.
- 생성기(`scripts/generate-stages.mjs`) · 엔진(`src/game/engine.ts`) · `src/game/constants.ts` · 디저트 순서(`DONUT_TYPES`)를 바꾸면 `npm run stages:verify`를 실행한다.

## 이름

- 코드 이름 `Donut*`(`DonutType`, `DonutQueue`, `components/Donut/` 등)과 스테이지 데이터 키 `donutTypes`는 그대로 둔다.
- 화면과 문서에 쓰는 게임 이름은 SweetOrder다.

## 테스트 설정

- `src/game/constants.ts`의 테스트 설정 `UNLOCK_ALL_STAGES_FOR_TESTING`, `FEATURE_PREVIEW_FOR_TESTING`, `BONUS_AT_STAGE_00_FOR_TESTING`, `UNLIMITED_HEARTS_FOR_TESTING`은 `false`로 둔다(2026-11-29에 끔).
- `FAKE_MONETIZATION_FOR_TESTING`(설정 화면의 패스 · 하트 테스트 스위치, 구매 실패 창의 스토어 오류 문구)은 `false`로 둔다(2026-12-01에 끔). 테스트할 때만 잠깐 `true`로 바꾸고, 출시 빌드에서는 반드시 `false`.
- 출시 전에는 `src/monetization/storeConfig.ts`의 테스트 광고 ID를 실제 ID로 바꾸고 `ADMOB_TEST_ADS`를 `false`로 한다. iOS `Info.plist`와 Android `strings.xml`의 AdMob 앱 ID도 함께 바꾼다.

## iOS · Android 사운드

- `docs/Worklog.md`의 "사운드 — 앱 복귀" 결정을 따른다. Android도 배경음악은 iOS와 같은 방식이다(2026-11-29, Worklog "Android 사운드").
  - 배경음악은 기본 재생기(audio 요소)로 튼다.
  - 음악 볼륨은 켜기/끄기만 둔다(iOS가 볼륨 조절을 무시함).
  - 효과음은 3배로 키운다.
  - 백그라운드로 가면 효과음 엔진은 닫지 않고 무음만 하고, 돌아오면 같은 엔진을 다시 켠다. 단 iOS에서 배경음악이 나오던 중에 나갔으면, 돌아온 뒤 첫 터치에서 엔진을 새로 만든다(엔진이 동작한다고 보고해도 소리가 안 나서, 2026-12-01 Worklog "효과음 — 플레이 중 백그라운드 복귀").
  - Android: 배경음악은 기본 재생기, 음악은 켜기/끄기만, 팝업 중 일시정지. 효과음은 키우지 않는다(볼륨이 적용되므로). 백그라운드로 가면 효과음 엔진을 일시정지(`suspend`)하고 돌아오면 다시 켠다(WebView가 출력을 끊고도 켜져 있다고 알려서).
  - 이 맥의 Android 에뮬레이터는 앱이 백그라운드에서 돌아오면 소리 장치가 맥과 끊긴다(`pcm_writei failed`). 복귀 후 소리는 실기기로 확인한다.

## 앱 포장

- 게임이 새로 수집 · 전송하는 데이터가 생기면(분석, 광고 설정, 서버 저장 등) `public/privacy.html`과 `docs/Store_Listing.md`의 설문 답변을 함께 고친다.

- Capacitor 8을 쓴다. iOS는 Swift Package Manager(SPM)를 쓰고 CocoaPods는 쓰지 않는다.
- 앱 ID `com.unicome.sweetorder`, 앱 이름 `SweetOrder` (`capacitor.config.ts`).
- 웹 코드를 바꾼 뒤 앱에 넣으려면 `npm run ios:sync`(앱용 빌드 + 복사), Xcode 열기는 `npm run ios:open`.
- 앱에는 게임에 필요한 파일만 넣는다. 앱용 빌드(`npm run build:app`, `vite --mode app`, 결과는 `dist-app/`)는 가이드 페이지 · 보관 그림 · 보관 음악 · `public/`의 웹 아이콘을 뺀다. 게임 코드에서 가이드나 보관 폴더를 불러오지 않는다.
- `ios/` 안에서 손으로 고친 설정(Info.plist의 세로 고정 등)은 `docs/Worklog.md`에 적는다. `ios/App/App/public`과 `ios/App/CapApp-SPM/Package.swift`는 Capacitor가 다시 만드므로 고치지 않는다.
- Android: `npm run android:sync`(앱용 빌드 + 복사), Android Studio는 설치하지 않았다. 명령줄 도구만 쓴다.
  - Java 21: `~/Library/Android/jdk-21*/Contents/Home`, SDK: `~/Library/Android/sdk`. 빌드 전에 `JAVA_HOME`, `ANDROID_HOME`을 이 경로로 잡는다.
  - 빌드: `cd android && ./gradlew assembleDebug`. 에뮬레이터 이름은 `SweetOrder_Pixel`(Android 16, 메모리 2GB). 이 맥에서는 매우 느려 화면 확인 용도로만 쓰고, 테스트 전에는 끈다(`adb emu kill`).
- 개발 맥은 Intel(4코어, 메모리 8GB) + Xcode 26.3이다. 시뮬레이터 · 에뮬레이터가 켜져 있으면 `npm test`가 시간 초과로 실패할 수 있다.

## 폴더 구조

| 위치 | 역할 |
|---|---|
| `src/game/` | 게임 규칙: 엔진, 상태 전이(reducer), 타입, 상수, 하트 · 아이템 · 시간 계산 |
| `src/game/stages/` | 스테이지 데이터와 일정. `chunks/` · `solutions/`에 100개씩 저장 |
| `src/monetization/` | 광고 · 패스 · 결제 연결층. 앱은 AdMob · 스토어, 웹은 가짜 버전. ID는 `storeConfig.ts` |
| `src/components/` | 게임 화면 조각 (대기열, 트레이, 주문판, 팝업 등) |
| `src/pages/` | 화면 단위: 시작, 스테이지 선택, 게임 |
| `src/app/` | 앱 뼈대: 화면 전환, 그림 미리 불러오기, 화면 크기 처리 |
| `src/hooks/` | 게임 세션 · 시계 같은 React hook |
| `src/effects/` | 소리, 진동, 연출 타이밍 |
| `src/i18n/` | 한국어 · 영어 문구와 언어 선택 |
| `src/styles/` | SCSS · CSS 스타일 |
| `src/assets/` | 그림 · 음악 · 글꼴. `menu-archive/` · `music-archive/`는 지금 게임에서 안 쓰는 보관본(가이드 페이지에서만 보여 줌, 앱에는 안 들어감) |
| `src/Guide.tsx`, `guide/` | 그림 · 음악을 모아 보는 가이드 페이지 |
| `scripts/` | 스테이지 생성기 |
| `public/` | 아이콘 등 그대로 복사되는 파일 |
| `ios/` | Capacitor가 만든 iOS 앱 프로젝트 (Xcode로 엶) |
| `android/` | Capacitor가 만든 Android 앱 프로젝트 (Gradle로 빌드) |
| `docs/` | 기획 · 설계 · 작업 기록 · 수익화 문서 |
