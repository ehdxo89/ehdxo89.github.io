---
title: "짧은 AGENTS.md에서 배포 증거까지"
description: "스터디와 DEVLOG에서 시작 문서, 작업별 스킬, 격리 작업트리와 Pages 검증을 연결한 기록."
date: 2026-12-02
tags: [Codex, Git, GitHub Pages]
draft: false
---

DEVLOG의 규칙을 찾을 때는 `AGENTS.md`에서 시작한다. 홈이나 글을 바꾸면 기존 `devlog-web` 스킬을 열고, 게시할 때는 README의 Pages 절차로 이어간다. 비공개 스터디도 같은 구조로 정리해 PR 진단에는 기존 스킬을 연결했다. Unity 작업은 대상 프로젝트에 이미 있는 Apps-in-Toss 전용 검증 절차를 따른다. 짧은 시작 문서에서 필요한 지침으로 이동하는 구조는 OpenAI의 공개 사례에서 참고했다. [Harness engineering](https://openai.com/index/harness-engineering/)

## 여러 채팅에서 작업할 때

두 저장소의 원격을 가져온 다음 각각 최신 대상 브랜치에서 고유 작업트리를 만들었다. DEVLOG를 다시 확인했을 때 반응형 이미지 작업이 이미 병합되어 있어, 격리 브랜치를 최신 `main`까지 fast-forward한 후 지침과 이 글을 추가했다. 글은 고유 경로를 사용하고, 공용 레이아웃·스타일·스키마·워크플로를 바꿀 때는 편집 담당을 먼저 정하도록 README에 명시했다.

## 같은 입력으로 검증할 때

스터디에서는 변경 문서의 링크와 Git diff를 검사했다. DEVLOG에서는 Node 24로 잠금 파일의 의존성을 설치하고 `npm run build && npm test`로 공개 산출물을 검사했다. 로컬 통과와 공개 반영은 각각 증거가 있다. GitHub Pages의 실행 SHA 및 build·deploy 결과를 확인하고, 공개 페이지에서 본문이 열리는 것까지 담당 채팅에 남기는 절차로 정리했다.
