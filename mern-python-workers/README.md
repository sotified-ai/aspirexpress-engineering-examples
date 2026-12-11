# MERN & Python Hybrid Architecture

Code from the AspireXpress guide *MERN & Python Hybrid Architecture: When to Split Node APIs and Python AI Workers* by Farrukh Khan (publishing Dec 2026 on https://aspirexpress.com/blog).

- `enqueue.ts` — Node/Express endpoint: job record, BullMQ enqueue with idempotency, `202 Accepted`
- `contract.ts` — shared job contract, TypeScript side (Zod)
- `contract.py` — the same contract, Python side (Pydantic v2)
- `worker.py` — standalone Python worker consuming the BullMQ queue
