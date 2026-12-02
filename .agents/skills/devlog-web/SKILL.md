---
name: devlog-web
description: Implement and verify DEVLOG changes to its Astro UI, homepage, project navigation, and study collection.
---

# DEVLOG 웹 작업

1. README와 변경 대상 페이지, 기존 컴포넌트, 활성 CSS를 읽는다. 공개 글은 `publishedPosts()`를 사용해 목록·본문·RSS의 기준을 공유한다.
2. 실제 글과 프로젝트 자료로 위계를 잡는다. 명확한 제목과 링크 이름, 보이는 키보드 포커스, 밝은/어두운 테마를 확인한다. 기본 링크와 글 읽기는 JavaScript 없이 동작해야 한다.
3. `npm run build && npm test`를 실행한다. `npm run preview -- --host 127.0.0.1`을 실행한 뒤 브라우저 하나에서 좁은 모바일과 데스크톱을 확인한다. 홈의 주요 링크, 글 탐색, 키보드 포커스와 가로 넘침을 확인한다. 움직임을 추가했다면 reduced-motion도 재현한다.
4. 변경 범위, 실제 실행한 검증, 남은 제약을 보고한다. 이미 연결된 Actions 배포 절차는 README에서 확인한다.
