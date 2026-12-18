---
title: "Astro 콘텐츠 컬렉션에서 시리즈와 관련 글 연결하기"
description: "세 편의 DEVLOG 글을 읽는 순서로 연결하고 모바일 탐색, 초안 제외, 깨진 링크와 Pagefind 검색을 검증했다."
date: 2026-12-18
tags: ["Astro", "콘텐츠 컬렉션", "탐색"]
draft: false
related: [devlog-astro-public-collections, devlog-responsive-study-navigation, devlog-pagefind-korean-search]
---

## Markdown에 학습 순서를 기록하기

스터디 목록은 최근 글을 먼저 보여 준다. 연속해서 읽으면 이해하기 좋은 글은 별도의 순서를 지정하고, 글 하단에 이전·다음 글과 직접 연관된 읽을거리를 제공하도록 구성했다. [공개 글 기준](/studies/devlog-astro-public-collections/), [반응형 글 탐색](/studies/devlog-responsive-study-navigation/), [본문 검색](/studies/devlog-pagefind-korean-search/) 세 편에 순번 10, 20, 30을 부여했다.

컬렉션 스키마에 선택 속성인 `series`와 `related`를 추가했다. 시리즈는 같은 이름으로 묶이고 양의 정수 순번을 사용한다. 관련 글은 컬렉션의 글 ID를 저장한다. 예를 들어 첫 번째 글의 메타데이터는 다음과 같다.

```yaml
series:
  title: DEVLOG 읽기와 탐색
  order: 10
related: [devlog-pagefind-korean-search]
```

Astro 정적 경로를 만들 때 공개 글을 순번으로 정렬하고 이전·다음 글을 계산한다. 관련 글도 공개 상태를 확인해 연결한다. 중복된 관련 링크와 자기 자신의 링크, 이미 이전·다음으로 표시된 링크는 생략한다. 순번이 같은 공개 글과 등록되지 않은 관련 글 ID는 빌드 오류로 알려 준다.

## 모바일 탐색과 검색 확인

본문 하단에서 제목이 표시되는 HTML 링크를 사용했다. 두 탐색 구역에는 접근 가능한 이름을 부여했고, Pagefind 인덱스에서 제외했다. 따라서 관련 글 제목을 검색했을 때 원문 검색의 문맥이 불필요하게 섞이는 일을 방지할 수 있다.

| 검사 | 결과 |
| --- | --- |
| 첫 글, 중간 글, 마지막 글 | 다음 글, 양방향, 이전 글 표시 |
| 320px 라이트, 390px 다크, 1440px 라이트 | 세 글에서 가로 넘침 없음, 링크 높이 44px 이상 |
| JavaScript 비활성 | 목록 → 세 글 → 이전 글 → 관련 글 이동 성공 |
| 임시 초안 | 시리즈 순번 15 및 관련 글에 추가했으나 탐색·정적 경로에 등장하지 않음 |
| 존재하지 않는 관련 ID, 중복 순번 | 각각 빌드 오류 발생 |
| Pagefind | 본문 검색어 전송 압축으로 기존 본문 검색 기록 발견, 초안 경로 제외 |

검증은 Chrome의 CSS 뷰포트와 키보드·터치 입력 에뮬레이션으로 진행했다. 기존 글과 홈, 목록, RSS, 사이트맵, 로컬 링크 및 공개 산출물에 대한 자동 테스트도 실행했다. 물리 기기와 다른 브라우저 엔진은 이번 검증에서 다루지 않았다.

## 참고 자료

- [Astro 콘텐츠 컬렉션](https://docs.astro.build/en/guides/content-collections/)
- [Pagefind 인덱싱 범위 설정](https://pagefind.app/docs/indexing/)
