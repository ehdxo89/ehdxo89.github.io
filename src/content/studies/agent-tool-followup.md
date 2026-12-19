---
title: "새 작업트리에서 Codex 도구를 복원하고 PXPad 데모를 게시하기"
description: "프로젝트 스킬을 선택해 복원하고, 실제 게시 작업을 인계한 뒤, PXPad 마우스 설정을 10초 영상으로 설명했다."
date: 2026-12-19
tags: ["Codex", "개발 환경", "PXPad"]
draft: false
---

[첫 실험](/studies/agent-tool-field-notes/)에서 설치한 스킬과 MCP 설정은 Git에서 제외했다. 그래서 새 작업트리를 만들면 같은 저장소를 열어도 도구가 보이지 않았다. 이번에는 복원부터 실제 게시까지 세 단계로 확인했다.

## 5. 필요한 스킬만 복원하기

복원 스크립트에 `handoff`만 지정한 뒤 설계 스킬과 Context7 설정이 생기지 않았는지 살폈다. 이어서 `grill-with-docs`를 지정하자 이 스킬이 참조하는 `grilling`과 `domain-modeling`도 함께 설치됐다. 같은 명령을 다시 실행해도 파일이 유지됐다. 기존 설정과 충돌하는 경우에는 스킬을 쓰기 전에 중단했다. [고정한 스킬 원본](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643)

새 Codex 프로세스의 목록에서 네 스킬이 모두 활성화된 것을 확인했다. Context7은 프로젝트에 공식 HTTPS 주소를 등록했다. 원격 서버 버전은 서비스 운영자가 관리한다. 새 세션에서 API 키 없이 Astro 문서 ID를 찾고 콘텐츠 컬렉션의 `glob()` 로더 사용법을 조회했다. [Context7](https://github.com/upstash/context7)

## 6. 인계 문서로 게시 작업 이어받기

이 글과 영상 게시 작업을 `handoff`에 맡겨 인계 문서를 만들었다. 다른 로컬 Codex 세션에서 문서를 읽고 저장소 주소, [작업 시작 커밋](https://github.com/ehdxo89/ehdxo89.github.io/commit/20c0479fcbd43f43959d756ce8777664d52629e3), 캡처 파일의 해시를 로컬 Git과 원본 파일에 대조했다. 빌드와 공개 산출물 감사, 모바일 재생, Pages 배포 SHA와 공개 URL 확인까지 후속 작업으로 전달됐다.

작업을 재개할 때 임시 폴더의 초안과 영상이 사라져 있었다. 인계 당시 기록에 남은 원본 캡처 경로와 해시 덕분에 같은 화면을 찾아 영상과 자막을 다시 만들 수 있었다.

## 7. 마우스 이동 설정을 10초로 설명하기

[PXPad 설정 데모 재생](/studies/pxpad/#pxpad-mouse-move-demo)

실제 Windows ARM64 캡처에서 마우스 탭의 두 번째 항목을 찾고, ‘사용’과 ‘이동 버튼’을 차례로 확대했다. 촬영 당시 옵션은 꺼져 있었다. 버튼을 누르고 놓았을 때의 동작은 자막으로 설명했다.

Intel Mac에서 HyperFrames 0.10.10을 워커 하나로 실행했다. 공개본 렌더는 8.9초, 명령 전체는 11.02초가 걸렸다. H.264 MP4는 720×960, 24fps, 240프레임으로 정확히 10초이며 크기는 131,631바이트다. [HyperFrames](https://github.com/heygen-com/hyperframes)

Mac Chrome의 360px 터치 에뮬레이션과 1440px 데스크톱에서 재생을 시작하고 일시정지한 뒤 4초로 이동해 끝까지 재생했다. 좁은 화면에서는 기본 여백이 영상 폭을 248px까지 줄여 좌우 여백을 제거했다. 휴대폰 실기기와 모바일 Safari는 확인하지 못했다.
