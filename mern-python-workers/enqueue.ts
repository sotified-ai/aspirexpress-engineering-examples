// Example code — Node/Express enqueue endpoint (simplified)
import { randomUUID } from "node:crypto";
import { Queue } from "bullmq";
import { z } from "zod";

const aiQueue = new Queue("ai-jobs", {
  connection: { host: process.env.REDIS_HOST, port: 6379 },
});

const CreateJobBody = z.object({
  documentId: z.string().min(1),
  language: z.enum(["en", "ar"]),
});

app.post("/ai-jobs", requireAuth, async (req, res) => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }
  const idempotencyKey = req.header("Idempotency-Key");
  if (!idempotencyKey) {
    return res.status(400).json({ error: "Idempotency-Key header required" });
  }

  const tenantId = req.user.tenantId; // from the verified session, never the body
  await assertTenantQuota(tenantId); // throws 429 when the tenant is over quota

  // Unique index on (tenantId, idempotencyKey) makes client retries safe.
  const existing = await Job.findOne({ tenantId, idempotencyKey });
  if (existing) {
    return res.status(202).json({ jobId: existing.id, status: existing.status });
  }

  const job = await Job.create({
    id: randomUUID(),
    tenantId,
    idempotencyKey,
    documentId: parsed.data.documentId,
    language: parsed.data.language,
    status: "queued",
  });

  await aiQueue.add(
    "summarise-document",
    {
      jobId: job.id,
      tenantId,
      documentId: job.documentId,
      language: job.language,
    },
    {
      jobId: job.id, // deduplicates repeated adds of the same job
      attempts: 3, // example value — tune per job type
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: true,
      removeOnFail: false, // keep failed jobs inspectable
    },
  );

  return res.status(202).json({ jobId: job.id, status: "queued" });
});
