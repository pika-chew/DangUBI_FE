# 당보유 모바일 웹

React, TypeScript, Vite로 만든 당보유 PWA입니다. Node.js 24와 pnpm 9.13.2를 사용합니다.

```sh
nvm install
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm lint`는 ESLint를 실행하고 `pnpm build`는 TypeScript 검사와 프로덕션 빌드를 실행합니다.

PWA는 `pnpm build` 후 `pnpm preview`로 확인합니다. 서비스 워커는 프로덕션 빌드에서 등록되며, 브라우저에서 `localhost` 또는 HTTPS가 필요합니다. `public/icons/`에는 Figma 당보유 로고를 사용한 설치 아이콘이 있습니다.

Workbox가 취약점이 수정된 `glob`을 사용하도록 버전을 보정했습니다. Workbox에서 수정 버전을 직접 사용하면 보정을 제거합니다.

## 인증 연결

`.env.example`을 `.env.local`로 복사하고 배포 환경의 공개 설정을 채웁니다.

| 변수 | 값 |
| --- | --- |
| `VITE_COGNITO_REGION` | Cognito 사용자 풀 리전 |
| `VITE_COGNITO_CLIENT_ID` | Infra 출력 `customer_app_client_id` |
| `VITE_COGNITO_USER_POOL_ID` | Infra 출력 `customer_user_pool_id` |
| `VITE_TERMS_URL`, `VITE_PRIVACY_URL` | 서비스 이용약관과 개인정보 수집·이용 동의 문서 주소 |

Cognito의 공개 앱 클라이언트에 `ALLOW_USER_SRP_AUTH`와 토큰 폐기를 활성화합니다. 정적 호스팅에서는 `/login`, `/signup`, `/reset-password`를 비롯한 앱 경로를 `index.html`로 연결합니다.

- 앱의 사용자명·비밀번호 폼은 `amazon-cognito-identity-js`의 `USER_SRP_AUTH`로 로그인합니다. 기존 관리형 로그인 사용자는 전환 후 한 번 다시 로그인해야 합니다.
- 액세스 토큰은 메모리에 두고 `GetUser`로 사용자명과 이메일을 조회합니다. 브라우저에 저장된 갱신 토큰으로 세션을 복원하고, 만료 전에 `GetTokensFromRefreshToken`으로 갱신합니다.
- 로그아웃은 브라우저 세션과 고객 API 캐시를 지우고 `RevokeToken`으로 해당 갱신 토큰을 폐기합니다. 갱신 토큰이 만료되거나 폐기된 경우에는 다시 로그인해야 합니다.
- 회원가입은 필수 동의, 사용자명·이메일·비밀번호 입력, 이메일 코드 확인 순서입니다. `ConfirmSignUp` 성공 후 가입 완료를 표시합니다. 약관 동의 UI의 서버 저장은 별도 계약이 필요합니다.
- 비밀번호 찾기는 가입 사용자명으로 시작합니다. `ConfirmForgotPassword`는 이메일 코드와 새 비밀번호를 함께 검증합니다. 잘못되거나 만료된 코드로 변경을 요청하면 코드 입력 단계로 돌아갑니다.

## 차량·점수 API 연결

로컬 `.env.local`에서 `VITE_CUSTOMER_API_URL=/customer-api`와 `CUSTOMER_API_PROXY_TARGET`을 설정합니다. 프록시 대상은 Infra 출력 `customer_query_api_url`입니다. 변경 뒤 Vite를 다시 시작합니다.

배포 시 `/customer-api`를 같은 출처의 프록시로 제공하거나, 백엔드 CORS를 구성하고 `VITE_CUSTOMER_API_URL`에 API 주소를 지정합니다. 직접 연결이라면 `Authorization`과 `Idempotency-Key` 헤더를 허용해야 합니다.

- 직접 로그인한 고객의 API 요청은 `aws.cognito.signin.user.admin` 스코프가 있는 Cognito 액세스 토큰을 Bearer 토큰으로 보냅니다. 서울 개발 환경에서는 Infra `b977d6f`가 적용되어야 이 스코프로 조회와 차량 등록이 허용됩니다. Infra 변경은 기존 OAuth 스코프도 함께 허용합니다.
- `POST /me/vehicles`에 문자열 `vehicleModel`, `plateNumber`를 보내면 접수 응답인 `202`와 `requestId`를 반환합니다. 같은 본문의 전송을 재시도할 때는 같은 `Idempotency-Key`를 사용합니다. 연결이 반영된 차량은 `GET /me/vehicles`에서 조회하며, 화면에는 차종, 차량번호, 등록 일시를 표시합니다.
- 등록 요청이 접수되면 접수 안내를 표시합니다. 연결이 반영됐는지는 내 차량 목록을 새로고침해 확인할 수 있습니다. Sync의 기본 등록 상한은 3대이며 대표 차량 저장은 API 계약에 없습니다.
- 내 차량에서 누락된 차종·차량번호만 `PATCH /me/vehicles/{publicId}`로 추가합니다. 등록 대수 제한과 무관하며, 저장한 값은 다시 수정할 수 없습니다. 성공 응답은 본문 없는 `204`입니다. 보완한 정보는 DynamoDB에만 저장되어 PostgreSQL 기반 재구축 시 유실될 수 있습니다.
- 홈과 운전분석의 점수 게이지는 `GET /me/vehicles/{publicId}/score`의 최신 점수를 표시합니다. 추이는 `/score-reports`, 이벤트는 `/events`를 조회하며 `nextToken`으로 나머지 결과를 가져옵니다.
- 기간은 한국 시간 기준 최근 7일, 이번 달, 이번 달을 포함한 3개월·6개월입니다. 추이의 점은 각각 일·주·월 단위의 마지막 산출 점수입니다. 중간에 점수가 없는 구간은 앞뒤 점수를 선으로 연결합니다.
- 가속·감속·회전·과속 횟수는 선택 기간의 이벤트를 유형별로 집계합니다. 변화량과 인사이트는 직전 같은 길이의 기간과 비교합니다. 최근 이벤트는 목록 응답의 발생 시각, 지속 시간, 과속 구간 거리를 표시합니다.
