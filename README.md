# 당보유 모바일 웹

React, TypeScript, Vite로 만든 당보유 PWA입니다. Node.js 24와 pnpm 9.13.2를 사용합니다.

```sh
nvm install
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm lint`는 ESLint를 실행하고 `pnpm build`는 TypeScript 검사와 프로덕션 빌드를 실행합니다.

PWA는 `pnpm build` 후 `pnpm preview`로 확인합니다. 서비스 워커는 프로덕션 빌드에서 등록되며, 브라우저에서 `localhost` 또는 HTTPS가 필요합니다. `public/icons/`는 초기 설치 확인용 아이콘입니다. 디자인 적용 때 Figma의 최신 로고로 교체합니다.

Workbox가 취약점이 수정된 `glob`을 사용하도록 버전을 보정했습니다. Workbox에서 수정 버전을 직접 사용하면 보정을 제거합니다.

## 다음 화면 작업에 사용할 백엔드 계약

- 기존 웹 인증 설정은 Cognito Authorization Code + PKCE를 사용합니다. 점수 조회 스코프는 `customer-scores/read`이고, 차량 등록 라우트가 배포된 환경은 `customer-vehicles/register`도 사용합니다.
- `POST /me/vehicles`는 요청 본문 없이 `202`와 `requestId`를 반환합니다. 등록 상태는 `GET /me/vehicle-link-requests/{requestId}`, 차량 목록은 `GET /me/vehicles`에서 조회합니다. 차량 목록의 식별자와 연결 일시는 `publicId`와 `linkedAt`입니다.
- 최신 점수, 점수 이력, 운전 이벤트는 각각 `GET /me/vehicles/{publicId}/score`, `/score-reports`, `/events`로 조회합니다. 등록 상태의 Sync 발행, 최대 3대 정책, 대표 차량 설정 지원은 연동 전에 확인이 필요합니다.
