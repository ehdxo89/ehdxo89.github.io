# DEVLOG

DEVLOG는 Astro와 Node 24를 사용하는 GitHub Pages 정적 사이트다. 구성과 게시 절차는 [README](README.md)를 참고한다.

- 수정 전에 작업트리 상태를 확인한다. 홈은 `src/pages/index.astro`, 공통 레이아웃은 `src/layouts/Layout.astro`, 공개 글은 `src/content/studies/`에 있다.
- UI·탐색·콘텐츠 목록을 바꿀 때 [devlog-web 스킬](.agents/skills/devlog-web/SKILL.md)의 검증 순서를 따른다.
- 글은 기존 콘텐츠 컬렉션으로 관리한다. 초안, 비공개 자료, 로컬 절대 경로 및 인증정보를 공개 빌드에 포함하지 않는다.
- 작업 완료 전에 `npm run build && npm test`를 실행한다. UI 변경은 브라우저 확인 결과와 함께 보고한다.
- 공개 기능과 포스팅을 추가·수정할 때는 최신 `origin/main`을 기준으로 검증하고 같은 작업에서 `main`에 반영한다. GitHub Pages 배포 성공과 배포 SHA를 확인하고 공개 URL에서 변경 내용을 확인한다. 비공개 초안과 공개 보류가 지정된 변경은 비공개 상태로 관리한다.
