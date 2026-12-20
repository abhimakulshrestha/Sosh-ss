# Experience and visual direction

## Confirmed style direction — 31 October 2026

**Founder decision: dark mode only throughout the web product, with glass-effect dashboards.** The explicitly requested white flash in the startup intro is an intentional exception, not a light theme. This overrides earlier light-theme suggestions and any proposal to ship dark mode later. The exact palette, typography, accent, blur strength and component shapes remain undecided.

### Scope

- Apply the dark interface to public pages, onboarding, creator/brand/manager workspaces, project rooms, inbox, settings, support and the operator console.
- Do not provide a light theme or a light/dark switch. Appearance settings cover accessibility, motion and media preferences instead.
- Use a consistent frosted-glass treatment for all three role dashboards: translucent dark panels, background blur, subtle borders and restrained depth. Navigation, summary cards and grouped dashboard panels should belong to the same visual system.
- Preserve original portfolio images, videos, brand assets and documents; a dark interface does not mean darkening user content. External provider pages may retain their provider-controlled appearance.

### Proposed glass treatment and implementation constraints

| Element | Direction |
|---|---|
| Page background | Deep dark canvas; a restrained tonal gradient or ambient color can make the glass visible. Exact colors to be chosen |
| Dashboard panels | Dark tinted translucent fill, subtle edge highlight and soft depth; consistent treatment across all roles |
| Sidebar and top bar | Coordinated glass surfaces with clearly visible selected, hover and keyboard-focus states |
| Tables, forms and long text | Use sufficiently opaque inner surfaces so background details do not interfere with reading |
| Dialogs and menus | Strong enough surface separation to remain legible over dashboard panels; avoid stacking many blurred layers |
| Status and charts | Distinguishable labels and states; neither color nor transparency alone communicates meaning |
| Optional 3D | Still a separate design choice; glass panels do not require a WebGL scene or animated background |
| Reduced transparency / unavailable blur | Opaque dark surfaces preserve hierarchy and every action; remain dark in either case |

Keep the first render, ordinary page transitions, loading/error states and native controls consistent with the dark interface; avoid unintended white flashes during initialization. Preserve the intentional white flash in the startup animation, then return to the dark interface. Readability must hold over the actual backgrounds, including media. Do not assume a foreground color passes contrast independently of the content behind its glass panel.

Prefer a small number of stable blurred surfaces over animated blur or blur on every table row. Verify mobile scrolling, overlapping panels, keyboard focus and low-power performance in the prototype. Preserve user-agent accessibility overrides such as forced colors. No contrast, performance or device test has been performed at this documentation stage.

### Next style decisions

Choose the dark base (neutral charcoal versus a subtle cool tint), accent palette, typefaces, spacing, corner treatment, icon style and glass intensity. Then apply them to one dashboard and a dense table before extending the style across all pages. The following page inventory remains the scope reference.

## Startup intro reference and entry flow — 31 October 2026

**Confirmed founder decision:** keep the reference-inspired cinematic intro, including its white flash. Signed-out visitors see the login form after the intro; signed-in users go directly to their dashboard. The earlier recommendation to route through the product/about landing page is superseded. Exact timing, final artwork and session replay policy remain proposed.

Reference: `C:\Users\91811\Downloads\grok-video-3086276f-ea09-4e90-9165-0bcc2f54a9b2.mp4`. Local inspection found 1280 × 720, 24 fps, approximately 6.04 seconds and 4.52 MB. Sampled frames show social-platform tiles spiralling into a dark vortex, followed by a bright white transition and a wordmark reading “Soch’ss.” Audio has not been evaluated. The founder has confirmed the company name as **sosh'ss**. The existing video's baked-in wordmark differs and has not been edited; preserve the requested white flash when updating the video.

### Proposed visual sequence

| Approximate time | Visual | Website transition |
|---|---|---|
| 0–1 seconds | Dark background with floating social/content tiles around a subtle vortex | Immediately show an accessible Skip intro control |
| 1–3.5 seconds | Tiles orbit and converge into the centre | Preserve the reference's sense of many tools coming together |
| 3.5–4.5 seconds | Preserve the white flash as the vortex resolves into the product wordmark | One brief cinematic transition, without repeated flashing |
| 4.5–6 seconds | Wordmark holds briefly and the background returns to dark | Reveal the login form for signed-out visitors without a second loader |

The durations are proposed editing targets. No replacement video has been generated or edited. Keep the reference file unchanged. Select final wordmark spelling and platform/content imagery before producing the release asset; decorative platform icons must not imply live integration availability.

### Confirmed entry destinations

Signed out: homepage entry → short intro with white flash → **dark login form** → authenticate → authorized dashboard or incomplete-onboarding flow.

Signed in: homepage/app entry → **appropriate creator, brand or manager dashboard**, bypassing the intro and login form. Resolve the session before selecting the branch; while unresolved, use a neutral dark loading state rather than briefly exposing the login form or private content. Use the last authorized active workspace when several exist; offer workspace selection if none can be selected safely. A session-check failure needs retry/sign-in recovery, not an assumed authenticated state.

Login includes account creation and recovery links. The product/about page remains separately reachable for visitors who want to understand the platform; it is not an intermediate step in the startup flow. Direct invitation, recovery and project links retain their intended destination after any required authentication.

| Entry situation | Proposed behavior |
|---|---|
| Signed-out visitor opens homepage | Play once per tab session when motion/playback conditions permit; then reveal the login form |
| Repeat signed-out homepage visit in that session | Show login immediately; optional replay action; once-per-session frequency remains proposed |
| Signed-in visitor enters the app | Open the appropriate dashboard without the intro |
| Direct profile, opportunity, invitation, login, recovery or project link | Preserve the requested destination; no intro interception |
| Reduced-motion preference | Static wordmark/poster and immediate page access; no vortex animation |
| Playback fails, stalls or cannot start | Continue to the page; never require video completion for entry |
| Narrow/mobile viewport | Keep wordmark and essential composition visible; use a suitable crop or dedicated mobile edit |

### Playback and accessibility contract

Use an optimized prerecorded clip for the initial version; a real-time 3D simulation is not necessary to achieve this visual. The supplied 16:9 reference is a direction, not automatically the final mobile-ready asset. Render the destination page independently of playback, keep the initial background dark, do not loop the intro, and retain a static fallback. Proposed failure budget: bypass when playback has not started within about one second; never wait on a stalled clip indefinitely. Validate the actual threshold on devices.

