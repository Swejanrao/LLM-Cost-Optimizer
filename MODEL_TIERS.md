# Model tiers

Rules as coded in src/lib/cost-engine.ts:
- Ranks: flagship 3, mid-tier 2, smallest 1.
- "Must stay frontier" needs rank 3. "Good enough" needs rank 2. "Cheapest" needs rank 1, or rank 2 for code and agentic tasks.
- Judgment call: Mistral, DeepSeek and Groq flagships count as rank 2.
- Assumed easy-request share for routing: chat 60%, extraction 80%, summarisation 60%, code 30%, RAG 50%, agentic 40%.

## Sources (to complete)
Add a benchmark or provider documentation link for every model placement, per task type.
