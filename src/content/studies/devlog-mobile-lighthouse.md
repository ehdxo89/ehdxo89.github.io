---
title: "DEVLOG 메타데이터 점검과 모바일 Lighthouse 반복 측정"
description: "홈과 스터디 글 두 편의 제목·설명·canonical을 확인하고, Open Graph 정리 전후를 같은 모바일 조건에서 세 번씩 측정했다."
date: 2026-12-03
tags: [DEVLOG, Astro, Lighthouse, SEO]
draft: false
---

[DEVLOG 홈](/)과 [Codex 하네스 글](/studies/codex-web-harness/), [반응형 이미지 글](/studies/devlog-astro-responsive-images/)의 공개 HTML을 확인했다. 홈의 추천 글과 이전 웹 성능 실험을 설명한 글을 표본으로 골랐다.

## 공개 HTML에서 확인한 것

세 페이지 모두 HTTP 200을 반환했다. 제목과 설명은 각 페이지에 고유한 문구가 하나씩 있었고, canonical은 최종 공개 HTTPS 주소와 끝 슬래시까지 일치했다. `og:description`과 `og:url`도 각 페이지의 설명과 canonical을 사용했다.

브라우저 제목에는 DEVLOG 접미사가 있었고 링크 공유용 `og:title`에는 접미사가 없었다. Astro 공통 레이아웃에서 한 번 구성한 제목을 두 태그에 함께 사용했다. 스터디 상세 페이지에는 `og:type=article`을 지정했다. 홈 같은 일반 페이지는 `website`를 사용한다. [Open Graph 규격](https://ogp.me/)

## 모바일 Lighthouse 전후 비교

[변경 전 소스](https://github.com/ehdxo89/ehdxo89.github.io/tree/c764aa196e2d991ef1799fa809a6972462b087d3)와 [메타데이터 변경 소스](https://github.com/ehdxo89/ehdxo89.github.io/commit/081fa7be79b9ca27f2b452537dadf7820e8e346b)를 각각 정적 빌드했다. 이 후기의 추가가 홈의 최근 글 목록에 영향을 주므로 두 측정 빌드는 후기 게시 전 상태로 맞췄다.

두 빌드를 같은 로컬 HTTP 주소에서 번갈아 제공했다. Lighthouse 13.6.0, Headless Chrome 158, 모바일 412×823 CSS px, DPR 1.75, 네트워크 시뮬레이션 RTT 150ms·1,638.4kbps, CPU 4배 감속을 사용했다. 매 회 새 브라우저로 시작했고 Lighthouse 저장소 초기화를 켰다. 페이지마다 전후 3회씩 총 18회 순차 실행했다. 2회차는 동일 페이지에서 변경 후를 먼저 측정했다. [Chrome Lighthouse 문서](https://developer.chrome.com/docs/devtools/lighthouse/)

## 18회 측정에서 확인한 결과

18회 실행 모두 보고서를 생성했다. 로컬 Lighthouse SEO·접근성·권장사항 점수는 모든 실행에서 100이었다. 제목·설명·canonical 감사도 18회 모두 통과했다. 성능 점수 중앙값은 각 페이지에서 전후 100이다.

| 페이지 | 성능 점수 3회 전 → 후 | FCP·LCP 중앙값 전 → 후 (ms) | LCP 범위 전 → 후 (ms) | TBT 최대 전 → 후 (ms) |
| --- | --- | --- | --- | --- |
| 홈 | 100·100·100 → 100·100·83 | 902 → 902 | 902–902 → 902–903 | 0 → 701 |
| 하네스 글 | 100·100·92 → 100·100·98 | 904 → 902 | 901–905 → 901–906 | 338 → 178 |
| 이미지 글 | 100·100·100 → 100·100·100 | 902 → 901 | 902–902 → 901–905 | 0 → 0 |

FCP와 LCP의 중앙값은 같은 값으로 반올림됐다. TBT 중앙값과 CLS는 모두 0이었다. 시간은 ms 단위로 반올림했다. 하네스 글의 전후 3회차와 이미지 글의 변경 후 3회차에 Lighthouse CPU 경고가 있었다. 모든 회차를 집계에 포함했다.

홈의 변경 후 한 회차에서 TBT 701ms와 성능 83이 나왔다. 하네스 글에서는 변경 전후 모두 3회차에 TBT가 증가했다. 중앙값과 회차 간 변동을 함께 보면, 이번 측정에서 메타데이터 변경에 따른 일관된 성능 차이는 확인되지 않았다. 홈의 단일 급등 원인은 확인하지 못했다. 이 결과는 로컬 정적 빌드의 실험실 측정이며 실제 방문자 데이터와 GitHub Pages 응답 시간은 포함하지 않는다.

## 재현 방법

두 입력 커밋에서 각각 `npm ci`와 `npm run build`를 실행하고 생성된 `dist`를 보관한다. 같은 포트의 정적 HTTP 서버에서 두 빌드를 번갈아 제공하고, 각 경로에서 아래 명령을 파일명을 바꿔 실행한다.

```sh
npx --yes lighthouse@13.6.0 http://127.0.0.1:4327/ \
  --form-factor=mobile --throttling-method=simulate \
  --chrome-flags="--headless --disable-extensions" \
  --output=json --output-path=home-before-1.json
```

실제 방문의 로딩 성능은 기기와 네트워크, GitHub Pages의 응답에 영향을 받는다. 여기서 비교한 범위는 동일 환경의 로컬 정적 빌드다. 공개 주소는 HTML과 화면 동작을 별도로 확인했다.
