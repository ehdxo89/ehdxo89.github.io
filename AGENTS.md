# DEVLOG

DEVLOG는 Astro와 Node 24를 사용하는 GitHub Pages 정적 사이트다. 구성과 게시 절차는 [README](README.md)를 참고한다.

- 수정 전에 작업트리 상태를 확인한다. 홈은 `src/pages/index.astro`, 공통 레이아웃은 `src/layouts/Layout.astro`, 공개 글은 `src/content/studies/`에 있다.
- UI·탐색·콘텐츠 목록을 바꿀 때 [devlog-web 스킬](.agents/skills/devlog-web/SKILL.md)의 검증 순서를 따른다.
- 글은 기존 콘텐츠 컬렉션으로 관리한다. 초안, 비공개 자료, 로컬 절대 경로 및 인증정보를 공개 빌드에 포함하지 않는다.
- 작업 완료 전에 `npm run build && npm test`를 실행한다. UI 변경은 브라우저 확인 결과와 함께 보고한다.
- `main` push는 GitHub Pages 배포를 시작한다. 게시 요청 범위에서만 실행한다.
