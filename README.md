# SOSH’SS web product

Next.js + TypeScript in a pnpm monorepo. SOSH’SS brings creators, brands, agencies and social media managers into one community. The implemented product includes private workspaces and a real member community board. The full marketplace roadmap is still in progress.

## Run locally

Use Node 24 and pnpm 10.15.0:

```powershell
pnpm install
pnpm dev
```

Open http://127.0.0.1:3000/about or /login. The server is local to this computer. Copy `apps/web/.env.example` when configuring another machine; keep all private keys and demo passwords in ignored `.env.local`.

```powershell
pnpm test
pnpm typecheck
pnpm build
# With the local server running:
node tests/http-smoke.mjs
```

## Current experience

- **About:** collaboration narrative, interactive role perspectives, custom SOSH’SS vector logo and new 13-second motion-design intro with its white flash. The requested “What you can use today” section is removed. Video is user-initiated.
- **Login/signup:** email/password sign-in, two-step role-specific signup, confirmation resend, recovery and password update. Signed-in visitors go to their dashboard. Intro autoplay on entry is not currently implemented.
- **Visual system:** midnight blue, peach, electric blue and aqua gradients; glass workspaces, Inter with selective Fraunces, keyboard-accessible Base UI controls and lightweight CSS perspective artwork. Shared styles cover all roles. No paid visual service or generated raster artwork is required.
- **Community board:** `/app/{creator,brand,manager}/board`. Brands and managers post requirements; all roles share work. Agencies can credit clients without requiring those clients to have accounts. Create, edit, publish to members, unpublish/archive, filter and paginate posts. Drafts/archives are owner-private. This does not yet include applications or delivered messages.
- **Workspaces:** dashboards, discovery, opportunities/campaigns, projects and project details, inbox drafts, portfolio, settings and manager clients. Existing directory/conversation examples are fictional and labeled. Project drafts and notes are private to their owner.
- **Profiles:** header/sidebar/photo controls open the account editor. Explicit profile fields, organization type and processed photo uploads persist to the signed-in account. Public portfolios are not implemented.

`/demo/{role}/…` provides browser-only fictional previews. `/app/{role}/…` requires an authenticated session. On the local development server, the login page also offers three real fictional demo accounts, with separate cloud profiles and workspaces. The demo shortcut is disabled in production and on non-loopback hosts. Do not put private client data in these shared test accounts.

## Database and authentication

Applied migrations live in `supabase/migrations/`, linked to project `usjsmmcuecrusremvhwi`. CLI authentication was used for this revision. No service-role key is used by application routes.

| Store | Purpose and access |
| --- | --- |
| `auth.users` | Supabase identity and email confirmation |
| `public.user_profiles` | Owner/role-specific private profile; validated signup metadata initializes the canonical record |
| `public.workspace_drafts` | Owner-private JSON workspace with optimistic revisions and local recovery |
| `public.community_posts` | Normalized requirements and work; members read published posts, owners alone edit or read their private posts |
| `private.ai_usage` | Transactional shared limits for Gemini requests |
| Private `profile-photos` bucket | Owner/role paths; authenticated retrieval; validated 512px WebP images |

RLS enforces ownership independently of the API. Post writes reject stale revisions; failed saves preserve the editor. Publication queries have feed/owner indexes, pagination and a 200-post limit per account. Profile photos accept JPEG/PNG/WebP up to 5 MB and 20 megapixels; decoding and re-encoding strip metadata. Optional contact fields remain private and are excluded from automatic Gemini context.

Role selection describes a personal workspace; it does not grant agency/company membership or administrative powers. Do not turn private JSON workspaces into shared projects by weakening their owner policies. The remaining relational design is documented in `docs/implementation-review.md`.

The remote Auth Site URL is `http://127.0.0.1:3000`. Exact localhost and 127.0.0.1 callback, confirmation and recovery URLs are allowlisted. Email confirmation remains enabled. The server and signup form require at least 10 password characters. The minimal remote configuration is in `artifacts/auth-config/supabase/config.toml`; review `config diff` before any future push, particularly from the full local development config.

**Email delivery is not ready for arbitrary new users.** No domain or email provider has been configured. Supabase’s built-in mail service restricts recipients and has testing limits. Configure an authenticated sender/custom SMTP and a deployed HTTPS callback origin, then verify signup, confirmation, resend and recovery with an address you control. Do not disable confirmation to hide the delivery problem. See [Supabase SMTP documentation](https://supabase.com/docs/guides/auth/auth-smtp).

Local recovery drafts remain after sign-out and are not encrypted by this app. Export and retention/deletion controls need further work before sensitive production use.

## Gemini assistant

Fourteen contextual tasks cover briefs, pitches, profile rewrites, summaries, sample matching, ideas, reply drafts, translation, scope reviews, client reports, next steps, search, updates and help. The server routes everyday drafting to `gemini-3.1-flash-lite` and review/agent tasks to `gemini-3.5-flash-lite`, configurable through environment variables. These configured models passed earlier live fixture checks; access and pricing depend on the Google account.

Calls require a signed-in non-anonymous user and explicit consent to send selected context. Browser-only demos use local rules/templates. The key stays server-side. Set `AI_ENABLED=false` to disable provider calls. The shared meter reserves at most 30 model steps per UTC day globally, 15 per user, with one concurrent request. Agents reserve three steps, even if they finish early; failed/cancelled calls remain counted. Output is capped at 2,200 tokens per step and requests time out after 45 seconds. There are no automatic retries, upgrades or background agents. These are usage bounds, not a guaranteed monetary cap; see [Google pricing](https://ai.google.dev/gemini-api/docs/pricing).

Agents read selected sources and propose changes. They cannot send messages, publish posts, pay, sign or change permissions. Applying a proposal requires review and unchanged source fields. History is opt-in and bounded. AI profile changes remain drafts until saved through the canonical account editor.

## Verification

This revision passed 32 automated tests and the production build, including TypeScript. HTTP checks covered 46 routes/authentication/origin/video cases plus community guards, invalid verification links and About content. Earlier account integration checks passed all 26 assertions across the three demo roles. Community integration tests verified draft isolation, member publication, stale/foreign write rejection and archival. Database tests rolled back all fixtures and passed again after the policy optimization.

Browser checks covered desktop/mobile About, role switching, film playback, signup steps and signed-in post editing/saving/reload. Screenshots are in `artifacts/editorial-*.png`. Full real-device accessibility, load testing and live email delivery have not been verified.

Manual checks (the live community test creates fictional posts and archives them; Gemini checks consume quota):

```powershell
node tests/accounts-live.mjs
node tests/community-live.mjs
node tests/gemini-live.mjs
npx --yes supabase@2.122.0 db query --linked --project-ref usjsmmcuecrusremvhwi --file tests/community-rls.sql
```

## Remaining product work

The app is not yet a production-ready collaborative marketplace. Organization invitations/permissions, live people discovery and public portfolios, applications, delivered chat, shared project approvals/versioning, contracts, payments, social integrations/analytics/publishing, moderation/report/block, legal pages and country-specific policy enforcement remain. Public launch also needs email delivery, abuse controls, monitoring, retention/deletion and production security/accessibility review. No paid subscription or production deployment was created.

`product-plan/` contains the target product research; `docs/implementation-review.md` explains this implementation and remaining database boundaries. Package name `@sosh/web` and the `sosh:` draft prefix are retained for compatibility.
