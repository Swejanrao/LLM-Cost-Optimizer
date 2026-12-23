# Tests

Run all with `npm test`.

| File | Covers |
|---|---|
| tests/cost-engine.test.ts (6) | List-price baseline, no double counting, never costs more, no routing for frontier work, lower quality is never dearer, totals |
| tests/intake-schema.test.ts (3) | Accepts valid LLM output, rejects a share above 100, rejects negative requests |
