# 여행 정거장 — iOS 앱 출시 가이드 (맥미니)

웹(https://travelstation.github.io/)과 같은 게임을 iOS 앱으로 감싼 Capacitor 프로젝트예요.
신화 블록과 **같은 Apple Developer 계정**으로 올리면 연회비가 추가로 들지 않아요.

| 항목 | 값 |
|---|---|
| 앱 이름 | 여행 정거장 |
| 번들 ID | `dev.jhyoo.travelstation` |
| 버전 | 1.0.0 (빌드 1) |
| 기기 | iPhone 전용, 세로 고정 |
| 개인정보 처리방침 | https://travelstation.github.io/privacy.html |
| 문의 | jh.yoo.dev@gmail.com |
| 스토어 자료 | `store/STORE_LISTING.md`, 스크린샷 `store/screenshots/` |

## 1. 준비 (신화 블록 때 했으면 건너뛰기)
- Apple Developer Program 등록 (개인, 이중 인증, 실명)
- Xcode, Node.js LTS 설치

## 2. 프로젝트 열기

```bash
git clone https://github.com/travelstation/travelstation.github.io
cd travelstation.github.io/app
npm install
npm run ios
```

`npm run ios`는 웹 파일을 만들고(`npm run build`), iOS 프로젝트에 복사한 뒤(`cap sync`), Xcode를 열어요.

## 3. Xcode에서
1. 왼쪽 **App** → TARGETS **App** → **Signing & Capabilities** → **Team**에서 내 개발자 계정 선택
2. Bundle Identifier가 `dev.jhyoo.travelstation`인지 확인
3. 아이폰을 연결해서 ▶ 실행 → 안내소 → 질문 → 탈것 → 도착까지 한 번 해 보기
4. '모두의 여행 앨범'에서 사진 한 장 올려 보고, 메뉴에서 약관·문의·계정 삭제가 열리는지 확인

## 4. App Store Connect
1. **앱 → + → 신규 앱**: 플랫폼 iOS, 이름 "여행 정거장"(이미 있으면 "여행 정거장: 힐링 여행지 추천"), 기본 언어 한국어, 번들 ID 선택, SKU `travelstation001`
2. Xcode 기기 목록에서 **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App → App Store Connect → Upload**
3. 업로드된 빌드가 TestFlight에 나타나면 내 아이폰에서 설치해 한 번 더 확인
4. `store/STORE_LISTING.md` 내용을 복사해 넣기: 부제, 설명, 키워드, 카테고리(여행 / 엔터테인먼트), URL, 개인정보 라벨, 연령 등급, 심사 메모
5. 스크린샷 업로드: `store/screenshots/iphone-6.9` (필수), `iphone-6.5` (선택)
6. 빌드 선택 → **심사에 추가 → 제출**

## 5. 출시 전에 해 두면 좋은 것
- **앨범 첫 사진 채우기**: 직접 찍은 여행 사진 5~10장을 앱(또는 웹)에서 올려 두면 첫 사용자가 빈 앨범을 보지 않아요.
- **신고 확인**: Supabase → Table Editor → `reports` 하루 한 번. 3명이 신고하면 자동으로 숨겨져요.

## 웹 버전 고치기
게임 원본은 `src/prototype.html`, 앱 전용 기능은 `src/ugc-supabase.js`·`src/overlays.html`·`src/app.css`, 약관은 `www/terms.html`·`www/privacy.html`이에요.
고친 뒤 `npm run web`을 실행하면 저장소 맨 위(웹사이트)에도 똑같이 반영돼요.
