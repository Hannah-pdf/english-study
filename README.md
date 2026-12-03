# 영어 공부 · H-class

과외 필기(148쪽)를 기반으로 만든 모바일용 문법 노트입니다.

- **H-class**: 문법 19챕터, 영작 연습 92문장(카드/목록), 오답노트
- **TOEIC 850+ / Speaking IH**: 추가 예정

## 구조
- `data.js` — 챕터 내용 (여기만 고치면 내용이 바뀜)
- `app.js` — 화면 동작
- `styles.css` — 디자인
- `sw.js` — 오프라인 캐시 (내용 수정 후 `VERSION`을 올리기)

## 휴대폰 홈 화면에 추가
- iPhone: Safari로 열기 → 공유 버튼 → **홈 화면에 추가**
- Android: Chrome으로 열기 → ⋮ 메뉴 → **홈 화면에 추가**

## English Journey

Journey에서 Daily Conversation, English Diary, 학습 캘린더와 1·3·7일 복습을 열 수 있습니다. 날짜는 서울 기준입니다. 각 복습일은 학습일에서 계산하며, 완료 여부는 브라우저에 저장됩니다. 캘린더 색점은 회화, 일기, 미완료 복습을 뜻합니다.

Dashboard의 학습 데이터를 JSON으로 저장한 뒤 Journey의 **학습 기록 가져오기**에서 선택하세요. 날짜별 객체 하나 또는 객체 배열을 지원합니다.

```json
{
  "schemaVersion": 1,
  "date": "2026-01-31",
  "timezone": "Asia/Seoul",
  "conversation": [{
    "id": "sample-01",
    "original": "I visited a museum yesterday.",
    "corrected": "I visited a museum yesterday.",
    "natural": "I went to a museum yesterday.",
    "grammarKo": "yesterday와 함께 단순과거를 사용합니다.",
    "reviewExpressions": ["go to a museum"]
  }],
  "diary": null
}
```

같은 날짜의 회화 기록은 ID 기준으로 갱신됩니다. 선택형 `diary` 객체는 `title`, `original`, `corrected`, `natural`, `grammarKo`, `reviewExpressions`를 받을 수 있습니다. 초안과 원문이 없는 예시는 가져오지 않습니다. 앱에서 작성하거나 수정한 일기는 같은 날짜의 가져온 일기보다 우선합니다.

가져온 자료와 일기 편집 내용은 현재 브라우저에 저장됩니다. 기기를 바꿀 때는 기존 설정의 백업과 복원을 사용하세요. 개인 일기 파일과 백업을 공개 GitHub 저장소에 올리지 마세요. Page에서 GitHub로 자동 전송하는 작업은 연결되어 있지 않습니다.
