---
title: "키보드와 마우스를 게임패드로: Windows ARM64에서 PXPad 만들기"
description: "Surface에서 가상 패드를 연결하며 만난 ARM64 드라이버 문제와 키보드·마우스 입력을 다듬어 온 과정을 정리했다."
date: 2026-11-03
tags: ["개인 프로젝트", "Windows ARM64", "입력 처리"]
draft: false
---

키보드와 마우스로 조작하고 싶은데, 대상 프로그램은 게임패드의 입력을 기대한다면 어떻게 연결할 수 있을까. PXPad는 이 문제를 Windows ARM64에서 풀기 위해 만든 개인 프로젝트다. PS Remote Play와 Xbox 클라우드를 대상으로, 키보드·마우스 입력을 각각 가상 DualSense와 Xbox 호환 패드 입력으로 바꾸는 것이 목표다. reWASD 설치나 구독에 의존하지 않는 앱으로 구성했다.

겉으로 보이는 기능은 키 매핑이지만, 구현은 버튼 이름을 바꾸는 데서 끝나지 않는다. Windows가 인식할 가상 장치를 연결해야 하고, 마우스의 움직임을 스틱의 기울기로 바꿔야 한다. 사용자가 다른 창으로 이동하거나 입력을 보내던 프로세스가 멈췄을 때, 마지막 입력이 계속 남지 않도록 처리하는 것도 필요하다.

개발은 Windows ARM64 기반 Surface에서 시작했다. 처음에는 공식 PS Remote Play에 가상 DualSense를 연결하는 데 집중했고, 이후 Xbox 호환 패드와 마우스 이동 옵션을 추가했다.

## Surface에서 먼저 막힌 곳은 드라이버였다

기존 입력 매핑 도구의 구성을 조사하면서 키보드와 마우스를 읽는 부분과 Windows에 가상 패드를 연결하는 부분을 나눠 보기 시작했다. 조사한 x64 드라이버는 Surface에서 그대로 사용할 수 없었다. ARM64에서 동작하는 USB/IP 드라이버를 준비하고, 공식 PS Remote Play가 사용할 가상 DualSense를 연결하는 경로부터 만들었다.

초기 버전에서는 드라이버가 실제로 실행 중인데도 PXPad가 설치되지 않았다고 판단했다. 앱이 예전 설치 경로와 버전 정보를 기준으로 확인하고 있었기 때문이다. 0.2.1에서는 실제 설치 경로를 찾아 배포 파일의 해시를 확인하도록 감지 방식을 수정했다. 당시 기록에서 확인한 범위는 드라이버 실행과 공식 PS Remote Play 앱 실행까지였다. 이 과정에서 드라이버 설치, 앱의 드라이버 감지, 게임 안에서의 조작을 각각 확인할 필요가 생겼다.

## 키 매핑과 가상 장치 사이에 필요한 것

키보드에서 W가 눌렸다는 사실을 알아내는 것과, 대상 앱이 게임패드의 왼쪽 스틱이 앞으로 기울었다고 인식하는 것은 서로 다른 단계다. PXPad에서는 입력을 수집하고 매핑하는 부분과 가상 컨트롤러를 제공하는 부분을 분리했다.

사용자 화면과 Windows 입력 처리는 C#/.NET 10 WPF가 맡는다. 여기서 키 상태와 마우스 이동을 모아 스틱·버튼·트리거의 공통 상태로 만든다. Go 백엔드는 이 상태를 받아 VIIPER 기반 가상 컨트롤러에 전달한다. USB/IP와 Windows 드라이버가 가상 장치를 연결하는 경로를 담당한다.

```text
키보드·마우스의 입력
        ↓
WPF 앱: 입력 수집과 매핑
        ↓
스틱·버튼·트리거 상태
        ↓
Go 백엔드: 컨트롤러별 출력 변환
        ↓
USB/IP로 연결한 가상 패드
```

여기서 USB/IP를 쓴다고 외부 서버가 필요한 것은 아니다. PXPad의 백엔드는 같은 PC의 루프백 주소에서 임의 포트를 열고, 앱은 백엔드가 준비됐다는 응답을 받은 뒤 그 주소로 장치를 연결한다. 준비 응답의 컨트롤러 종류와 주소도 확인한다. 단순히 프로세스가 실행됐다는 사실만으로 연결 성공을 표시하지 않도록 한 것이다.

