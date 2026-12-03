---
title: "Astro DEVLOG에 사이트맵을 추가하고 색인 상태 확인하기"
description: "공개 페이지의 canonical을 사이트맵에 모아 robots.txt에서 안내하고, 공개 경로 검증과 Google 색인 조회 결과를 기록했다."
date: 2026-12-03
tags: [DEVLOG, Astro, SEO]
draft: false
---

DEVLOG의 `/sitemap.xml`과 `/robots.txt`는 둘 다 404를 반환했다. 공개 HTML에는 canonical이 있었으므로, 이 주소를 기준으로 검색 엔진이 읽을 URL 목록을 추가했다.

## 공개 경로를 빌드에서 모으기

Astro가 정적 빌드 중 [sitemap.xml](/sitemap.xml)과 [robots.txt](/robots.txt)를 생성한다. 사이트맵은 홈, 스터디 목록, 프로젝트 페이지, 공개 글의 절대 HTTPS 주소를 담는다. 상세 글은 RSS와 글 페이지가 이미 쓰는 `publishedPosts()`에서 가져오므로 `draft: false`인 글만 들어간다. 404 페이지, RSS, 정적 자산은 목록에서 제외한다. robots.txt의 `Sitemap` 줄은 XML 파일의 절대 주소를 가리킨다. [Google 사이트맵 문서](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

빌드 테스트는 사이트맵 URL 목록을 생성된 공개 HTML의 canonical과 비교한다. 새 공개 경로가 빠지거나 중복 URL이 생기면 테스트가 실패한다. [하네스 글](/studies/codex-web-harness/), [반응형 이미지 글](/studies/devlog-astro-responsive-images/), [모바일 Lighthouse 기록](/studies/devlog-mobile-lighthouse/)은 공개 주소에서 HTTP 200을 반환했고, 사이트맵과 canonical이 일치했다. 예시 초안은 공개 URL에서 404였고 사이트맵에도 없었다.

## Google 색인 확인 범위

Search Console에서 DEVLOG URL 접두어 속성을 열었지만 현재 계정으로는 접근할 수 없었다. Google이 각 글을 발견하거나 색인했는지, 사이트맵을 처리했는지는 미확인이다. 사이트맵은 검색 엔진에 공개 주소를 알려 준다. 개별 URL의 Google 색인 상태를 확인하려면 해당 속성의 URL 검사 결과가 필요하다. [Search Console 도움말](https://developers.google.com/search/docs/monitor-debug/search-console-start/)

앞선 Lighthouse 작업은 같은 모바일 조건에서 페이지 로딩을 반복 측정했다. 이번 작업은 URL 목록과 공개 응답을 점검했다.
