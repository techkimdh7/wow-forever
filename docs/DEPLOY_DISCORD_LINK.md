# 디스코드방 링크 하나로 공대원 공유하는 법 (무료 3분 배포)

`docs/index.html`은 **외부 CDN 없이 혼자 작동하는 완전 단독형 모바일 2D 전술 보드 웹앱**입니다.  
현재 **`techkimdh7/wow-forever`** 저장소로 GitHub Pages 배포가 완료되어 바로 아래 링크를 **디스코드 공지 채널에 고정**하면 됩니다!

- **라이브 주소 (전술 보드):** https://techkimdh7.github.io/wow-forever/
- **라이브 주소 (2D 공략 미니게임):** https://techkimdh7.github.io/wow-forever/game.html
- **GitHub 저장소:** https://github.com/techkimdh7/wow-forever

---

## 방법 1. 영구 관리 + 수정 자동 반영 — GitHub Pages (현재 적용됨 · 무료)

### 1단계: GitHub에서 빈 저장소 생성
- [GitHub](https://github.com/new) → 저장소 이름 `wow-forever` → `Public` 선택 → Create repository

### 2단계: 터미널에서 올리기
```bash
cd warcraft
git init
git add .
git commit -m "WoW Forever raid tactics board"
git branch -M main
git remote add origin https://github.com/techkimdh7/wow-forever.git
git push -u origin main
```

### 3단계: Pages 켜기
1. GitHub 저장소 페이지 → **`Settings`** → 왼쪽 **`Pages`**
2. **Build and deployment** → `Source`: `Deploy from a branch`
3. **Branch**: `main` / 폴더: **`/docs`** 선택 → **`Save`**
4. 1~2분 뒤 `https://techkimdh7.github.io/wow-forever/` 링크가 활성화됩니다!

---

## 방법 2. 대안 — Netlify Drop (무료 · 15초)

1. 브라우저에서 [Netlify Drop](https://app.netlify.com/drop) 접속 (무료 회원가입/로그인)
2. 맥 Finder에서 `warcraft/docs` **폴더 통째로** 화면의 점선 상자에 **드래그 앤 드롭**
3. 약 5~10초 뒤 `https://임의이름.netlify.app` 형태의 주소가 즉시 발급됩니다.

---

## 📎 디스코드 공지 복붙 템플릿 (전 보스 22넴 직행 링크!)

이 웹앱은 주소 뒤에 **`#보스아이디`**를 붙이면 공대원이 눌렀을 때 **해당 보스 화면으로 바로 열립니다.**

### 1) 핵심 난관 5넴 요약 바로가기
```markdown
## 🗺️ [WoW: Forever] 모바일 2D 레이드 전술 보드
휴대폰으로 바로 눌러서 **진형도 · 페이즈 이동 · 본인 역할 체크 · 실전 화면 스크린샷**을 한 번에 보세요!
- 전체 보기: https://techkimdh7.github.io/wow-forever/

### 🔥 핵심 난관 보스 바로가기
- 지하 심굴 8넴 소냐 다크할로우: https://techkimdh7.github.io/wow-forever/#sonya
- 지하 심굴 히든 움브리노스: https://techkimdh7.github.io/wow-forever/#umbrinoth
- 하이잘 정상 11넴 가시 의회: https://techkimdh7.github.io/wow-forever/#council
- 하이잘 정상 12넴 꿈결속자 니투스: https://techkimdh7.github.io/wow-forever/#nythus
- 하이잘 정상 13넴 야생왕: https://techkimdh7.github.io/wow-forever/#wildking
```

### 2) 지하 심굴 (10인 · 1~9넴 전체) 직행 링크
```markdown
### 🕳️ 지하 심굴 (The Barrow Deeps — 10인 9넴)
- 1넴 한기포효: https://techkimdh7.github.io/wow-forever/#chillhowl
- 2넴 아메스랙스: https://techkimdh7.github.io/wow-forever/#amethrax
- 3넴 슬픔의 샘: https://techkimdh7.github.io/wow-forever/#well
- 4넴 칼리스 & 아락스: https://techkimdh7.github.io/wow-forever/#khalith
- 5넴 장로 얽힌발톱: https://techkimdh7.github.io/wow-forever/#tangleclaw
- 6넴 델리나르 송우드: https://techkimdh7.github.io/wow-forever/#dellynar
- 7넴 라부스와 달리사: https://techkimdh7.github.io/wow-forever/#ravus
- 8넴 소냐 다크할로우 ★: https://techkimdh7.github.io/wow-forever/#sonya
- 9넴 움브리노스 [히든] ★: https://techkimdh7.github.io/wow-forever/#umbrinoth
```

### 3) 하이잘 정상 (20인 · 1~13넴 전체) 직행 링크
```markdown
### 🏔️ 하이잘 정상 (Hyjal Summit — 20인 13넴)
- 1넴 반달라: https://techkimdh7.github.io/wow-forever/#bandalar
- 2넴 부패의 고대정령: https://techkimdh7.github.io/wow-forever/#decay
- 3넴 잃어버린 시간의 대대: https://techkimdh7.github.io/wow-forever/#battalion
- 4넴 실베스트리스 더스크송: https://techkimdh7.github.io/wow-forever/#sylvestris
- 5넴 늙은 암울잠복자: https://techkimdh7.github.io/wow-forever/#gloomlurker
- 6넴 심연의 가랄리스: https://techkimdh7.github.io/wow-forever/#gharalis
- 7넴 귀신 들린 카스리스: https://techkimdh7.github.io/wow-forever/#kathris
- 8넴 아나라 칠윈드: https://techkimdh7.github.io/wow-forever/#anara
- 9넴 장로 민데렐: https://techkimdh7.github.io/wow-forever/#minderel
- 10넴 추적자 스틸윈드: https://techkimdh7.github.io/wow-forever/#stillwind
- 11넴 가시 의회 ★: https://techkimdh7.github.io/wow-forever/#council
- 12넴 꿈결속자 니투스 ★: https://techkimdh7.github.io/wow-forever/#nythus
- 13넴 야생왕 ★: https://techkimdh7.github.io/wow-forever/#wildking
```

> **팁:** 웹앱 안의 **`🔗 보스 링크`** 버튼을 누르면 지금 보고 있는 보스의 `#아이디` 직행 주소가 자동으로 복사됩니다!