이 구조에서 Windows ARM64 지원은 UI 프로그램 하나를 ARM64로 빌드하는 문제보다 범위가 넓다. 앱, Go 백엔드, 장치를 연결할 드라이버가 함께 동작해야 실제 입력 경로가 만들어진다.

## 마우스는 스틱과 같은 입력이 아니다

WASD를 왼쪽 스틱에 대응시키는 일부터 작은 차이가 생긴다. W와 D를 동시에 누르면 가로·세로 성분이 모두 최대가 된다. 두 값을 그대로 사용하면 대각선 벡터가 한 축만 입력할 때보다 길어진다. PXPad는 길이가 1을 넘는 방향 벡터를 정규화해 대각선에서도 스틱의 범위를 유지한다.

마우스는 더 까다롭다. 마우스가 보내는 것은 일정 시간 동안의 상대 이동량이다. 반면 스틱은 특정 방향으로 얼마나 기울어져 있는지를 나타낸다. 이동량을 그대로 스틱 값으로 쓰면, 입력을 모으는 시간 간격에 따라 같은 움직임도 다르게 해석될 수 있다.

그래서 Raw Input으로 받은 상대 이동량을 모은 뒤, 처리 간격으로 나누어 속도에 해당하는 값으로 환산하고 감도를 적용했다. 그다음 시간 간격을 반영하는 지수 평활화를 거쳐 값이 급격히 바뀌는 정도를 조절한다. 작은 움직임이 게임의 스틱 데드존 안에 묻히지 않도록 출력 크기를 보정하는 설정도 두었다.

여기에는 서로 맞물리는 조정이 있다. 평활화를 강하게 하면 값은 부드러워지지만 반응이 늦게 느껴질 수 있다. 데드존 보정을 크게 하면 작은 이동도 전달하기 쉬워지지만 시작 움직임이 거칠어질 수 있다. 감도만 높여서 모든 게임에 맞는 조작감을 얻기는 어렵기 때문에 각각을 조정할 수 있게 했다.

멈추는 쪽도 별도로 처리했다. 마우스의 새 이동이 일정 시간 들어오지 않으면 평활화 상태를 0으로 되돌린다. 현재 구현의 기준은 50ms다. 이전 움직임의 잔여 값이 계속 스틱 입력으로 남는 것을 줄이려는 처리다.

이렇게 변환해도 게임이 정한 스틱의 최대 회전 속도를 넘어설 수는 없다. PXPad의 마우스 조작은 게임패드 입력을 만드는 방식이며, PC 게임이 마우스를 직접 받아들이는 조작과 같은 결과를 보장하지 않는다.

## 입력을 보내는 만큼, 끊는 방법도 필요했다

입력 프로그램에서 특히 신경 쓸 상황은 키를 누르는 순간만이 아니다. 이동 키를 누른 채 다른 창으로 전환하거나, 입력을 전달하던 프로그램이 중간에 멈출 수도 있다. 이런 상태에서 마지막 패드 값이 유지되면 사용자는 더 이상 조작하지 않는데 캐릭터가 계속 움직일 수 있다.

PXPad는 가상 패드 연결과 입력 활성화를 분리했다. 패드가 연결되어 있어도 바로 키보드와 마우스를 전달하지 않는다. 대상 창에서 F8을 눌러 시작하고, 다시 F8을 누르면 해제한다. 창 포커스가 바뀌거나 입력 처리·UI 응답이 지연되는 경우에도 입력을 해제하도록 했다. 설정 변경 역시 기존 입력을 중지한 뒤 적용한다.

백엔드에도 별도의 중단 조건을 넣었다. 입력 프레임이 250ms 이상 오래됐다고 판단하면 패드 상태를 중립으로 돌린다. 감시는 별도 주기로 동작하므로 이 숫자가 모든 상황에서 정확히 250ms 안에 복구된다는 실시간 보장은 아니다. 핵심은 UI 쪽 해제 처리에만 의존하지 않고, 입력을 받는 쪽에서도 오래된 값을 폐기한다는 점이다.

처리가 잠시 밀렸을 때에는 오래된 입력을 모두 차례대로 재생하기보다 최신 상태를 남기도록 했다. 게임 조작에서는 지나간 입력을 늦게 따라가는 것보다 지금의 키와 스틱 상태를 전달하는 것이 중요하기 때문이다.

