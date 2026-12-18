---
title: "PR 검사에서 Pages 공개 응답까지 커밋 SHA로 연결하기"
description: "DEVLOG의 필수 PR 검사, main 보호 규칙, Pages 산출물과 공개 응답의 해시 대조 및 안전한 복구 실험."
date: 2026-12-18
tags: [GitHub Actions, GitHub Pages, CI/CD]
draft: false
---

DEVLOG에 글을 게시하는 과정에서 PR 검사를 거치고, 통과한 변경이 Pages에서 그대로 제공되는지 확인하는 절차를 구성했다. 12월 3일에는 PR 검사 및 병합 보호를 적용했고, 18일에는 빌드 산출물과 공개 HTTP 응답을 대조했다.

## 1. PR에서 빌드와 공개 파일 검사

`pull_request` 이벤트의 워크플로는 Node 24에서 `npm ci`, Astro·Pagefind 빌드, 테스트, dist 감사를 실행한다. 권한은 저장소 읽기로 한정한다. 정상 검사는 성공했고, 합성 텍스트 파일을 공개 디렉터리에 추가한 경우에는 테스트 22개 통과 후 dist 감사에서 `unexpected-asset` 오류와 종료 코드 1을 확인했다. PR 브랜치에서 Pages 배포 워크플로 실행은 0건이었다.

- [정상 실행 기록](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/47052335084)
- [오류 실행 기록](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/47052410827)

## 2. main 보호와 병합 차단

main에 활성 ruleset을 만들었다. PR 필수, GitHub Actions의 지정된 검사 성공 및 최신 main 포함, 브랜치 삭제와 강제 push 차단을 설정했다. 개인 운영 저장소이므로 리뷰 인원 수는 0으로 설정했다. 우회 권한은 부여하지 않았다.

실패 재현 PR의 검사 대기 중과 실패 후 GitHub는 병합 상태를 `BLOCKED`로 반환했다. 합성 파일을 제거한 뒤 검사 성공과 `CLEAN` 상태를 확인했다. 최종 구현의 PR 검사도 통과해 병합했다.

- [보호 규칙](https://github.com/ehdxo89/ehdxo89.github.io/rules/28635879)
- [대기 및 실패 재현 실행](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/47052510214)
- [PR #7](https://github.com/ehdxo89/ehdxo89.github.io/pull/7)

## 3. 검사한 dist를 배포하고 대조하기

main 빌드는 `deployment.json`에 전체 커밋 SHA와 대표 공개 파일의 SHA-256을 기록한다. 테스트와 공개 산출물 감사를 수행한 같은 dist를 Pages 아티팩트로 업로드한다. 배포 작업은 그 아티팩트를 지정하고, 후속 verify 작업은 동일 아티팩트에서 매니페스트를 내려받아 공개 매니페스트 및 응답 해시와 비교한다.

[공식 Pages 워크플로 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 4. 실제 배포 검증

통합 커밋은 `4128c30bf3e31d89c2bdc459b124b01738959a5f`이며, [GitHub Actions 실행](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/50243538322)의 build, deploy, verify가 모두 성공했다. 내려받은 아티팩트 매니페스트와 공개 매니페스트가 일치했고 아래 각 응답의 SHA-256도 일치했다.

| 공개 응답 | 확인 결과 |
| --- | --- |
| 홈 | HTTP 200, 해시 일치 |
| 스터디 목록 | HTTP 200, 해시 일치 |
| RSS | HTTP 200, 해시 일치 |
| Pagefind JS | HTTP 200, 해시 일치 |
| Pagefind 인덱스 목록 | HTTP 200, 해시 일치 |

[기존 배포 조회 CLI](/studies/devlog-pages-status-cli/)는 배포 대기 중에도 홈 HTTP 200을 반환했고, 당시 새 매니페스트는 404였다. 이후 같은 SHA의 GitHub 배포 성공 및 공개 응답 일치를 확인했다. 매니페스트와 해시의 검증 범위는 위 다섯 응답이다.

## 5. 복구 실험

실제 배포 아티팩트를 내려받아 별도의 로컬 HTTP 서버에 복사했다. 다음 세 가지를 실행했다.

| 입력 | 검사 결과 |
| --- | --- |
| 다른 SHA 지정 | 종료 코드 1 |
| 홈 응답 변경(HTTP 200) | 해시 불일치, 종료 코드 1 |
| 원본 응답 복구 후 재시도 | 종료 코드 0 |

별도 임시 Git 저장소에서 합성 변경을 `git revert`하고 이전 정상 상태와 tree hash가 일치하는지 확인했다. 복구 커밋은 새 SHA를 갖는다. 이 실험은 로컬에서 진행했다.

운영 중에는 우선 최신 main과 실패한 실행의 SHA를 확인한다. 현재 SHA의 일시적인 실패는 실패 작업을 재시도할 수 있으며, 아티팩트가 만료됐다면 최신 main을 다시 빌드한다. 변경 내용에 문제가 있으면 최신 main에서 되돌리기 PR을 만들고, 필수 검사를 통과한 다음 새 SHA의 배포와 공개 응답을 확인한다.

[현재 배포 매니페스트](https://ehdxo89.github.io/deployment.json)
