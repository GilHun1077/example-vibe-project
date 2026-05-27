import { describe, it, expect } from "vitest";
import { POST } from "@/app/api/feedback/route";

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/feedback", () => {
  it("성공 시 id와 savedAt을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "agent-loop",
        rating: 5,
        comment: "유용했어요",
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(typeof json.id).toBe("string");
    expect(typeof json.savedAt).toBe("string");
    expect(json.id.length).toBeGreaterThan(0);
  });

  it("rating이 범위를 벗어나면 400을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "agent-loop",
        rating: 10,
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_input");
  });

  it("존재하지 않는 conceptSlug면 400을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "does-not-exist",
        rating: 3,
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_input");
  });

  it("comment가 200자를 초과하면 400을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "agent-loop",
        rating: 3,
        comment: "a".repeat(201),
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_input");
  });

  it("필수 필드(rating)가 누락되면 400을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "agent-loop",
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_input");
  });

  it("rating이 정수가 아니면 400을 반환한다", async () => {
    const res = await POST(
      makeRequest({
        conceptSlug: "agent-loop",
        rating: 3.5,
      }),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("invalid_input");
  });
});
