import { NextResponse } from "next/server";
import { z } from "zod";
import { findConcept } from "@/lib/concepts";
import { saveFeedback } from "@/lib/feedback-store";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";

const FeedbackSchema = z.object({
  conceptSlug: z
    .string()
    .refine((s) => !!findConcept(s), "unknown conceptSlug"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => {
      throw new AppError("invalid json", {
        status: 400,
        code: "invalid_body",
      });
    });

    const parsed = FeedbackSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "invalid input";
      throw new AppError(msg, { status: 400, code: "invalid_input" });
    }

    const result = saveFeedback(parsed.data);
    logger.info({
      module: "feedback",
      event: "saved",
      id: result.id,
      conceptSlug: parsed.data.conceptSlug,
    });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.code }, { status: err.status });
    }
    logger.error({
      module: "feedback",
      event: "unexpected",
      message: (err as Error).message,
    });
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
