---
title: "Slack에서 원격 Codex로, MacBook·Surface·WSL 개발환경 전환기"
description: "Slack 브리지를 걷어낸 뒤 MacBook을 주 호스트로 운영하고, Surface 셀룰러 환경에서 채팅·화면·파일 접근을 나눠 검증한 기록."
date: 2026-12-02
tags: ["AI 네이티브", "개발 환경", "Codex", "Docker"]
draft: false
---

Surface가 Wi‑Fi에서 셀룰러로 바뀌어도 MacBook에서 하던 개발을 이어가고 싶었다. Mac에서 글을 쓰다가 Surface에서 작업한 Windows 프로젝트의 원본 기록을 열어볼 일도 있었다. 같은 기기 두 대를 쓰는 일인데, 채팅에 지시하기, 바탕화면 조작하기, 파일 읽기는 각각 다른 연결이 필요했다.

## 10월에는 Slack이 작업 창구였다

Slack DM에서 프로젝트를 관리하고, 채널과 작업 폴더를 연결하고, 스레드마다 Codex 작업을 이어갔다. Mac에서 상주하던 브리지가 요청을 받아 Codex로 전달했다. 휴대폰이나 Surface에서 메시지만으로 일을 맡길 수 있었다. 그 흐름을 운영하려면 봇과 브리지의 실행 상태, 채널과 세션의 연결도 챙겨야 했다. [초기 Slack–Codex 연동 구조](/studies/slack-codex-workflow/)

10월에는 같은 네트워크에서 Surface의 Codex 앱으로 Mac에 연결해 기존 채팅을 여는 것도 확인했다. 11월 16일에는 작업 접수와 후속 지시를 Codex 앱으로 옮기고, Mac과 Surface 양쪽에서 Slack 브리지의 자동 실행을 제거했다.

## MacBook은 실행하고 Surface는 조작한다

| 역할 | 운영 방식 |
| --- | --- |
| Codex 작업 | Surface에서 Mac의 프로젝트 채팅을 열고 지시한다. 파일 수정·Git·테스트는 해당 채팅의 호스트에서 실행된다. |
| 원격 화면 | Mac 앱의 화면과 입력이 필요하면 Surface에서 Jump Desktop으로 Mac에 접속한다. |
| Mac 전용 작업 | Unity Editor와 WebGL 빌드는 MacBook에서 실행한다. |
| Windows 전용 작업 | REA 같은 도구와 PXPad 개발 원본은 Surface에 둔다. |
| 공통 웹·CLI 환경 | Mac과 Surface WSL에 각각 저장소를 복제하고, 같은 Docker Compose 정의와 Git 커밋을 기준으로 실행한다. |

전환 당시 Mac과 Surface WSL에서 Node 24.22.3과 Python 3.11.2로 같은 테스트 5개가 각각 통과했다. Docker는 이 프로젝트의 실행 환경을 맞췄고, Git은 두 체크아웃의 코드 버전을 맞추는 데 썼다. 각 기기의 Codex 세션과 작업 폴더는 각 호스트에 남았다.

PXPad 개발기를 쓰면서 이 차이가 드러났다. Mac의 글쓰기 채팅을 Surface로 넘기려던 Hand off는 저장된 프로젝트를 매칭하지 못했다. 작업은 Mac에서 계속하고, Codex 원격 제어로 Surface의 일반 채팅 25개와 보관 채팅 1개를 조회했다. PXPad 개발 채팅의 최신 턴과 이전 턴까지 읽어 글에 필요한 근거를 찾았다. [PXPad 개발기](/studies/pxpad/)

## 셀룰러에서 필요한 연결을 따로 봤다

Surface에서 Mac 채팅을 조작해도 해당 채팅의 파일 읽기는 Mac에서 실행된다. Surface에만 있는 파일이 필요할 때는 Surface 쪽 채팅에서 확인하거나, Mac에서 Surface 파일에 닿는 별도 경로를 마련해야 했다.

후속 실험에서는 Mac과 Surface를 같은 Tailscale 네트워크에 연결했다. Mac에서 Surface의 Windows OpenSSH를 거쳐 Windows 폴더와 WSL 저장소를 읽었다. WSL까지 실제로 닿는지는 저장소의 README를 읽어 확인했다. 이 경로는 Mac에서 실행 중인 채팅이 Surface의 파일을 직접 참조할 때 시험한 것이다. Codex의 채팅 조작과 Jump Desktop의 화면 조작은 각각 별도 경로로 두었다. [Tailscale 연결 유형](https://tailscale.com/docs/reference/connection-types) · [Jump Desktop Connect 연결 방식](https://support.jumpdesktop.com/hc/en-us/articles/360042490351-Administrators-Guide-For-Jump-Desktop-Connect)

기록에서 네트워크가 명확한 파일 읽기 재시험은 **Surface가 Wi‑Fi에 연결된 상태**에서 했다. 앞선 파일 조회 때 셀룰러만 켜져 있었는지는 확인되지 않았다. 따라서 현재 확인된 범위는 Codex 원격 채팅 조회, 두 호스트의 Docker 검증, Wi‑Fi에서 Tailscale 경유 Windows·WSL 파일 읽기까지다. 셀룰러 단독 접속과 Wi‑Fi에서 셀룰러로 넘어가는 순간 세션이 유지되는지는 별도 검증으로 남겼다.
