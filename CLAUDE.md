# CLAUDE.md — example-vibe-project

> 이 문서는 매 Claude 세션 시작 시 자동으로 로드됩니다.
> 강의 **"실리콘밸리 엔지니어의 Claude Code" Part 1 Ch01·Ch03** 실습용 더미 프로젝트.
> 프로젝트 개요·강의 매핑은 `@README.md` 참고.

마지막 업데이트: 2026-05-27

---

## 1. 절대 규칙

- **테스트는 `tests/` 아래에만** — `app/`·`components/`·`lib/`에 co-locate 금지. `vitest.config.ts`가 jsdom·`@/*` 알리아스를 전제로 한 단일 디렉토리 구조.
- **새 의존성 추가는 사용자 확인 후** — IDEAS.md의 작업 단위는 "외부 의존성 0~1개"가 룰. `npm install <pkg>` 전에 먼저 묻기.

---

## 2. 명령어 치트시트

```bash
# 개발 / 빌드
npm run dev          # http://localhost:3000
npm run build
npm run start

# 테스트
npm test             # vitest 1회
npm run test:watch   # watch 모드

# 품질
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
npm run format       # prettier --write
```

> DB·마이그레이션·배포 명령은 없음 (정적 JSON + 인메모리).

---

## 3. 아키텍처 한눈에

```
app/
  page.tsx, layout.tsx, globals.css
  agent-loop/, memory-hierarchy/     # 시각화 페이지 2개
  api/concepts/, api/feedback/       # GET 라우트 + POST stub
components/                          # SVG 다이어그램 + 폼
lib/
  concepts.ts, errors.ts, logger.ts
  api/                               # fetch / axios 클라이언트 (의도된 공존)
  data/concepts.json                 # 정적 데이터
tests/                               # Vitest (현재 2개 파일)
```

**핵심 모듈 3개**:
- `lib/concepts.ts` — `concepts.json` 읽기 전용 래퍼. 상세 페이지·API 라우트가 모두 경유.
- `lib/errors.ts` — `AppError`. API 표준 에러 응답 형식.
- `lib/logger.ts` — 구조화 JSON 로거.

> **의도된 공존 패턴 (50% 룰 학습 자료)**: `lib/api/`에 fetch + axios 클라이언트가 둘 다, `app/api/concepts/`에 `logger.info` + raw `console.log`가 둘 다, 에러는 `AppError` + `throw new Error()`가 둘 다 살아 있다. Ch03 `.agent-rules.md` 적발 실습용이므로 **사용자 지시 없이 한쪽으로 통일·삭제하지 않는다.** 배경은 `@README.md`의 "의도적 약점 — 50% 룰 자료" 절 참조.

---

## 4. 컨벤션

### 네이밍
- 컴포넌트: PascalCase (`FeedbackForm.tsx`, `LoopDiagram.tsx`)
- 그 외 파일: kebab-case (`fetch-client.ts`)
- 테스트: `tests/<name>.test.ts`

### 임포트
- 알리아스 `@/*` → repo 루트 (`tsconfig.json` + `vitest.config.ts`에 동일 설정).
- 상대 경로(`../../lib/...`)보다 알리아스 우선.

### 테스트
- Vitest + `describe/it/expect`, 환경은 jsdom.
- 단위 테스트만 있고 통합 테스트·E2E는 현재 없음.

### 데이터
- 정적 콘텐츠는 `lib/data/*.json`. 런타임 DB·외부 스토어 없음.
- "저장"이 필요한 미완성 기능(피드백)은 인메모리 또는 로컬 JSON append로 충분.

---

## 5. 지금 진행 중 (TODO)

- [ ] **IDEAS.md #3 — `POST /api/feedback` 완성**
  - body 검증: `conceptSlug`(string, concepts에 존재), `rating`(1~5 정수), `comment`(string, 선택, ≤200자)
  - 저장: 인메모리 또는 `.feedback.json` append
  - 응답: 성공 `{ id, savedAt }`, 실패 시 `AppError` 일관 형식 (400)
  - 테스트: 성공 + 검증 실패 케이스 1개씩 추가
  - 진입점: `app/api/feedback/route.ts`, 신규 `lib/feedback-store.ts`
  - 상세는 `@IDEAS.md` #3.

> 전체 실습 작업 후보 7개는 `@IDEAS.md`. 작업 완료 후 이 항목은 즉시 제거.

---

## 6. 참고 자료

- 프로젝트 개요·강의 매핑·"의도적 약점" 설명: `@README.md`
- 실습 작업 7개 후보: `@IDEAS.md`
- 시각화 페이지 출처: <https://code.claude.com/docs/ko/overview>, <https://code.claude.com/docs/ko/memory>
