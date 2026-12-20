# SOSH’SS implementation review

This records the current redesign and database work, not a claim that the full marketplace is ready to launch. The founder is working alone without a paid design or infrastructure subscription.

## Product story and visual direction

The central interaction is a shared board: brands and agencies publish requirements, and creators/managers/agencies share work. Client credit is plain text so a manager can show authorized work for a company that does not use SOSH’SS. Credit does not establish an endorsement or verified business relationship.

About explains these three perspectives and includes the new 13-second motion-design intro with its white flash, native controls and no autoplay. The “What you can use today” section is removed. A custom vector S/apostrophe mark is used in navigation and the favicon. The visible spelling is SOSH’SS throughout the new experience. The original film remains on disk; About now serves the new branded film.

Midnight blue backgrounds, warm white type, peach actions and blue/aqua gradients now carry through all role pages. Inter handles controls and body copy; Fraunces is limited to editorial emphasis. A small interactive CSS-perspective network diagram expresses collaboration without loading a 3D engine. Reduced motion and reduced transparency are supported. Long forms and working lists retain necessary scrolling; lists use pagination.

### Library comparison and decision

| Option reviewed | Useful here | Decision |
| --- | --- | --- |
| [Base UI](https://base-ui.com/react/overview/quick-start) | Unstyled accessible primitives; keyboard/focus behavior | Installed 1.9.0; used for role tabs and shared selects, styled to the product |
| [shadcn/ui](https://ui.shadcn.com/docs) | Owned component source and composable application controls | Suitable, but a second full component layer would duplicate the existing controls |
| [Aceternity](https://ui.aceternity.com/components/3d-card-effect) | Selected dimensional effects | Reference for depth, not a wholesale template; custom CSS diagram meets this use case |
| [React Bits](https://reactbits.dev/) | Optional animation/interaction inspiration | Avoid continuous decorative effects on dense workspaces; not installed |
| [Base44](https://base44.com/) | Hosted app-building platform | Not a drop-in React UI library; not needed for this Next.js repository |

This was a focused comparison, not an exhaustive review of every React library. No paid assets, WebGL engine or third-party visual subscription were added.

## Current architecture

The latest visual revision lifts the login map and its Brands node, replaces the diagram on every role dashboard with linked creative cards, and gives desktop settings three equal-sized cards. On narrower screens the cards stack. The new intro is `public/media/soshss-intro-v2.mp4` (13 seconds, 1280×720, H.264), with its own poster, native playback controls and a single white flash. It is silent and does not autoplay. Re-render with `python scripts/render-intro.py`; Pillow, NumPy, FFmpeg and the Windows Segoe UI fonts are required. The runtime website has no new dependency for the film.

Visual revision checks: production build passed; the 46 HTTP checks plus About/confirmation guards passed with the replacement film URL. FFmpeg decoded the entire film without errors. Browser playback reported 13 seconds, readyState 4 and no media error. At 1191px, all three settings cards measured 293×476px with the same top edge. The checked 870px and 390px layouts had no horizontal overflow. Physical-device and full accessibility testing remain outstanding.

```text
Next.js App Router
  public About / login / signup / recovery
  authenticated role workspaces + member board
  browser-only fictional demos
        |
  authenticated route handlers (publishable key + user session)
        |
  Supabase Auth + Postgres RLS + private photo storage
        |
  server-only Gemini adapter + transactional shared usage meter
```

The monorepo remains a pnpm workspace with one deployed web application. Shared frontend validation lives in `apps/web/src/lib`; components use those same schemas before submitting. Server validation and RLS still enforce access even if a client bypasses the form. More packages or services are unnecessary for the current one-person build.

### Tables and boundaries

| Current entity | Why it exists | Access / integrity |
| --- | --- | --- |
| `auth.users` | Identity and verified email | Supabase-managed |
| `user_profiles` | Explicit profile information by owner/role | Owner-only RLS, optimistic revision, signup trigger; role metadata does not authorize organization access |
| `workspace_drafts` | Private projects, notes, shortlist and preferences | One JSON record per owner/role; revision conflict protection and local recovery |
| `community_posts` | Requirements and work shared with members | Owner/profile foreign key; member reads for published posts; owner-only drafts, archives and writes |
| `private.ai_usage` | Global/user usage reservations | Transactional RPC and bounded concurrency; failure prevents provider calls |
| `profile-photos` | Explicit user photo upload | Private owner/role paths, decoded/re-encoded 512px WebP, metadata stripped |

Community fields include type, status, author display name, client credit, title, description, country/market, category, platforms, budget/currency, deadline, deliverables, usage terms and HTTPS work URL. Publishing requirements and size bounds are validated. Revision checks reject stale edits. Pagination returns 12 posts with a lookahead; indexes support published-feed and owner queries. A database-enforced 200-post account limit bounds insertion but does not replace abuse rate limiting.

The follow-up policy migration wraps identity lookup in scalar subqueries so the database can reuse it rather than repeat it per row. Existing owner and anonymous-user restrictions remain intact. The prior migration filenames were reconciled against the remote history without resetting data.

### Information collected

Signup asks for name, role, country and specialty/industry; brand/manager signup also asks for company/trading name, with agency/independent choice for managers. The database trigger initializes the canonical profile from validated-length metadata. Profile editing supports optional bio, timezone, website, services, languages, industries, collaboration preferences, social links, contact details and photo.

Private contact fields are not exposed through board posts or automatically selected AI context. Social links are user-provided links, not verified OAuth connections or live analytics. Country and platforms are descriptive fields; country-specific platform/legal rules are not automatically enforced. Collect only information needed for an explicit feature, with purpose and retention defined.

### Next relational entities, when their workflows are built

| Workflow | Required records and authorization |
| --- | --- |
| Agency/brand teams | Organizations, memberships and invitations; membership role scoped to one organization |
| Responses to briefs | Applications/proposals linked to a post, applicant and recipient organization; private to participants |
| Shared delivery | Projects, project_members, deliverables, immutable revisions, reviews/approvals; explicit member access |
| Delivered chat | Conversations, conversation_members, messages and attachments; participant RLS, blocking and reporting |
| Public portfolios | Opt-in published profile/case-study projection; do not make private profiles readable |
| Trust and safety | Reports, moderation decisions, account blocks, audit events and appeal handling |
| Social integrations | OAuth connections and scopes, encrypted server-only tokens, refresh/revoke jobs, platform-specific metrics |
| Payments/contracts | Provider-backed accounts, agreements, ledger/webhook events, refunds/disputes; separate implementation and review |

These are design boundaries, not empty tables created prematurely. The current JSON workspaces must not become shared records by relaxing owner RLS.

## Authentication findings and fixes

- Both loopback origins now have exact callback, confirmation and recovery redirects. The Site URL is `http://127.0.0.1:3000`; switching origins changes browser storage and can break PKCE continuation.
- Signup is split into role details and credentials. Errors map to readable messages; failed verification redirects show an error and a resend option. The hash-confirmation route supports future compatible email templates. The default code callback remains available.
- Server minimum password length is 10, matching the form. Email confirmation stays enabled. No paid protection or account upgrade was enabled.
- The user has no domain or email provider. [Supabase’s built-in SMTP service](https://supabase.com/docs/guides/auth/auth-smtp) is intended for restricted testing. Callback repairs do not solve outbound email delivery. Before onboarding arbitrary users, configure a sender/custom SMTP, a deployed HTTPS origin and appropriate templates; then test signup/confirmation/resend/recovery end to end.
- [Leaked-password protection](https://supabase.com/docs/guides/auth/password-security) is a paid-plan feature and remains disabled. A minimum length is not a substitute for a breach check.

## Verification and limits

- 32 automated tests and an optimized build passed, including TypeScript.
- 46 route/auth/origin/video checks passed, plus community API guards, invalid verification redirects and About content assertions.
- 26 account API checks previously passed for creator, brand and manager, restoring changed fictional fields.
- Community API integration verified save, publish, another member’s read, private-draft isolation, foreign/stale write rejection and archive. Test publications remain archived, not visible on the member feed.
- Rollback-only database tests passed after the policy optimization: canonical signup metadata, ownership, publication visibility, private profiles, revisions and anonymous denial.
- The final Supabase advisor run returned no performance warnings. Its sole warning was disabled leaked-password protection, noted above; no paid plan was enabled.
- Browser checks included About role tabs/video, desktop and 390px layouts, two-step signup, and signed-in manager post editing/save/reload. The checked mobile post dialog had equal client/scroll widths (344px), with no horizontal overflow.
- A native-dialog regression was fixed in the shared select: its popup now portals into the containing dialog. Keyboard selection of Technology was asserted against the form value, then the unsaved test form was closed.

The replacement film is an original silent motion graphic rendered locally with Pillow and FFmpeg; no paid video service was used. Real email delivery, physical-device coverage, full accessibility auditing, adversarial testing, sustained load and production deployment have not been verified. The application still needs moderation/report/block, account/upload/post rate limits, retention/deletion, legal pages, monitoring and deployment review before public launch. Existing inbox entries remain private notes, and no real messages, payments or external social actions are sent.