프로세스 종료도 같은 문제의 연장선이다. 부모 앱과 백엔드를 Windows Job Object로 묶고, 입력 파이프가 닫히면 백엔드가 종료되는 경로를 두었다. 가상 장치를 해제할 때에는 자신이 연결한 포트인지 확인한다. 앱이 닫힌 뒤 백엔드만 남거나, 정리 과정에서 다른 USB/IP 장치를 건드리지 않도록 소유 관계를 관리하는 방식이다.

## 두 컨트롤러를 같은 화면에서 다루기

PS Remote Play용 DualSense와 Xbox 클라우드용 XInput은 버튼의 이름만 다른 것이 아니다. 출력 상태의 축 범위와 방향, 버튼 표현도 맞춰야 한다. PXPad는 입력 매핑을 공통 상태로 만든 뒤 백엔드에서 각 장치의 상태로 바꾼다. Xbox 쪽에서는 스틱 축을 해당 범위로 확장하고 Y축 방향을 변환하며, 공통 버튼을 Xbox 버튼에 대응시킨다.

이렇게 하면 사용자의 키 설정과 마우스 처리를 모드마다 별도로 반복하지 않아도 된다. 대신 모드를 바꿀 때에는 기존 패드와 입력을 해제하고 새 패드를 연결해야 한다. 화면의 모드 이름만 바뀌고 이전 장치가 계속 동작하는 상태를 피하기 위한 흐름이다.

실제 사용을 위한 설정도 함께 다뤘다. 기본 키 배치를 바꾸더라도 사용자가 직접 정한 매핑은 보존하고, 이전 기본값을 그대로 쓰는 설정만 새 기본 배치로 갱신한다. 트레이 실행과 입력 상태 오버레이는 설정 창을 계속 열어 두지 않아도 연결과 입력 상태를 확인하기 위한 기능이다.

다만 Xbox 모드의 대상 판별에는 아직 경계가 있다. 브라우저로 실행할 때는 브라우저 프로세스를 기준으로 동작하고, 게임 탭과 다른 탭을 구분하지 않는다. 따라서 탭을 전환하기 전에 입력을 해제해야 한다. 창을 구분하는 것과 브라우저 안의 게임 화면을 구분하는 것은 별도의 문제로 남아 있다.

## 0.4.0에서 설정 창과 플레이 상태를 다듬기

턴제 RPG처럼 시점 조작이 필요 없는 게임에서는 마우스를 고정하는 것부터 불편했다. 마우스 입력을 끄면 커서 고정과 오른쪽 스틱 변환을 함께 멈추도록 했다. 패드 오른쪽의 네 버튼은 키보드에 비슷한 모양으로 놓았다. 왼쪽은 I, 위쪽은 O, 아래쪽은 K, 오른쪽은 L이다. 기본 창 크기에서도 전체 키 매핑을 스크롤 없이 볼 수 있게 배치를 조정했다.

설정 창을 닫거나 최소화하면 PXPad는 Windows 시스템 트레이에서 연결을 유지한다. 트레이에서 설정을 다시 열 수 있고, 앱을 완전히 종료할 때는 종료 메뉴를 쓴다. PS Remote Play 창 위에는 F8로 전환하는 입력 상태를 표시한다. 표시 여부와 위치는 설정에서 바꿀 수 있다.

Surface에서 설정 창을 숨겼다가 다시 열었을 때 같은 프로세스가 유지되는지, 명시적으로 종료했을 때 앱과 백엔드가 함께 끝나는지 확인했다. PS Remote Play에서 입력 대기 표시가 보이고 PXPad 설정 창으로 돌아오면 사라지는 동작도 확인했다.

## 0.5.0에서 마우스로 이동하기

초기 마우스 매핑은 시점을 돌리는 오른쪽 스틱에 쓰였다. 0.5.0에서는 지정한 마우스 버튼을 누른 채 움직이면 왼쪽 스틱으로 캐릭터를 이동시키는 옵션을 추가했다. 버튼을 놓으면 마우스로 더하던 이동이 끝난다. WASD는 함께 사용할 수 있고, 마우스 시점 조작은 별도로 켜고 끌 수 있다.

