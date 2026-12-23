# Architecture

```mermaid
flowchart LR
  U[Visitor] --> I[/api/intake/]
  I --> L[(Postgres limits)]
  I --> G[Groq model]
  G --> V[Zod validation] --> R[Review and edit]
  R --> E[Cost engine in code] --> P[Results]
  P --> S[/api/reports/] --> D[(reports)]
  P --> C[/api/leads/] --> M[(leads) and Resend]
  D --> O[Public page and OG image]
```

## Data flow
Text is validated, rate limited, sent to the model, checked against a schema and reviewed by the user. The browser keeps workloads in localStorage. Shared reports are recalculated on the server.

## Stack
Next.js with TypeScript for pages, API routes and OG images in one deploy. Supabase Postgres for storage and limits.

## Bounded cost and latency
3,000 character input, 1,500 output tokens, 15 second timeout, no retries, 5 calls per IP per hour, and a daily reservation cap of 400 cents. The manual form works without AI.

## At 10,000 reports a day
Paid model quota, a dedicated rate limiter, cleanup of old limit rows, caching of public pages and images, and an email queue.
