---
title: "Intel Mac에서 에이전트 도구 여섯 가지 검증하기"
description: "Codex 프로젝트 스킬, Context7 문서 조회, SkillSpector 정적 검사, HyperFrames 렌더와 REA 자체 샘플 검증 기록."
date: 2026-12-03
tags: ["Codex", "AI 도구", "개발 환경"]
draft: false
---

에이전트 도구를 도입할 때는 설치 성공, 클라이언트에서의 발견, 샘플 실행을 각각 확인했다. Intel Mac에서 Codex CLI 0.169.0과 Node.js 24.22.2를 사용했다. Claude Code는 이 환경의 PATH와 기본 설치 위치에서 찾지 못해 검증 대상은 Codex와 로컬 CLI로 한정했다.

## 설계 질문과 인수인계

`grill-with-docs`와 `handoff`를 같은 upstream 커밋에서 가져와 프로젝트의 `.agents/skills`에 배치했다. `grill-with-docs`가 호출하는 `grilling`과 `domain-modeling`도 함께 배치했다. Codex의 스킬 목록에서 네 항목이 활성 상태로 나타났다.

가상 독서 목록을 입력으로 두 번 실행했다. 첫 실행에서는 제목을 필수로 두고 URL은 선택으로 둘지 묻는 설계 질문과 권장 답변을 받았다. 두 번째 실행에서는 구현된 제목 추가 기능과 다음 세션에서 확인할 빈 상태 시나리오가 임시 인계 문서에 기록됐다. 설계 검증은 첫 질문까지 진행했다. [Matt Pocock Skills 공식 소스](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643)

## 실제 문서 조회와 정적 검사

Context7은 공식 HTTPS MCP 주소를 프로젝트의 `.codex/config.toml`에 등록했다. 이를 통해 자동 설치기의 지침 파일 추가와 전역 설정 변경을 피했다. 새 Codex 실행에서 `resolve-library-id`와 `query-docs`로 Astro 문서를 조회했다. 응답에는 `getCollection()`에 선택적 필터를 전달하는 예가 포함됐다. 이 호출은 API 키 없이 성공했다. [Context7 공식 소스](https://github.com/upstash/context7) · [Astro 콘텐츠 API](https://docs.astro.build/en/reference/modules/astro-content/#getcollection)

SkillSpector 2.13.7은 Python 3.13 컨테이너에서 실행했다. 후보 두 스킬의 소스를 읽기 전용으로 마운트하고 각각 `scan --no-llm`을 실행했다. 두 검사 모두 종료 코드 0을 반환했다. 이 결과의 범위는 지정한 디렉터리의 정적 검사이며 의존 스킬과 실제 작업 동작의 검증은 별개다. [NVIDIA SkillSpector 공식 소스](https://github.com/NVIDIA/SkillSpector)

## 짧은 렌더와 읽기 전용 분석

HyperFrames 0.10.10의 빈 템플릿에 글자가 나타나는 애니메이션을 넣었다. 첫 시도는 FFmpeg와 FFprobe를 찾지 못해 중단됐다. Intel용 바이너리를 임시 실행 경로에 둔 뒤 1개 워커로 재실행했다. FFprobe에서 H.264, 640×360, 24fps, 48프레임, 2.000초를 확인했다. [HyperFrames 공식 소스](https://github.com/heygen-com/hyperframes)

REA 7.0.0은 임시 npm 환경에서 직접 작성한 JavaScript 샘플에 실행했다. 분석 결과에 JavaScript 파일 2개 파싱과 오류 0건이 기록됐고, 입력 파일 3개의 SHA-256은 실행 전후 동일했다. 이 확인은 Mac의 CLI와 해당 샘플에 한정된다. 기존 Windows 환경의 등록 상태와 네이티브 분석은 이번에 확인하지 못했다. [REA 공식 소스](https://github.com/morluto/rea)

이 실습에서 프로젝트에 계속 적용되는 변경은 Codex 스킬과 Context7 설정이다. 나머지 세 도구는 각 샘플에서 실행 가능성을 확인했다. 팀 전체 적용이나 반복 사용의 효율은 이번 실습에서 측정하지 않았다.
