---
title: "Playwright와 axe로 DEVLOG 브라우저 회귀 검사하기"
description: "Chromium과 WebKit의 모바일·데스크톱 화면에서 탐색, 검색, 키보드와 접근성을 검증하고 합성 결함으로 검사 실패를 확인했다."
date: 2026-12-18
tags: ["Playwright", "접근성", "회귀 테스트", "Astro"]
draft: false
---

## 수동 확인을 재현 가능한 검사로

앞선 반응형 UI 작업에서 수동으로 확인했던 동작을 Playwright 1.65.2 테스트로 옮겼다. Chromium과 WebKit에서 320px 및 1440px 뷰포트를 사용한다. 각 조합에서 홈 버튼과 키보드 탐색, 본문 검색·주제 필터·빈 결과, JavaScript를 끈 상태의 글 링크를 검사한다.

밝은 테마와 어두운 테마에서는 홈, 스터디 목록, 대표 글을 열고 실제 배경색과 가로 넘침을 검사한다. axe 4.14.1에 WCAG 2.0·2.1 A/AA 태그를 지정해 자동 접근성 검사를 실행하고 스크린샷을 HTML 리포트에 첨부한다. 첫 검사에서는 브랜드와 게시글 카드의 접근 가능한 이름에서 표시 문구 일부가 빠진 사례를 확인했다. 링크의 표시 텍스트가 이름에 포함되도록 ARIA 속성을 조정했다.

## 결함을 주입한 검사

| 조건 | 검사 결과 |
| --- | --- |
| 정상 빌드, Chromium·WebKit 320px/1440px | 24개 통과 |
| Chromium 320px에서 홈 버튼 폭 24px 및 overflow hidden 주입 | 잘림 assertion 실패 |
| Chromium 320px에서 키보드 초점 outline 제거 | 포커스 assertion 실패 |

합성 변경은 테스트에 열린 페이지의 CSS에 주입한다. 두 사례 모두 종료 코드 1로 예상한 assertion을 검출했다. 정상 실행에서는 화면 조합별 캡처 24장을 확인했고 axe 자동 검사에서 위반 0건이었다. 밝은 화면과 어두운 화면의 캡처는 사람의 눈으로 대조했다. 운영체제별 글꼴과 네이티브 컨트롤 표현 차이 때문에 픽셀 비교용 기준 이미지는 도입하지 않았다.

## 실행과 CI 연결

`npm ci` 후 `npx playwright install chromium webkit`, `npm run build`, `npm test`, `npm run test:browser` 순서로 실행한다. 결과는 Playwright HTML 리포트에서 확인한다.

Linux CI에서는 브라우저 설치 시 `--with-deps`를 사용하고 정적 산출물 검사 뒤 브라우저 검사를 추가할 수 있다. 자동 접근성 검사에 포함되지 않는 보조기기 이용 경험과 물리 기기 검증은 추가 평가가 필요하다.

[Playwright 접근성 검사](https://playwright.dev/docs/accessibility-testing) · [Playwright 시각 비교](https://playwright.dev/docs/test-snapshots) · [Safari 키보드 조작](https://support.apple.com/guide/safari/keyboard-shortcuts-and-gestures-cpsh003/mac)
