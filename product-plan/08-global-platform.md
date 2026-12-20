# Global product and country-aware platform architecture

## Gap review — 31 October 2026

The country follow-up changes the design from “a country supports a platform” to a decision about **one operation in one actual context**. The existing connector catalogue remains a research baseline; no platform app review or live API test has occurred.

The founder's confirmed location is India; this does not change the global product requirement. Store the eventual operating entity and its reviewed jurisdictions separately from each user's display country. The [India operator review](07-validation-and-sources.md#india-operator-review) illustrates why source effective dates, complaint clocks, log locations and tax classifications belong to the operation's policy record. Incorporation and tax residence are not inferred from the founder's short location answer.

### Decision inputs and precedence

For every protected operation, evaluate: operator/entity, relevant user/production/audience jurisdictions, activity/category, source-data purpose, provider product, app approval, account type/scopes, current consent, current resource grant and operational availability.

| Example | Expected result |
|---|---|
| User switches display country from India to US | Change display preferences only; do not infer residence, provider eligibility or permission |
| Platform is available locally but app review is pending | Link/manual workflow may be offered within reviewed scope; protected API feature remains pending |
| API read scope exists; derived metrics are not permitted | Show only permitted source data; block the derived calculation and downstream AI use |
| Brand may coordinate a project but manager cannot sign | Allow authorized coordination; reject contract acceptance |
| Future law provision is published but not commenced | Record effective date and prepare controls; do not represent it as already operative |
| Destination/cloud/AI subprocessor changes | Re-evaluate affected transfer/legal records before the new processing path |
| Token is revoked during a queued job | Stop new collection and apply provider retention/deletion rules; do not silently reconnect |
| A country-specific feature is suspended mid-project | Preserve lawful access to existing records/support while disabling the affected new operation |

**Precedence:** missing authorization denies the action; a specific legal/platform prohibition denies it; missing review/approval leaves it pending; all required permissions being present allows an attempt subject to quotas and outages. A favorable country entry cannot override a restrictive provider or resource grant.

### Minimum policy record

Keep a versioned record with: operation; jurisdictions assessed and why; operator; account/provider facts; data categories/purposes; applicable instrument and provision; source URL; retrieved date; effective-from/to; approval evidence; uncertainty; controls/tests; reviewer; review date; safe user-facing reason. Keep legal interpretation notes and enforcement details private.

State labels must remain distinct: unreviewed, source identified, applicability assessed, controls implemented, verified for specified scope, temporarily unavailable, prohibited for specified scope. “Source identified” never enables commercial processing by itself. A technical timeout never rewrites the legal state.

### Geographic coverage

Use a maintained geographic identifier dataset and localized names; the [UN M49 country/area catalogue](https://unstats.un.org/unsd/methodology/m49/) is one reference for reconciliation. Country/area lists do not determine territorial legal reach, citizenship, residence, sanctions or payment eligibility. Territories and special regimes require explicit handling; do not automatically inherit all rules from a parent country.

The legal document now includes additional source findings and incomplete-source leads. For any country/activity without completed applicability and control evidence, retain unreviewed/pending status. This is a complete fallback rule, not a claim the research covers every country's laws.

### Maintenance acceptance criteria

Changing one reviewed capability updates only its intended scope; preserves prior decisions for audit; cannot expose tokens; cannot retroactively alter agreements; and can be rolled back without resurrecting revoked consent. A batch importer must reject malformed/duplicate identifiers and unknown state labels. Test future-dated activation, expiration, ambiguous jurisdiction, simultaneous updates and a stale cached capability response. Server checks remain authoritative.

## Research expansion v2

Updated 30 October 2026. Global readiness means extensible country/platform policy and truthful availability, not automatic permission to operate every feature worldwide. Jurisdiction research and gaps are in [legal and validation](07-validation-and-sources.md). This section adds platform-specific boundaries and data-use enforcement to the original country registry.

### Platform capability and policy comparison

| Platform | What can be researched/implemented | Important boundary / commercial policy | Initial status |
|---|---|---|---|
| Instagram / Facebook | Public links, approved professional-account connections, permitted metrics and publishing | Exact login product, app review, ownership/account type and paid partnership/ad permissions must be verified; no universal personal-account or DM access | Links first; current app terms/access unverified |
| YouTube | Public links, authorized channel analytics and approved Data API features | Derived metrics/storage need separate review; native sponsorship declaration and local disclosure rules still matter | Links/manual evidence; analytics and derived use separately gated |
| TikTok | Display API profile/video information and separately approved publishing/products | Display is not unrestricted analytics; commercial-content disclosure, region, account and industry policies apply | Country-aware catalog; no implied live data |
| LinkedIn | Profile/company links and approved Marketing/Community Management capabilities | Product permissions differ; scraping profiles is not an alternative to API access | Explicit catalog support, links first |
| X | Approved endpoints with metered resource consumption | Credit budget, endpoint costs, current developer/data-use terms and publishing permissions | Links first; paid reads deferred |
| Pinterest | Approved integrations under developer guidelines | Acceptable use, display, privacy and current API product access require review | Research/gated |
| Snapchat | Public Profile APIs and metrics where permitted | Current get-started docs describe allowlisting; insight-sharing depends on rights/relationships | Research/gated |
| Twitch | Relevant API data and sponsored streaming workflows | API scopes/limits differ; branded-content tool does not discharge all local disclosure duties | Links first; selected capability research |
| WeChat/Weibo/Xiaohongshu/Douyin/LINE/Kakao and others | Country/platform records and validated portfolio links where permissible | Local entity, approval, hosting, privacy and marketing rules differ; TikTok is not Douyin | Not verified; no invented connector parity |

Primary policy sources: [Meta official collection](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api), [YouTube policy guide](https://developers.google.com/youtube/terms/developer-policies-guide), [YouTube paid-promotion notice](https://support.google.com/youtube/answer/10588440?hl=en-GB), [TikTok One policies](https://ads.tiktok.com/resources/help/article/tiktok-one-policies?lang=en), [LinkedIn agreement](https://www.linkedin.com/legal/user-agreement), [Pinterest guidelines](https://policy.pinterest.com/en/developer-guidelines), [Snap access](https://developers.snap.com/marketing-api/Public-Profile-API/GetStarted), [Twitch branded content](https://help.twitch.tv/s/article/branded-content-policy), [X pricing](https://docs.x.com/x-api/getting-started/pricing).

The direct Meta automated-collection terms fetch returned a login/block page; its current clauses were not verified. No permission to scrape is inferred. Platform-native disclosure is an additional requirement, not a replacement for the law or agreed rights. Organic branded content, paid partnership ads, affiliate posts and platform-shop content may each follow different policies.

### Derived metrics are a permissioned feature

YouTube's current documentation generally restricts replacement/derived metrics, with specific additional analytics uses subject to its policy amendment and approval process. This affects custom scoring, tagging, estimates and storage as well as charts. Do not infer that one approved API scope licenses every AI or ranking use. Store whether the particular derived use is approved and how it must be labeled; review planning versus post-campaign suitability uses separately. [YouTube derived-metrics policy](https://developers.google.com/youtube/terms/derived-metrics-policy?hl=en).

Keep rules-based matching on creator-supplied portfolio/service preferences operational without API-derived influence scores. Where an approved use relies on API data, enforce its permitted purpose, freshness, retention and user deletion obligations. Never silently convert a denied API use into scraping or screenshot collection as a workaround.

### Extend the registry beyond an allowed flag

For each country/platform/capability and application version, record `policy_status`, `app_approval`, `permitted_account_types`, `required_scopes`, `permitted_purposes`, `derived_use_approval`, `retention_rule`, `refresh_deadline`, `deletion_trigger`, `display_requirements`, `commercial_disclosure`, `industry_restrictions`, source URL, effective/review dates and responsible reviewer.

Keep actual OAuth tokens, detailed risk notes and sensitive enforcement reasons server-only. The browser receives a minimal capability response with a safe reason and next action. Capabilities may be `link_only`, `approval_pending`, `connectable`, `read_limited`, `read_available`, `publishing_available`, `temporarily_unavailable`, `restricted`, or `unreviewed`; do not use a single readiness score.

Policy changes create a new version. Evaluate new operations against current policy; retain agreement/policy snapshots where lawfully necessary for historic evidence. Suspend affected jobs before they fetch prohibited data. A kill switch can stop one connector, one purpose or one region without deleting the whole platform.

### International cases the system must handle

| Case | Required policy/behavior |
|---|---|
| Creator lives in one country, is temporarily in another and targets a third | Separate residence/actual production location, campaign audience and applicable advertising review; no one-field shortcut |
| Agency contracts for creators in several jurisdictions | Record actual contracting/represented parties and authority per project; verify each payment corridor |
| Personal data hosted overseas | Assess actual transfer recipients/processors and law, not only database-region label |
| A country is selectable but commercial onboarding is unreviewed | Allow lawful informational/prototype use only within stated scope; do not imply commercial readiness |
| Platform banned/restricted or policy changes overnight | Stop affected capability, notify impacted users and preserve lawful export/evidence |
| API app approval expires | Halt calls, mark data stale, initiate required deletion and explain alternatives |
| Low audience sample suppresses country data | Show incomplete/unknown coverage, not zero reach or a precise estimate |
| Same person follows three connected accounts | Do not claim unique/deduplicated people without valid supported methodology |
| Two currencies appear in a project | Contract has one explicit currency per agreed amount; any converted display carries source/time and is not settlement |
| Invoice amount, fee, tax, refund and settlement differ | Track each independently in native currency/minor units and reconcile |
| Provider sanctions/eligibility rejects a transaction | No routing around provider restrictions through a different dropdown or fake address |
| Legal request conflicts with deletion request | Scoped lawful hold and restricted use; no global indefinite retention shortcut |
| Legal content in one market is restricted in another | Jurisdiction-aware moderation/escalation and reasons; no claim that legality guarantees platform acceptance |
| Platform permits organic use but not paid ads/music reuse | Separate ad/music/likeness rights and required permissions before activation |

### Country onboarding record and re-review

Each country record should separate profile/discovery availability, messaging, campaign creation, regulated-category work, personal-data processing, payments and publishing. A reviewed feature may be enabled without declaring the entire country compliant. For remaining countries, maintain explicit unreviewed status and a research queue; do not list them as fully supported merely because a country name is in the UI.

Review policy before enabling a new use and when official notices, provider changes, new data categories, minors, new AI processing, hosting regions or business models change. Suggested operational review cadence is monthly for active high-risk integrations and quarterly for stable low-risk records, plus event-triggered reviews. These are internal planning intervals, not statutory deadlines.

The solo founder should begin with the global fields and link-only catalog in the demo, then review only the actual pilot countries/capabilities before real users. This preserves the worldwide product design while keeping legal/API claims bounded and honest.

## Earlier global data model

Confirmed requirement: users can select their country and use a global creator/brand/manager platform with relevant social platforms and supported analytics. Architecture must accommodate any country without hard-coded India assumptions. Current execution constraint: one founder and no budget/subscriptions; this specification defines foundations, with integrations released individually.

## 1. Country is more than one field

| Field | Meaning / policy |
|---|---|
| Person's profile country | Where they are based; user supplied, with verification status where relevant |
| Browsing market | Optional market filter/recommendation preference; can change without changing identity |
| Workspace legal country | Contracting business/entity jurisdiction; changes require verification and commercial review |
| Billing/tax country | Billing information with evidence required by the actual payment arrangement |
| Audience countries | Observed or reported audience geography, with source/date and unknown coverage |
| Campaign target markets | Countries the content should address or reach; independent of creator location |
| Shipping/service countries | Where physical fulfillment/in-person services can occur |
| Locale/timezone/currency | Independent preferences; country is a suggested default, not a forced language/currency |

Suggest country during onboarding if useful, but ask the user to confirm. IP geolocation is an imperfect hint, not identity or payment eligibility proof. A creator traveling or using a VPN must not silently acquire a different legal country. Changes to browsing country must not delete connected accounts, work history or messages.

Use standard country codes, locale identifiers and IANA timezone IDs, while reviewing naming/territory presentation for intended markets. Store currency code and minor-unit precision correctly; not every currency has two decimals. Store timestamps in UTC and preserve the agreement's intended timezone and local scheduled time where relevant. Format dates/numbers/currencies through locale-aware platform features. Translation support is separate from country coverage.

## 2. Platform catalog and capability registry

Maintain a catalog of platforms and country-aware, feature-specific policy records. Do not put platform lists into scattered `if country == ...` branches.

Illustrative starting catalog: Instagram, YouTube, LinkedIn, TikTok, Facebook, X, Pinterest, Snapchat and Twitch; permit a labeled external portfolio link for additional platforms where lawful/safe. Evaluate regional platforms such as LINE, Kakao, WeChat, Weibo, Xiaohongshu and others as distinct research/integration work. Inclusion in a catalog does not assert official API access or current legal availability.

For each platform, distinguish:

- Public profile link and supported embed/display.
- OAuth account connection and ownership evidence.
- Basic account/video/post information.
- Creator-owned performance metrics.
- Audience geography/demographics, when specifically available.
- Publishing/scheduling, advertising permissions and messaging, each separately approved.

Suggested logical records:

| Record | Important fields |
|---|---|
| `countries` | code, display labels, onboarding status, policy version/review date |
| `social_platforms` | key, name, link validation rules, connector identifier |
| `country_platform_policies` | country, platform, capability, allowed/restricted/unverified, conditions, source, effective date, review due |
| `connector_capabilities` | connector/version, capability, app approval status, supported account types/scopes, operational status |
| `social_connections` | workspace, platform account ID, account type, granted scopes, token reference, expiry, consent and revocation |
| `payment_corridor_policies` | operating entity, provider, buyer/seller countries, currency, verified eligibility, supported fund flow |

An effective capability requires all relevant conditions: country policy, provider availability, our app approval, account eligibility, granted scopes, current consent and operational readiness. Browser visibility is not authorization; enforce the same decision on the server. A general profile link can remain available where lawful even if analytics is unavailable.

India examples can recommend Instagram, LinkedIn and YouTube, with TikTok restrictions handled by a reviewed policy. A US catalog can include TikTok when current policy/provider conditions permit. These examples do not mean other platforms are absent or US TikTok availability can be hard-coded forever. Unknown capability defaults to unavailable pending review, with an explanation and a safe link/manual alternative where allowed.

Give the founder an auditable way to review/disable capability records, record a source and set a review date. An outage can disable analytics without deleting an account. Separate legal availability, popularity, our connector readiness and temporary outages: one boolean cannot describe them accurately.

## 3. Small connector contract

Keep connectors as modules in the same application. Implement only the functions actually required by each released capability: connection/refresh/revoke, profile fetch, supported metric fetch and webhook verification where applicable. No mandatory universal method should pretend every platform supports all features.

Each integration needs scoped token encryption, OAuth state/PKCE where applicable, app-review evidence, quota/cost limits, retries/backoff, schema validation, metric definitions and revocation/deletion handling. Store source/version with observations. Treat permission denied, unsupported metric, empty data, stale data and temporary failure as different states.

TikTok's Display API covers profile and video display information; that is not a promise of unrestricted analytics. LinkedIn access is product/permission approval dependent. YouTube defines geography dimensions, but each report has its own supported combinations. Sources: [TikTok Display API](https://developers.tiktok.com/docs/en/display-api-overview), [TikTok app review](https://developers.tiktok.com/docs/en/getting-started-faq), [LinkedIn access](https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access?view=li-lms-2026-03), [YouTube dimensions](https://developers.google.com/youtube/analytics/dimensions).

## 4. Honest international analytics

Use `metric_observations` containing workspace/account, platform, platform metric name, definition/version, value/unit, reporting period, observed time, content ID, audience country if available, paid/organic distinction, source/evidence type and freshness status.

Keep platform-native metrics available. A view on one platform is not automatically comparable with a view on another. Engagement-rate denominators must be explicit. Do not add percentages across accounts or present summed audiences as deduplicated people. Geography may be incomplete or suppressed; missing countries are unknown, not zero. Analytics permission does not imply access to competitors' private metrics.

Global dashboards show filters for creator country, campaign market, language, platform and reporting period. Preserve original-currency financial results. Optional display-currency conversions carry rate source/time and are estimates; accepted agreements and actual settlements retain their own currencies. At zero budget, manually entered figures are clearly self-reported, with no implied automatic synchronization.

## 5. Infrastructure, privacy and payments

Global architecture does not require a database/server in every country. Begin with one approved primary region, a global CDN for public assets and explicit tenant/resource access policies. Track workspace `data_region` as a future routing concern only when actual residency requirements justify it; avoid pretending a setting moves data. Private origin data, logs, backups, AI processing and email can all have different location implications. Region-specific hosting comes after measured latency/residency needs and funding.

Country-specific legal/advertising requirements need maintained policies and review before enabling dependent commercial features. Initial English UI may serve users across markets, with additional locales released after translation review and RTL support designed into components. Country readiness does not certify legal compliance worldwide.

Global payment eligibility is a corridor decision involving the operating entity, buyer, seller, currency, provider, KYC and permitted fund flow. Selecting US in a dropdown cannot make an Indian entity eligible for US provider services. Stripe's current cross-border documentation lists specific supported platform/recipient regions and limitations, rather than universal coverage. [Stripe cross-border payouts](https://docs.stripe.com/connect/connect-cross-border-payouts).

At zero budget, use the prototype without real money; later direct counterparty payments must be clearly external, and any facilitated commercial pilot needs an appropriate arrangement. Do not open wallets, promise escrow, acquire jurisdictional entities or hold funds to imitate global payment coverage.

## 6. Acceptance checks

1. Changing browsing country changes recommended platforms/results without changing legal identity, grants or existing account records.
2. Country, language, timezone and preferred currency can differ; changing one does not silently overwrite others.
3. A US buyer can search an India-based creator for a different audience market when requirements permit.
4. Blocked/unverified capabilities cannot be invoked by crafting a direct API request.
5. A connected account with missing scopes shows a precise limitation; it never produces invented analytics.
6. Revocation blocks refresh/retrieval and triggers required deletion handling.
7. Country/region policy changes are versioned and reversible; historic agreements retain original terms.
8. Unsupported analytics renders unknown/manual evidence states; charts do not display invented zeros.
9. Money formatting handles zero-/three-decimal currencies, timezone boundaries and future daylight-saving changes correctly.
10. Tenant isolation continues to hold across all country filters, connectors and AI retrieval.

These are design/test requirements, not completed tests. A comprehensive verified every-country/every-platform matrix remains ongoing policy research. Adding a country record should not require a new deployment, but adding a new platform API still requires engineering and approval.