Start muted, with optional sound only after user action. Browser autoplay behavior requires fallback handling rather than an assumption of success. [MDN autoplay guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay). Honor the device's reduced-motion preference by bypassing this nonessential animation. [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

Skip must be keyboard/touch accessible from the beginning. Intro completion/skip must not steal focus from a control the visitor is using, leave focus on a removed element, or create duplicate announced page content. Test normal finish, immediate skip, repeated navigation, refresh, denied playback, buffering failure, reduced motion, mobile crop and preserved deep links. This is an entry transition on the homepage, not a separate mandatory route or security gate.

## Web page inventory — 31 October 2026

**Current phase:** the founder has moved from research into planning the web build. Agree the page map first, then the style guide and detailed layouts, then implementation. Earlier “implementation deferred” statements describe the previous phase. This inventory is a proposed scope, not a claim that any screens exist. Dark-only UI and glass-effect dashboards are confirmed; exact colors, typography, libraries and final layouts remain open.

### Product structure and release labels

One account can participate in creator, brand and manager/agency workspaces. Each workspace has its own dashboard and public profile; discovery, messaging, offers and project review reuse shared page templates with authorized role-specific actions. A manager can act for a brand or creator only through a separate explicit grant.

- **Core:** include in the first complete collaboration product. The first local demo can use synthetic data and a smaller connected subset.
- **Later:** planned expansion after the core workflow proves useful.
- **Gated:** depends on provider approval, legal applicability, funding or a separately tested integration; a mockup never means the feature is operational.
- **Conditional:** a page appears only for the relevant account/workspace or workflow.

Route notation is illustrative: `[workspaceId]`, `[projectId]` and `[slug]` are parameters, not separate pages for each user. All private business routes use an active workspace context, shown below as `/app/[workspaceId]`. Route IDs never replace resource authorization. Public slugs can change; private records use stable identifiers.

### 1. Public website and discovery

| Page / route family | Purpose and contents | Scope |
|---|---|---|
| Startup `/` | Session-aware entry: intro with white flash then login when signed out; direct dashboard when signed in | Core; confirmed entry destinations |
| Product/about `/about` | Product explanation, three audience entry points, workflow preview and signup/login links | Core public information; reachable independently of startup |
| For creators `/for-creators` | Portfolio, opportunities and collaboration benefits | Core; shared audience-page template |
| For brands `/for-brands` | Discovery, commissioning and approval benefits | Core; shared audience-page template |
| For managers `/for-managers` | Client coordination, representation and portfolio benefits | Core; shared audience-page template |
| How it works `/how-it-works` | Discover → agree → create → review → complete; roles and evidence explained | Core; can begin as landing section |
| Explore `/explore` | Searchable tabs for creators, brands, managers and public opportunities | Core; one discovery template |
| Creator profile `/creators/[slug]` | Work, services, specialties, languages, location, preferences, availability, permitted evidence and reviews | Core |
| Brand profile `/brands/[slug]` | Company/product story, content needs, open briefs and approved collaborations | Core |
| Manager/agency profile `/managers/[slug]` | Services, credited work, industries, languages and permissioned relationships | Core |
| Work/case-study detail `/work/[slug]` | Asset gallery, contributor roles, narrative, usage permissions and allowed results | Core; only explicitly published items |
| Opportunity detail `/opportunities/[slug]` | Brief, eligibility, budget, deliverables, deadlines, rights and application entry | Core; private briefs use authorized routes |
| Pricing `/pricing` | Actual available plans and limits; no invented paid offer | Later, once commercial model exists |
| Help centre and article `/help`, `/help/[slug]` | Onboarding, workflows, safety, evidence and troubleshooting | Core; curated essentials first |
| Contact/support entry `/contact` | Product/support enquiry and routing | Core |
| Trust and safety `/trust` | Reporting, moderation, evidence labels and dispute process | Core |
| Legal documents `/legal/[document]` | Terms, privacy, community rules, acceptable use, cookie information where relevant; version/date | Core before public use; shared document template |
| Accessibility `/accessibility` | Accessibility approach, known limitations and feedback contact | Core before public use |
| Status `/status` | Honest service availability and known incidents | Core operational surface before real-user dependence |
| About, resources and changelog | Founder/product story, educational content and product updates | Later; not a prerequisite for the local demo |

Public Explore and signed-in Discover use the same underlying design with different permitted fields/actions. Public profile privacy and permissioned case studies must not depend on hiding a button.

### 2. Authentication and onboarding

| Page / flow | Contents | Scope |
|---|---|---|
| Sign up | Account creation, eligibility acknowledgement and applicable terms | Core |
| Sign in | Login and useful recovery paths | Core |
| Verify email | Verification, resend and expired/used-link states | Core |
| Forgot/reset password | Recovery request and new-password flow if password auth is selected | Conditional on authentication method |
| Account recovery / MFA challenge | Session recovery and second-factor challenge when enabled | Conditional; stronger operator access required before public operation |
| Choose roles / create workspace | Creator, brand and manager roles; create or join workspaces | Core |
| Country, language and timezone setup | Separate residence/profile location, interface locale and working timezone; no false automatic API eligibility | Core |
| Creator setup | Niches, formats, services, work samples, preferred brands, availability and social links | Core; progressive steps |
| Brand setup | Company identity, website, industry, products, desired creators and team | Core; progressive steps |
| Manager/agency setup | Individual/agency identity, services, case studies and representation intentions | Core; progressive steps |
| Accept workspace invitation | Inviting organization, role, permissions and join decision; invalid/expired cases | Core |
| Accept representation invitation | Represented party, granted actions, expiry and conflicts; separate from ordinary membership | Core |
| Connect social account / callback result | Requested permissions, consent outcome, failure/reconnect and actual available capabilities | Linking Core; OAuth Gated per provider |
| Profile preview and publish | Exact public preview, missing fields and publication choice | Core |

These are steps and reusable states rather than fourteen unrelated visual systems. Role setup is resumable; a creator adding a manager role should not repeat account creation.

### 3. Creator workspace

