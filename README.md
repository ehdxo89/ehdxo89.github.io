# DEVLOG — 스터디와 웹 쇼케이스

공개 스터디 글, 프로젝트 소개, 브라우저 시연을 연결하는 개인 사이트입니다.

- 예정 운영 주소: https://ehdxo89.github.io/
- Astro 7.4.4, 정적 HTML 출력. Node 24 LTS 사용.
- 런타임 서버·DB·AI 호출은 없습니다.
- 첫 프로젝트의 Slack–Codex 체험은 브라우저 안에서 동작하는 모의 시연입니다. 실제 연동 브리지 소스나 실행 로그가 아닙니다.

## 작업과 통합

1. `git status --short --branch`와 관련 diff를 확인하고 `git fetch origin`을 실행합니다. 채팅별로 `git worktree add -b codex/<고유-주제> <격리-경로> origin/main`을 사용합니다.
2. 홈은 `src/pages/index.astro`, 공통 레이아웃은 `src/layouts/Layout.astro`, 글은 `src/content/studies/`에서 시작합니다. 글·첨부 경로는 작업별로 고유하게 정합니다. 홈·공통 레이아웃·스타일·컬렉션 스키마·배포 워크플로의 편집 담당은 채팅에서 먼저 정합니다.
3. 담당 채팅에 기준 SHA, 브랜치·작업트리와 편집 파일을 기록합니다. 검증 후에는 원격 SHA 또는 PR, 실행 명령·결과, 미검증 항목을 남깁니다. 동시 작업은 통합 담당과 합칠 순서를 맞추고 최신 통합본에 빌드와 검사를 실행합니다.

## 개발과 검증

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

## 글 작성

1. `src/content/studies/`에 Markdown 파일을 추가합니다.
2. 제목·설명·날짜·태그·draft를 작성합니다. `writing-template.md`는 공개 가능한 작성 예시입니다.
3. `draft: false`인 글만 목록·본문·RSS로 생성됩니다.
4. 글과 프로젝트를 연결하려면 `project: slack-codex`를 지정합니다.
5. 시리즈 글에는 같은 `series.title`과 글마다 고유한 양의 정수 `series.order`를 지정합니다. `related`에는 연결할 글의 컬렉션 ID를 순서대로 적습니다. 초안은 탐색에서 제외되고, 등록되지 않은 관련 글 ID나 공개 글의 중복 순번은 빌드 오류로 확인합니다.
6. 빌드와 검증 후 main 변경을 게시하면 GitHub Actions가 Pages로 배포합니다.

공개 저장소에는 초안 파일도 보입니다. 비공개 메모·비밀값은 이 저장소에 넣지 않습니다. Markdown에 삽입하는 HTML도 공개 코드로 취급하고 검토합니다.

## 구성

- `src/layouts/`: 공통 탐색과 메타데이터
- `src/content/studies/`: 글 원본
- `src/pages/studies/`: 목록·검색·본문
- `src/pages/projects/`: 프로젝트 목록·상세·웹 시연
- `public/assets/demo.js`: Slack–Codex 모의 흐름
- `tests/`: 배포 결과의 링크·초안 제외·공개 파일 경계 검사

## 배포

GitHub Pages 설정에서 Source를 GitHub Actions로 선택합니다. `.github/workflows/deploy.yml`이 빌드·검사를 통과한 정적 산출물만 게시합니다. 공개 기능이나 포스팅을 변경하면 최신 `origin/main`에 맞춰 검증한 뒤 같은 작업에서 `main`에 반영합니다. 대상 SHA의 실행을 찾아 `headSha`와 `build`·`deploy`·`verify` 결과를 확인합니다. PR에는 읽기 권한으로 빌드·테스트·dist 감사와 브라우저 회귀 검사가 실행되며 main 규칙은 최신 기준 브랜치에서 해당 검사를 통과하도록 요구합니다.

```sh
gh run list --repo ehdxo89/ehdxo89.github.io --workflow deploy.yml --branch main --commit "$DEPLOY_SHA"
gh run view "$DEPLOY_RUN_ID" --repo ehdxo89/ehdxo89.github.io --json headSha,status,conclusion,jobs,url
```

`DEPLOY_SHA`는 통합 커밋이고 `DEPLOY_RUN_ID`는 목록에서 찾은 실행 ID입니다. 공개 URL에서 변경 내용을 직접 확인한 뒤 SHA, 실행 링크와 결과, 확인한 URL을 담당 채팅에 남깁니다.

