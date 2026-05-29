# DDS-XTypes Seminar Web Project

DDS-XTypes / CDR / XCDR / Dynamic Type 세미나용 정적 웹 프로젝트입니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 표시되는 주소로 접속합니다. 보통 다음 중 하나입니다.

```text
http://localhost:5173
```

## 빌드

```bash
npm run build
npm run preview
```

빌드 결과는 `dist/` 폴더에 생성됩니다.

## 파일 구조

```text
dds-xtypes-seminar/
├─ index.html
├─ package.json
├─ README.md
└─ src/
   ├─ main.js       # 화면 렌더링, 탭, 아코디언, 퀴즈, 검색, 복사 버튼 동작
   ├─ styles.css    # 전체 레이아웃과 디자인
   └─ content.js    # 세미나 본문 데이터
```

## 내용을 수정하는 방법

대부분의 세미나 내용은 `src/content.js`에 있습니다.

새 섹션을 추가하려면 `sections` 배열에 아래 형식으로 객체를 추가합니다.

```js
{
  id: "new-section",
  no: "15",
  title: "새 섹션 제목",
  html: `
    <h2>15. 새 섹션 제목</h2>
    <p class="lead">본문입니다.</p>
  `
}
```

탭 UI는 아래 구조를 사용하면 `main.js`가 자동으로 동작시킵니다.

```html
<div class="tabs" data-tabs>
  <div class="tab-buttons">
    <button class="tab-button active">첫 번째</button>
    <button class="tab-button">두 번째</button>
  </div>
  <div class="tab-panel active">첫 번째 내용</div>
  <div class="tab-panel">두 번째 내용</div>
</div>
```

아코디언 UI는 아래 구조를 사용합니다.

```html
<div class="accordion">
  <div class="acc-item open">
    <button class="acc-title">제목 <span>＋</span></button>
    <div class="acc-body">내용</div>
  </div>
</div>
```

## 왜 단일 HTML이 아니라 프로젝트로 나누었나?

단일 HTML 파일이 길어지면 다음 문제가 생깁니다.

- 중간 수정 중 HTML이 잘리기 쉽습니다.
- `<script>` 블록이 누락되면 버튼이 동작하지 않습니다.
- CSS, JavaScript, 본문을 따로 관리하기 어렵습니다.
- 섹션 추가/삭제 시 목차를 수동으로 맞춰야 합니다.

이 프로젝트 구조에서는 `content.js`만 수정해도 목차와 본문이 자동으로 함께 갱신됩니다.
