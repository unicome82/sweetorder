# SweetOrder

손님 주문에 맞춰 대기열의 디저트를 트레이에 담는 모바일 웹 퍼즐 게임입니다. React + TypeScript + Vite로 만들고, `main`에 올리면 GitHub Pages로 배포됩니다.

## 시작하기

Node.js 22.18 이상이 필요합니다(`package.json`의 `engines`). 배포(GitHub Actions)는 Node.js 24를 씁니다. 스테이지 생성기가 `.ts` 파일을 Node로 바로 읽기 때문에 22.18보다 낮으면 동작하지 않습니다.

```sh
npm install
npm run dev        # 개발 서버
npm run lint       # 코드 검사
npm test           # 테스트 (스테이지는 1~200번과 일부 표본만 재생)
npm run build      # 타입 검사 + 배포용 빌드 (dist/)
```

## iOS 앱 (Capacitor)

Capacitor 8로 감싸고, iOS는 Swift Package Manager를 씁니다(CocoaPods 필요 없음). Xcode가 필요합니다.

```sh
npm run ios:sync   # 앱용 빌드(dist-app/) 후 ios/ 프로젝트에 복사
npm run ios:open   # Xcode에서 열기 → 기기나 시뮬레이터를 골라 실행
```

앱용 빌드(`npm run build:app`)에는 게임에 필요한 파일만 들어갑니다. 가이드 페이지, 보관 그림 · 음악(`menu-archive/`, `music-archive/`), 웹 전용 아이콘(`public/`)은 빠집니다. 웹 배포용 `npm run build`(`dist/`)에는 가이드가 그대로 있습니다.

## Android 앱 (Capacitor)

Android Studio 없이 명령줄 도구로 빌드합니다. Java 21과 Android SDK가 필요합니다.

```sh
export JAVA_HOME=$(ls -d ~/Library/Android/jdk-21*/Contents/Home) ANDROID_HOME=~/Library/Android/sdk
npm run android:sync                      # 앱용 빌드 후 android/ 프로젝트에 복사
cd android && ./gradlew assembleDebug     # app/build/outputs/apk/debug/app-debug.apk
```

에뮬레이터: `$ANDROID_HOME/emulator/emulator -avd SweetOrder_Pixel`, 설치는 `$ANDROID_HOME/platform-tools/adb install -r <apk>`.

## 문서 (`docs/`)

| 문서 | 역할 |
|---|---|
| [SweetOrder_Game.md](docs/SweetOrder_Game.md) | 처음 세운 게임 기획: 규칙, 화면, 데이터 구조 |
| [SweetOrder_Technical.md](docs/SweetOrder_Technical.md) | 기술 설계와 지금 정해 둔 사항 (맨 위 "현재 결정 요약"이 최신) |
| [Worklog.md](docs/Worklog.md) | 날짜별 점검 · 실험 · 진행 기록 |
| [Monetization_Plan.md](docs/Monetization_Plan.md) | 아이템 · 하트 · 광고 · 패스 기획과 구현 단계 표 |
| [Store_Listing.md](docs/Store_Listing.md) | 스토어 등록 문구, 상품 정보, 개인정보 설문 답변 초안, 스크린샷 목록 |

작업 규칙은 [AGENTS.md](AGENTS.md)에 있습니다.

## 스테이지

스테이지는 10,000개이고 100개씩 나눠 저장합니다.

- 배치: `src/game/stages/chunks/0001.json` ~ `0100.json` (0001 = 1~100번)
- 해법: `src/game/stages/solutions/0001.json` ~ `0100.json`
- 1번은 직접 만든 튜토리얼(`src/game/stages/stage01.ts`)이고, 2번부터는 생성기가 만듭니다.
- 앱은 청크를 필요할 때만 불러옵니다.

### 생성과 검증

```sh
npm run stages:generate -- 7          # 청크 7 (601~700번)
npm run stages:generate -- 1-100      # 전체 (여러 프로세스로 나눠 실행)
npm run stages:verify                 # 전체 스테이지 해법 재생 (몇 분 걸림)
```

- 옵션: `--seed N`(기본 `2026`, 같은 시드면 같은 배치), `--jobs N`(동시 실행 수), `--force`(저장된 스테이지도 다시 생성).
- 이미 저장된 스테이지는 그대로 둡니다. 난이도별 배치 리비전(`scripts/generate-stages.mjs`의 `layoutRevisions`)을 올린 난이도만 다시 만듭니다.
- 생성기 · 엔진 · `src/game/constants.ts` · 디저트 순서(`DONUT_TYPES`)를 바꾸면 `npm run stages:verify`를 실행합니다.

### 난이도 규칙

- 순서: 1~8번은 Easy와 Normal을 번갈아 배치하고, 9번부터 `N·E·H·N·E·N·H·E` 주기를 반복합니다. 첫 Hard는 11번입니다 (`src/game/stages/schedule.ts`).
- 트레이: Easy 12칸, Normal 10칸, Hard 8칸. 디저트 종류는 10·12·14종입니다.
- 난이도 보정: 2~101번은 후보 배치마다 두 봇으로 성공률을 잽니다. 숙련 봇은 필요한 디저트가 가장 가까운 줄을, 초보 봇은 맨 앞이 필요한 줄 중 아무거나 고릅니다. 목표 범위에 맞는 후보만 저장하고, 목표는 캠페인 후반으로 갈수록 조금씩 어려워집니다 (톱니형 진행). 102번부터는 생성 공식과 클리어 가능 검사만 쓰고, 100개 챕터마다 난이도 목표가 다시 오릅니다.
- 제한 시간: `10초 + 디저트 수 × (Easy 1.0초, Normal 1.1초, Hard 1.2초)`를 5초 단위로 올림합니다. 남은 시간이 절반 이상이면 별 3개, 1/4 이상이면 별 2개입니다. 시간이 다 되면 실패입니다(연습 · 보너스 스테이지 제외). 0초 직전에 놓은 디저트는 마저 전달하고, 그걸로 클리어하면 별 1개입니다.
- 가려진 디저트: 50번 이후 Hard 스테이지에서는 디저트 일부가 맨 앞에 올 때까지 `?`로 보입니다. 51번에서 4개로 시작해 Hard마다 1개씩 늘어나고(99번 16개, 최대 30개), 각 줄의 앞 두 칸은 가리지 않습니다. 숙련 봇도 가려진 디저트는 모르는 것으로 보고 계산합니다. 트레이를 비워 줄로 돌아온 디저트는 다시 가려지지 않습니다.
- 확장 없이 클리어하는 경로를 실제 게임 엔진으로 확인한 뒤 해법을 `solutions/`에 저장합니다.
