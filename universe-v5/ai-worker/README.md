# JL Universe V5: narration + portfolio Q&A

The website has two conversation modes:

1. **Portfolio guide (working by default):** answers questions using the real 23 published constellation records from `index.html`. Runs entirely in the visitor's browser. This is **not generative AI**.
2. **AI chat (optional):** natural follow-ups powered by a separate secure Cloudflare Worker and the OpenAI Responses API. Not deployed or connected by default.

## Connect live AI securely

From the `ai-worker` directory:

1. Install Wrangler locally or use `npx wrangler`.
2. Authenticate to Cloudflare with your own account.
3. Check the allowed origin `https://justineinacay.github.io` in `worker.js`.
4. Set the API key using `npx wrangler secret put OPENAI_API_KEY`. **Never commit API keys or `.dev.vars`.**
5. Review the rate-limit namespace ID in `wrangler.toml`, model, spending limits, and logging/privacy policy.
6. Deploy with `npx wrangler deploy`.
7. Set `window.JL_UNIVERSE_CHAT_ENDPOINT = 'https://YOUR-WORKER.workers.dev/chat'` in the adjacent `chat-config.js`.
8. Test valid queries, unsupported questions, rate limiting, CORS rejection, and mobile behavior.

Chat questions are sent to the configured AI provider only when this endpoint is enabled. The request disables response storage with `store:false`. Service-side processing and any operational logs still follow the chosen provider's policies. Do not suggest that the visitor is talking directly to Justine.

### Knowledge integrity

`knowledge.json` is a source snapshot generated from the 23 existing stars in `universe-v5/index.html`. When modifying portfolio facts, regenerate this snapshot before deploying the Worker. Missing details are not invented; unconfirmed products need explicit status labels.

The Worker uses a **shared request throttle**, not a hardened identity-based anti-abuse system. Review usage limits and protection before increasing traffic.

## Narration timing

Each `B[]` beat drives both the camera path and subtitles. Browser speech synthesis starts at the subtitle beat. The camera holds at the end of a beat while speech is still running, up to 5.5 seconds beyond the baseline schedule. If browser TTS fails to start, a 2-second watchdog releases the hold.

Therefore, the silent base film runs **45 seconds**. The voiced version can run longer to avoid clipping; exact length depends on the user's browser voice.

For film-grade voice, record 15 professionally narrated clips in your own voice and store their actual audio durations alongside the beat markers. A recorded, pre-timed master track is the most reliable way to achieve the reference-level timing on every device.

## Verification caveats

The code is committed separately from the live portfolio homepage. JavaScript and content checks do not establish live GPU smoothness or 3D browser compatibility. Inspect Chrome, Safari and iPhone before promoting this preview.
