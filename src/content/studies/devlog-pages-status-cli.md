---
title: "PR이 병합된 뒤, 어떤 커밋이 Pages에 배포됐을까"
description: "DEVLOG의 병합 SHA, GitHub Pages 배포 기록, 공개 HTTP 응답을 읽기 전용 CLI로 확인한 기록."
date: 2026-12-02
tags: [GitHub Pages, GitHub Actions, Python]
draft: false
---

DEVLOG 글을 올린 뒤에는 PR 병합, Pages 배포, 공개 URL 응답을 각각 확인한다. 기존 PR 검사 절차는 검사 실행의 SHA를 PR 커밋과 대조한다. 같은 방법을 게시 확인에도 적용해, PR 번호와 선택 사항인 글 URL을 받는 읽기 전용 CLI를 만들었다.

## 병합 SHA에서 배포를 찾기

먼저 GitHub CLI로 PR 상태와 검토 판정, 병합 커밋을 읽는다. 대상이 `main`인 병합 PR의 SHA로 `github-pages` 환경의 배포를 조회하고 최신 상태를 표시한다. 배포가 생성되기 전에도 빌드는 대기하거나 실패할 수 있다. 이때는 같은 SHA의 `deploy.yml` 워크플로 실행을 조회한다. 워크플로가 성공해도 대응하는 배포 레코드가 없으면 배포 기록 없음으로 표시한다. [GitHub Deployments REST](https://docs.github.com/en/rest/deployments/deployments) · [GitHub Actions REST](https://docs.github.com/en/rest/actions/workflow-runs)

공개 URL에는 별도로 GET을 보낸다. URL을 생략하면 홈의 HTTP 응답을 표시한다. HTTP 200은 그 주소에서 응답을 받았다는 증거다. 응답 본문이 어느 커밋에서 만들어졌는지는 별도의 배포 식별자가 필요하므로 CLI에서는 공개 내용 SHA를 미확인으로 표시한다.

## 실제 PR 두 건에서 본 차이

2026년 12월 2일 두 PR 모두 병합 상태였고, GitHub의 검토 판정 필드는 비어 있었다.

| PR | 병합 SHA | 해당 SHA의 Pages 배포 | 글 응답 |
| --- | --- | --- | --- |
| [#4](https://github.com/ehdxo89/ehdxo89.github.io/pull/4) | `0125caa` | [성공](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/46827651192) | [HTTP 200](/studies/devlog-agent-rules-and-verification/) |
| [#3](https://github.com/ehdxo89/ehdxo89.github.io/pull/3) | `ba76c02` | [비활성](https://github.com/ehdxo89/ehdxo89.github.io/actions/runs/46827569455) | [HTTP 200](/studies/devlog-pagefind-korean-search/) |

#3의 글은 열렸지만, 그 응답만으로 #3의 배포가 현재 활성 상태인지 알 수 없다. 없는 PR과 없는 글 주소를 같이 조회했을 때는 PR 조회 오류와 HTTP 404가 각각 표시됐다. 대기·실패·배포 기록 없음, 다른 SHA의 배포가 섞인 경우, 조회 오류 중에도 URL이 응답하는 경우는 모의 API 응답으로 따로 검증했다.
