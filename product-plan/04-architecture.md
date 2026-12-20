# Architecture and engineering blueprint

## Gap review — 31 October 2026

**Workspace inspection:** only the ten planning Markdown files exist. There is no application, dependency manifest, database, deployment or test suite to exercise. The work below closes specification gaps; it is not a penetration test or a passing security report.

### Refined boundaries for the monorepo

Keep the proposed pnpm/Next.js modular monorepo. Add the following responsibilities to existing modules when implemented, without introducing separate services:

| Boundary | Server responsibility | Client representation |
|---|---|---|
| Identity and grants | Verify actor, membership, grant purpose, resource and expiry on every protected action | Current workspace and available actions; never a client-authoritative role |
| Eligibility | Evaluate reviewed jurisdiction/activity plus provider/app/account permissions | Specific available capability and safe reason |
| Agreement | Atomically accept current version; preserve amendment chain | Readable accepted snapshot and proposed changes |
| Content review | Bind comments/approval to immutable asset version | Explicit selected version and its status |
| Rights | Derive current use permissions from agreement and relevant amendments | Rights summary with source, dates and unknown states |
| Evidence | Separate uploaded/attested/provider-confirmed facts and publication consent | Evidence-specific badges and minimum public fields |
| Notifications and jobs | Reauthorize at execution and delivery; redact confidential payloads | Minimal reminder and a newly authorized deep link |
| Analytics/AI | Enforce collection/use/retention purpose before computation | Freshness, provenance and uncertainty; no inaccessible underlying data |

Add no generic rule language or remote policy execution engine initially. Reviewed configuration plus explicit tested domain functions is sufficient. A config edit must be attributable, validated, versioned and reversible. Unknown or expired approvals fail closed for the specific protected operation. Country selection alone is never an authorization input sufficient to allow a feature.

### Security acceptance pack

Fixtures required for actual execution: Buyer A/B in separate organizations, Creator C/D, Manager M authorized only for A, Reviewer R allowed to comment on one asset version, a revoked session/grant, two immutable offer versions, a synthetic private document and a public portfolio item. Use distinct sentinel strings to detect leakage. All outcomes below are **specified, not run**.

| Test | Action against the implemented system | Pass evidence required |
|---|---|---|
| SEC-01 tenant isolation | A requests B's project through read/update/search/export/notification routes | Denial without private fields or existence-sensitive detail; B's state unchanged |
| SEC-02 manager isolation | M switches client context and reuses A's IDs under B | Fresh authorization denies it; no cached A data rendered under B |
| SEC-03 revocation | Revoke M while a page, socket and queued export are active | No new protected data delivered; queued job rechecks grant; stale UI clears on detection |
| SEC-04 signer distinction | R or coordinate-only M submits the acceptance endpoint directly | No accepted agreement/audit acceptance event created |
| SEC-05 version race | Authorized actor sends concurrent accept requests for stale/current offers | Exactly one valid accepted version and consistent audit trail; stale attempt conflicts |
| SEC-06 replay | Retry a committed command with same idempotency key | Same authorized result, no duplicate agreement/event; different payload under same key rejected |
| SEC-07 cached data | A visits private route, logs out, B uses same browser and URL | No A data in rendered response, client cache or back-navigation recovery |
| SEC-08 indirect exposure | Inspect unauthorized HTML/JSON/metadata/export/AI inputs | Private sentinel absent, including hidden charts and structured metadata |
| SEC-09 asset access | Guess object keys, use expired link, request new link after revocation | Private origin inaccessible; renewal denied; existing URL validity bounded by documented TTL |
| SEC-10 input abuse | Submit script-rich profile/comment, oversized file and unauthorized fields | Inert/rejected content, bounded resource use, no role/status escalation |
| SEC-11 request origin | Submit protected browser action from hostile origin | Origin/CSRF/session policy blocks unintended authenticated mutation |
| SEC-12 provider data use | Valid read permission but missing derived-use approval | Metric/AI job denied; raw connection does not unlock prohibited computation |
| SEC-13 country spoofing | Change country/locale or submitted request fields | Actual reviewed context governs capability; no restricted operation unlocked |
| SEC-14 support/export | Request a complete account export containing counterparties' private notes | Export limited to lawful/authorized scope; no cross-party disclosure |
| SEC-15 audit integrity | Ordinary feature role edits accepted offer/audit record | Database/service permissions reject mutation; correction uses a new event |
| SEC-16 recovery | Restore synthetic backup with a later deletion/revocation log | Tombstones/revocations reapplied before service exposure; data and access verified |
| SEC-17 resource limits | Repeated rejected actions, duplicate jobs, upload/model retry storms | Bounded retries and quotas; no side-effect on a rejected command |
| SEC-18 financial integration, later | Replay signed sandbox events, reorder events, mismatch amount/currency | No duplicate credit, no paid status from an unrelated event, discrepancy queued for reconciliation |
| SEC-19 deadline routing | Submit synthetic complaint categories and a verified-order fixture; retry/duplicate receipt; advance the clock across timezone boundaries | Correct policy version, first receipt, due time and escalation preserved; duplicate delivery does not reset the legal clock; human action evidence recorded |
| SEC-20 logging/incident drill | Simulate a reportable incident and inspect log destinations, retention, access and clock synchronization | Applicable incident plan exercised with evidence; required logs preserved in the reviewed location; credentials and unnecessary content absent; retention exceptions do not silently defeat deletion |