| Page / area | Contents | Scope |
|---|---|---|
| Creator dashboard | Invitations, relevant opportunities, active work, next deadlines, receivables and profile completion | Core |
| My profile editor | Identity, specialties, brand preferences, location/languages, public visibility and availability | Core; shared editor with role-specific fields |
| Portfolio library | Published/draft work and permission state | Core |
| Add/edit work or case study | Media, description, contribution, tags, permission and preview | Core |
| Services and packages | Deliverables, optional starting price, turnaround, revision allowance and suggested rights | Core; profile-editor tab |
| Opportunities | Discovery filtered to briefs relevant to creator preferences | Core; Discover tab |
| Applications | Sent/draft/withdrawn applications, status and linked opportunity | Core |
| Application detail/composer | Proposed scope/price, selected work, introduction and withdrawal | Core; full page on mobile, may be drawer on desktop |
| Invitations and offers | Incoming requests, negotiation status, accepted/declined/expired offers | Core; shared Requests/Offers templates |
| My collaborations | Active, pending, completed, cancelled and disputed projects | Core; shared Projects page |
| Receivables | Due amounts, payment evidence and disputed/unknown status | Core; Finance variant |
| Representation | Managers with explicit powers, expiry, conflicts and revoke action | Core |
| Reviews and work credits | Feedback, credit/publication requests and appeals | Core; profile/notification detail surfaces |
| Creator insights | Permitted profile/workflow statistics, portfolio interest and source-labelled social data | Basic workflow counts Core; social analytics Gated |

Creators also use all shared collaboration, communication, calendar, connection and account pages below.

### 4. Brand workspace

| Page / area | Contents | Scope |
|---|---|---|
| Brand dashboard | Open campaigns, candidate actions, approvals, deadlines and committed spending | Core |
| Brand profile editor | Company story, products, content preferences, opt-in introductions and approved work | Core |
| Products / brand kit | Product context, assets, tone, claims guidance and access controls | Basic fields/attachments Core; reusable catalogue Later |
| Campaigns | Draft/open/paused/closed campaigns with owners and progress | Core |
| Create/edit campaign brief | Objective, audience, platforms, formats, budget, timelines, rights and approval owner | Core |
| Campaign detail | Overview, candidates, creator collaborations, assets, budget and results tabs | Core |
| Applicant review | Applications, comparison, shortlist, decline and invitation actions | Core; campaign tab/detail |
| Discover creators/managers | Search, filters, evidence and invitations | Core; shared Discover |
| Shortlists | Saved profiles, private notes and comparison | Core; shared Saved page |
| Creator relationships | Previously engaged creators, work history and rebook | Basic history Core; advanced CRM Later |
| Review queue | Work awaiting approval across authorized projects | Core; shared Reviews page |
| Asset library and usage rights | Approved content, allowed channels, expiry and agreement source | Project assets Core; cross-campaign library Later |
| Spending and invoices | Agreed/paid/outstanding amounts and external evidence; no fabricated settled balances | Core; Finance variant |
| Campaign report | Completion, agreed objectives, sources and permitted results | Basic manual evidence Core; integrated attribution Gated |
| Team and managers | Members, permissions, authorized external representatives and revocation | Core |

A campaign can contain multiple creator collaborations. Each creator sees only their own authorized negotiation and project; the campaign overview must not expose other bids.

### 5. Manager / agency workspace

| Page / area | Contents | Scope |
|---|---|---|
| Manager dashboard | Authorized client overview, tasks, deadlines, approvals and permission problems | Core |
| Manager/agency profile editor | Services, specialties, case studies, credited work and team identity | Core |
| Clients | Granted brand relationships, scope and status | Core |
| Client workspace/detail | That client's campaigns, creators, tasks and permitted commercial summaries | Core; reuse brand/campaign templates under scoped access |
| Represented creators | Granted creator relationships, services, availability and project links | Core |
| Representation detail | View/coordinate/propose/approve/sign powers, expiry, conflicts and revocation | Core; shared representation template |
| Business opportunities and proposals | Brands accepting introductions, manager service briefs, sent proposals and offers | Core; reuse discovery/application/offer templates |
| Client campaigns and projects | Authorized work across clients, with an explicit client filter | Core; shared lists |
| Creator sourcing and shortlists | Source candidates for a selected client and preserve private notes | Core |
| Task board and workload | Assignments, deadlines and handoffs | Basic task list Core; capacity planning Later |
| Approval centre | Collect authorized client decisions and chase missing feedback | Core; shared review queue |
| Client reporting | Approved reports with precise client scope and export permissions | Basic project report Core; scheduled branded reports Later |
| Agency finance | Agency service fees, receivables and only explicitly authorized client totals | Core records; commissions/retainers Later |
| Agency team and access | Members, client assignments and permission audit | Basic membership Core; advanced organization features Later |

Managing a creator and representing a brand are different relationships. Switching client must be conspicuous; sharing an agency login cannot grant access to every client record.

### 6. Shared signed-in pages

All routes in this section live under the active workspace.

| Page / area | Contents | Scope |
|---|---|---|
| Home | Role-specific dashboard described above | Core |
| Discover | Creators, brands, managers and opportunities; reusable filters and saved state | Core |
| Saved / shortlists | Saved profiles and briefs, private named lists and notes | Core |
| Requests / offers | Incoming/outgoing invitations, introduction requests and offers | Core |
| Inbox | Conversations, message requests, unread state and search | Core |
| Conversation detail | Messages, participants, attachments and links to offers/projects | Core; split-pane desktop, page mobile |
| Notifications | Requests, deadlines, approvals, safety/account events and preference link | Core |
| Projects | Active/completed/disputed collaborations and next action | Core |
| Review queue | Deliverables awaiting the current user's authorized review | Core |
| Calendar / agenda | Project deadlines and review dates in explicit timezone | Core agenda; richer calendar Later |
| Files / media library | User/workspace-owned assets with clear scope | Core within profiles/projects; aggregated library Later |
| Finance | Role-specific receivables/spend/invoices and evidence | Core records, finance permission required |
| Analytics / reports | Workflow results, source-labelled measurements and export | Basic Core; deep integrations Gated |
| Connected platforms | Profile links, connection status, scopes, freshness, disconnect/reconnect | Core catalogue/linking; connection features Gated |
| Support cases | Own cases, submissions, evidence, responses and appeals | Core |
| Workspaces | Create/join/select/manage workspaces and leave/remove membership | Core |

Global search can open Discover or project/message results; it does not require a separate visual page for each resource. Country selection and workspace switching are persistent controls. Notifications need both a small preview and an accessible full page.

### 7. Shared project workspace: the complete collaboration flow

These are tabs and detail routes inside one project room, not separate applications.