이동 옵션은 기본적으로 꺼져 있다. 켜면 기본 이동 버튼은 우클릭이며, 이동에 쓰는 동안 해당 클릭은 게임에 전달되지 않는다. Surface에서 이 버전을 빌드하고 설치해 앱 실행까지 확인했다.

<figure id="pxpad-mouse-move-demo" style="margin-inline:0">
  <video controls playsinline muted preload="metadata" width="720" height="960" style="display:block;width:100%;max-width:360px;height:auto" aria-label="마우스 이동 설정 10초 안내" src="/assets/pxpad/pxpad-mouse-move.mp4"></video>
  <figcaption>PXPad 0.5.5 화면에서 ‘사용’과 ‘이동 버튼’의 위치를 확대해 10초짜리 무음 영상에 담았다. <a href="/assets/pxpad/pxpad-mouse-move.mp4">MP4 열기</a></figcaption>
</figure>

## Xbox 앱과 전체 화면에서 입력 상태 유지하기

0.5.1에서는 브라우저뿐 아니라 Windows Xbox 앱의 클라우드 게임 창에서도 F8로 입력을 시작할 수 있게 했다. Xbox 앱과 브라우저를 여는 버튼을 따로 두고, 다른 앱으로 전환하면 입력을 해제한다. 지원 범위는 클라우드 게임 창까지다.

0.5.2에서는 Xbox 클라우드 게임을 전체 화면으로 바꾸면 자식 창 정보가 사라져 입력과 상태 표시가 함께 꺼지는 문제를 수정했다. 전체 화면에서는 Windows가 창에 부여하는 앱 식별자(AppUserModelID)로 Xbox 창을 알아본다. 입력 시작과 해제 시점도 로그에 남겨 전환 문제를 추적할 수 있게 했다.

0.5.3에서는 전체 화면 게임이 상태 표시를 가리면 표시 순서를 복구하도록 했다. 표시 위치도 게임 창의 모서리에서 게임이 열려 있는 모니터의 모서리로 옮겼다. 같은 모니터에서는 창 크기를 바꾸거나 전체 화면으로 전환해도 표시 위치가 유지된다.

## Windows ARM64에서 실행한 PXPad 화면

2026년 12월 2일 Windows ARM64에서 PXPad 0.5.5를 실행해 촬영했다. 설정 화면 하단에는 이전 버전인 0.5.0 표기가 남아 있다. 가상 패드를 연결하기 전의 앱 화면이며, 게임 플레이와 게임 위 상태 표시는 캡처에 포함되지 않았다.

<figure class="study-capture pxpad-capture">

[![PS Remote Play 플레이 화면과 DualSense 연결 메뉴](../../../public/assets/pxpad/screenshots/01-play-playstation-dark.png)](/assets/pxpad/screenshots/01-play-playstation-dark.png)

  <figcaption>PS Remote Play 플레이 화면과 DualSense 연결 메뉴</figcaption>
</figure>

<figure class="study-capture pxpad-capture">

[![Xbox 앱·클라우드 플레이 화면과 Xbox 컨트롤러 연결 메뉴](../../../public/assets/pxpad/screenshots/02-play-xbox-dark.png)](/assets/pxpad/screenshots/02-play-xbox-dark.png)

  <figcaption>Xbox 앱·클라우드 플레이 화면과 Xbox 컨트롤러 연결 메뉴</figcaption>
</figure>

<figure class="study-capture pxpad-capture">

[![PlayStation 모드에서 패드 버튼별 키를 지정하는 화면](../../../public/assets/pxpad/screenshots/11-mapping-playstation-dark.png)](/assets/pxpad/screenshots/11-mapping-playstation-dark.png)

  <figcaption>PlayStation 모드에서 패드 버튼별 키를 지정하는 화면</figcaption>
</figure>

<figure>
  <a href="/assets/pxpad/screenshots/03-mapping-xbox-dark.png"><img src="/assets/pxpad/screenshots/03-mapping-xbox-dark.png" alt="Xbox 모드에서 패드 버튼별 키를 지정하는 화면" width="1600" height="1113" style="display:block;width:100%;height:auto" loading="lazy" /></a>
  <figcaption>Xbox 모드에서 패드 버튼별 키를 지정하는 화면</figcaption>
</figure>

