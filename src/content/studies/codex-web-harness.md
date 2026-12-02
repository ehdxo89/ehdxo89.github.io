---
title: "Codex 하네스와 웹 UI 기술 동향"
description: "GitHub와 skills.sh에서 찾은 스킬, 저장소 작업 규칙, Astro 블로그에 적용한 웹 기술."
date: 2026-12-02
tags: [Codex, Astro, 웹 UI]
draft: false
---

2026년 12월 2일 기준으로 GitHub Trending, skills.sh, 각 프로젝트 문서를 살폈다. DEVLOG는 Astro와 GitHub Pages를 쓰고, 개발 환경에는 Intel Mac과 Apps-in-Toss Unity 프로젝트가 함께 있다. 도입 순서는 이 환경에서 반복할 작업과 검증 비용을 기준으로 정했다.

## Codex에 적용할 스킬

1. **Frontend Design · 바로 활용.** 콘텐츠 성격에 맞는 타이포그래피, 여백과 시각적 위계를 먼저 정한다. DEVLOG 홈은 첫 화면에 추천 글을 배치하고, 최근 글은 별도 목록에서 탐색할 수 있게 구성했다. [Anthropic frontend-design](https://skills.sh/anthropics/skills/frontend-design)
2. **Web Design Guidelines · UI 리뷰.** 시맨틱 HTML, 목차와 링크 이름, 키보드 포커스, 모바일 화면을 점검한다. 디자인 작업 뒤에 검토 단계로 쓰기 좋다. [Vercel web-design-guidelines](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines)
3. **Playwright CLI 또는 agent-browser · 브라우저 확인.** 로컬 미리보기의 링크, 검색, 다크 모드와 가로 넘침을 브라우저 하나에서 순차적으로 재현한다. 매번 같은 시나리오를 실행할 때는 스크립트로 고정할 수 있는 Playwright가 적합하다. 페이지를 탐색하며 확인하는 작업은 agent-browser도 후보다. [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli) · [Vercel agent-browser](https://skills.sh/vercel-labs/agent-browser/agent-browser)
4. **Superpowers · 개발 절차 참고.** 조사 시점의 GitHub Trending에 올라온 프로젝트다. 디버깅과 완료 전 검증 절차를 참고하고, 위임과 작업트리 운용은 현재 저장소에 이미 있는 규칙을 적용한다. 같은 목록에 오른 diagram-design은 향후 Slack–Codex 구조도를 설명하는 글의 시각화 후보다. [GitHub Trending](https://github.com/trending) · [Superpowers](https://github.com/obra/superpowers) · [diagram-design](https://github.com/cathrynlavery/diagram-design)

조사 시점의 skills.sh 주간 목록에는 agent-browser 약 2만, frontend-design 약 4,900, web-design-guidelines 약 4,600 설치가 표시됐다. 도입 후보를 좁히는 참고값이며 순위와 수치는 바뀔 수 있다. [skills.sh Trending](https://www.skills.sh/trending)

프로젝트 범위에 두 UI 스킬을 추가할 때는 DEVLOG 저장소에서 아래 명령을 사용한다. 이번 홈 작업에서는 두 스킬의 지침을 읽고 적용했다.

```sh
npx skills add anthropics/skills --skill frontend-design
npx skills add vercel-labs/agent-skills --skill web-design-guidelines
```

## 저장소 하네스 구조

- **진입점 · `AGENTS.md`** — 시작할 파일, 검증 명령, 배포 경계를 짧게 적는다. DEVLOG의 구성과 콘텐츠 절차는 README에 둔다. OpenAI의 공개 사례도 짧은 AGENTS.md를 상세 문서의 색인으로 사용한다. [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/)
- **반복 절차 · `.agents/skills/devlog-web/SKILL.md`** — Astro UI 작업의 시맨틱 구조, 모바일·테마·키보드 확인을 한 곳에 적었다. Unity 작업은 기존 AIT 전용 스킬로 검증한다.
- **검증 · `npm run build && npm test`** — 배포 HTML과 RSS, 링크·앵커, 초안 제외를 확인한다. 브라우저에서는 대표 글, 프로젝트 진입, 검색을 확인한다. 실패 사례를 쌓아 자주 깨지는 동작부터 검사에 넣는다.
- **여러 채팅의 작업 통합** — 작업 전 원격을 fetch하고 최신 `origin/main`에서 채팅별 브랜치와 작업트리를 만든다. 글 ID·경로와 공용 레이아웃의 편집 담당을 기록하고, 반영한 SHA와 Pages 실행을 확인한다. 포스팅은 글과 자산 범위를 좁히고, 홈과 공통 컴포넌트 변경은 한 작업에서 검증한다.

## 블로그에 맞는 웹 기술

- **Astro 콘텐츠 컬렉션 · 적용.** 추천 글, 최근 글, 본문과 RSS를 동일한 공개 글 목록에서 가져온다. 기존 Markdown 워크플로와 정적 배포를 유지한다. [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- **반응형 CSS와 접근성 · 적용.** CSS Grid, 유동적인 타이포그래피, OS 테마와 기존 포커스 스타일을 활용한다. 화면에 맞춰 구조를 바꾸되 링크와 글 탐색은 기본 HTML로 제공한다. CSS 기능을 확장할 때 Baseline으로 지원 범위를 확인한다. [Web Platform Baseline](https://web.dev/baseline)
- **Pagefind · 본문 검색이 필요해질 때 실험.** 현재 검색은 제목·요약·태그를 다룬다. 글이 늘면 빌드된 HTML에 검색 색인을 추가해 서버 없이 본문도 찾을 수 있다. 전환 전 한국어 검색 정확도와 색인 용량을 측정할 만하다. [Pagefind](https://pagefind.app/)
- **Astro 이미지 최적화 · 이미지 사용량이 늘면 적용.** 레오니다 프로젝트 상세는 실제 화면을 담은 WebP 이미지를 사용한다. 캡처가 늘면 이미지 크기 지정과 뷰포트별 출력으로 모바일 전송량을 관리할 수 있다. [Astro Images](https://docs.astro.build/en/guides/images/)