| Tab / detail page | Contents | Scope |
|---|---|---|
| Overview | Participants, roles, current state, next action and milestone timeline | Core |
| Brief | Accepted requirements and source campaign; confidential buyer notes excluded | Core |
| Offer composer/detail | Scope, price/currency, revisions, dates, cancellation, payment schedule and usage rights | Core; independent offer before project exists |
| Agreement and amendments | Accepted version, signers/authority, history and proposed changes | Core |
| Tasks and milestones | Owners, deadlines and dependency/late states | Core |
| Project conversation | Explicit participants and project-linked messages | Core; same chat template |
| Files / deliverables | Asset list, upload, scan/process state and immutable submitted versions | Core |
| Asset review | Image/video, version selector, comments and consolidated revision/approval | Core |
| Rights and licenses | Channels, territory, duration, likeness/editing/exclusivity terms, source and expiry | Core summary; renewal workflow Later |
| Payment records and invoices | Due/partial/reported/disputed states with evidence; invoice attachment/detail | Core; checkout/payout/refund actions Gated |
| Publication and results | Post links, evidence, measured/reported/unknown values and agreed outcome | Core manual; API refresh Gated |
| Completion, review and portfolio credit | Completion checks, counterpart review, contributor credit and publication consent | Core |
| Activity history | Attributable agreement, access, delivery and approval events visible to permitted parties | Core |
| Issues, cancellation and dispute | Case creation, evidence and resolution; access survives ordinary message blocking where appropriate | Core |
| Guest review link | One authorized asset/version and allowed feedback actions; expiry/revocation states | Later after invitation/security checks |
| Gifting/shipment detail | Restricted address sharing, delivery, returns and customs responsibility | Gated extension |

Rebook is an action that creates a new draft. Approve, decline, block, publish, withdraw and invite are usually dialogs or inline actions. Material agreement changes require a reviewable amendment flow, not a casual confirmation toast.

### 8. Account, workspace and safety settings

| Settings page / tab | Contents | Scope |
|---|---|---|
| Personal account | Name, email and personal account details | Core |
| Security and sessions | Authentication, active sessions, revoke/recovery and MFA where supported | Core |
| Language, country and timezone | Clearly separated display and relevant personal/workspace fields | Core |
| Appearance and accessibility | Motion, transparency and media preferences; dark-only interface | Core controls; no light/dark switch |
| Notifications | In-app/email preferences, quiet settings and separate marketing consent | Core |
| Privacy and visibility | Public fields, discoverability, message requests and contact preferences | Core |
| Blocked accounts | Manage blocks with protected case/contract access | Core |
| Connected accounts and data permissions | Provider consent, permitted uses, disconnect and deletion information | Core linking; provider connections Gated |
| Workspace details | Public identity versus private company/operator information | Core |
| Members and permissions | Invite, role, resource grants, remove/leave and ownership transfer safeguards | Core |
| Representatives | Delegation, contracting powers, conflicts and expiry | Core |
| Data export and deletion | Request, identity checks, progress, download expiry and explained retention exceptions | Core before public use |
| Consent / accepted terms | Relevant policy versions, consents and withdrawal controls | Core |
| Subscription and billing | sosh'ss plan, billing contact, provider invoices and cancellation | Later when a paid plan exists |
| Payout and tax details | Provider onboarding and restricted financial information | Gated; no unnecessary tax-ID collection now |
| Verification status | What is verified, pending, expired or rejected and correction/appeal path | Core email/domain evidence; identity/KYC Gated |

Subscription billing is money paid to sosh'ss; project finance is money exchanged for content/services. Keep their pages and labels distinct.

### 9. Restricted operator / admin console

| Page / area | Contents | Scope |
|---|---|---|
| Operations dashboard | Urgent cases, failures, moderation and upcoming deadlines | Core before real users |
| Users and workspaces | Scoped lookup, status and audited corrective actions | Core |
| Reports/moderation queue | Reported profiles, work, messages and reviews; categories and deadlines | Core |
| Case detail / appeals | Evidence, decisions, communications, restrictions and appeal history | Core |
| Disputes | Collaboration issues, relevant records and resolution workflow | Core; same case template with distinct permissions |
| Verification review | Ownership/domain evidence and review history | Conditional |
| Legal requests | Verified request/order intake, deadlines, restricted evidence and action record | Core before public use |
| Privacy requests | Export/deletion/consent cases and retention decisions | Core |
| Country/platform capabilities | Reviewed operation-specific availability, source, dates and change history | Core; simple controlled configuration first |
| Integration/job health | Failed jobs, expired tokens, retries and affected users | Conditional on actual integrations/jobs |
| Security incidents / audit | Incident timeline, controlled logs, response and attributable admin actions | Core |
| Abuse and usage limits | Spam/rate/usage controls and reasoned restrictions | Core |
| Payment reconciliation | Provider events, mismatches, refunds and reconciliation | Gated |
| Plans/content administration | Paid-plan configuration, help/legal content and publishing history | Later; essential content can be versioned files |

“Admin” is not a normal fourth signup role. There is no unrestricted impersonation or general access to every private conversation. Operational pages can share table/detail templates and need not all be custom-built initially.

### 10. Later product modules kept in the sitemap

| Module / page family | Purpose | Dependency |
|---|---|---|
| Social content planner, composer and schedule | Plan/publish to supported linked accounts | Per-provider publishing permissions and durable job handling |
| Social engagement inbox | Supported external comments/messages | Separate from sosh'ss chat; API coverage is not universal |
| Social analytics and listening | Permitted per-network metrics and authorized monitoring | Licensed/permitted data, definitions and operating cost |
| AI workspace/history | Saved, editable brief/pitch/report assistance and evaluation history | Contextual assistance first; useful model access and privacy controls |
| Affiliate programme and attribution | Links, orders, commissions, returns and evidence | Merchant integrations and lawful tracking |
| Gifting/product seeding | Inventory, offers, shipments and restricted address use | Logistics, tax and operating capacity |
| Ad permissions and amplification | Asset-specific authorized paid promotion | Platform/provider approval and rights scope |
| Renewals and retainers | Recurring service agreements and rights renewals | Tested commercial workflows |
| Community/feed, connections and groups | Professional updates, peer relationships and opt-in community | Moderation capacity and demonstrated demand |
| Enterprise administration | SSO, organization policies, procurement and advanced audit | Funded enterprise need |

AI helpers should first sit beside the brief form, portfolio description, proposal and project summary. They do not require an empty “AI” destination in the initial navigation. A future community feed is distinct from the first home dashboard's actionable work.