빌드에서 생성한 `deployment.json`에는 커밋 SHA와 홈, 스터디 목록, RSS, Pagefind JS·인덱스 목록의 SHA-256이 들어 있습니다. 같은 dist에서 검사를 실행한 뒤 Pages 아티팩트를 업로드합니다. 배포 후 verify 작업에서 아티팩트의 매니페스트와 공개 매니페스트, 다섯 응답의 해시를 비교합니다. 공개 응답 직접 확인은 다음 명령을 사용합니다.

```sh
node scripts/verify-deployment.mjs verify "$DEPLOY_SHA" https://ehdxo89.github.io/
```

서버가 필요한 기능은 추후 별도 HTTPS API로 연결합니다. 홈페이지 코드에 서버 비밀키를 넣지 않습니다.

Styles: `src/styles/base.css` and `src/styles/site.css` are the active CSS sources. Astro fingerprints the generated assets. Old public CSS paths remain for compatibility and are not linked by current pages. Desktop layout starts at 761 CSS pixels; touch input does not disable the compact header or scroll progress.

## 공개 산출물 검사

`npm test`는 빌드된 `dist`의 공개 경로·링크와 함께 비밀값 패턴, 로컬 경로, 초안 표식, 소스맵과 예상 밖의 자산을 검사합니다. 검사만 실행하려면 `npm run audit:dist`를 사용합니다. `public/`에 의도적으로 배포할 파일을 추가할 때는 `scripts/dist-audit.mjs`의 공개 경로 목록도 갱신합니다.

## 브라우저 회귀 검사

Node 24 환경에서 정적 빌드를 만든 뒤 Chromium과 WebKit을 실행합니다.

```sh
npm ci
npx playwright install chromium webkit
npm run build
npm run test:browser
```

320px·1440px에서 홈 버튼 잘림, 키보드 탐색, Pagefind 본문 검색과 주제 필터, JavaScript 비활성 글 읽기를 확인합니다. 홈·목록·본문의 밝은/어두운 화면은 axe와 가로 넘침 검사 후 HTML 리포트에 캡처로 남습니다. 운영체제와 브라우저별 글꼴 차이를 고려해 화면은 나란히 검토하고 테마 적용과 넘침은 자동으로 판정합니다. 캡처는 `npx playwright show-report`로 볼 수 있습니다.

검사가 실제 회귀를 잡는지 확인하려면 아래 명령을 각각 실행합니다. 스타일은 해당 Playwright 페이지에만 주입되며 두 명령은 검증 실패로 종료해야 합니다.

```sh
DEVLOG_BROWSER_MUTATION=clipped-action npm run test:browser -- --project=chromium-narrow -g 'home study action'
DEVLOG_BROWSER_MUTATION=hidden-focus npm run test:browser -- --project=chromium-narrow -g 'keyboard skips'
```

main 대상 PR은 기존 필수 검사인 `DEVLOG build, test and dist audit`에서 정적 검사를 마친 뒤 Chromium과 WebKit을 설치하고 같은 빌드에 `npm run test:browser`를 실행합니다. 브라우저 검사 실패 시 PR의 Checks에서 해당 Actions 실행을 열고 Summary → Artifacts에서 `playwright-report-<실행 시도 번호>`를 다운로드합니다. 보관 기간은 14일입니다.

압축을 푼 폴더에서 `npx playwright show-report playwright-report`로 HTML 리포트를 열 수 있습니다. 실패한 테스트의 추적 기록은 리포트의 Trace 또는 `test-results/` 아래의 `trace.zip`에서 확인합니다.

## Pages 재시도와 되돌리기

1. `gh run view "$DEPLOY_RUN_ID" --json headSha,status,conclusion,jobs,url` 및 `git ls-remote origin refs/heads/main`으로 대상 실행과 최신 main SHA를 확인합니다.
2. 일시적인 실패라면 동일 SHA가 여전히 main의 최신 커밋인지 확인하고 `gh run rerun "$DEPLOY_RUN_ID" --failed`로 재시도합니다. 아티팩트가 만료되거나 빌드 재실행이 필요하면 최신 main에 대해 `gh workflow run deploy.yml --ref main`을 사용합니다.
3. 콘텐츠나 코드 문제는 최신 main에서 별도 브랜치를 만들고 `git revert <문제-커밋>`으로 새 커밋을 생성합니다. 병합 커밋을 되돌릴 때는 부모와 실제 변경 범위를 먼저 확인합니다. PR의 필수 검사 통과 후 병합하고 새 배포 SHA로 검증합니다.
4. build·deploy·verify 결과와 공개 매니페스트 및 실제 응답 해시를 확인합니다. 앞선 실행의 SHA는 새 main 배포가 완료되면 현재 공개 내용과 달라질 수 있습니다.
