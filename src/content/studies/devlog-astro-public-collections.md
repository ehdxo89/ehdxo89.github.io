---
title: "Astro 콘텐츠 컬렉션에서 DEVLOG 공개 글 기준 맞추기"
description: "홈, 스터디 목록, 글 주소, RSS가 같은 Markdown 공개 조건과 정렬을 사용하는지 확인했다."
date: 2026-12-02
tags: ["Astro", "콘텐츠 컬렉션", "RSS"]
draft: false
series:
  title: DEVLOG 읽기와 탐색
  order: 10
related: [devlog-pagefind-korean-search]
---

## 공개 여부를 네 곳에서 맞추기

홈의 추천·최근 글, 스터디 목록, 글의 정적 경로와 RSS는 기존 `publishedPosts()`를 공유한다. 이번에는 공개 조건을 `draft === false`로 명시했다. 스키마는 `draft`가 생략된 글을 초안으로 처리한다. 날짜 내림차순과 같은 날짜의 ID 정렬은 공통 조회에 둔다. 홈은 이 결과에서 추천 글을 고르고 나머지의 최신 글을 보여 준다.

RSS의 공개 주소는 Astro의 `site` 설정을 사용한다. 목록과 피드의 순서 및 글 경로가 일치하는지 정적 산출물에서 검사한다.

## 빌드로 확인한 것

`npm run build && npm test`로 글 주소의 생성 여부, 초안 표식과 링크의 제외, 목록과 RSS의 순서, 페이지 링크와 본문 목차 앵커를 검증했다. 초안 설정은 정적 산출물의 공개 여부를 제어한다. 공개 저장소에 들어간 Markdown 자체는 저장소에서 열람할 수 있다.

[Astro 콘텐츠 컬렉션 문서](https://docs.astro.build/en/guides/content-collections/)
