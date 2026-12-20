# PRD v0.1 — complete a creator collaboration

## Gap review — 31 October 2026

The public walkthroughs and legal follow-up produce these amendments to the existing PRD. They are requirements, not implemented features. Sources and observations are in [research](01-research.md#gap-review--31-october-2026) and [legal review](07-validation-and-sources.md#gap-review--31-october-2026).

### Additional acceptance criteria

| ID | Requirement | Observable acceptance criterion |
|---|---|---|
| GX-01 | Label demonstration and unavailable analytics | A disconnected account shows “Not connected” or “Unavailable,” never a fabricated zero; demo values are labelled and excluded from live totals/exports |
| GX-02 | Separate legal, API and account eligibility | Choosing another display country cannot enable a restricted operation; server checks the actual capability scope |
| GX-03 | Versioned rights before acceptance | Paid use, organic use, duration, territory, channels, edits, exclusivity and synthetic likeness use are displayed; a material amendment needs fresh authorized acceptance |
| GX-04 | Separate display credit from private evidence | Publishing a completed-project card does not reveal private chats, contract prices, addresses or client notes |
| GX-05 | Revision versus scope change | Request links to a deliverable/version and original requirement; additional scope creates a proposed amendment, without overwriting accepted terms |
| GX-06 | Explicit manager authority | A grant separately specifies view, coordinate, propose, approve and sign; revocation stops future privileged actions |
| GX-07 | Deadline transparency | Exact time, time zone, consequence and extension/dispute process are visible before acceptance; a reminder alone never changes payment or rights |
| GX-08 | Prior-brand and contribution consent | A user cannot publish another party's logo, confidential work or attributed endorsement merely by marking a job complete |
| GX-09 | Restricted-category review | Regulated health/financial claims and other restricted categories cannot be enabled by an ordinary category dropdown |
| GX-10 | Source-aware matching | Inferred ethnicity, medical condition or other sensitive traits are not generated as search/ranking inputs; professional skills and volunteered work preferences are separate |
| GX-11 | Gated data has no hidden exposure | An unauthorized browser receives neither private underlying chart values nor private text in HTML, JSON, metadata, search indexes or exports |
| GX-12 | Capability loss mid-project | Disable the affected new operation while preserving authorized access to existing agreements, dispute/reporting and lawful export |
| GX-13 | Jurisdiction-specific complaint handling | Report/order intake records category, received time, applicable policy version, due time, reviewer and action evidence; no generic support SLA replaces the applicable legal clock |
| GX-14 | Commercial eligibility before facilitation | Operator-role/tax review is required for the intended transaction model even when payment happens externally; UI does not imply that an external-payment label establishes exemption |

The [India operator review](07-validation-and-sources.md#india-operator-review) supplies the current source findings behind GX-13/14. Prepare reporting and escalation screen states alongside discovery/chat; real operation needs coverage, not merely a report button.

### State separation that must survive implementation

Keep separate records for:

- Offer: draft, proposed, accepted, amended or withdrawn.
- Deliverable: submitted version, revision requested, approved version or disputed.
- Payment: external/unverified, attested, provider-confirmed, failed, refunded or disputed, depending on actual evidence.
- License: proposed, agreed, active, expired or terminated according to accepted terms and applicable law.
- Publication: not requested, scheduled, published, removed or unknown.

A delivered file is not automatically approved; approval does not itself prove payment; payment does not automatically authorize every usage; a removed post does not erase the agreement. All transitions require actor authority, current version and an audit event.

### Local validation scenario

Use fictional Buyer A, Creator B and Manager M. Buyer requests a video with 30-day paid-use rights. M can coordinate but cannot sign. B proposes a higher price for a requested second cutdown. Buyer accepts the amendment; the original remains accessible. A reviewer approves version 2, then version 3 arrives: version 3 remains unapproved. Buyer records external payment; the UI says “External payment recorded,” not “Escrow released.” On expiry, the license record changes according to its terms and prompts action; sosh'ss does not claim to have removed every external copy.

A second unrelated client must not see any of this project's private records, including through M's account, search, notifications or an AI summary. This scenario is the cross-document acceptance contract for the eventual local MVP.

## Research expansion v2

Updated 30 October 2026. This extends the target PRD; the zero-spend prototype remains smaller. Stage definitions: demo = fabricated/local data; pilot = limited real users with support; funded = paid infrastructure/integrations; gated = approval/legal dependency. Nothing in this expansion authorizes payment custody, scraping or unsupported analytics.

### Expanded product requirements

| ID | Requirement / user value | Acceptance boundary | Stage |
|---|---|---|---|
| PX-01 | Deal-readiness checklist | Deterministic required terms first; highlight missing fields without claiming legal certification | Demo/pilot |
| PX-02 | Evidence-specific profile badges | Email, social ownership, identity and completed project badges have distinct sources/expiry; no combined “safe person” claim | Pilot |
| PX-03 | Work-credit permission | Each contributor confirms their role before public credit; client approval separate from creator agreement | Pilot |
| PX-04 | Reusable collaboration record | Public preview shows exactly which work/results are shared; consent withdrawal removes future public display while necessary contract records follow retention rules | Pilot |
| PX-05 | Guest asset reviewer | Invitation restricted to resource/action/expiry, revocable, access audited; no forwarded-link access to entire workspace | Pilot after auth checks |
| PX-06 | Representation conflict disclosure | Manager's client/creator authority, expiry and conflicts shown; payment/contract powers separately granted | Pilot |
| PX-07 | Rights renewal | Expiry reminder and new offer; renewal not an automatic license extension or collection | Pilot/funded |
| PX-08 | Rebook | Clone a brief with explicit new dates, prices and rights; no silent reuse of old acceptance | Pilot |
| PX-09 | Paid test project | Small defined deliverable may be commissioned; no compulsory unpaid bespoke work | Pilot |
| PX-10 | Metric evidence panel | Native definition, source, period, capture time, freshness, permitted uses and whether self-reported are visible | Pilot/API gated |
| PX-11 | Cross-market brief | Target market, creator location needs, language, shipping/service constraints, agreement currency and timezone separate | Demo/pilot |
| PX-12 | Accessibility and low-data mode | Core actions work without 3D, animation, autoplay, hover or drag; user can reduce motion/data | Demo/pilot |
| PX-13 | Import/export | Validate supplied records and rights to import; CSV injection-safe export, appropriate access, no export of other parties' private information | Pilot/funded |
| PX-14 | Calendar | Project milestones before social scheduling; timezone shown; change notices require explicit acceptance if contractual | Pilot |
| PX-15 | Product gifting | Shipping consent, dispatch evidence, return duties and customs allocation; gift does not imply positive endorsement | Funded/gated |
| PX-16 | Affiliate tracking | Approved merchant integration, documented attribution, commission/return rules and fraud review | Funded/gated |
| PX-17 | Publishing/ad permissions | Each asset/account/term explicitly authorized; approval to create content does not grant ad-account access | Funded/gated |
| PX-18 | Access and data requests | Identity verification proportional to risk, case record, export/redaction and deletion exceptions | Pilot before public use |

### End-to-end scenario catalogue

These are scenarios to validate, not claims that all failures can be enumerated. Every high-risk scenario needs an implementation test and/or operational drill before its dependent feature ships.

| Trigger / edge case | Required behavior |
|---|---|
| User is creator and agency employee | Workspace actor shown on compose/approve; no accidental cross-role posting |
| Two people invite the same email | Membership acceptance idempotent; cannot elevate role through second invite |
| Company changes owner or an employee leaves | Revoke staff access, retain authorized workspace records, recover control with evidence |
| Creator changes social handle / account sold or hacked | Revalidate ownership; do not transfer historic reputation based only on handle |
| Portfolio is copied / case study has multiple contributors | Flag disputed item and resolve credit evidence without exposing client files |
| Brand is impersonated with a similar domain | Show exact verified domain and evidence; support suspension/appeal |
| Creator rejects category or exclusivity conflicts | Exclude where explicit; explain relevant conflict without exposing confidential client names |
| No matching creators exist | Say no match and suggest constraint changes; never fabricate candidates |
| User switches country after signing | Agreement jurisdiction/currency remain immutable; browsing changes do not change eligibility |
| Brief says US audience but creator is elsewhere | Allow if requirements permit; separately validate logistics and commercial corridor |
| Offer accepted while counteroffer is being sent | Atomic state/version check; one accepted version, conflict shown to other party |
| Buyer approves an obsolete file | Reject stale version or clearly require explicit historical approval; never approve a newer unseen file |
| Shipping arrives late or product is defective | Record reason and propose amended timeline; no automatic creator fault |
| Customs, visa or location access fails | Apply agreed responsibility/cancellation terms; no surprise platform guarantee |
| Buyer asks for more revisions than agreed | Require change order; preserve original version and negotiation record |
| Creator misses deadline / buyer goes silent | Reminder/escalation and documented resolution; no unilateral financial inference |
| Creator refuses a misleading claim | Escalate claim issue; cannot punish via forced false endorsement |
| Buyer approves asset but publication never happens | Delivery, publication and payment statuses remain separate |
| Post is edited/deleted or platform bans account | Report state with evidence/time; apply agreed remediation, no fabricated ongoing reach |
| Paid-ad use continues after license expires | Notify parties and provide evidence/complaint path; do not promise automatic internet takedown |
| Media upload fails at 99% | Retry/resume without duplicate submission, quota charge or lost draft |
| User is offline and sends twice | Persist client ID and reconcile one message; distinguish queued from sent |
| User blocks a counterparty during a dispute | Stop new ordinary messages; preserve limited support/contract access and safety reporting |
| Manager works for both parties | Disclose conflict and scope; require appropriate consent, no implied authority |
| Rights-holder revokes public portfolio permission | Remove public work/derivatives under policy, retain necessary private contract evidence |
| Person requests deletion during litigation/dispute | Separate lawful retention from normal deletion; explain restrictions and prevent marketing use |
| Underage participant is discovered | Suspend dependent actions, protect data, apply age/safety procedure; checkbox alone insufficient |
| Review is retaliatory / selectively solicited | Moderation and appeal, no paid removal or manipulation of genuine feedback |
| Screenshot payment evidence is forged | Mark self-reported/disputed; never automatically release money or create verified badge |
| Partial refund follows full payout | Provider/ledger-supported recovery flow; no editing historic entries |
| API scope expires / metric disappears | Mark stale/unavailable, preserve permitted provenance, prompt reconnect only when appropriate |
| AI recommends an unavailable or incompatible partner | Hard eligibility filter outside model; human review and correction |
| Export includes private notes / formula payload | Enforce resource scope and spreadsheet-safe output, audit export |
| Founder cannot respond / hosting quota exceeded | Bound new activity, truthful status and data recovery/continuity plan |

### Success and launch gates

Prototype: users can explain who sees each screen, which interactions are simulated, what scope/rights are proposed and which country settings mean what. Pilot: identity/resource authorization, report/block, support path, data recovery, safe invitations and commercial evidence labels work with real users. Funded integrations: provider terms, app review, retained-data rules, monetary reconciliation and operational capacity pass separately.

Track task completion, failed invitation acceptance, revoked-access incidents, amendment frequency, approval latency, disputes per completed collaboration, support minutes and repeat buyer use. Do not maximize messaging volume, unpaid applications or daily screen time at the expense of useful paid work.

### Product claims that must remain unavailable

No claims of guaranteed creator authenticity, legally compliant worldwide contracts, deduplicated cross-network reach, automatic universal analytics, guaranteed sales, guaranteed escrow, universal social DMs or instantaneous copyright enforcement. These are not solved by a nicer interface or a larger model. Relevant data/approval limitations are detailed in [global architecture](08-global-platform.md), and legal applicability in [validation and rules](07-validation-and-sources.md).

## Earlier PRD detail

Status: proposed, ready for prototype and pilot validation. Owner: founder/product lead. Audience: adult creators, brands and social managers/agencies. Default launch assumptions are in the README.

**Execution update:** this is the target collaboration MVP specification. For the confirmed solo founder with no money/subscriptions, the first deliverable is the smaller local prototype in [zero-budget plan](09-zero-budget-plan.md), retaining the global fields in [global specification](08-global-platform.md). Do not interpret all requirements here as a prerequisite to testing the idea.

## 1. Objective and scope

Enable a buyer and creator, with an optional manager, to discover each other and complete an agreed content project with a durable record of scope, revisions, payment status and outcomes.

**First-release scope:** global country-aware onboarding and platform capability selection; identity and organization membership; three profile types; role-specific dashboards; discovery of creators, brands and managers; brief publishing/applications; controlled invitations and chat; versioned offers; agreement acceptance; deliverables and feedback; external payment tracking; reporting/blocking; completion and approved portfolio credits; operator support console. Include brief-assistant and tagging experiments behind feature switches. See [global requirements](08-global-platform.md) for country, localization and integration acceptance criteria.

**Excluded initially:** public entertainment feed, native mobile apps, universal social DM inbox, all-platform scheduling, automated ad buying, proprietary video editor, consumer shopping, affiliate attribution, automatic tax filing, global payouts, platform-held balances, autonomous negotiations and enterprise SSO. Provider-backed payments are a separately gated release, not silently included in the beta promise.

## 2. Identity, profiles and dashboards

One person has one login. They may own a creator workspace, belong to several brand workspaces and work in an agency. Selecting an active workspace changes the acting context; it does not grant access elsewhere.

| Surface | Creator | Brand/company | Manager/agency |
|---|---|---|---|
| Public profile | Work, specialties, languages, location, services, starting prices, brand preferences, availability | Company description, website/domain evidence, industries, desired creators, opt-in opportunities and approved collaborations | Services, industries/languages, team or individual identity, case studies, approved client/creator relationships |
| Private home | Relevant briefs, invitations, active projects, deadlines, receivables, profile completion | Open briefs, candidates, active projects, approvals, committed spend and payment tasks | Client switcher, delegated projects, staff tasks, deadlines, approvals and authorized commercial summaries |
| Discovery | Brands/opportunities and managers; creator networking later | Creators and managers | Creators, brands accepting proposals and client opportunities |
| Private data | Negotiated rates, drafts, payout details, blocked entities | Campaign budgets, internal notes, shortlist rationale | Internal agency notes and commercial arrangements visible only to authorized people |

Public rates are optional starting values. Audience metrics show evidence type and observation date. Public brand/client logos, work samples and case studies require permission. Personal contact information and shipping addresses are private by default.

## 3. Main journeys

### A. Buyer commissions content

Create or join brand workspace → complete profile → write brief with budget and rights → search/filter → save shortlist → send scoped invitation → negotiate offer in chat → both parties accept the same offer version → creator begins under agreed payment conditions → upload version → buyer approves or requests an in-scope revision → confirm delivery/publication → reconcile or record payment → complete → request case-study permission → rebook.

### B. Creator finds a brand

Create profile with at least three relevant work samples or clearly labeled self-initiated examples → specify services and preferences → search opt-in brands and briefs → apply with relevant samples and price → use the same negotiation and delivery workflow. A creator can send a limited introduction to a brand accepting introductions even without an open brief.

### C. Manager coordinates

Publish manager portfolio → receive client invitation or propose services → client grants scoped access → manager creates brief or shortlist → creator and brand see the manager's role → manager coordinates revisions → authorized brand approver accepts deliverables and commercial decisions. Representing a creator requires a separate creator grant. Manager removal revokes future access while preserving necessary agreement history.

### D. Independent manager engagement

A brand may invite a manager to a service project using the same offer/delivery system. The simplest launch package is a defined strategy or campaign coordination deliverable. Staff assignment and ongoing retainer billing follow after pilot validation.

## 4. Functional requirements and acceptance criteria

| ID | Requirement | Minimum acceptance criteria |
|---|---|---|
| ID-01 | Signup and roles | Email verification, adult eligibility attestation, terms/privacy version recorded; a user can add another role without a second account. |
| GL-01 | Country and locale | User selects country, interface locale, timezone and preferred display currency independently; country is suggested but never silently inferred as legal residence. |
| GL-02 | Platform capabilities | Country-aware catalog offers platform linking and only approved connection/analytics actions; server enforces policy. Unsupported features explain why and preserve manual work where permitted. |
| GL-03 | Cross-country work | Search separates creator location, target audience markets and campaign markets; each agreement fixes currency and timezone. Payment eligibility uses verified parties/corridor, not browsing country. |
| ID-02 | Workspace membership | Invite has expiry and single-use acceptance; only authorized admin grants roles; revocation blocks new reads/writes and realtime subscriptions. |
| PF-01 | Shareable profiles | Unique editable slug with redirect policy; draft/publish and visibility controls; unlisted/private assets excluded from public data and search. |
| PF-02 | Portfolio evidence | Each item has title, role, format, tags and permission basis; copied or disputed items can be reported; self-initiated work is labeled. |
| DS-01 | Search all three categories | Filter by category, language, geography, format, budget overlap and availability where supplied; missing evidence is distinct from zero; cursor pagination. |
| DS-02 | Shortlists | Lists are private to permitted workspace members; saving a profile does not notify it or expose internal notes. |
| BR-01 | Campaign brief | Objective, production/distribution type, deliverable count/format, budget/currency, language, timeline, audience, rights and approval owner required before publication. |
| BR-02 | Applications | Creator sees campaign eligibility and commercial assumptions; can withdraw; buyer can shortlist/decline; confidential campaign data stays hidden. |
| CH-01 | Reach out and accept | Request inbox with decline/block/report; configurable opt-in brand introductions; provisional cap of ten new requests/day for verified-email accounts. |
| CH-02 | Conversation | Durable messages, attachments, participant list, timestamps, send/retry state and read marker; reconnect restores missed messages without duplication. |
| CH-03 | Project chat | Explicit invitation required; joining chat does not automatically grant access to payments, agency notes or other creators' negotiations. |
| OF-01 | Versioned offers | Price, currency, fee treatment, deliverables, rights, revision rounds, payment schedule, cancellation and deadline captured in immutable accepted version. |
| OF-02 | Acceptance authority | Both contracting sides accept the exact version; unauthorized staff cannot bind a buyer; edit creates new version and invalidates outstanding acceptances. |
| DL-01 | Delivery | Upload progress/retry and scan status; immutable submitted versions; only approved participants can view; upload failure does not advance status. |
| DL-02 | Review | Named approver approves a particular version or submits one consolidated request; remaining revision rounds and changed scope are visible. |
| DL-03 | Change order | Extra deliverables, rights or revisions need a separate priced amendment accepted by both parties; no silent rewriting of original terms. |
| PY-01 | External-payment pilot | Show payer/payee, amount, due date and evidence; label self-reported, mutually confirmed or disputed; never show provider verification without provider evidence. |
| PY-02 | Payment-enabled release | Requires approved provider, tested refund/dispute flow, reconciliation and security gates in architecture document. |
| RP-01 | Results | Store post URL or asset completion evidence; objectives and source/date attached to each metric; unavailable data remains unavailable. |
| RV-01 | Reviews and credits | Only completed counterparties review; one review per side, moderation and appeal available; publication after both submit or a proposed 14-day window. |
| NT-01 | Notifications | In-app source of truth, email for actionable events, user preferences and deduplicated reminders; marketing consent separate. |
| OP-01 | Operator console | Case queue, scoped user lookup, suspension, evidence and audit trail; admin access reason recorded; no unrestricted impersonation. |
| AI-01 | AI assistance | User accepts edits explicitly; original text preserved; AI failure leaves manual form usable; no cross-workspace retrieval. |

## 5. Commercial terms that must be explicit

Every agreement records production versus posting, number/length/aspect ratio of assets, creator channel if relevant, due date and timezone, review deadline, revision rounds, product/shipping responsibility, payment dates, cancellation/kill fee, permitted claims and required disclosures.

Rights fields cover organic use, paid-ad use, allowed channels/territories, term and start trigger, exclusivity/category conflicts, editing/cutdown rights, raw files, likeness/voice, music/third-party materials and portfolio permission. Defaults must be clearly shown; do not default to perpetual rights or AI-training permission. Contract template and acceptance mechanism require local legal review before paid commitments.

Shipments reveal a creator's address only to authorized fulfillment participants, with an explicit consent step. Return requirements and shipping delay consequences belong in the agreement.

## 6. States and business invariants

Campaign: `draft → open → paused/closed → archived`. A campaign can contain multiple independent collaborations.

Offer: `draft → sent → countered/superseded/declined/expired/accepted`. Accepted agreements are immutable; amendments are separate.

Collaboration: `agreed → ready_to_start → in_progress → submitted → revision_requested → submitted → approved → completed`. Add explicit `cancelled` and `disputed` branches; disputes freeze disputed financial actions. Payment and publication are separate state machines.

Payment: `not_due → due → pending → confirmed` with `failed`, `partially_paid`, `partially_refunded`, `refunded`, `disputed` and, for integrated payments, provider-specific processing states. External confirmations cannot masquerade as integrated events.

Key rules:

- Start eligibility follows agreement terms; an unfunded project cannot appear payment-protected.
- Approval does not mean publication or payment. All three need separate evidence.
- No automatic release of money merely because a timer expired in the first release.
- Term changes require both sides; a chat message alone does not amend an accepted contract.
- Refund and payout states cannot be inferred from the browser redirect.
- Failed notifications never undo successful message, agreement or delivery writes.
- Ratings cannot be purchased or generated for an uncompleted transaction.
- Managers have only delegated powers, with separately authorized financial and contracting permissions.

## 7. Permission matrix

| Resource/action | Creator side | Brand side | Manager | Operator |
|---|---|---|---|---|
| Public profiles | Read; edit own | Read; edit own | Read; edit own | Moderate with record |
| Full campaign budget/internal shortlist | No unless explicitly shared | Authorized members | Delegated campaign scope | Case-scoped access |
| Own negotiation and agreed terms | Contracting members | Contracting members | Only explicit participants with relevant grant | Case-scoped access |
| Other creators' bids | No | Authorized members | Explicit buyer-side scope | Case-scoped access |
| Deliverables | Assigned collaborators | Assigned reviewers | Explicit project scope | Case-scoped access |
| Sign/amend agreement | Authorized signatory | Authorized signatory | Separate contracting grant | No silent substitution |
| Payout destination | Own authorized finance user | No | Separate finance permission if supported | Masked; audited exceptional access |
| Release/refund money | No unilateral action | Authorized finance under policy | Separate finance grant | Dual control where required |

## 8. Quality requirements

**Confirmed startup experience:** retain the reference-inspired intro and intentional white flash, followed by the dark login form for signed-out visitors. Signed-in users bypass intro/login and open their authorized dashboard. Resolve session state before routing; support incomplete onboarding and workspace selection where needed. Keep immediate skip and a static/reduced-motion alternative. A failed clip must not block entry, and direct login, recovery, invitation and project links must retain their destinations. The product/about page is independently accessible, not an intermediate startup step. See the [intro specification](03-experience-design.md#startup-intro-reference-and-entry-flow--31-october-2026).

**Confirmed visual requirement:** all product-owned web pages use dark mode only, with no light-theme switch. Creator, brand and manager dashboards use the shared dark glass treatment specified in the [style direction](03-experience-design.md#confirmed-style-direction--31-october-2026). Text, controls and tables remain legible over their actual backgrounds; reduced-transparency or unsupported-blur states use opaque dark surfaces. Original user media is not recolored. Validate contrast, keyboard states and mobile performance during implementation.

Proposed beta targets: search/API read p95 below 500 ms excluding external calls; chat acknowledgement p95 below one second and delivery below two seconds for connected users; usable profile on a mid-range phone; WCAG 2.2 AA design/testing target. Validate on slow networks, keyboard/screen reader navigation and long regional-language text.

Security and authorization are launch requirements. Provisional operating targets: 99.5% beta availability, recovery point within 24 hours and restoration within eight hours, demonstrated by restore exercises. Upgrade recovery requirements before holding or routing customer funds. These are targets, not vendor guarantees.

## 9. Measurement and release acceptance

Track `profile_published`, `brief_opened`, `candidate_shortlisted`, `request_accepted`, `offer_accepted`, `deliverable_submitted`, `revision_requested`, `delivery_approved`, `payment_confirmed`, `collaboration_completed`, `rebook_started` and `case_opened`. Financial events originate on the server with evidence source. Exclude staff/test accounts and avoid copying chat text into analytics.

Private beta exits when the team has completed ten real collaborations, exercised cancellation and dispute support, verified tenant-isolation tests and restore procedure, passed accessible critical journeys and recorded no unresolved critical security defects. Pilot success thresholds for repeat use and economics appear in the roadmap. A passing software checklist alone is insufficient evidence to launch broadly.