### 11. States and overlays to design with every page

Specify loading/skeleton, first-use empty, genuinely no results, success, validation error, failed/retry, saved/unsaved, offline/reconnecting, unauthorized/revoked, not found, archived/deleted and unavailable-capability states.

Also specify: expired invitations, expired/revoked share links, blocked conversations, account restrictions/appeals, stale metrics, unknown payment state, upload retry, superseded asset versions, agreement conflicts and safe maintenance behavior. Most are states of existing routes, not new sidebar items.

Reusable overlays: workspace switcher, market selector, search/filters, invite, save to list, offer preview, confirm/revoke, report/block, share/public preview, media viewer and notifications. Every important task must work on mobile and by keyboard; drawers/dialogs may become full-screen flows on narrow displays.

### 12. Proposed primary navigation

| Role | Primary destinations | Secondary/contextual destinations |
|---|---|---|
| Creator | Home, Discover, Applications, Projects, Inbox, My portfolio | Requests, calendar, finance, representation, connections, settings/support |
| Brand | Home, Discover, Campaigns, Projects, Inbox, Brand profile | Shortlists, approvals, assets, finance, team, settings/support |
| Manager | Home, Clients, Creators, Projects, Inbox, Agency profile | Discover, campaigns, tasks, approvals, finance, team, settings/support |

On mobile, begin with stable Home, Discover, Projects, Inbox and Profile destinations. Clients, applications and campaigns remain clearly reachable from role home and a workspace menu. Validate this before fixing the navigation; do not squeeze every module into a bottom bar.

A project has one sidebar/tab system. Offers, rights and payment are visible in that context without forcing users through separate dashboard areas. Always show the current acting workspace and client.

### 13. Design sequence and style decisions

1. Agree the core sitemap and any role-specific missing workflows.
2. With dark-only UI and glass dashboards confirmed, choose visual references, palette, typography, spacing, grid, radius, icons, media treatment and motion.
3. Define accessibility states and the exact permitted locations/interactions for 3D. Decide desktop/mobile behavior and reduced-motion/static equivalents.
4. Design the shared shell plus reference screens: landing, Discover, creator profile, brand dashboard, manager dashboard, project review room and mobile inbox.
5. Test components on a dense manager view and a media-rich creator profile before extending the system.
6. Produce page layouts and connected journeys, then implement the first synthetic vertical flow before expanding.

The earlier light palette is superseded by the confirmed dark-only direction. Accent, typography and library recommendations remain candidates. A component gallery, populated with form, card, table, dialog and loading/error examples, will be an internal development surface.

**First connected demo:** role/workspace setup → Discover/profile → brief/application or invite → offer acceptance → project submission/review → external-payment evidence label → completion/portfolio consent. Demonstrate creator, brand and manager perspectives with synthetic records. Supporting legal, safety, account and operator requirements become operational gates before real-user release.

Skipped in this planning step: production implementation, final visual mockups and provider-dependent live features. The main scope risk is treating the entire long-term sitemap as the first release.


## Gap review — 31 October 2026

Public interface inspection now supplements the library comparison. This is a design specification; no sosh'ss visual prototype, device benchmark or user usability test has been completed.

### Patterns observed and changes to sosh'ss

- The sampled Collabstr profile prioritizes portfolio media and a package selection/action panel. sosh'ss should pair its gallery with a compact scope/rights panel so the buying decision includes usage terms. [Public marketplace](https://collabstr.com/).
- JoinBrands profiles make completed work and reviews prominent. sosh'ss should label what each badge proves and expose correction/privacy controls. A large number alone does not establish relevance or reliability. [Public marketplace](https://joinbrands.com/).
- The Modash Manage tour presents a dense operational table. sosh'ss needs an efficient manager table alongside creator cards; the same visual layout should not be forced onto every role. [Interactive tour](https://www.modash.io/product-tour).
- Gated or demo analytics must not look like measured data. Use a clearly labelled sample panel or an empty state, including accessible descriptions.

### Concrete screen and component contract

