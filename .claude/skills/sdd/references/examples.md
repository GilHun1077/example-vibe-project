# 완성된 spec.md 예시

`spec.md`를 어느 정도 깊이로 채워야 하는지 감이 안 잡힐 때 참고. 두 예시 모두 *작은 작업*이라 spec이 짧다 — 더 큰 작업이면 인수 기준과 엣지 케이스가 더 늘어난다.

---

## 예시 1: 에러 응답에 trackingId 포함 (작은 백엔드 작업)

```markdown
# Spec: 에러 응답에 trackingId(UUID) 포함

작성: 2026-05-27 · 관련 이슈: IDEAS.md #5

## 1. 목표 (Goal)

API 에러 응답에 UUID 형태의 `trackingId`를 함께 내려, 동일한 ID가 서버 로그에도 남아 사용자/지원팀이 grep으로 추적 가능하게 한다.

## 2. 비목표 (Non-goals)

- 성공 응답에는 trackingId를 추가하지 않는다 (이번 범위 밖).
- 외부 로그 수집기(Datadog 등) 연동은 하지 않는다.

## 3. 사용자 시나리오 (User stories)

- "지원팀으로서, 사용자가 보낸 에러 화면 스크린샷의 trackingId만으로 서버 로그를 찾을 수 있어야 한다."

## 4. 인수 기준 (Acceptance criteria)

- [ ] 4.1 잘못된 slug로 GET `/api/concepts/[slug]` 호출 시 응답이 `{ error, trackingId }` 형태이며 trackingId가 UUID v4 형식이다.
- [ ] 4.2 같은 요청의 서버 로그에 동일한 trackingId가 기록된다 (grep으로 매칭 가능).
- [ ] 4.3 정상 응답(200)에는 trackingId가 포함되지 않는다.

## 5. 엣지 케이스 (Edge cases)

- AppError가 아닌 예외가 잡혔을 때도 trackingId가 붙어야 함.
- UUID 생성기가 어떤 이유로 실패해도 응답 자체는 정상 반환 (fallback으로 빈 문자열 허용).

## 6. 영향 받는 파일·API

- `app/api/concepts/[slug]/route.ts` — catch 블록에서 trackingId 생성·응답·로깅
- `lib/errors.ts` — `AppError`에 trackingId 필드 추가 (선택, 또는 라우트에서만 처리)
- `lib/logger.ts` — 기존 logger 사용 (변경 없음)

## 7. 테스트 계획 (Test plan)

- 단위: `tests/concepts-route.test.ts`에 케이스 추가 — invalid slug → 응답에 trackingId 있고 UUID 형식.
- 통합/E2E: 해당 없음.
- 수동 확인: `curl http://localhost:3000/api/concepts/nope` → 응답 JSON과 터미널 로그에 같은 ID가 보이는지.

## 8. 구현 단계 (Implementation steps)

- [ ] `lib/errors.ts`의 `AppError`에 optional `trackingId: string` 추가 (또는 라우트에서만 처리)
- [ ] `app/api/concepts/[slug]/route.ts` catch 블록에서 `crypto.randomUUID()`로 trackingId 생성
- [ ] 응답 body에 trackingId 포함, `logger.info({ trackingId, error })`로 로깅
- [ ] 테스트 추가 — invalid slug 호출의 응답 JSON에서 trackingId 필드 검증
- [ ] 수동 확인 — curl + 콘솔에서 ID 매칭 확인

## 9. 검증 로그 (Verification log)

| #   | 인수 기준                    | 결과 | 증거                                                                                                       |
| --- | ---------------------------- | ---- | ---------------------------------------------------------------------------------------------------------- |
| 4.1 | 응답에 UUID v4 trackingId    | ✅   | `curl localhost:3000/api/concepts/nope` 응답: `{"error":"...","trackingId":"e5f3a..."}` (UUID 정규식 통과) |
| 4.2 | 서버 로그에 동일 ID          | ✅   | dev 서버 콘솔: `{"level":"info","trackingId":"e5f3a...",...}`                                              |
| 4.3 | 200 응답에는 trackingId 없음 | ✅   | `curl localhost:3000/api/concepts/agent-loop` 응답에 trackingId 키 없음                                    |
```

---

## 예시 2: 다크/라이트 토글 (작은 프론트엔드 작업)

```markdown
# Spec: /memory-hierarchy 다크/라이트 테마 토글

작성: 2026-05-27 · 관련 이슈: IDEAS.md #2

## 1. 목표 (Goal)

현재 다크 전용인 `/memory-hierarchy` 페이지에 라이트 모드를 추가하고, 사용자가 토글하면 선택이 새로고침 후에도 유지되도록 한다.

## 2. 비목표 (Non-goals)

- 시스템 테마(`prefers-color-scheme`) 자동 감지는 하지 않는다.
- 다른 페이지(`/agent-loop` 등)는 이번 범위 밖.

## 3. 사용자 시나리오 (User stories)

- "낮에 브라우저로 보는 학습자로서 눈에 편한 라이트 모드를 선택하고, 다음 방문 시에도 그 선택이 유지되었으면 한다."

## 4. 인수 기준 (Acceptance criteria)

- [ ] 4.1 페이지 우측 상단에 토글 버튼이 보이고, 클릭 시 즉시 배경/텍스트 색이 바뀐다.
- [ ] 4.2 토글 후 새로고침해도 마지막 선택이 유지된다 (localStorage 확인).
- [ ] 4.3 키보드 포커스로도 토글이 가능하다 (Tab + Enter/Space).

## 5. 엣지 케이스 (Edge cases)

- localStorage가 비어 있을 때 → 기본은 다크.
- localStorage에 깨진 값이 있을 때 → 기본 다크로 폴백.
- 토글 컴포넌트의 SSR/CSR 미스매치 방지.

## 6. 영향 받는 파일·API

- 신규 `components/ThemeToggle.tsx` — 토글 버튼 + localStorage 동기화.
- `app/layout.tsx` — CSS 변수 root 정의.
- `app/memory-hierarchy/page.tsx` — ThemeToggle 배치.
- (선택) `app/globals.css` — 라이트 변수 추가.

## 7. 테스트 계획 (Test plan)

- 단위: 해당 없음 — UI 인터랙션 위주.
- 통합/E2E: 해당 없음 (E2E 인프라 없음).
- 수동 확인: 브라우저에서 토글 → 새로고침 → 라이트 유지 확인, Tab 포커스 → Enter로 토글 확인.

## 8. 구현 단계 (Implementation steps)

- [ ] `globals.css`에 `:root[data-theme="light"]`용 CSS 변수 추가
- [ ] `ThemeToggle.tsx` 작성 — useEffect로 mount 시 localStorage 읽고 `<html>`의 data-theme 설정
- [ ] `memory-hierarchy/page.tsx` 우측 상단에 배치
- [ ] 수동 확인 시나리오 3개 (인수 기준 4.1~4.3)

## 9. 검증 로그 (Verification log)

| #   | 인수 기준            | 결과 | 증거                                                                                    |
| --- | -------------------- | ---- | --------------------------------------------------------------------------------------- |
| 4.1 | 토글 클릭 시 색 변화 | ✅   | 브라우저에서 클릭 → bg-#fff/fg-#000 즉시 적용                                           |
| 4.2 | 새로고침 후 유지     | ✅   | 라이트 선택 후 새로고침 → 여전히 라이트, DevTools Application 탭에서 `theme=light` 확인 |
| 4.3 | 키보드 접근          | ✅   | Tab으로 포커스 → Enter 누르면 토글, focus ring 보임                                     |
```
