// Example code — shared contract, TypeScript side (Zod)
import { z } from "zod";

export const SummariseJobPayload = z
  .object({
    jobId: z.string().uuid(),
    tenantId: z.string().min(1),
    documentId: z.string().min(1),
    language: z.enum(["en", "ar"]),
  })
  .strict(); // reject unknown keys instead of silently ignoring them

export const SummaryResult = z
  .object({
    summary: z.string().min(1).max(4000),
    keyPoints: z.array(z.string().min(1)).min(1).max(10),
    detectedLanguage: z.enum(["en", "ar"]),
  })
  .strict();

export type SummariseJobPayload = z.infer<typeof SummariseJobPayload>;
export type SummaryResult = z.infer<typeof SummaryResult>;