**India operating constraints:** the [operator review](07-validation-and-sources.md#india-operator-review) changes deployment selection as well as policy text. Inventory application, database, auth, storage, CDN and worker logs; decide which retention/location requirements apply to each and whether a provider can satisfy them. Keep operational logs separate from private chat/media. Record lawful retention exceptions without retaining whole accounts indefinitely. Add complaint intake/escalation and content-provenance responsibilities to the existing modules, without introducing a separate service. SEC-19/20 are additional specifications, **not executed tests**.

Server authorization tests must exercise real handlers and database policies; testing only a mock permission helper is insufficient. Repeat critical isolation checks using both ordinary user credentials and backend pathways that may bypass database RLS. Test success paths as well as denial so security does not make legitimate work impossible.

### How to execute and report honestly

1. Implement one vertical flow with synthetic records and selected current dependencies.
2. Run domain/state tests, real database authorization tests, then multi-session browser tests.
3. Review the built client for secrets/private fixtures, dependencies and licenses; verify secure configuration on the actual deployment separately.
4. Run passive checks against the local/staging app first. Active testing needs a bounded scope and authorized environment. Do not scan competitors.
5. Store commit, environment, tool version, fixtures, commands, pass/fail/blocked counts, evidence and unresolved defects. A skipped test is not a pass.
6. Rerun affected tests after fixes. Block real-user release on exploitable access, money, session or private-data failures.

Use the existing [OWASP ASVS framework](https://asvs.owasp.org/) for coverage. No scanner can prove complete security. Real device accessibility/performance, provider callbacks, backup restore and live deployment settings require their respective environments; a local static demo cannot validate them.

## Research expansion v2

Updated 30 October 2026. **Monorepo is the confirmed repository direction.** This section supersedes earlier vague stack choices; it is an implementation blueprint, not an existing application or a claim that security checks have passed. Solo/zero-spend execution still starts locally.

### Architecture options and decision

| Option | Benefit | Cost/risk | Recommendation |
|---|---|---|---|
| Static React prototype | Cheap local iteration, can deploy as static assets | No trustworthy shared state/auth; demo only | First artifact while validating demand |
| Next.js modular application + PostgreSQL | Public profiles, server rendering and authenticated workflow in one codebase | Requires a compatible server deployment and explicit cache/security design | Target operational web application |
| Next.js + separate NestJS/Fastify API | Independent API lifecycle and external clients | More deployments, duplicated auth/config and cross-origin complexity | Extract only for measured need; not initial solo default |
| Django/Laravel/Rails modular app | Mature server-side domain and admin patterns | Another language/tooling path; React integration choices | Valid if founder experience strongly favors it |
| Microservices/event platform | Independent scaling and ownership | Operational cost, distributed consistency and incident burden | Not justified by current scale/team |

Use one database with domain tables and explicit grants, not per-country/per-role databases. Monorepo is a source organization choice; it does not require microservices or multiple running servers.

Data alternatives: Supabase reduces auth/realtime setup but imposes plan limits and policy responsibility; ordinary managed PostgreSQL offers portability with more services to assemble; Firebase can simplify realtime but relational commercial records and authorization still need careful modeling; SQLite is useful for local exploration, not a substitute for the planned hosted multi-party database without revisiting concurrency/deployment. Avoid selecting a database only from free MAU headline limits. Validate restore, storage, connections, egress, indexing and transaction needs.

### Proposed monorepo structure

```text
sosh/
  apps/
    web/                          # Next.js when the real app is built
      src/app/                    # routes/layouts, public and authenticated
      src/features/               # profiles, discovery, projects, inbox, etc.
      src/server/                 # server-only auth, authorization, DAL, commands
      src/integrations/           # server-only provider clients/adapters
    worker/                       # future: create only when hosted jobs need it
  packages/
    ui/                           # tokens and reused presentational components
    contracts/                    # public DTOs, validation schemas, error codes
    server/                       # future shared server logic after worker exists
  supabase/
    migrations/                   # versioned schema, constraints, grants, RLS
    tests/                        # authorization and transactional DB checks
    seed.sql                      # synthetic test/demo records only
  tests/e2e/                      # critical multi-role journeys
  docs/                           # architecture/decisions/runbooks when needed
  product-plan/                   # these ten planning documents
  pnpm-workspace.yaml
  package.json
  pnpm-lock.yaml
```

This tree is a proposed design; no repository/application has been scaffolded. For the local static demo, `apps/web` may initially be a Vite/React app; moving to Next.js is an explicit later choice, not a claim that a Vite build has server features. Create packages only when there is genuine reuse. `packages/ui` never imports database/auth secrets. `packages/contracts` contains transport-safe types rather than raw private database rows. Server modules cannot be imported by client components; future workers can reuse a server package without importing web routes.

Use pnpm workspaces and `workspace:` dependencies for internal packages; one lockfile and a pinned package-manager/runtime configuration. pnpm already supports monorepos. Turborepo can later orchestrate/cache tasks when multiple packages make it useful; it is not required to satisfy monorepo organization. Never cache secrets, private fixtures or sensitive build artifacts in shared remote caches. [pnpm workspaces](https://pnpm.io/workspaces), [Turborepo structure](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository), [shadcn monorepo](https://ui.shadcn.com/docs/monorepo).

### Frontend boundaries

Public profiles/opportunities can be server-rendered and cache a sanitized public representation. Authenticated project, finance and inbox data use explicit authorization and appropriate private/no-store caching; no cross-user response reuse. UI route hiding is not access control.

Keep filters/sort/cursor in URL state; form drafts in scoped form state; server records in server fetches or a deliberately selected query cache; transient dialogs/selection locally. Add a global state library only for a demonstrated cross-feature need. Invalidate private caches on workspace switch, logout and grant changes. Do not store bearer/provider tokens or sensitive drafts in persistent browser storage by default.

Split features by domain with co-located screens/components. Share a small component system instead of a universal page-renderer abstraction. Dynamic-load optional 3D and rich editors. Error boundaries isolate media, analytics and optional scenes; a broken external provider must not crash the project room. The source of truth for accepted terms is always server state, not optimistic UI.

### Backend request and transaction design

```mermaid
sequenceDiagram
  participant B as Browser
  participant API as Route / server action
  participant AUTH as Identity and scoped authorization
  participant CMD as Domain command
  participant DB as PostgreSQL
  participant JOB as Outbox consumer
  B->>API: Validated command + idempotency/version
  API->>AUTH: Verify identity, membership and resource grant
  AUTH-->>API: Authorized actor context
  API->>CMD: Typed input and actor
  CMD->>DB: Transaction: invariants, state, audit, outbox
  DB-->>CMD: Committed result
  CMD-->>B: Minimal authorized response
  JOB->>DB: Lease committed outbox event
  JOB->>JOB: Idempotent bounded external side effect
```

DAL reads return minimal authorized DTOs. Commands own state transitions and transactions; provider calls do not sit inside long database locks. Use parameterized queries, constraints, foreign keys, appropriate indexes and connection pooling. Lock/check the current offer/version for acceptance and return a conflict on a stale change. External operations use stable business idempotency keys and subsequent reconciliation.

Server actions are callable endpoints and must authenticate/authorize/validate each operation. Supabase server auth should use current verified-token guidance rather than trusting a raw cookie/session object; fresh database membership/resource checks handle revocation-sensitive actions. [Next.js data security](https://nextjs.org/docs/app/guides/data-security), [Supabase server client guidance](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).

### Security threat model and verification plan

Assets: private drafts, contacts/addresses, tokens, accepted agreements, identity/payment evidence, messages, reputation, creator media and audit history. Adversaries include unauthenticated bots, abusive legitimate users, compromised client/manager accounts, malicious files/providers, supply-chain attackers and accidental operator error. Controls below are requirements to implement, not certification.

| Threat / failure | Required control | Meaningful verification |
|---|---|---|
| Cross-tenant ID substitution | Deny-by-default resource grants plus RLS, no trust in submitted workspace IDs | Creator A cannot read/update/export creator B's bids/files via any endpoint |
| Agency confused deputy | Actor workspace and grant evaluated per request/job | Same person in two clients cannot copy/access one client's private data from the other |
| Stale role or revoked invite | Fresh authorization for sensitive operations, expiry and subscription revocation | Existing browser/socket loses new access after revocation |
| Account takeover | Provider-supported secure auth, verification, MFA for operators/finance, recovery process | Session revocation and recovery drill; no email-only override of high-risk payout changes |
| Session fixation/CSRF | Secure cookie settings, origin/CSRF checks appropriate to endpoint, logout invalidation | Cross-site form cannot sign an offer or change account settings |
| OAuth takeover | State/PKCE as applicable, exact callback allowlist, token encryption/rotation and narrow scopes | Wrong-state/replayed callback rejected; disconnect stops refresh |
| Client secret exposure | Server-only modules, DTO minimization, no service role in browser | Scan built artifacts and verify limited public API keys are paired with sound policies |
| Private cache leakage | Actor/tenant scope, private response rules and invalidation | Two users/workspaces requesting same route never receive each other's response |
| Stored/DOM XSS | Escape output, allowlist rich-text schema, sanitization and restrictive CSP | Malicious profile/chat/editor payload does not execute |
| SQL/filter injection | Parameterized queries and allowlisted sortable/filterable fields | Malicious filter cannot change query structure or bypass scope |
| Overposting/mass assignment | Command-specific schemas, server-owned IDs/status/roles | Submitted `is_admin`, price/status overrides rejected |
| SSRF through portfolio import | No arbitrary privileged fetch; host/redirect/IP validation and restricted egress | Private IP, cloud metadata and redirect-to-private targets rejected |
| Malware/polyglot/SVG upload | Actual type checks, quarantine, allowlist, scanning where needed; no executable rendering | Renamed executable/SVG script/oversized/decompression payload rejected or isolated |
| Signed asset URL misuse | Short-lived scoped access, nonpublic origins, explicit download permissions | Revoked user cannot request fresh token; expired token fails |
| Invite forwarding | Single-purpose resource grant, expiry/revocation, identity binding or step-up | Forwarded review link cannot sign or enumerate other resources |
| Message spam and harassment | Request consent, rate/size limits, block/report, abuse review | Blocked actor cannot reopen requests via trivial alternate workspace |
| Scraped identities and fake brands | Evidence-specific verification and report/appeal | Similar domain or changed handle never inherits a verified identity automatically |
| Review rings/retaliation | Completed-counterparty eligibility, anomalies, appeals, no purchased removal | Self-dealing and duplicate reviews cannot inflate public history silently |
| Offer/payment races | Atomic version transitions, stable idempotency keys and immutable history | Concurrent accepts/duplicate writes result in one authorized outcome |
| Forged/out-of-order webhook | Raw signature verification, deduplication, state validation and reconciliation | Duplicate/stale/mismatched-currency events cannot create money or regress states |
| Audit tampering | Append-only permissions and restricted audit access, independent retention when funded | Ordinary users/service features cannot edit accepted terms or erase case history |
| Excessive exports/CSV injection | Scope, redaction, rate limits, safe spreadsheet encoding | Cells beginning formula/control prefixes do not execute in target readers |
| Prompt injection/data exfiltration | Minimum scoped context, untrusted-content separation, no privileged AI tools | Malicious uploaded brief cannot retrieve another client or trigger payment |
| Dependency/registry compromise | Lockfile, license/dependency review, minimal packages, update process | Review installation scripts and changes; secret/dependency scan before release |
| CI/PR secret theft | Least-privilege tokens, trusted workflow triggers, no secrets for untrusted forks | Malicious PR cannot read production credentials or write releases |
| Denial of wallet/resource exhaustion | Server quotas, upload/request limits, bounded retries and spend kill switch | Repeated failures do not create unbounded jobs/model/video charges |
| Log/analytics leakage | Redact content/tokens, access-controlled logs, minimal events | Sensitive fields absent from normal telemetry/export |
| Backup loss/ransomware | Tested export/restore, protected copies and retention | Restore a representative dataset and verify access policies too |
| Deletion/recovery contradiction | Tombstones and deletion replay after restore; lawful holds scoped | Restoring a backup does not republish a deleted portfolio or re-enable revoked grants |
| Operator absence | Named owner is founder, bounded test group, pause controls and continuity instructions | Founder can stop new commitments without destroying existing records |

Use [OWASP ASVS](https://asvs.owasp.org/) as the verification framework, with a tailored risk-based checklist rather than an unsupported “ASVS-certified” claim. Supporting references: [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html), [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [CSV injection](https://owasp.github.io/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/07-Injection/21-CSV_Injection).

### Delivery, environments and operational readiness

Local development uses synthetic fixtures. Staging is separate from production, including OAuth apps, storage, email and payment test modes. Never clone real personal data into previews. A static Cloudflare Pages build does not run an arbitrary Next.js backend; server deployment requires an explicitly compatible runtime/adapter and current limits. A hosted free prototype must not be described as production-grade solely because its URL is public.

CI sequence: install pinned dependencies → type/lint → domain/policy tests → build → critical browser tests → security/dependency/license checks appropriate to changed components. Pin third-party actions to full commit SHAs and keep tokens minimally privileged. [GitHub Actions security](https://docs.github.com/en/actions/reference/security/secure-use).

Database migrations follow expand/backfill/contract patterns for live changes; destructive changes require reviewed backups and a recovery plan. Application rollback must remain compatible with the database version. Document idempotent event replay and dead-letter recovery. Use outbox visibility/attempt limits; even a queue with a delivery guarantee does not make external money effects exactly once.

Before real users: access tests, privacy/support/reporting, a recovery drill and honest operational limits. Before public launch: rate/abuse protection, terms/policies, jurisdiction review, error/uptime monitoring and on-call capacity. Before integrated payments: approved fund flow, webhook/reconciliation/refund tests, audit and incident procedures. Do not expose high-risk features simply to match a competitor checklist.

## Earlier engineering detail

Status: recommended architecture, not implemented or load-tested. Optimize for a small team and a secure complete workflow. Choose exact versions and vendor regions during implementation using current official documentation.

**Budget update:** the stack table below describes a future operational application. Current constraint is one founder and zero spend: use a local static prototype first; a free hosted frontend and free backend are conditional small-test options in [zero-budget plan](09-zero-budget-plan.md). Paid Render, Stream, workers, paid email and model APIs are deferred. The same domain model/global capability rules carry forward; do not deploy paid services to follow this blueprint.

## 1. Architecture decision

Use a modular application with one transactional PostgreSQL database, an asynchronous worker and managed authentication/realtime. Keep users, brands, managers, campaigns and collaborations in related tables. Separate production and staging environments; do not create a database per role or a project per customer.

```mermaid
flowchart TD
    U[Mobile and desktop web] --> APP[Next.js application / server API]
    U --> AUTH[Managed authentication]
    APP --> DB[(PostgreSQL / domain tables / access policies)]
    APP --> Q[Transactional outbox / durable queue]
    Q --> W[Background worker]
    DB --> RT[Authorized realtime delivery]
    RT --> U
    APP --> UP[Authorized direct-upload URL]
    UP --> MEDIA[Private object storage / video service]
    W --> MEDIA
    W --> MAIL[Transactional email]
    W --> AI[One chosen AI provider]
    W --> SOC[Approved social platform APIs]
    PAY[Approved payment provider] --> WH[Verified webhook endpoint]
    WH --> DB
    W --> PAY
```

Diagram arrows are logical; authentication, authorization and request validation apply to every boundary. Upload URLs are restricted and short-lived. Realtime transports notifications; PostgreSQL remains authoritative.

## 2. Recommended stack and alternatives

| Layer | Initial choice | Why / tradeoff |
|---|---|---|
| Web UI and API | Next.js, React, TypeScript on Node | One language for UI/server; server-rendered public profiles and responsive app; avoid a separate API framework initially. |
| UI | Tailwind CSS and accessible headless primitives, a small shared component set | Fast consistent implementation; components still require keyboard/screen-reader testing. |
| Data/auth/realtime | Supabase PostgreSQL, Auth and Realtime | Reduces initial service count; SQL relationships suit collaborations and money records. Managed services still need policy design. |
| Queries/migrations | Supabase client plus versioned SQL migrations | Use database constraints/transactions for commercial writes. Add another ORM only for a concrete unmet need. |
| Search | PostgreSQL indexed filters, full-text/trigram search | Adequate starting point; language-specific search quality must be tested. Optional pgvector after relevance benchmarks. |
| Background tasks | PostgreSQL outbox/queue plus a small Node worker | Retry uploads, reminders, AI and webhook follow-ups outside requests. |
| Hosting | Paid Render web service and worker with a global CDN for public media/pages | Begin with one approved primary data region; benchmark active user markets. Add regions only for measured latency, residency or resilience needs. |
| Assets | Private Cloudflare R2 for originals/documents; Cloudflare Stream for playable video previews | Separates byte storage from video delivery/encoding. Avoid building transcoding infrastructure first. |
| Email | Resend or equivalent transactional provider | Delivery logs, bounce handling, authenticated sending domain; verify volume and regional terms. |
| AI | One official provider SDK, selected through evaluation | Avoid multiple provider integrations and agent orchestration in the first release. |
| Payments | External records in pilot; approved local marketplace provider later | Provider eligibility and fund flow are launch gates. |
| Operations | Structured logs, error reporting, uptime check, audit table and database-backed product events | Add specialized analytics only when simple reporting becomes insufficient. |

The architecture is a recommendation, not a universal claim that these technologies are best. A team already experienced in Django or another mature stack can keep the same domain model and workflow without adopting Next.js. Do not introduce MongoDB, Elasticsearch, Redis, Kafka or Kubernetes without a measured reason.

Official capability references: [Supabase access policies](https://supabase.com/docs/guides/database/postgres/row-level-security), [Postgres-native queues](https://supabase.com/docs/guides/queues), [Render service offerings](https://render.com/pricing), [Cloudflare Stream](https://developers.cloudflare.com/stream/pricing/).

## 3. Logical modules and domain model

| Domain | Main tables / relationships |
|---|---|
| Identity | `users`; `workspaces` (creator/brand/agency); `memberships(user_id,workspace_id,role,status)`; `profile_roles`; `consent_records` |
| Public identity | `public_profiles(workspace_id,slug,type,visibility)`; `creator_preferences`; `brand_preferences`; `services`; `portfolio_items`; `portfolio_permissions` |
| Relationships | `representation_grants` and `client_access_grants` with scope, grantor, grantee, start, expiry and revocation |
| Discovery | `saved_lists`, `saved_list_items`; searchable published profile projection |
| Campaigns | `campaigns(buyer_workspace_id)`; `brief_versions`; `applications`; `invitations` |
| Collaboration | `collaborations(campaign_id,buyer_workspace_id,seller_workspace_id)`; `collaboration_participants`; `tasks`; `offer_versions`; `offer_acceptances`; `amendments` |
| Conversation | `conversations`; `conversation_members`; `messages`; `attachments`; `read_markers` |
| Delivery | `deliverables`; `asset_versions`; `review_comments`; `review_decisions`; `usage_licenses`; `publication_evidence` |
| Commercial | `invoices`; `payment_observations` for external evidence; later `provider_payments`, `transfers`, `refunds`, `ledger_entries`, `webhook_events` |
| Trust | `verification_checks`; `reviews`; `reports`; `support_cases`; `audit_events`; `blocks` |
| Infrastructure | `outbox_events`; `job_attempts`; `notifications`; `ai_runs`; `metric_observations`; `social_connections` |

This is a logical design, not a mandate to implement every table in the first sprint. Shared entities must retain clear ownership and access constraints when combined.

Every non-public record has an owning workspace or explicit collaboration scope. UUIDs identify records, UTC timestamps store instants, and display uses user timezone. Store currency plus integer minor units; never floating-point money. Use constraints for unique provider event IDs, offer versions, acceptance parties and message client IDs. All foreign keys and access-filter columns need suitable indexes.

## 4. Authorization model

Users act as members of a workspace. Project access requires both current membership and a valid resource grant where applicable. A manager participating for one client does not gain access to all that client's projects, all agency clients or all creators' private bids.

Public search queries use a sanitized published-profile projection. Private budgets, email addresses, raw documents, shipping information and commercial evidence never enter this projection or public search embeddings.

Enforce checks in server operations and row-level policies for exposed database access. Service-role credentials stay server-side; background jobs must independently validate resource scopes because elevated credentials can bypass policies. Do not let a client-supplied `workspace_id` or role claim determine access.

Revocation must invalidate live subscriptions and future signed-media access, not just hide a navigation item. Short media-token lifetimes limit residual access; completed contractual records can remain available under documented retention rules. Support access is case-scoped, time-limited and audited. Require MFA for operators and finance-sensitive actions.

## 5. API surface

Suggested resource contracts, not a finished OpenAPI schema:

| Endpoint / command | Responsibility |
|---|---|
| `GET /api/discover` | Published profiles/briefs, validated filters and cursor |
| `POST /api/workspaces/:id/invites` | Authorized membership invitation |
| `POST /api/campaigns` / `.../:id/publish` | Draft brief and validate publication requirements |
| `POST /api/campaigns/:id/applications` | Eligible seller application without private-data leakage |
| `POST /api/message-requests` / `.../:id/accept` | Controlled introductions and consent |
| `GET/POST /api/conversations/:id/messages` | Authorized history and idempotent durable send |
| `POST /api/collaborations/:id/offers` | New immutable offer version |
| `POST /api/offers/:id/accept` | Check authority, exact version and concurrent state |
| `POST /api/uploads` | Authorize quota/type, allocate upload and return scoped URL |
| `POST /api/deliverables/:id/submit` | Submit processed asset version |
| `POST /api/deliverables/:id/reviews` | Approval/revision decision with version/concurrency check |
| `POST /api/collaborations/:id/payment-observations` | External evidence and counterparty confirmation |
| `POST /api/webhooks/:provider` | Raw-body signature verification and durable deduplicated receipt |
| `POST /api/ai/brief-draft` | Authorized bounded assistant call, no automatic publication |
| `POST /api/reports` / `.../appeals` | Trust case creation and appeal |

Validate requests at the boundary; use explicit state-transition commands instead of arbitrary status patches. Money and acceptance commands require idempotency keys; conflicting stale versions return a conflict response. Hide unauthorized resources consistently. Maintain a small versioned API contract for web/worker/tests before adding mobile clients.

## 6. Reliable chat and jobs

Chat send writes the message and outbox notification in a transaction, keyed by `(conversation_id,sender_id,client_message_id)`. A successful acknowledgement contains the persisted ID. Realtime informs connected clients; reconnect uses paginated history after the last received ID. Read markers are per participant. Typing/presence are best effort and short-lived; not transactional records.

The initial chat includes text, images/documents, message requests, unread state and project events. Voice/video calls, disappearing messages, full-text private chat search and end-to-end encryption are deferred. Explain encryption accurately: standard transport/storage encryption does not make the platform unable to access messages. An opt-in AI summary requires appropriate conversation permission and notice.

Queues are processed with visibility leases, bounded retries with jitter, idempotent side effects and a failed-job queue. Monitor queue age. Assume jobs and webhooks can be delivered more than once; never depend on an end-to-end exactly-once claim. A transactionally stored outbox prevents a successful database update from losing its downstream notification.

## 7. Media pipeline

Authorize file type/size/count → issue direct upload URL → quarantine upload → verify actual MIME and metadata, scan malware where applicable → process preview → mark ready → attach to authorized project or published profile. Never accept a client assertion that a file is safe or processing succeeded.

Proposed pilot limits: portfolio up to ten samples, individual videos up to two minutes, project uploads with explicit size quotas. Adjust from real production needs. Original files and client drafts stay private. Use signed playback for confidential previews and explicit permission for public portfolio derivatives. Public portfolio approval does not imply permission to expose raw footage.

Do not fetch arbitrary supplied URLs in a privileged worker. Allowlist supported social hosts and validate redirects/IP destinations to prevent SSRF. Sanitize rendering and block executable uploads. Track orphaned uploads, derivative deletion, CDN expiry, rights expiry and retention jobs. R2 holds originals; Stream previews incur a separate bill only when both copies exist. Backups of the database do not replace media backup/retention arrangements.

## 8. Social integration boundaries

| Platform | Practical initial approach | Gate / fallback |
|---|---|---|
| Instagram | Link portfolio, optionally connect professional account for approved capabilities | Direct Meta developer page returned a rate-limit error in research; official Meta Postman collection confirms account-type restrictions for Facebook Login. Validate the chosen login path, scopes and app review in a spike. |
| YouTube | Public links first; OAuth-authorized analytics for participating channel owners later | API quota, verification, consent, refresh/deletion policy and owner authorization. |
| TikTok | Country-aware catalog and supported-market connection/display integration, gated by approval | Validate regional availability, app review and exact metric capabilities; profile/video display does not imply unrestricted audience analytics. |
| X | Links first | Current official docs describe credit-based pay-per-use; budget endpoint/resource consumption before integrating. |
| LinkedIn / other channels | Country-aware platform catalog; links/manual evidence and approved connectors | LinkedIn is explicitly in scope for global platform discovery; API analytics depends on product approval/scopes, not country selection alone. |

References: [Meta's official collection](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api), [YouTube authorization](https://developers.google.com/youtube/reporting/guides/registering_an_application), [YouTube developer policies](https://developers.google.cn/youtube/terms/developer-policies?hl=en), [X API pricing](https://docs.x.com/x-api/getting-started/pricing), [government clarification on TikTok](https://newsonair.gov.in/no-order-issued-to-lift-ban-on-tiktok-in-india-govt/).

An internal sosh'ss inbox is feasible; a universal mirror of everyone's social DMs is a different, restricted integration problem. Do not scrape restricted content or buy opaque datasets as a shortcut. Store metric source, definition, period and timestamp; label expired/self-reported snapshots. Respect each provider's refresh, deletion and consent-revocation rules.

The product is global by requirement. A country/platform/capability registry, connector contracts, international metrics and payment-corridor rules are specified in [Global platform architecture](08-global-platform.md). Implement these within the modular application; no microservices or database per country are needed initially. Regional capability checks are server-authoritative and independent of UI language and browsing-country preferences.

## 9. Payments and financial controls

**Pilot:** buyer pays creator directly under their agreement. Record evidence and mutual confirmation; platform charges separately for software/services if the commercial model and local advice permit. No customer balance, custody, escrow claim or guaranteed payment protection. Do not hold customer funds in an ordinary operating account.

**Integrated release:** get written provider approval for the actual seller/manager/platform fund flow, KYC, settlement delays, cancellations, disputes and chargeback liability. Razorpay Route's current docs list turnover eligibility of over ₹40 lakh domestic or over ₹5 lakh export in the relevant current/preceding financial year, plus payer-payee transparency requirements. A new entity may fail eligibility; do not assume access. [Razorpay Route requirements](https://razorpay.com/docs/payments/route/).

Evaluate another approved provider only after confirming its actual onboarding requirements. No fallback provider was validated in this research. International expansion requires a separate supported-country and business-model review; generic availability does not guarantee marketplace account eligibility.

Use provider-hosted payment collection and tokenized references. Verify raw webhook signatures and replay controls, persist events before acknowledgement, process out of order safely and reconcile daily against provider records. Represent collection, transfer and settlement separately. Use an append-only balanced ledger for integrated money; reserve operations and reversals must be explicit, never direct edits to a balance.

Test duplicate/late events, partial payments/refunds, failed payouts, amount/currency mismatches, chargebacks after payout, account changes and access revocation. Financial adjustments need authorized audited actions, with dual review for high-risk overrides. Do not mark work payment-protected until the provider and agreement actually support that promise.

## 10. Security, reliability and scaling

Baseline: secrets manager, TLS, least-privilege credentials, rate limits, session protection, CSRF controls for cookie-based writes, output sanitization/CSP, upload security, dependency updates, logs without private content, privileged-action audit and incident response. Separate PII/finance access from ordinary campaign access.

Beta targets are in the PRD. Demonstrate backup restoration before live projects. For integrated payments, design lower recovery-point targets and replay/reconciliation procedures before launch; provider records supplement rather than replace internal audit records. No SLA claim should be made until measured and contractually supported.

Capacity changes follow measurements:

- Tune indexes, pooling and database size when p95 latency or saturation breaches budgets.
- Add a dedicated search service only when indexed PostgreSQL misses tested relevance/latency needs.
- Split heavy media/AI workers when queue delay affects project deadlines.
- Add Redis only for a measured caching/rate-limit/presence need.
- Add a warehouse when reporting materially burdens transactional queries.
- Split a service/database only for independent scale, isolation or ownership requirements; preserve transaction boundaries and event contracts.

## 11. Engineering verification and artifacts

Required tests: multi-tenant access including revoked grants; offer acceptance races; immutable terms; message replay; private media access; unauthorized manager actions; external-versus-provider payment evidence; money/event replay and refund scenarios when integrated. End-to-end tests should cover creator, brand and manager critical paths plus cancellation and support. Load-test expected concurrency rather than only registered-user count.

Implementation artifacts still to produce: executable migrations, threat model, versioned API specification, integration spike reports, payment fund-flow approval, CI/deployment configuration, recovery/incident runbooks and test suite. This blueprint supplies their scope and decisions, not evidence they already pass.
