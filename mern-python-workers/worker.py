# Example code — standalone Python worker consuming the BullMQ queue (simplified)
import asyncio
import os

from bullmq import Worker
from pydantic import ValidationError

from contracts import SummariseJobPayload, SummaryResult
from store import log_usage, save_result, update_job_status
from summarise import summarise_with_llm  # returns (raw_text, usage_dict)

JOB_TIMEOUT_SECONDS = 120  # example value — set per job type from your own testing


async def process(job, token):
    payload = SummariseJobPayload.model_validate(job.data)
    await update_job_status(payload.job_id, "processing")
    try:
        raw_text, usage = await asyncio.wait_for(
            summarise_with_llm(payload), timeout=JOB_TIMEOUT_SECONDS
        )
    except (asyncio.TimeoutError, ConnectionError) as exc:
        # Transient: hand back to BullMQ for retry with backoff.
        # If attempts run out, the failed-job handler flips status to "failed".
        await update_job_status(payload.job_id, "queued", last_error=str(exc))
        raise

    try:
        result = SummaryResult.model_validate_json(raw_text)
    except ValidationError as exc:
        # Permanent: never persist unvalidated model output, do not retry.
        await update_job_status(payload.job_id, "failed", last_error=str(exc))
        return {"status": "failed"}

    await save_result(payload.job_id, result.model_dump(by_alias=True))
    await log_usage(
        tenant_id=payload.tenant_id,
        job_id=str(payload.job_id),
        model=usage.get("model"),
        input_tokens=usage.get("input_tokens"),
        output_tokens=usage.get("output_tokens"),
    )
    await update_job_status(payload.job_id, "done")
    return {"status": "done"}


async def main():
    worker = Worker(
        "ai-jobs",
        process,
        {
            "connection": os.environ["REDIS_URL"],
            "concurrency": 5,  # example value — tune against provider limits
        },
    )
    try:
        await asyncio.Event().wait()  # run until the process is stopped
    finally:
        await worker.close()


if __name__ == "__main__":
    asyncio.run(main())