<figure>
  <a href="/assets/pxpad/screenshots/04-mouse-dark.png"><img src="/assets/pxpad/screenshots/04-mouse-dark.png" alt="마우스 이동, 감도, 데드존, 평활화 설정" width="1600" height="1113" style="display:block;width:100%;height:auto" loading="lazy" /></a>
  <figcaption>마우스 이동, 감도, 데드존, 평활화 설정</figcaption>
</figure>

<figure>
  <a href="/assets/pxpad/screenshots/06-settings-dark.png"><img src="/assets/pxpad/screenshots/06-settings-dark.png" alt="앱 테마, 백그라운드 실행, 입력 상태 표시 설정" width="1600" height="1113" style="display:block;width:100%;height:auto" loading="lazy" /></a>
  <figcaption>앱 테마, 백그라운드 실행, 입력 상태 표시 설정</figcaption>
</figure>

<figure>
  <a href="/assets/pxpad/screenshots/07-play-playstation-light.png"><img src="/assets/pxpad/screenshots/07-play-playstation-light.png" alt="밝은 테마의 PS Remote Play 플레이 화면" width="1600" height="1113" style="display:block;width:100%;height:auto" loading="lazy" /></a>
  <figcaption>밝은 테마의 PS Remote Play 플레이 화면</figcaption>
</figure>

## 두 패드의 형태를 한 아이콘에 담기

초기에는 파란 키캡과 십자 모양을 썼다. Xbox 모드를 더하면서 PS의 곡선과 Xbox의 X 획을 파랑·초록으로 연결하는 시안도 만들었다. 두 로고를 나란히 붙인 인상이 강해, 최종안에서는 컨트롤러의 실루엣을 사용했다.

<figure>
  <img src="/assets/pxpad/icon-concept.png" alt="파란 PlayStation 심볼과 초록 Xbox 심볼을 배치한 초기 시안" width="160" height="160" loading="lazy" />
  <figcaption>초기 시안. 두 플랫폼의 로고를 파랑과 초록으로 구분했다. 로고의 상표권은 각 권리자에게 있다.</figcaption>
</figure>

[Controllercons](https://controllercons.github.io/)의 DualSense 왼쪽 절반과 Xbox Series 컨트롤러 오른쪽 절반을 붙이고, 가운데 이음새와 잘린 버튼을 정리했다. 양쪽을 같은 회색으로 맞춰 하나의 컨트롤러처럼 보이게 했다.

<figure>
  <img src="/assets/pxpad/app-icon.png" alt="DualSense 왼쪽과 Xbox Series 컨트롤러 오른쪽을 합친 회색 PXPad 아이콘" width="160" height="160" loading="lazy" />
  <figcaption>PXPad에 적용한 최종 앱 아이콘. Controllercons 2.1 기반. © 2023 Kieran McClung. <a href="/assets/pxpad/Controllercons-OFL-1.1.txt">SIL Open Font License 1.1</a></figcaption>
</figure>

## 가상 패드가 연결된 다음에 확인할 것

검증도 입력 경로를 따라 나누었다. 매핑 로직에서는 키와 마우스가 어떤 패드 상태를 만드는지 확인한다. 백엔드 검사에서는 컨트롤러 보고서와 오래된 입력의 판정, 잘못된 입력을 받았을 때의 종료를 확인한다. 프로세스 통합 검사는 USB/IP 연결 절차와 장치 종류, 부모 파이프가 닫힌 뒤 리스너가 정리되는지까지 다룬다.

0.4.0을 확인한 Windows 개발 기록에는 XInput 버튼·방향키·트리거·스틱 입력, 중립 복귀와 가상 장치 해제 결과가 남아 있다. 0.5.0의 개발 채팅에는 빌드·설치·실행까지 기록되어 있고, 해당 변경의 자동 테스트와 실제 게임 내 이동 확인은 남아 있다. 0.5.1의 개발 문서에는 실행 중인 Xbox 창을 인식한 결과가 남아 있다. 0.5.2와 0.5.3은 커밋의 구현과 검사 코드를 확인했다. 이 글을 개정하면서 Windows 검사를 다시 실행하지 않았다.

Surface에서 개인용으로 쓰고 있지만, 당시 개발 기록의 검증 범위는 Windows 가상 장치와 앱 동작까지다. 공식 PS Remote Play와 Xbox 클라우드에서 게임별 조작감이나 호환성을 확인한 결과는 이 글에 포함하지 않았다. 터치 스와이프·자이로·진동 피드백도 지원 범위 밖이다.
