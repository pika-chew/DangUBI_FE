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
| `VITE_COGNITO_DOMAIN` | Infra 출력 `customer_auth_url` |
| `VITE_COGNITO_SCOPES` | 기본 `openid customer-scores/read`. 차량 등록 라우트가 배포된 환경에서는 필요에 따라 `customer-vehicles/register`를 추가합니다. |
| `VITE_TERMS_URL`, `VITE_PRIVACY_URL` | 서비스 이용약관과 개인정보 수집·이용 동의 문서 주소 |

Cognito 앱 클라이언트에 `<앱 주소>/auth/callback`을 콜백으로, 앱의 루트 URL을 로그아웃 후 돌아갈 주소로 등록합니다. Infra의 개발 주소는 `http://localhost:5173/auth/callback`과 `http://localhost:5173/`입니다. 정적 호스팅에서는 `/login`, `/signup`, `/reset-password`, `/auth/callback`을 `index.html`로 연결합니다.

- 로그인은 Cognito 관리형 화면의 Authorization Code + PKCE를 사용합니다. 액세스 토큰은 메모리에, 새로고침에 필요한 리프레시 토큰은 브라우저 저장소에 둡니다. 앱이 열리면 세션을 복원하고 액세스 토큰 만료 전에 갱신합니다.
- 로그아웃 시 저장된 세션을 지우고 Cognito 갱신 토큰 폐기와 관리형 로그아웃을 요청합니다. 갱신 토큰이 만료되거나 Cognito에서 폐기된 경우에도 다시 로그인해야 합니다.
- 회원가입은 필수 동의, 사용자명·이메일·비밀번호 입력, 이메일 코드 확인 순서입니다. `ConfirmSignUp` 성공 후 가입 완료를 표시합니다. 약관 동의 UI의 서버 저장은 별도 계약이 필요합니다.
- 비밀번호 찾기는 가입 사용자명으로 시작합니다. `ConfirmForgotPassword`는 이메일 코드와 새 비밀번호를 함께 검증합니다. 잘못되거나 만료된 코드로 변경을 요청하면 코드 입력 단계로 돌아갑니다.

## 다음 화면 작업에 사용할 백엔드 계약

- 기존 웹 인증 설정은 Cognito Authorization Code + PKCE를 사용합니다. 점수 조회 스코프는 `customer-scores/read`이고, 차량 등록 라우트가 배포된 환경은 `customer-vehicles/register`도 사용합니다.
- `POST /me/vehicles`는 요청 본문 없이 `202`와 `requestId`를 반환합니다. 등록 상태는 `GET /me/vehicle-link-requests/{requestId}`, 차량 목록은 `GET /me/vehicles`에서 조회합니다. 차량 목록의 식별자와 연결 일시는 `publicId`와 `linkedAt`입니다.
- 최신 점수, 점수 이력, 운전 이벤트는 각각 `GET /me/vehicles/{publicId}/score`, `/score-reports`, `/events`로 조회합니다. 등록 상태의 Sync 발행, 최대 3대 정책, 대표 차량 설정 지원은 연동 전에 확인이 필요합니다.
