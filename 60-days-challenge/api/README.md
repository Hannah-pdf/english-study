# Optional free AI feedback

The study page works without AI using reference answers and ChatGPT copy. For automated feedback, use a Gemini API project with **no billing linked** and a Cloudflare Workers Free account. Free limits and model eligibility depend on the account. Free Gemini input may be used for product improvement. Never publish API keys or access tokens.

1. Sign in to https://aistudio.google.com/apikey and create a key in a free project without billing. Do not post the key in chat or GitHub.
2. In Cloudflare dashboard, create a Worker on the Free plan, paste the code from `worker.js` as the module, then configure secrets `GEMINI_API_KEY` and `STUDY_TOKEN` (a unique random password of 32+ characters). Optionally set `GEMINI_MODEL` to an available free model and `ALLOWED_ORIGIN` to the actual study site's origin (default https://hannah-pdf.github.io). Deploy. The server has no OpenAI fallback.
3. Open the study page, expand free AI settings, enter the Worker HTTPS workers.dev origin and personal STUDY_TOKEN (not the Gemini key), apply settings and consent before submitting. The token is kept in memory only; re-enter after a reload. The endpoint is saved in the browser.
4. When the free project rejects a request or reaches quota, the UI reports it. Do not enable billing or upgrade the hosting plan if zero extra cost is required.

Deployment and end-to-end API tests require account access. This template has not been deployed or live-tested. Source: https://ai.google.dev/gemini-api/docs/pricing
