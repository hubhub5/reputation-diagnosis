# 평판진단 (개정 5)

```
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ 정적 파일
npm run lint:tone  # 문구 톤 검사 (CI에서도 돈다)
```

## 흐름

상황 고르기(6) → 세부 장면(1-2개) → 주관식 4문항 → 리딩(생각의 함정 + 과거 장면 가설, 본인 확인) → 선택형 13 + 척도 9 → 결과지

## 파일

- 상황·세부 장면·진단·예시 문장: `src/data/situations.js`
- 생각의 함정 10가지(말버릇 정규식, 과거 장면, 회사 밖 관계, 김칫국, 다시 쓰는 법), 인정의 주소: `src/data/distortions.js`
- 선택형·척도 문항: `src/data/questions.js` (축 V 드러냄 / L 번역)
- 유형 4개: `src/data/types.js` / 이론·책: `src/data/library.js`
- 주관식 분석(규칙 기반): `src/lib/analyze.js` / 채점: `src/lib/score.js`
- 화면: `src/pages/Home.jsx`, `Flow.jsx`(세부 장면→주관식→리딩→선택형), `Result.jsx`, `Pages.jsx`(함정 표, 이론·책, 만든 방식, 내 결과)
- 디자인: `src/styles/kit.css` 한 장. 기준은 평판설계키트 PDF(No.12): 흰 종이, 파랑 #2f5bb7 · 남색 #1d3a6b, 회색 표(#f4f6fa 머리행, #eef1f6 칸), 굵은 검은 섹션 윗선, FOR/GOAL/TIME 요약 칸, CONTENTS 2단, 남색 하단 박스. 글꼴은 나눔스퀘어(본문) + Noto Sans KR(제목).
- AI 리딩(선택): `src/lib/ai.js`. 이용자가 넣은 본인 Claude API 키로 브라우저에서 Anthropic API를 바로 호출한다(`@anthropic-ai/sdk`, `dangerouslyAllowBrowser`, 모델 `claude-opus-5-5`, structured outputs, 거절 시 `fallbacks: "default"`). SDK는 버튼을 누를 때만 불러온다. 키 저장은 `src/lib/store.js`의 `apiKey`, 안내 페이지 `#/ai`.
- 저장: 이 기기의 localStorage만 (`src/lib/store.js`). 체험판 빌드(`VITE_TRIAL=1`)는 sessionStorage.

문항 문체는 mango.moistmarketer.com의 테스트를 따른다: 두 줄 질문(상황 + 속마음), 1인칭 혼잣말 선택지, 마침표와 말줄임표.

개정 4 이전 코드는 `.git/backup/rev4-before-overhaul-20261128.tgz`와 `git stash list`의 "개편 전 백업"에 있다.
