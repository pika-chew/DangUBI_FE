# DangUBI 프런트엔드 작업 기준

- 패키지는 pnpm으로 관리합니다. React, TypeScript, Vite를 사용합니다.
- `src/index.css`에 Tailwind 전역 설정과 Figma 토큰을 둡니다. 화면과 컴포넌트는 Tailwind와 shadcn/ui로 스타일링합니다.
- 재사용 UI는 `src/components/`에서 관리합니다. 페이지 TSX는 컴포넌트 조합 위주로 작성하며 홈 페이지 이름은 `MainPage`를 사용합니다.
- `@/` 절대 경로와 폴더별 `index.ts` 배럴을 사용합니다. `utils/`, `hooks/`, `types/`, `constants/`는 실제로 필요할 때 추가합니다.
- 서버 상태는 TanStack Query, HTTP 요청은 Axios를 사용합니다.
- 사용자명으로 로그인하고 이메일은 가입 인증과 비밀번호 재설정에 사용합니다. 이름과 휴대전화는 수집하지 않으며 비밀번호는 최소 6자입니다.
