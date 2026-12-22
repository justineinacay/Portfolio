# Orbit AI service
Cloudflare Worker: jl-universe-orbit-ai (existing account Workers environment). Deployed using worker.js with catalogue.js containing a snapshot of the public V17 catalogue; refresh this module and redeploy after catalogue edits. No API credentials appear in the repository or browser. Workers AI runs Llama 3.1 8B FP8 Fast and returns natural text with server-selected catalogue links.

Bindings: AI (Workers AI), BUDGET (SQLite Durable Object OrbitBudget, migration v1), VISITOR_LIMIT (rate limit 5 requests/minute per IP, namespace 171801). Global 60 AI generations/day UTC, max 340 output tokens each. Allowed browser origin: https://justineinacay.github.io. CORS is not authentication; quota guard prevents unlimited inference even if a caller spoofs the origin. The service retains only the quota counter, not chat history; the browser sends a short in-memory history to Workers AI. Provider processing policies apply. No plan upgrade was requested.

Endpoint: https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev/ask