The India follow-up adds report/status and restricted operator-triage screens to this contract. Reporting must be reachable without a 3D interaction; show receipt and a safe status without exposing the reporter to the reported party. Operator triage needs category, receipt time, applicable deadline, escalation, action and evidence fields. Different notice types must not inherit one generic support countdown. See [GX-13](02-product-requirements.md#gap-review--31-october-2026) and the [India findings](07-validation-and-sources.md#india-operator-review).

| Screen | Main decision | Primary components | Required exceptional states |
|---|---|---|---|
| Country/role setup | Where and in what capacity will I work? | Searchable country input, role checkboxes, separate locale/time-zone controls | Unsupported capability explained without claiming the whole country is banned |
| Discovery | Who fits this brief? | Filter form, result cards, shortlist drawer, explicit evidence labels | Empty, partial evidence, stale metrics, blocked creator, loading/error, keyboard selection |
| Public profile | Can this person/team do the work? | Gallery, services, languages, case studies, evidence details, scope card | Consent removed, media unavailable, sample data, hidden price, unavailable for new work |
| Manager workspace | What needs my action? | Client switcher, table, deadlines, permissions summary | Revoked access, mixed client membership, overdue/conflicted work |
| Offer/review room | What am I agreeing to or approving? | Version comparison, scope/rights summary, asset selector, comment thread | Stale version, unauthorized signer, extra scope, disputed deadline |
| Rights history | Can we use this asset here, now? | Asset/version identity, usage fields, term timeline, source agreement | Unknown rights, expiry, unresolved amendment, limited evidence |
| Safety/account | How do I recover or resolve a problem? | Report, block, appeal, sessions, export/delete request | Identity check required, scoped legal hold, failed export, pending case |

Implementation choice stays one owned component system with one primitive family. The existing library comparison remains valid as a selection framework, not a claim all libraries were installed and tested together.

### Optional 3D acceptance test

The first optional scene should be a simple decorative composition made from reusable geometry, placed on the landing page. It must never convey exclusive information or intercept core navigation. A user-controlled product turntable is a later portfolio capability requiring rights and asset validation.

Compare the same page with the scene enabled/disabled. Test WebGL unavailable, context lost, reduced motion, narrow screen, keyboard navigation, background tab and repeated route navigation. The main action must remain usable in every case. Inspect GPU/resource cleanup and network payload; take actual measurements on the founder's available device, with device/browser recorded. If the chosen performance target fails, ship the static fallback. No “world-class performance” result is established by this plan.

### Usability protocol ready for execution

Give each volunteer the scenario in the PRD without explaining the interface. Ask them to find a relevant creator, identify what the price licenses, distinguish unknown analytics from zero, request extra scope, and identify who may sign. Record task completion, serious mistakes, assistance and the participant's explanation of the rights/payment state. Avoid treating a five-person convenience sample as representative of all countries.

Compare two variants only when a real decision remains, such as a scope panel versus a collapsed terms link. Choose the variant that improves comprehension and completion while meeting accessibility requirements; decorative preference alone is insufficient evidence.

## Research expansion v2

Updated 30 October 2026. Requested direction: world-class, interactive and selectively 3D. Recommended combination: one coherent component system, restrained motion and optional 3D that improves presentation without blocking professional tasks. These are design choices, not a completed visual prototype or measured performance result.

### UI library comparison

| Option | Strength / fit | Cost or maintenance tradeoff | Decision |
|---|---|---|---|
| shadcn/ui | Ownable component source and composable design system, suitable for custom premium visual identity | Copied code needs deliberate upstream/security maintenance; ownership is work | Recommended foundation; choose a consistent primitive family. [Docs](https://ui.shadcn.com/docs) |
| Base UI | Unstyled accessible React interaction primitives | Styling/design system remains our responsibility | Suitable behavior layer where selected by component setup; not a second entire UI kit. [Quick start](https://base-ui.com/react/overview/quick-start) |
| Radix Primitives | Focus/keyboard/ARIA patterns and composable controls | App composition still needs accessibility checks | Equally valid underlying choice; avoid duplicating dialog/select implementations. [Accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility) |
| React Aria | Accessible, internationalized adaptive interactions | More styling/composition work and additional conventions | Strong alternative for complex global controls; use instead of redundant primitives. [Docs](https://react-aria.adobe.com/) |
| Mantine | Broad ready-made components and hooks | Faster operations UI, more effort to achieve an entirely bespoke visual language | Good alternative if founder prioritizes breadth/speed. [Official site](https://mantine.dev/) |
| Material UI / MUI X | Familiar business components and advanced data widgets | Some advanced X features require commercial licensing | Consider for future enterprise/admin needs, not a zero-budget premium dependency. [Licensing](https://mui.com/x/introduction/licensing/) |
| Chakra UI | React component system with styling primitives | Adds a separate styling/component convention | Valid alternative; do not combine as another complete kit. [Repository/license](https://github.com/chakra-ui/chakra-ui) |
| Motion for React | Transitions, layout changes and gestures | Motion needs reduced-motion behavior and bundle/performance budgeting | Use for a few interactions; CSS first for simple feedback. [Accessibility](https://motion.dev/docs/react-accessibility) |
| Magic UI | Decorative animated copyable examples | Distinguish open-source repository from Pro products; audit every copied component | Optional marketing accents only. [Open-source repository](https://github.com/magicuidesign/magicui) |
| Aceternity | Visually rich interaction examples | Purchased/downloaded items have specific license restrictions | Inspiration or individually reviewed items; no assumed free Pro templates. [License](https://ui.aceternity.com/licence) |
| React Three Fiber + Three.js + selected Drei helpers | React-integrated programmable 3D with full control | GPU, download, rendering and scene-authoring cost | Preferred coded 3D option when needed. [Performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance), [Drei license](https://github.com/pmndrs/drei) |
| Spline | Visual scene authoring and interactive exports | Free export/watermark and paid feature restrictions; additional external-runtime dependency | Optional later authoring tool; no subscription assumed. [Pricing](https://spline.design/pricing) |
| TanStack Table | Headless sorting/filtering/pagination for candidate and project tables | Markup, mobile behavior and accessibility remain ours | Use when tables exceed simple native markup. [Overview](https://tanstack.com/table/v8/docs/overview) |
| Tiptap | Extensible structured rich-text editor | Features/services vary; sanitization, schema and content migration required | Later for briefs/comments only if plain text is inadequate. [Editor docs](https://tiptap.dev/docs/editor/getting-started/overview) |
| React Hook Form + Zod | Complex form handling and runtime schema validation | Add only for forms that need them; server validation stays required | Good fit for production briefs/offers. [Forms](https://react-hook-form.com/), [Schemas](https://zod.dev/) |
| FullCalendar | Calendar ecosystem | Premium scheduler/timeline features have separate commercial terms | Start with an agenda/list; review exact plugins before adoption. [Premium scope](https://fullcalendar.io/docs/premium) |

No library guarantees world-class design or WCAG compliance. The recommended stack is not an instruction to install every row. Use a single base UI system, add specialized tools only for concrete screens, and record package versions/licenses/notices in the repository. Pin supported versions at implementation; do not copy changing documentation version numbers into a permanent architecture promise.

### Page-by-page visual and component plan

| Page/group | Interaction and composition | 3D/motion decision |
|---|---|---|
| Landing | Distinct headline, actual workflow preview, three audience entry points, source-backed trust claims | One optional interactive brand object; static fallback, no scroll hijacking |
| Signup/onboarding | Country/language/timezone controls, role choice, progressive profile completion | Short progress transitions; no canvas blocking input |
| Discovery | Search-as-explicit-action, filters, saved state, list/grid, relevant evidence and empty results | Small hover/focus feedback; no dozens of animated video/3D cards |
| Creator portfolio | Strong art direction, role credits, case-study narrative, service cards and availability | Optional user-activated 3D product showcase for relevant work |
| Brand profile | Product/mission, real briefs, creator preferences and approved collaborations | High-quality media; 3D only if it demonstrates a product |
| Manager profile | Credited work, client-approved evidence, services and representation scope | Consistent identity; no fake logo wall |
| Dashboards | Next action, deadline/approval queues, selected KPIs and accessible tables | Subtle transitions; 3D omitted from dense operational areas |
| Brief/offer builder | Form sections, autosave state, live plain-language terms summary and validation | Controlled step transitions; no animated changes to financial values |
| Project room | Persistent project/actor context, status, assets, agreement and conversation | Responsive split view; no 3D around approvals |
| Chat | Request inbox, durable send states, attachments and explicit participants | Message insertion without stealing scroll/focus |
| Asset review | Stable version selector, video/image with keyboard-accessible comments and consolidated revisions | No canvas dependence for feedback; media controls remain native/accessible |
| Analytics | Filtered time period, native metric definitions, uncertainty/provenance and accessible data table | Charts complement text; no decorative 3D charts distorting values |
| Finance/support/settings | Exact amounts/states, error resolution, case history, privacy and account access | Calm, predictable interactions; no celebratory effect implying settled money |

### Art direction, depth and interaction rules

Preserve the editorial direction in the earlier blueprint: excellent content hierarchy, consistent typography, curated media and quiet surfaces. Add depth through lighting in one hero asset, gentle card layering, smooth expandable case studies and a distinctive creator-work presentation. Avoid attaching a visual effect to every component. Brand identity comes from type, composition, imagery and interaction consistency rather than accumulating libraries.

Proposed 3D scenes: a collaborative orbit of content cards on the landing page, a product turntable in selected portfolios, or an explorable workflow preview. Each has a clear 2D equivalent and ordinary DOM links/buttons. Do not display actual private campaign data inside a public/third-party scene.

Load 3D only in a client-side isolated component after primary content, preferably on user intent or viewport entry. Set a limited pixel ratio, compress assets, reuse materials, pause offscreen/in background, render on demand when static and release GPU resources. Handle WebGL unavailable/context loss, low memory, low-power devices and touch controls. Do not fingerprint devices or infer protected user characteristics to decide access. The feature must fail independently without breaking the page. R3F explicitly documents the rendering/battery tradeoff. [R3F performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance).

Candidate budgets, to validate: one active scene per page; optional scene assets around 1–2 MB compressed or less; core initial JS around 200 KB gzip where feasible, with a separate 3D chunk; no forced full-resolution video before interaction. These are engineering targets, not universal thresholds or measured results. A simple CSS depth effect may achieve the same perceived quality more cheaply.

### Accessibility and performance gates

Target WCAG 2.2 AA with manual checks for keyboard focus, dialog focus restoration, accessible names, contrast, status announcements, text resizing, error association, target size and alternatives to dragging. Hover effects must have touch/keyboard equivalents; gestures cannot be the only way to approve/reorder. Provide pause controls where applicable and honor reduced-motion settings. A 3D canvas cannot be the only navigation, explanation, chart or identity proof. [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

Target field Core Web Vitals at the 75th percentile: LCP ≤2.5 seconds, INP ≤200 ms, CLS ≤0.1, segmented by major device/market. Lab tests are useful before traffic, but do not substitute for field evidence. [Google guidance](https://developers.google.com/search/docs/appearance/core-web-vitals).

Test mobile Safari, mid-range Android, slow networks, RTL layout, 200% zoom, screen readers, keyboard-only operation, reduced motion/data, long translations and GPU-disabled mode. Measure discovery-to-invitation success and review/offer comprehension alongside visual preference. If 3D worsens core tasks, simplify or relocate it; retain it only where it earns its cost.

### Founder design sequence

Create a small token system and three reference screens first: discovery, creator profile and project room. Test the same components on desktop/mobile before building all pages. Add a single optional 3D scene after critical flows work. Keep a local component gallery with empty/loading/error/disabled states; a paid design subscription or premium template is not required. No final Figma design, 3D asset, package installation or browser benchmark has been produced in this research pass.

## Earlier experience specification

This is a design specification for prototyping, not a tested visual design or finished Figma file. The goal is the familiarity and polish of a leading social app combined with the clarity needed to commission professional work.

## 1. Experience principles

1. Let work lead: strong thumbnails, brief case studies and visible creative specialties.
2. Make the next action obvious: discover, invite, respond, submit, review or pay.
3. Keep context attached: chat participants can open the relevant offer, version, deadline and asset.
4. Explain trust: verified identity, account ownership, evidence freshness and completed work are different signals.
5. Preserve agency: preferences, visibility, message requests and AI suggestions remain controllable.
6. Show truth in operational states: “payment reported by buyer” is different from “settled by provider.”

“Premium” should mean excellent spacing, typography, content, responsiveness and predictable interactions. Decorative motion cannot compensate for unclear scope or slow uploads.

## 2. Proposed visual system

Working direction: **an editorial creative network with a calm professional workspace**.

| Element | Proposed specification |
|---|---|
| Base | Dark-only canvas and surfaces with readable light text; exact tokens pending the style discussion |
| Accent | Indigo `#4F46E5` for primary action and selected state; restrained mint for positive progress |
| Borders/text | Subtle neutral borders; secondary text must pass contrast rather than merely look muted |
| Typography | Inter or a system sans; Noto Sans family for required scripts; 16px body, 14px supporting text, 28–40px primary titles |
| Layout | 8px spacing scale, generous 24–32px section spacing, approximately 1200–1440px desktop content area |
| Cards | 12–16px radius, thin borders, limited shadow, stable image aspect ratios |
| Media | 4:5 discovery previews, 9:16 video details and 16:9 case-study covers; preserve uncropped original viewing |
| Controls | Visible labels, 44px recommended touch targets, clear focus and disabled/loading states |
| Motion | Short purposeful transitions; respect reduced-motion preferences; no animation on critical financial status changes |
| Theme and dashboard surfaces | Dark mode is the sole product theme from the first build; dashboards use dark frosted-glass panels with readable opaque fallbacks |

Color values are candidates, not an accessibility certification. Test actual text/control combinations, focus rings and error states before approval.

Avoid excessive gradients, glowing dashboard panels, small gray text, auto-playing grids, fake performance numbers and unexplained AI scores. Photos and portfolio quality create much of the premium feel; recruit participants with permissioned work for the prototype.

## 3. Navigation and information architecture

Desktop: persistent left navigation, top workspace/role switcher and search. Main sections: Home, Discover, Opportunities, Projects, Inbox, Portfolio/Profile and Settings. Finance is visible only where authorized. Agency users get Clients and Team where needed.

Mobile: five stable bottom destinations — Home, Discover, Projects, Inbox, Profile. Opportunities is a prominent Discover tab; finance and client switching are reachable from Home/workspace controls. Never change the meaning of the five destinations when a user changes role.

Public routes: `/creators/:slug`, `/brands/:slug`, `/managers/:slug`, `/opportunities/:slug`, permissioned public case studies. Private routes: active-workspace dashboard, shortlist, project room, inbox, finance and settings. Private URLs must enforce authorization; an obscure slug is not protection.

Separate public identity from private operations visually. A “View public profile” action should make the distinction easy to understand.

Global onboarding asks for country, preferred language and timezone, with independent editable choices. Profile location, audience countries, campaign target markets and workspace billing/legal country have separate labels. A market selector filters discovery and adjusts the platform catalog without changing legal identity. India may recommend Instagram, LinkedIn and YouTube; a reviewed US catalog may also offer TikTok and other supported platforms. These are examples, not exhaustive or permanent availability rules. Each platform tile clearly says Link profile, Connect account, Analytics available, Reconnect required, or Unavailable. Never imply that displaying a logo guarantees API analytics. Country changes preserve existing linked accounts/data and explain any policy restrictions. Design right-to-left layouts and locale-aware dates/numbers using semantic tokens; translate languages as quality-reviewed releases, not an unsupported all-language promise.

## 4. Core screen specifications

| Screen | Main content | Primary action | Important states |
|---|---|---|---|
| Onboarding | Role choice, basic identity, specialties, goals; progressively request optional metrics | Publish profile or create brief | Invited member, multiple roles, incomplete profile, verification pending |
| Creator profile | Hero work, name, language/location, availability, services, selected work, evidence and reviews | Invite to project | Starting price versus negotiated price; private portfolio items; unavailable creator |
| Brand profile | Company story, website evidence, content needs, open briefs and approved work | Apply to brief / request introduction | Introductions closed; no active opportunities; verification unconfirmed |
| Manager profile | Services, industries, case studies, credited role and consented relationships | Discuss services | Client permission withheld; individual versus agency; expired representation |
| Discovery | Search, filter chips, tabs for people/brands/managers/briefs, portfolio cards | Save or open profile | No match, unavailable budget, sparse profile, loading/retry |
| Brief detail | Objective, deliverables, required language, budget, deadline, rights summary | Apply / invite | Closed brief, eligibility mismatch, negotiated rights, gifted-only label |
| Buyer dashboard | Approval queue, active briefs, upcoming deadlines, commitment/payment summary | Review next item | No first brief; overdue review; pending external payment confirmation |
| Creator dashboard | New requests, relevant briefs, active work, receivables and availability | Respond / submit | No invitations; rejected application; overdue buyer response |
| Manager dashboard | Client switcher, deadlines, task assignees and approvals across permitted clients | Resolve next task | Removed client access; overlapping deadlines; missing approval authority |
| Inbox | Request inbox, conversations, project context and attachments | Accept request / reply | Blocked sender, failed send, offline, edited/redacted message |
| Project room | Status strip; Brief, Agreement, Assets, Messages, Results tabs; contextual actions | Submit / request revision / approve | Dispute, cancelled agreement, failed upload, version superseded |
| Offer composer | Services, amount, rights, schedule and revision terms with plain-language summary | Send offer | Missing terms, expired offer, currency mismatch, new version |
| Review screen | Video/image, selected version, timestamped comments and consolidated feedback | Approve version / request revision | Revision limit reached; out-of-scope request; reviewer lacks authority |
| Payment view | Due/paid timeline, invoice or evidence, source and dispute link | Confirm / complete supported checkout | Reported external payment, partial payment, failed/refunded/processing |
| Support | Case reason, evidence, timeline and response expectation | Submit report | Urgent threat, blocked conversation, appeal, retention notice |

## 5. Low-fidelity layout examples

Creator profile desktop:

```text
[Navigation]  [Search................................] [Workspace] [Inbox]
              [Large portfolio cover / featured reel]
              Name · Home/lifestyle · Hindi / English · Available
              Identity/account evidence explained         [Invite]
              [Selected work] [Services] [About] [Reviews]
              [Work card] [Work card] [Work card]   Starting packages
              Case-study role and permissioned results    Availability
```

Project room mobile:

```text
< Projects       Product launch / Creator name        ...
Delivery due 12 Nov · Review owner: Asha
Status: awaiting first submission
[Brief] [Agreement] [Assets] [Chat] [More]
Selected tab content
Payment: external · advance confirmed by both parties
[Submit first version]          persistent contextual action
```

Dates and names above are illustrative. Prototype data must be labeled; do not invent verified collaborations or customer endorsements.

## 6. Interaction details that matter

- Discovery cards show one work sample, specialty, language, starting price if supplied and availability. Avoid stuffing every metric onto the card.
- Show why a result matches in ordinary language: “Hindi product demos; within your budget; available this month.” Display unknowns, not a fabricated numerical certainty.
- Preserve filters and scroll when navigating back from a profile.
- Keep a drafting offer in a side panel on desktop and a dedicated step flow on mobile. Preview exactly what the recipient will accept.
- Before acceptance, show a compact summary of price, deliverables, rights, revision limit and cancellation conditions.
- In chat, group offer/system events distinctly from ordinary messages. Show the authoring workspace to prevent sending as the wrong brand.
- Comments refer to an immutable asset version. A reviewer must not accidentally approve a newer unseen upload.
- Show uploads as queued/uploading/scanning/processing/ready/failed. Let users resume or retry without losing surrounding work.
- Use meaningful empty states: “Create your first brief” with a template, or “Broaden language/location” after a zero-result search.
- Block/report must remain available in request and active-conversation views. Preserve contractual records through a restricted support path even after blocking.
- Explain every badge on tap. Payment KYC, email verification and social ownership are distinct.

## 7. Accessibility and performance design

Keyboard access for filters, messaging and video review; logical focus after dialogs; screen-reader announcements for upload completion; captions or transcript support; no reliance on color alone; accessible error text linked to inputs. Test 200% text zoom, reduced motion, long names and Hindi/other target-language wrapping.

Poster thumbnails load before video. Only the selected video plays. Avoid downloading all portfolio videos in a grid. Use responsive images, stable dimensions and pagination. Upload recovery and a useful offline message are higher priorities than elaborate animation.

## 8. Prototype and evaluation plan

Build six connected flows before a full visual rollout: creator profile → invite; creator searches/applies to a brand; buyer creates a brief; two-sided offer acceptance; creator submits and buyer requests revision; manager coordinates with restricted authority.

Test with five creators, five buyers and three managers as a qualitative first round. Proposed criteria: at least 80% complete each assigned critical task without coaching; all can correctly explain who sees a private draft, what rights were granted and whether payment is protected. Record errors and misunderstood states, not just visual preference ratings. Repeat after fixes with fresh participants.

Final design deliverables: information architecture, journey maps, reusable tokens/components, desktop and mobile screen set, error/empty/loading states, interaction prototype and annotated developer handoff. Full visual mockups and usability results remain future work.
