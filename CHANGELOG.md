# Veeam Advisor - Changelog

Notable changes to the tool are recorded here. Newest first.


## v4.0 update - 2026-12-07, tape devices, file share backup and job schedules (version stays v4.0)

- New **File shares** tab (tab 18): each file share backup job (schedule, how long
  file versions are kept, secondary target, archive repository, encryption, health check,
  exclusions) and each file share (type, size, files, folders, average increment, backup mode,
  file proxy). BP Review now calls out a file share job with no second copy, health check off,
  notifications off, a single file proxy for every share, and shares whose average increment
  is half or more of the share.
- Tape tab: a row per tape drive (model, LTO generation, standalone or library, tapes, tape
  server, cleaning) and per tape job (schedule, sources, encryption, hardware compression,
  eject). Media pools now show retention and encryption. New BP rows and findings: tape devices
  with no tape server, LTO-4 or older drives (supported, LTO3 to LTO10, but old and only
  readable by the next two generations), tape jobs not scheduled, backup to tape jobs with no
  source. Tape that cannot run no longer counts as a second copy.
- LTO-3 and LTO-4 added to the tape sizing table (they were sized as LTO-9). IBM drive models
  such as ULTRIUM-HH8 now give the generation.
- Fixes: a tape job with ScheduleEnabled False counted as scheduled; Protect retention was
  read only from tape job lines, not media pools.
- Retention tab: **Job schedules** for every job, facts from the job records only: Scheduled
  (ScheduleEnabled), Manual (RunManually) or Not scheduled, and the backup copy mode
  (Immediate or Periodic, with the RPO alert). The VMC.log does not record schedule times or
  how often a job runs, so the tool does not estimate it (user's call, 2026-12-07). Backup jobs
  set to run manually are called out on BP Review. The PDF export carries the tape drives and
  jobs, file share backup and the job schedules table.
- Docs: README, user guide (18 tabs, PDF parts, two new FAQ entries) and the v4.0 release
  notes updated. Help Center links checked with `tools/build-links.mjs`; the v12 link map
  now covers the new tape and file share links.

## v4.0 update - 2026-12-05, checked against the Veeam KB (version stays v4.0)

- Security advisories: **KB4966** (CVE-2026-98432, Linux kernel, CVSS 9.8) added as a manual
  entry in `tools/build-advisories.mjs`. It lists 13.x up to 13.1.2.57 and 12.x up to
  12.3.2.4934 as "verify", because the fix (kernel update through Veeam Updater, or a private
  fix on Windows) does not change the build number. 13.2.0.193 is not listed.
- Security posture: steps to check before changing FIPS mode (Windows: re-run the Edit Linux
  Server wizard for Linux servers with a persistent Data Mover; appliance: reboot, HA nodes not
  synced, not while domain-joined, NTP first).
- Security posture: **KB4960** note for the appliance on 13.1 or later (FIPS kernel panic at
  boot on AMD EPYC 7262, 7302 and 7F72; the log does not record the CPU).
- Security posture: on 13.0 and 13.1, the security items of the 13.2 upgrade checklist (NTLM
  deprecated on Windows and no longer used on the appliance; for Cloud Connect providers,
  insider protection backups in a capacity or archive tier are deleted, KB4933).
- Security & Compliance Analyzer: titles follow the Help Center wording of 2026-12-01, with
  the Linux wording on the appliance (6 checks reworded, same checks).
- Fix: "Part of the log collection failed" counted sections marked NoEntries (nothing of that
  kind configured, such as tape) or Warning as failed. Only real failures count now.
- Copyright notices now read 2026-2027 (tool header, footer, PDF export, user guide, README,
  LICENSE and both PowerShell scripts). Older snapshots keep their original notice.
- `Veeam_Advisor_v4.0.html` brought back in line with `index.html` (the 2026-12-02 advisory
  refresh, PR #34, was made before v4.0 merged and refreshed the v3.0 snapshot instead).

## v4.0 - 2026-12-05, Security posture tab (major release)

- New **Security posture** tab: backup server build against 13.1, FIPS-compliant mode (from
  `FipsComplianceEnabled` in `[Global Options]`) with advice when it is off, Post-Quantum
  Cryptography state (worked out from build + FIPS mode; VMC.log does not record PQC), and
  every encryption, access and ransomware-protection setting, the encryption posture, the
  security advisories and the Security & Compliance Analyzer results, with Help Center links.
- Moved there from Settings (MFA, auto logoff, job and configuration backup encryption,
  immutability, inline/YARA scan), Infrastructure (security summary, encryption posture,
  advisories, configuration backup encryption), BP Review (Analyzer results), All jobs
  (encryption by job type), Cloud Connect (job encryption) and Tape (tape encryption check and
  hardware-encryption advice). Each old place keeps a pointer.
- PDF reorganised into numbered parts in reading order: best practice review, security
  posture, infrastructure, sizing, licensing, inventory detail.
- Header chips for the build against 13.1 and for FIPS mode. PDF encryption table gains a
  Cryptography row. BP Review findings and score unchanged.
- `Veeam_Advisor_v4.0.html` is the new locked snapshot; `tests/v4-security.test.js` added.
  See RELEASE-NOTES-v4.0.md.

## v3.0 update - 2026-11-17, visitor count on the hosted site (version stays v3.0)

- New: the hosted site sends one anonymous page view per visit to Azure Application
  Insights (resource "fred"), so the number of users can be seen under Usage > Users.
  It runs only over https from an `*.azurestaticapps.net` host; from file:// or an
  offline copy it does nothing. Sent: page address (no query or fragment), a random
  visitor id kept in the browser, a random session id. No log, config or finding data.
- No third-party script is loaded: the page view is a small inline script, so
  `script-src` is unchanged. `connect-src` (meta tag and staticwebapp.config.json)
  now allows only the resource's Application Insights ingestion host
  (eastus-8.in.applicationinsights.azure.com) instead of `'none'`.

## v3.0 update - 2026-11-16, scale-out tiers on the Resiliency map (version stays v3.0)

### Added
- **Resiliency map**: a scale-out repository box now lists its tiers: each performance
  extent, the capacity tier and (when enabled) the archive tier, with the rule between them
  ("move after 5 days, or at 80% full, encrypted"). Tier roles come from
  `CapacityTierSettings` / `ArchiveTierSettings`, since `ExtentsIDs` can list the capacity
  tier alongside the performance extents.
- **Jobs on the map**: estates with 41 to 150 jobs now draw every job as a one-line chip
  against the repository it writes to (it was repository totals only above 40). A dot marks a
  job that already has backup files on the capacity tier.
- **Backup files per job** (`StorageCounts` / `ObjectStorageCounts`) in the chip tooltip and
  the expanded repository table, split into performance and capacity tier for scale-out.
- The Repository details table says "performance extent", "capacity tier" or "archive tier"
  of the SOBR instead of "extent"; the map notes list the tiers too.
- **Save to PDF**: the map page has a new "Scale-out repository tiers" table (each extent, its
  role, used space, immutability, the policy into it, and jobs with files on the capacity
  tier), tiers under each SOBR in the repository table, and a per-job backup files column
  (performance / capacity tier). The embedded map image is the same drawing as the tab.

## v3.0 fixes - 2026-10-08, remaining audit items (version stays v3.0)

The audit items the first round left open. Each has a test in `tests/v3-fixes.test.js`.

### Fixed
- **Repositories**: a missing FreeSpace shows as unknown instead of 0 TB free and 0% used;
  repositories under 0.1 TB show GB/MB instead of "0 TB"; the total repository task capacity
  reads `{ Enabled: True, Number: 16 }` and skips disabled (unlimited) limits; an unlimited
  repository is sized for the estate's concurrent tasks instead of 1, with a note.
- **Parser**: Hyper-V hosts and clusters are added to VMware's in mixed estates; media pools,
  tape cleaning (worst library, not the last) and the appliance OS come from the right record;
  `CapacityTier: null` is not a tier; the Backup Map reads WeeklyGFS/MonthlyGFS/YearlyGFS.
- **Manual entry** no longer raises backup copy, immutability, GFS or Enterprise Manager
  findings, or a "VBR v13 on Windows" pass, from data only a log supplies.
- **Settings tab** rates a missing copy job or immutability as a warning when tape or a
  capacity tier exists, matching the findings.
- **Defaults**: every input that fell back to a default (source TB, retention) is
  listed; retention set in restore points is shown as such, with a note on sizing.
- **New check**: VSA reminder to confirm Veeam Updater 12.3.0.65 or later (KB4879), since the
  log does not record the Updater version.
- **UI and PDF**: loading a new log disables Export PDF until the next Calculate; platform
  support on the Infrastructure tab and the patch level ignore a capture from another server;
  the PDF map page lists target mismatches and tape; SureBackup unknown shows "Unknown";
  v12 wording on the Windows tab; inferred tape edge shown as a warning; repository CPU text
  says 1 core per 2 tasks; stray `&mdash;` text in the PDF replication table; more log values
  escaped.
- **Scripts**: the PowerShell QA script also checks object storage and external repositories.
- **Repository**: the advisory refresh workflow checks out full history, so its "maintainer
  commits" guard no longer blocks every run after main moves; the data builders refuse to
  write when a fetch comes back much smaller than the data already in the page.

### Not changed
- Proxy list and per-proxy RAM: telling proxies apart from other Data Mover hosts needs a
  real log with proxy records; left until one is available.
- The bot pull request still does not trigger `tests.yml` (needs an app token); the same
  checks run inside the refresh workflow.

## v3.0 fixes - 2026-10-08, deep audit (version stays v3.0)

From the 2026-10-02 deep audit of the tool, scripts and supplied logs. Each fix has a test in
`tests/v3-fixes.test.js` that runs the real page code on synthetic logs.

### Fixed
- **Stale results between logs**: loading a second log, or Reset, now clears form values,
  the cached Backup Map picture and the previous results.
- **Immutability**: read per repository from its own settings block; `Enabled: False` is no
  longer reported as immutable, and every tab uses the same per-repository answer.
- **Full repositories**: `FreeSpace: 0` now reads as 100% used, not 0%. The task limit is read
  from its own block (`Enabled: False` = unlimited).
- **Several collection runs in one log**: the newest complete run is used, and a finding says
  when a newer run was incomplete.
- **RTF logs**: a real RTF decoder replaces the tag stripper (escaped braces, code-page
  characters, Unicode).
- **Older backup copy jobs** (`Type: Backup` with `JobSourceType: Backup`) count as copies on
  every tab and on the Backup Map.
- **Coverage and SureBackup** count only scheduled jobs and the SureBackup jobs in the log.
- **VBR 11 and older** are flagged end of life instead of being treated as v13.
- **Encryption** row on the Infrastructure tab and in the PDF now agrees with the findings.
- **Backup Map capture**: parser and `VeeamAdvisor-MapCapture.ps1` agree on every section
  (object storage, copy jobs, gateways with spaces, n/a types, case of job names).
- **PowerShell scripts** are plain ASCII (Windows PowerShell 5.1 safe) and no longer accept
  any server certificate unless `-AcceptAnyCertificate` is given.
- **CVE-2026-58070 (KB4902)**: the advisory now says to change the Application-Aware
  Processing passwords; fixed v13 builds get a reminder.
- **Latest product updates** check: Veeam Updater also runs on Windows from 13.1 (KB4840).
- **Parser**: job count, source TB, retention (with units) and GFS keep counts now come from the
  primary backup jobs, one per job, instead of counters, replicas, copy jobs or disabled tiers.
  Platform lines no longer bleed into each other; VMware clusters are read; CDP, replication,
  Veeam ONE, tape drives and LTO generation (including LTO-10) come from the right records.
- **Unknown is not zero**: missing malware, virtual lab, Cloud Connect, retention and proxy
  hardware data now shows as unknown instead of a clean or invented value.
- **Licence**: dates in ISO, dotted and a/b/yyyy forms; an unclear day/month gives no badge;
  over-use is shown as over-use; the TB capacity licence is no longer labelled VUL; EpAgent jobs
  count as managed agents; workstation counts are compared with the licensed count.
- **Sizing**: one recommended proxy count on every tab; task load also sized from data volume;
  NIC speed limits throughput, not tasks; repository CPU at 2 tasks per core; no ReFS RAM for
  XFS; weekly GFS fulls not counted twice; 2.5 GbE read correctly; LTO-5/6/10 sized.
- **Findings**: absent fields raise no warnings; no "all encrypted" pass while a copy job is
  unencrypted; tape or a capacity tier lowers no-copy and no-immutability criticals to warnings;
  disabled copy jobs and tiers do not count as an offsite copy.
- **New checks**: failed collection sections, failed or warning jobs, scheduled jobs with no
  restore points, missing or disabled configuration backup, immutability longer than retention,
  backup copy retention shorter than primary, support contract expired or ending.
- **PDF**: names the source log and MapCapture; new Inventory detail page (repositories, proxies,
  replication, malware, Cloud Connect tenants, network, Azure); per-workload licence use and
  expiry; the map image uses light colours.
- **UI**: files that are not Veeam logs are rejected; an empty calculation clears the previous
  report; toast readable in dark mode; v12 Windows section labelled v12.

### Not changed
- Comma-decimal licence numbers are still read as dot-decimal: no log in hand shows the
  collector writing them, and guessing would misread thousands separators.

### Repository
- Regression tests run the real page code (`tests/harness.js`); `fixtures.js` removed.
- `tools/leak-check.mjs` blocks customer data in tracked files; tests, scripts and docs are
  not served by the site.
- The advisory refresh workflow no longer force-pushes over a maintainer's commits and runs
  the full checks itself.


## v3.0 fixes - 2026-10-02 (version stays v3.0)

Found by checking every tab against 37 distinct real VMC.logs (v12.1 to v13.0.2, including
Cloud Connect tenants, SOBRs with hardened extents, HPE StoreOnce, Hyper-V DR replica sites,
a VSA, standalone Veeam Agent, Veeam Recovery Orchestrator and Veeam Backup for Microsoft 365
logs, and truncated log-export runs). Repository type, backup count and immutability match
the log for every repository in all 32 complete VBR logs.

### Fixed
- **Backup copy jobs of type `BackupSync`** (copy jobs to a Cloud Connect or other
  repository that record only `TargetRepositoryType`) were not recognised: the Backup Map
  showed "No backup copy flows", their target repositories were reported idle and the copy
  count was 0. They are now counted as backup copy jobs. The target is inferred when one
  repository of that type exists; otherwise the Map lists the candidate repositories, and
  MapCapture output resolves the target.
- **Cloud Connect repositories** were reported as immutability "Not set". Immutability on a
  Cloud Connect repository is set by the service provider and is not recorded in the
  tenant's log; the Infrastructure, Repository, scorecard, Cloud Connect and PDF views now
  show "Set by provider / ask your service provider" and leave them out of the count.
- **SOBR extents** were reported as idle repositories. Extents of a SOBR that jobs use are
  now listed as extents. A SOBR counts as immutable when all its extents are.
- **Job counts from session counters**: `[Other] ConfBackup: 91` and
  `[SureBackup] SureBackupLite: 135` are activity counters, not job counts. Counts now come
  from the job records (or the authoritative `Job counts` line). This removes false
  "91 configuration backups" and "SureBackup jobs exist but no Virtual Labs" results.
- **Storage-snapshot immutability** (`SnapshotImmutability: { Enabled: False,
  ImmutabilityDays: n }` on a backup job) no longer sets the minimum immutability period.
- **Last repository list**: the scope now anchors on the section header, not on the
  `[VmcStats] =CURRENT REPOSITORIES=` line written after the list.
- **Other Veeam products**: Veeam Recovery Orchestrator and Veeam Backup for Microsoft 365
  logs were parsed as a VBR server (their version checked against VBR security advisories,
  followed by an empty report). Any non-VBR product log now gets the explanation the
  standalone Agent log already had, with product-specific next steps.
- **Incomplete logs**: a log that ends before the inventory sections (a `STARTLOGSEXPORT`
  run that stops after LICENSE INFORMATION) produced a full report from the default
  50 VMs / 5 TB / 5 jobs. It now reports the log as incomplete and shows no report.
- **Job settings on servers with no backup jobs**: "Guest processing disabled", "Storage
  latency control disabled" and "No GFS retention" used the estimated job count
  (VMs / 10) and fired on servers with no VM backup jobs. They now use the log's job count.
- **Agent job counts from counters**: `[Agents] EpAgentBackup: 63` was read as 63
  AgentBackup jobs (the type name matched inside the counter name). Job types now come from
  job records or the `Job counts` line, for every type.
- Backup copy encryption is read from `IsEncryptionEnabled` where the job records it that
  way. The Cloud Connect tab lists the provider's repositories and the jobs writing to them.

### Removed
- `audit.sh`. Its deny-list named the customer environments whose logs were used for
  validation, so the script itself carried customer-identifying data. The daily refresh
  workflow and the docs no longer reference it.

### Tests
- `confirm-bp-findings.js`: 14 new v3.0 assertions run the real `parseLog()` on synthetic
  logs covering each fix (100 assertions in total).


## Maintenance - 2026-10-01 (repository tooling; the tool itself is unchanged)

### Added - automatic refresh of the patch & vulnerability data
- `.github/workflows/refresh-advisories.yml`: daily GitHub Actions job that runs
  `tools/release-refresh.mjs` and opens or updates one pull request
  (`auto/refresh-advisories`) when Veeam publishes a new security advisory or build. The
  PR lists the new advisories (KB, CVSS, affected builds) and latest builds, and flags any
  parser warning, table drift or broken link for a maintainer. Tests and `audit.sh` run
  first; the version snapshot mirroring `index.html` is kept identical.
- `tools/build-advisories.mjs --stamp-after=N` (forwarded by `release-refresh.mjs`): if no
  advisory or build changed, keep the existing data date unless it is N days old, so the
  daily run produces a pull request only for real changes or a monthly re-verification.
  Prints `CHANGE:` lines summarising what changed.
- The page still makes no network requests: data changes arrive through reviewed pull
  requests and are embedded at deploy time.

### Changed - hosting
- `staticwebapp.config.json`: `routes` return 404 for `/tools/*` and Markdown files
  (`/*.{md,markdown}`), so the release scripts, README, CHANGELOG and release notes are
  not served by the Azure Static Web App.


## v3.0 - 2026-10-01 (major release)

Completes the enhancement plan. v2.3-v2.6 added security advisories, v13 upgrade readiness,
full Analyzer coverage and the resilience scorecard; v3.0 adds the remaining items and the
release tooling that keeps the embedded data accurate. See `RELEASE-NOTES-v3.0.md`.

### Added - Fast Clone sizing (Repository tab, PDF)
- Repositories that report Fast Clone (`IsReFsSyntheticEnabled`: ReFS block cloning, XFS
  reflink, supported dedup appliances) get a second total, **with Fast Clone**, next to the
  logical size. Per the v13 Help Center *Fast Clone* page, synthetic fulls - including
  synthetic GFS fulls - reference existing blocks; each is counted as the changes since the
  previous full, capped at a full (an upper bound for its unique blocks). Active fulls, and
  GFS points assigned to them, read the source again and stay full size.
- The logical size remains the planning figure; the 1.2x overhead is unchanged. The note
  explains the limits (only Fast Clone repositories, rehydration when copied, Windows dedup
  disables Fast Clone).

### Added - Platform support (Infrastructure tab, BP Review, PDF)
- VMC.log records no ESXi, vCenter or Hyper-V versions, so `VeeamAdvisor-MapCapture.ps1`
  gains a read-only **Section 7**: `Get-VBRServer` (Type, ApiVersion, Info) and
  `Get-VBRBackupServerInfo` (build, patch level).
- Hosts are compared with ranges embedded from the Help Center supported-platform pages:
  v13 ESXi / vCenter 7.x-9.1 and Hyper-V 2016-2025; v12 6.x-9.0 and 2012-2025. Versions that
  cannot be read, newer than listed, Azure Local, SCVMM and Cloud Director are **Check** -
  never guessed. A BP Review finding (critical) lists unsupported hosts.
- Without a MapCapture, the section says how to get the versions.
- The captured **patch level** is passed to the security-advisory check when its build
  matches the log, settling fixes that do not change the build number (e.g. P20230223).

### Changed - Version-correct Help Center links
- With the toggle on **v12**, links to current topics point at Veeam's archived v12 copy of
  the same topic (`helpcenter.veeam.com/archive/backup/120/<guide>/`), choosing the Hyper-V
  guide on Hyper-V estates. Topics with no v12 copy keep their current link. Upgrade-
  checklist and platform links always stay on v13 (they describe the v13 target).
- 17 legacy links (`docs/backup/vsphere/*`, `docs/backup/agents/`, `docs/one/deployment/`,
  `docs/one/reporter/...`) normalised to their current topics.

### Added - Release tooling (maintainer's machine only; the page never fetches anything)
- `tools/build-links.mjs` - checks every Help Center and Veeam KB link against the
  knowledge-service topic index (Help Center returns 403 to automated requests, so HTTP
  checks cannot tell good links from broken ones), lists each link's topic title to catch
  wrong-page links (`--titles`), and writes the `VA_LINKS12` map. Current result: 75 Help
  Center links and 13 KB links, all valid.
- `tools/release-refresh.mjs` - runs `build-advisories.mjs` and `build-links.mjs`, then
  reports drift between the hand-maintained tables and current Help Center content: the
  platform matrix (`VA_PLAT`), Analyzer keys (`VA_SCA`), and the v13 upgrade minimum build
  and Cloud Connect tenant minimum (`VA_UPG`). `--check` writes nothing.
- `VeeamAdvisor-PowerShell-QA.ps1` Module A no longer requests Help Center / KB pages (a
  403 was recorded as "page exists"); it defers those links to `build-links.mjs`.

### Tests
- `confirm-bp-findings.js` layer 1g (15 assertions): Fast Clone arithmetic, v12 and v13
  platform matrices, patch-level hookup, MapCapture Section 7 parsing, and the v12 link
  rewrite - each against the real function in `index.html`. 86 assertions in total.
- Validate against your reference logs (`node confirm-bp-findings.js <logs-folder>`) and a
  live MapCapture run before deploying.


## v2.6 - 2026-10-01

Adds a resilience scorecard: one view of checks the tool already makes.

### Added - Resilience scorecard (BP Review tab and PDF)
- Seven areas, judged against the 3-2-1 rule (Help Center: *Planning and Preparation*,
  step 4) and the Security & Compliance Analyzer: offsite copy, immutable or offline
  media, backup encryption, configuration backup, MFA for the backup console, malware
  detection, and recovery verification (SureBackup).
- Each row says what the log shows - **Met**, **Partly met**, **Not met** or **Not in
  log** - and links to the BP Review finding that covers it, plus the Help Center topic.
- Tape jobs or a scale-out capacity / archive tier without a backup copy job, and tape
  without an immutable repository, are *Partly met*: the Help Center counts them, but the
  log cannot show that they hold a copy of every backup or that tapes are offline.
- Service providers get *Partly met* (verify) rather than *Not met* for copy, immutability
  and inline scan, matching the existing findings.
- It is a summary, not a new score: the BP score is unchanged.
- Four-eyes authorization (v13) is not recorded in VMC.log, so it is listed as a console
  check with a Help Center link.
- BP Review findings now carry anchors (`#bpf-N`) so the scorecard can link to them.
- `confirm-bp-findings.js` layer 1f (9 assertions) drives the real `vaResilience()`.


## v2.5 - 2026-10-01

Full Security & Compliance Analyzer coverage, worded the way Veeam words it.

### Changed - one rule map for the BP Review tab and the PDF
- The tab and the PDF used two separate maps (29 and 35 keys) that disagreed on labels and
  links. Both now use one map, `VA_SCA`, covering all **70** `VBRBestPracticeType` keys in
  the v13 Veeam PowerShell reference (plus two older key names the tool already knew).
- Each check shows Veeam's own **title**, **what Veeam checks** (the check condition) and
  **why it matters**, from the v13 Help Center *Security & Compliance Analyzer* page, with
  a link to the relevant Help Center topic.
- Each check shows which Analyzer **list** it belongs to - *Windows*, *Linux / appliance*
  or both - and the section says which list applies to this backup server.
- Checks are grouped as Veeam groups them: Backup infrastructure security, Product
  configuration, plus Earlier-version checks for keys retired in v13.

### Added
- Linux / Veeam Software Appliance checks: Secure Boot, SELinux, auditd with log
  forwarding, FIPS mode, ASLR, TCP syncookies, world-writable directories, legacy services
  (rlogin / telnet / rsh), local password policy, audit binary ownership.
- Newer product checks: hardened repository SSH disabled and not used as a proxy,
  Compliance mode for immutable object storage, HA cluster, reverse incremental, backup
  server outside the production domain, saved-credential and encryption-password complexity.
- **Every status is read**, not just violations: *Suppressed* checks (excluded from the
  Analyzer) and *Unable to detect* checks are listed for review; passed checks are counted.
- Keys not in the map are shown with their raw name and a note, never dropped.
- `confirm-bp-findings.js` layer 1e (7 assertions) checks the map against the v13 enum.


## v2.4 - 2026-10-01

Adds a v12 -> v13 upgrade readiness check, run offline against the Veeam v13 Upgrade
Checklist.

### Added - Upgrade readiness (v12 servers only)
- **Blockers**: a build below 12.3.1.1139 (v13 needs 12.3.1 or later - update within v12
  first); a support contract that ends before the release date of the latest v13 build (the
  installer requires support active on the build's release date).
- **Actions**: backup server below the v13 minimum of 8 cores and 16 GB RAM; upgrade order
  for Veeam ONE, Enterprise Manager (on the same machine: upgrade VBR straight after, no
  restart) and Veeam Backup for Microsoft 365 on the same machine; Cloud Connect provider
  tenant minimums (VBR 12.3.2.3617, Agent for Windows / Linux 6.3.2, Agent for Mac 2.3.1);
  CDP policies to disable; enterprise application plug-ins below 12.3.2.4165, which stop
  working; an encrypted configuration backup immediately before upgrading.
- **Checks** the log cannot confirm: agent versions (Windows / Linux below 6.3.1, Mac below
  2.3.1, AIX / Solaris below 4.6.1 stop working), Cloud Connect tenant (the provider must
  upgrade first), vSphere 7.0+ / Cloud Director 10.4+, file copy jobs targeting the backup
  server, file to tape sources migrating to inventory objects, reverse incremental
  (deprecated for new jobs), SOBR immutable extent settings.
- A list of items the log does not record (supported OS, disk space, port 443,
  certificates, PowerShell 7, legacy backup formats, nested paths, Hardened Repository /
  FIPS, NTLM, trusted hosts, pre-upgrade job state).
- Shown on the Infrastructure tab, as a BP Review summary finding, and in the PDF. Nothing
  appears for a v13 server.
- `confirm-bp-findings.js` layer 1d (12 assertions) drives the real `vaUpgradeReadiness()`
  with synthetic data.


## v2.3 - 2026-10-01

Adds an offline security-advisory check and makes "nothing leaves the browser" a rule the
browser enforces.

### Added - Security advisories for the detected build
- The full build number in the VMC.log (e.g. `12.3.2.4165`) is checked against the Veeam
  Backup & Replication v12 and v13 security advisories - CVE, CVSS score and fixed build -
  and against the latest build per release line from KB2680.
- **BP Review finding**: critical when any applicable CVE scores CVSS 9.0 or higher, a
  warning otherwise, and a passing (or informational, if a newer build exists) result when
  no advisory applies.
- **Infrastructure tab**: a Security advisories table (advisory, CVE, CVSS, issue, fixed
  build) with a link to each KB article. **PDF**: matching section.
- CVEs are filtered by **deployment type** (Windows-based server vs Veeam Software
  Appliance) using each advisory's "Affected Deployment Type".
- Fixes the log cannot show are flagged for verification: the KB4724 hotfix for
  12.3.0.310 (build number unchanged) and patch P20230223 for 12.0.0.1420.
- Data older than 90 days triggers a warning that newer advisories may exist.
- Enterprise Manager advisories are not included (the EM build is not in VMC.log).

### Added - `tools/build-advisories.mjs`
Release-time script (Node 18+, no dependencies) that reads the public advisories and KB2680
from knowledge.veeamiq.com and rewrites the dated `VA-ADVISORIES` block in `index.html`.
It warns and exits with code 2 for any v12/v13 advisory it cannot parse; irregular articles
go in a small `MANUAL` table with the KB cited (currently KB4424). The browser never runs it.
Data in this release: 11 advisory entries, as of 2026-10-01; latest builds 12.3.2.4854 and
13.1.1.18.

### Changed - Network lockdown
- `index.html` and `user-guide.html` carry `<meta http-equiv="Content-Security-Policy"
  content="connect-src 'none'">`, so the browser blocks any fetch/XHR/WebSocket from the
  page - including when opened as a local file.
- `staticwebapp.config.json`: `connect-src 'self' https://api.anthropic.com` ->
  `connect-src 'none'` (nothing in the tool used it).

### Tests
- `confirm-bp-findings.js` layer 1c: loads the real `vaBuildCheck()` from `index.html` and
  drives it with fixed synthetic advisories (affected range, deployment-type filter,
  same-build patch handling, latest-build flag, non-v12/v13 builds), plus a shape check of
  the embedded data. 13 assertions; total 43.
- `audit.sh`: v12/v13 build numbers in the advisory data are recognised as builds, not IPs.

### Files
- `index.html` and `Veeam_Advisor_v2.3.html` (new locked snapshot) carry v2.3;
  `Veeam_Advisor_v2.2.1.html` is the retained v2.2.1 snapshot.
- `tools/build-advisories.mjs` added; `user-guide.html`, `README.md`, `audit.sh` and
  `.github/workflows/tests.yml` updated.

## v2.2.1 - 2026-09-30

Accuracy release. Every sizing figure, finding and UI path was re-checked against the
Veeam Backup & Replication v13 Help Center (and the v12 Help Center for v12 mode). No new
features; findings that were wrong or unsourced are corrected, softened or removed.

### Fixed - findings that were wrong
- **Remove deleted items data** was reported backwards. The setting *deletes* data for
  VMs no longer processed after N days; when it is off, that data stays in the repository
  indefinitely. The "Deleted VM retention disabled" warning is gone; when the setting is
  on, an informational item advises keeping N at 7 days or more (Help Center guidance).
- **WAN accelerators** are no longer described as deprecated - they remain a supported
  feature for off-site backup copy and replication in v12 and v13.
- **Agent licensing on socket licences.** A per-socket licence allows at most 6 agent
  instances (or the socket count if fewer); only agents inside VMs on socket-licensed
  hosts are covered by sockets. The Agents tab and PDF now say so, and a new BP Review
  finding fires when detected agents exceed the allowance.
- **Security & Compliance Analyzer descriptions** now match the real checks:
  `ViProxyTrafficEncrypted` = host-to-proxy encryption in NBD mode (NBDSSL);
  `ManualLinuxHostAuthentication` = *Add unknown hosts to the list manually*;
  `LossProtectionEnabled` = Enterprise Manager encryption **password** loss protection;
  `LinuxServersUsingSSHKeys` = password-based authentication on Linux servers.
  MFA and auto-logoff paths corrected to *Users and Roles -> Security*.
- **Inline malware scan** is a global setting (Malware Detection -> Encryption Detection),
  not a per-job option. **YARA** is used in scan backup / SureBackup, so it is now
  informational rather than a "disabled" warning.
- **VSA finding inverted.** "VSA deployment requires v13 - upgrade to v13" was shown to
  v13 Windows servers; removed. The v12 finding no longer claims hardened repositories or
  immutability are v13-only.
- **Backup Map PNG / PDF image** failed silently under the deployed CSP
  (`img-src 'self' data:` blocks `blob:` images). The rasteriser now uses a `data:` URL.

### Fixed - sizing
- **Proxmox / Nutanix AHV / KVM and other worker platforms** are sized as workers
  (6 vCPU / 6 GB for 4 tasks, +1 vCPU and +1 GB per extra task) instead of the
  general-purpose NAS rate (4 GB + 4 GB/task), which overstated RAM roughly 4x.
- **Concurrent jobs** are no longer `jobs x 1.15` (more concurrent jobs than exist);
  worst case is all configured jobs. The unsourced "80-100 concurrent jobs optimal"
  warning is removed.
- **v12 backup server** uses the v12 Help Center formula: 4 cores, 8 GB + 0.5 GB per job.
- **VSA Disk 1** follows the Help Center bands - 480 GB up to a few hundred workloads,
  960 GB up to a few thousand, multi-TB above (applied as <=500 / <=3,000 VMs / 2 TB).
- **Proxy tables** use 2 tasks per core throughout (Help Center) and the platform RAM rate;
  the Virtual/Physical comparison rows and the per-proxy RAM check now agree with the
  headline proxy figure. Hyper-V placement advice corrected (on-host or off-host; HotAdd
  is VMware-only).
- **Tape sizing** uses the entered daily change rate instead of a fixed 10%.
- **Windows sizing table:** Windows Server 2016-2025 supported; PostgreSQL 17 is the v13
  default; SQL Server Express limit 50 GB (2025) / 10 GB (earlier); disk and log figures
  without a Veeam source are labelled as tool estimates.

### Changed - unsourced or misleading guidance
- 14-day immutability "minimum" -> informational (Veeam sets no minimum).
- Removed: StoreOnce "up to 90%" efficiency loss, "1 gateway per 200 connections",
  "1 NAS proxy per 10 TB", "<=30 VMs per job" (now one <=300 rule), GFS "minimum".
- Block size: 1 MB and 4 MB are both accepted; smaller blocks are informational.
- Compression: no "Auto" level exists; Dedupe-friendly is accepted on dedupe appliances.
- UI paths corrected: health check (Storage -> Advanced -> Maintenance), storage latency
  (General Options -> I/O Control), malware review (Inventory -> Malware Detection),
  encryption (Storage -> Advanced -> Storage), email notifications (Options -> E-mail).
- CDP described as an RPO of seconds (not sub-second). VSA text no longer says it
  "eliminates OS patching" or that local disks can be added online.
- Help Center links that pointed at unrelated pages now point at the matching v13 topics.

### Files
- `index.html` and `Veeam_Advisor_v2.2.1.html` (new locked snapshot) carry v2.2.1;
  `Veeam_Advisor_v2.2.html` is the retained v2.2 snapshot.
- `user-guide.html`, `README.md`, `Veeam_Advisor_v1.0_Calculations.txt` and `audit.sh`
  updated to match.
- `confirm-outputs.js` removed (it loads the Fleet tool removed in v2.0 and could not run; the
  v2.0 release notes already listed it as deleted).
- `VeeamAdvisor-PowerShell-QA.ps1`: Module A URL list corrected to the pages the tool links to
  (several labels pointed at unrelated pages), 404s now fail correctly under PowerShell 7, and
  the connection falls back between ports 9392 and 443.
- PowerShell version notes updated: Veeam PowerShell v13 requires PowerShell 7 (current docs:
  7.6.3 or later), not 7.4.7.
- Remaining wrong links in the tool fixed (Cloud Connect pages pointed at Enterprise Manager,
  guest processing at the storage-snapshot page, config backup at Credentials Manager, File Copy
  at Backup Copy), and the All jobs agent note no longer says standalone agents are free.
- `README.md`, `user-guide.html`, `Veeam_Advisor_v1.0_Calculations.txt`,
  `POWERSHELL-REVIEW-v2.0.md` and `RELEASE-NOTES-v2.0.md` corrected for stale or incorrect
  statements (tab count, Fleet references, agent model, NIC speed, port behaviour, repository
  cmdlets, superseded v1.0 formulas).

## v2.2 - 2026-09-29

Adds an encryption-posture surface and promotes the tape-map and coverage work that
was staged under v2.1.01 into a proper minor release. Everything from v2.1.01 ships
here unchanged; v2.2 adds the encryption surface on top and bumps the version stamps.

### Added

#### Encryption posture (Infrastructure tab) - three tiers
A new Encryption section on the Infrastructure tab, below Security posture, reporting
encryption at rest and in transit across three tiers:

- **Infrastructure summary**: a two-panel at-rest / in-transit block. At-rest shows a
  headline state (Encrypted / Partial / Not encrypted) with the encrypted-job count,
  repository immutability, and config-backup encryption. In-transit shows Disabled or
  Not-flagged.
- **Per backup job (with retention)**: each job's encryption state beside its retention,
  sorted unencrypted-first, so an unencrypted long-retention job (the highest exposure)
  leads. Job names show as IDs unless a MapCapture is loaded.
- **Per repository**: repository immutability, the repository's real at-rest protection.

Each off / unencrypted item carries a remediation line and a KB link
(`data_encryption.html?ver=13`; `hardened_repository.html` for immutability;
`config_backup_encrypted.html` for config backup).

The encryption posture is also included in the **PDF export**, on the Infrastructure
page below Security posture: the at-rest / in-transit summary, the per-job tier (with
retention, unencrypted rows highlighted) and the per-repository immutability tier, with
the same BPA in-transit caveat.

Honesty constraints, deliberate: in-transit is recorded by the log only when Veeam's BPA
flags it off, so it is never shown as a confirmed "on" - only Disabled or Not-flagged.
VMC.log carries no per-repository storage-encryption field (StorageEncryptionEnabled
appears only on config-backup records), so Tier 3 reports immutability rather than an
encryption field that does not exist. Per-job encryption is read once per distinct job
(the first Encryption:{Enabled} block), not per storage sub-block, to avoid the
over-counting that inflated earlier drafts.

#### PowerShell scripts - encryption / immutability / tape validation
All three companion scripts updated for v2.2:
- `VeeamAdvisor-MapCapture.ps1` sections 1 and 2 now emit per-repository immutability and
  storage encryption, and per-job encryption and retention, so the encryption tables show
  real names and can be confirmed against live VBR.
- `VeeamAdvisor-PowerShell.ps1` (cmdlet validation) B-4 and B-5 now assert the
  immutability and job-options APIs the encryption posture reads, and B-11 validates the
  tape media-pool / library / drive / server cmdlets behind the tape features.
- `VeeamAdvisor-PowerShell-QA.ps1` (scoring-logic validation) adds C-5b covering the
  three-tier posture states (at-rest on/partial/off, in-transit off-vs-not-flagged, and
  per-repo immutability), and its encryption KB link is corrected to the ver=13 URL.

### Fixed

#### Repository immutability missed in the Value/Unit log format
Immutability was parsed only from `ImmutabilitySettings: { Enabled: ... }` and
`BackupImmutability: { Enabled: ... }`. A third, common format -
`ImmutabilitySettings: { Value: 7, Unit: Days }`, emitted by LinuxHardened / Veeam
appliance repositories, which has no `Enabled` key (a `Value` > 0 is itself the enabled
signal) - was missed, so those repositories were shown as **not immutable / "Not set"**
on the Repository and Encryption tabs and were dragging the Best Practice score. All
three formats are now recognised, the lock-period days are extracted from the Value form,
and the estate-wide immutability minimum falls back to the per-repository days when the
`ImmutabilityDays` token is absent.

### Changed

- Version stamps bumped to v2.2 (title, hero pill, PDF footer, header comment).
- The tape Resiliency-map work and the combined-protection coverage rework, previously
  staged in the v2.1.01 working copy, are now released as part of v2.2.

### Notes

- The Proxmox / HPE VME / Nutanix / KVM coverage paths remain built-to-spec and are not
  yet validated against real logs.
- The PowerShell scripts validate the cmdlets and scoring states the v2.2 features rely
  on; they are not a substitute for running against a live VBR server before release.


## v2.1.01 - 2026-07-24

Tape work, in three parts: the original defect fixes to tape parsing and reporting,
plus two feature additions folded into the same release - a scored tape best-practice
ruleset, and tape on the Resiliency Map. The feature work extends the parsed data model
and adds a section to the MapCapture PowerShell companion, so this release is broader
than a defect-only micro patch despite the patch-level version.

### Fixed

#### Tape generation is read from the drive model instead of assumed
The LTO generation was matched with `/LTO-?(\d)/`, which never matches a library
that identifies its drive by Ultrium generation alone - `Ultrium 7` carries no
`LTO` token. The generation was therefore lost on those libraries and the tape
sizing silently fell back to LTO-9. `Ultrium <n>` is now matched as well and maps to `LTO-<n>`. The Tape
tab's generation selector and its opening estimate both start from the detected
drive, with the detected model shown beneath the selector. Where no generation can
be determined the previous LTO-9 default is unchanged.

#### PDF export no longer contradicts the Tape tab
The PDF's tape capacity estimate called `tapeCalc(d,'LTO-9',false)` with the
generation also hardcoded into its headline, its "Tapes required" row and its
footnote. Because `recalcTape()` wrote only to the DOM, changing the generation on
screen left the export on LTO-9 with no way for a reader to tell. The selection is
now persisted and read back by `exportPDF()` through a single resolver, so the PDF
always states the generation and capacity basis actually in effect, and names the
drive detected in the log. Where an older generation is in use the understatement
is proportional to the capacity difference - roughly threefold between LTO-7 and
the previously assumed LTO-9.

#### Media pool counts were derived from job records, not pool records
`gfsMediaPools` and `regularMediaPools` matched `MediaPoolType: <x>`, a field that
appears only on tape *job* records. The counts therefore described jobs pointing at
a pool type rather than pools configured: over-counting wherever several jobs share
a pool, and missing any pool no job currently targets - including a configured GFS
pool, which would leave the "no GFS media pool" warning firing incorrectly. Both
counts now come from the `[MediaPools]` records themselves and reconcile against
`MediaPoolsCount`. Collections with no `[MediaPools]` records fall back to the
previous behaviour.

#### `ParallelDrivesCount` could be read as the tape drive count
`/DrivesCount[:\s]*(\d+)/` also matches the `ParallelDrivesCount` media-pool
setting. It resolved correctly only because the estate-wide line happens to appear
first in the log. Anchored with `\b`.

#### Tape library count was read from a per-server field
`TapeLibrariesCount` appears on each `[TapeServers]` record and is scoped to that
server, so an estate with more than one tape server reported only the first
server's libraries. Now read from `LibrariesCount` in the estate-wide
`Tape infrastructure` block.

#### Tape job types linked to the wrong documentation
Both **File to Tape** and **VM to Tape** in the jobs-by-type reference pointed at
the Backup Copy help page. They now point at `file_to_tape_jobs.html` and
`backup_to_tape_jobs.html` respectively.

#### PDF header reported the wrong version
The exported PDF still carried a `Veeam Advisor v2.0` stamp after the v2.1 release.

### Added

#### Protection coverage reworked - combined protection with a reliability gate
Coverage previously counted backup jobs only and clamped the total to the discovered VM
count, which produced confidently-wrong figures in both directions: estates whose job VM
counts overshot the inventory (overlapping jobs, host/cluster-level jobs) were reported
as a green ~100%, while replica-first estates were reported as near-zero "unprotected".
Coverage now counts combined protection - backup + replica + agent - and applies a
reliability gate: when the inputs are ambiguous (counted protections exceed discovered
VMs, or an active job holds backup data but does not enumerate its VMs) the percentage is
withheld and a floor-ceiling range is shown with the reason, at info severity rather than
a pass/fail badge. When the inputs are clean a real percentage is shown as before. This
changes the coverage figure in existing reports - an estate that read "100% OK" may now
read "can't be reliably estimated", which is the intended correction.

The estimate sums VM counts across job lines regardless of platform, so VMware, Hyper-V,
Proxmox, HPE VME, Nutanix AHV and KVM all feed in. It is validated against real logs for
VMware and Hyper-V; the Proxmox / HPE VME / Nutanix / KVM paths are built to the
documented token pattern and covered by synthetic fixtures but are not yet validated
against real logs - re-verify when such a log is available.

#### Coverage cross-checked against the authoritative JOB TYPE COUNTS section
The log's "Job counts: { VDDKBackup, BackupHV, ReplicaVMware, ReplicaHV, ... }" section is
the collector's own per-type job tally. Coverage now reconciles the jobs it counted
against this section (for the VMware/Hyper-V types the section keys) and flags a shortfall
as a reliability reason. This surfaced and fixed a related defect: backup-copy jobs
(Type: Backup with JobSourceType: Backup, which source from other backups rather than
protecting new VMs) were being counted as primary backup jobs, inflating both the job
count and the VM-count sum. Copy jobs are now excluded from the primary-coverage tally
(still counted for the 3-2-1 / backup-copy checks). After this fix the jobs counted match
the authoritative section exactly across the validation logs.

#### Media pool inventory - media reported even without an active tape job
Environments can hold tape media pools and cartridges with no tape server, library,
drive or backup job configured - decommissioned tape setups, or media imported and
catalogued from another system. The tool previously counted these pools but showed
nothing about them and reported "no tape infrastructure", silently dropping the media.
The Tape tab (and PDF) now list every media pool - type, cartridge count, capacity,
remaining and used - whenever any pool exists, with a per-pool record deduplicated
across the log's repeated collection runs. When media exists but nothing writes to it,
a distinct banner explains that state (rather than a bare "no tape") and an advisory
flags idle Imported / Unrecognized / Retired media for review. The sizing estimate is
now labelled a hypothetical planning figure whenever no tape backup job exists, so it
is not mistaken for a finding about existing tape.

#### Tape best-practice checks (scored)
The Tape tab's fixed advice table is now a scored best-practice table, matching the
other BP tabs. Ten checks read the actual configuration from the log and rate it:
drive cleaning (required, cleaning tapes present, auto-clean), job encryption, air
gap and offline-media tracking / vault, free-media headroom against media-set and
retention policy, manual vs scheduled jobs, job notifications, WORM media, parallel
drive limits against physical drive count, GFS on tape, and hardware compression by
job type (off for image backups, on for file-to-tape). Each row appears only when the
log carries the fields it needs, so a partial collection yields fewer checks rather
than wrong ones. The generic single-GFS-job guidance is retained below as reference.
The scored results also render in the PDF export.

Severity uses the existing BP-table vocabulary (Pass / Warning / Critical / Info).
Scoring is Tape-tab-local for this release and is not yet folded into the overall
Best Practice score, so existing report scores do not move.

#### Tape on the Resiliency Map
Tape jobs were previously counted and excluded from the map. They now render as a
terminal "Tape archive" node with an edge from each repository that feeds a VM-to-tape
job. Source resolution has three cases: edges are drawn from ground truth when the
MapCapture PowerShell output is present; inferred (and drawn dashed, with a warning)
from a single VM-to-tape job when it is not; and deliberately not drawn at all when two
or more VM-to-tape jobs make attribution ambiguous without the capture - the map does
not guess. File-to-tape jobs are shown as a separate ingress, not a repository edge,
because they source from files rather than a repository.

`VeeamAdvisor-MapCapture.ps1` gains Section 6 (TAPE): `Get-VBRTapeJob` with its source
objects - the source backup-job GUIDs the log records only as a count - plus
`Get-VBRTapeMediaPool` / `Get-VBRTapeLibrary` / `Get-VBRTapeDrive` / `Get-VBRTapeServer`
for real names. This is the companion change that makes multi-job tape edges exact
rather than inferred.

### Notes

- The tape estimate still takes its source size from the environment total, which
  includes replica source data that never reaches tape; scoping that to backup-job
  source is deferred because it changes figures in existing reports.
- The estimate still models daily increments even where every tape job reports
  `IsIncrementProcessingEnabled: False`. Deferred for the same reason.
- The tape BP checks are Tape-tab-local; folding them into the overall Best Practice
  score is deferred so existing report scores do not move.
- The map's inferred tape edge (single VM-to-tape job, no capture) is a best-effort
  attribution; run MapCapture.ps1 for exact source-job resolution.
- The QA and full-test PowerShell scripts still validate tape only at the
  `Get-VBRTapeJob` count level and do not yet assert the new Section 6 fields.

### Changed

#### Tab row moved to the top of the results panel as a sticky toolbar
The tab navigation (VSA, Repository, BP Review, Tape, Resiliency map, ...) was
previously rendered below the summary stat cards and infrastructure overview. It now
renders at the top of the results panel and stays pinned while scrolling, so any tab
is reachable from anywhere in a long report. The results card's corner-clipping
(`overflow:hidden`, which silently disables `position:sticky`) is overridden only for
that card via a scoped class, leaving every other card's clipping intact; tab-switch
behaviour is unchanged. The toolbar is not shown in print/PDF export (that output is
built separately), so exports are unaffected.

#### User guide brought up to v2.1.01
`user-guide.html` updated to match this release: version stamps (title, hero, footer);
the Tape tab description (media inventory, scored best-practice checks, detected LTO
generation); tape on the Resiliency map (terminus node, capture-resolved vs inferred
edges, source-job limitation of the log); the reworked protection-coverage note
(combined backup + replica + agent, reliability gate, Job-type-counts cross-check,
backup-copy exclusion); the sticky tab toolbar; a "New in v2.1.01" callout; and four
new FAQ entries (coverage range, orphaned tape media, LTO generation, and coverage
withholding).

## v2.1 - 2026-07-19

### Added

#### Theme controls - Light / Dark / Custom colours
Three buttons sit above the Import card. **Light** forces the light palette and
**Dark** forces the dark palette, both ignoring the OS setting; neither honours the
custom palette. **Custom colours** opens an editor and applies a user-defined scheme.
The active mode is written to `<html data-theme>` and persisted in `localStorage`
(`va-theme`).

#### Custom colour scheme editor
A panel to the right of the upload box (stacking below it on narrow screens) lists the
full 18-entry palette - surfaces, text, borders, and the green/blue/amber/red/indigo
status colours plus their tints - each with a live swatch and a **hex-only** text field.
Editing a field and leaving it (blur, or Enter) validates the value, updates the swatch,
and live-previews the change; `#rgb` shorthand and a missing leading `#` are accepted and
normalised to `#rrggbb`, and an invalid entry reverts to the last good value. **Save &
apply** persists the scheme (`va-custom-palette`); **Reset to default** restores the dark
seed; **Close** collapses the editor while keeping the colours applied. Custom mode ignores
light/dark entirely and applies the user's colours regardless of the OS setting.

#### Flash-free theme bootstrap
A tiny self-contained script in `<head>` sets `data-theme` (and re-injects a saved custom
palette) before first paint, so the page never flashes the wrong scheme on load.

#### Portable scheme code - carry a custom palette between browsers
The custom editor gains **Export code**, **Copy**, and **Import**. A scheme code is a
compact, version-tagged string (`VA1-` followed by the 18 hex triplets in palette order)
that captures the whole palette as text, so a scheme can move between browsers and machines
 -  which `localStorage`, being per-browser by design, never does. Import tolerates dashes,
spaces, newlines, and mixed case, and rejects anything that isn't a full valid palette.
Copy uses the Clipboard API when present and falls back to `execCommand`/manual selection,
so it works even under `file://` where the Clipboard API is often unavailable.

### Changed

- **Dark is now the defined default colour scheme.** With no saved preference the tool
  opens in dark rather than following the OS setting. The `prefers-color-scheme` rule is
  retained as a no-JS fallback.
- The results column is wrapped in a `.col2` grid container so the custom-scheme panel can
  render above the sizing card in the right column. Internals of the sizing card unchanged.
- Seed palette for a new custom scheme is the dark palette, so an untouched custom scheme
  looks like dark mode.
- **Theme persistence is now browser-agnostic.** Mode and palette reads/writes route through
  a small storage shim that uses `localStorage` when the browser allows it and an in-memory
  mirror otherwise, so switching Light/Dark/Custom behaves identically in every browser and
  mode - including private windows and `file://` contexts that block storage. Only
  cross-reload persistence degrades there; the portable scheme code above is the escape hatch
  for moving a scheme in those cases.

### Notes

- **Print/PDF stays light.** Every forced-theme rule - and the runtime-injected custom
  palette in `<style id="vaCustomTheme">` - is scoped inside `@media screen`. The
  `@media print { :root { ... } }` reset therefore remains the last word for `window.print()`,
  so a forced-dark or custom scheme never bleeds dark text onto a white page.
- Custom hex input is validated against `^#[0-9a-fA-F]{6}$` and only ever written into CSS
  custom properties via a generated stylesheet - no user text reaches the DOM unescaped.
- Validation: `node --check` on both script blocks; headless jsdom harness driving the
  buttons, swatch edits, save/reset/close, reload persistence, corrupt-palette fallback,
  the export->import round-trip (with tolerant/rejecting parse cases), and a fully
  storage-blocked browser (73 assertions across 14 tests, 0 failures); zero jsdom load
  errors; existing version toggle and core functions (`calculate`, `parseLog`, `exportPDF`)
  unaffected.


## v2.0 - 2026-07-09

### Added

#### MapCapture.ps1 remote server & credential support
The capture script now accepts `-VBRServer <host>`, `-Port <n>` and `-Credential` so it can be run
from a management workstation against a remote VBR server, instead of only locally. With no
`-VBRServer` it behaves exactly as before (local-first: cert-bound machine name on 443, then
localhost:443, then localhost:9392). When a remote host is given on the default port 443 it also
falls back to 9392 for a v12 remote. Still read-only (zero write cmdlets).

#### Cloud Connect provider relationship panel on the map
When a PowerShell capture shows the server hosts Cloud Connect tenants, the Resiliency map now
renders a provider panel: each tenant and the provider repository its data lands in (e.g. tenant
"end" -> SP repository), plus the cloud gateway. It states plainly that the tenant's backup jobs run
on the tenant's own VBR and are not in this server's data, so it shows the tenant->repository
relationship rather than implying job-level topology it cannot see. The panel appears only for a
server that actually hosts tenants.

#### capture Sections 2 and 4 now enrich the map
Previously only Sections 1, 3 and 5 of a PowerShell capture were consumed. Now:
- **Section 2 (job -> repository, ground truth):** each job's real IncludedSize replaces the
  log-inferred size, and where the log's target repository disagrees with the server's
  TargetRepositoryId the map flags it (per-job and as a summary warning).
- **Section 4b (configuration backup):** the config-backup job is enriched with its real name,
  encryption state and last result.
- **Sections 4c/4d (Cloud Connect provider):** when the captured server hosts tenants, the map
  notes it as a Cloud Connect provider with its tenant and gateway counts.
All parsing is block-scoped to its section and degrades gracefully on older captures that predate
these sections. Without a capture, behaviour is unchanged.

#### Backup Map tab
A new tab renders the job -> repository -> repository topology as a diagram, plus a matching
table and a PDF page.

**The linkage was already in the log**, under asymmetric field names that are easy to miss:

| Job type | Target field | Source field |
|---|---|---|
| `Type: Backup` | `BackupRepository: <guid>` | - |
| `Type: BCSMPolicy` (backup copy) | `RepositoryID: <guid>` | `SourceBackupJobs: [<guid>...]` |

There is no `BackupRepositoryID` or `TargetRepositoryID` field anywhere in the reference logs. Across
across the reference logs, nearly every storage-bearing job declares a target repository, and **every target
that is a real GUID resolves to a parsed repository**.

Three defects in the source data that the parser has to survive:

- **GUID case is inconsistent.** Some logs write `SourceBackupJobs` in upper case while `JobID`
  is lower case. A raw string comparison resolved zero of one environment's 54 copy edges.
  Every id is normalised.
- **`00000000-0000-0000-0000-000000000000` is a sentinel** meaning "no destination configured",
  not a missing repository. It never becomes a node.
- **A job's fields are spread across collection passes.** The pass carrying the repository
  reference wins. `jobRecords` deliberately keeps its existing first-occurrence-wins semantics,
  so the map uses a separate parser rather than altering values the job tables depend on.

**The diagram shows job flow.** Every job that writes to a repository is drawn as its own node,
in a column immediately left of its target - so each arrow is a short hop rather than a long
diagonal. Backup copy relationships then run between the repository columns.

Job nodes are drawn only while they stay legible. Above 40 jobs the job column is dropped and
the repository boxes carry aggregate counts instead; a large production log can carry well over a hundred jobs, and those
chips is not a diagram. The threshold is reported on the tab and in the PDF rather than being
silent.

**Replica destinations are drawn as an explicit unknown.** A replica's `BackupRepository` is the
metadata repository, not the destination. Pointing an arrow from a replica job at that
repository implied the replicated VM landed there, which it does not. `VMC.log` records **no
target host, datastore or cluster** for a replica job - only `TargetHVPlatform`, `IsCloudTarget`,
`ReplicaType` and `TargetProxy`. Replicas therefore draw a dashed *metadata* edge into the
repository and a solid edge into a destination node labelled "not named in VMC.log", grouped by
Cloud Connect vs on-premises and by platform.

Also worth recording: in every reference log that has replicas, the metadata repository is
`88788f9e-d8f5-4eb4-bc4f-9b3f5403bcec` - Veeam's built-in Default Backup Repository GUID, byte-identical across every environment. That
is the built-in Default Backup Repository, present on every VBR install. The tool now says so
rather than presenting it as a deliberate placement.

**Replica jobs are on the map.** They were initially excluded on the assumption that a replica
targets a host rather than a repository. That assumption was wrong: all 216 replica jobs in the
reference set carry `BackupRepository`, and every one resolves. A replica writes its metadata and
digests there - the VM data lands on the target host - so replicas are drawn with a dashed
border and their `IncludedSize` is excluded from the repository's primary data, alongside the
existing exclusion of copy-job size. `FailoverPlan` and `SureBackup` genuinely carry no
repository and remain excluded.

**Canvas height fits the content.** Width stays fixed at 1080; height starts at a 360 px
minimum and grows with the diagram (a large estate reaches ~1740 px). The
earlier fixed 1600 px floor left a three-repository map floating in a mostly empty canvas.

Accounting decisions that materially change the numbers:

- **Edges count distinct copy jobs, not job references.** A copy job may name many source jobs
  on the same edge; incrementing per pair multiplied both the job count and the byte total by
  the fan-out, reporting more data on one arrow than the whole estate holds.
- **A copy job's `IncludedSize` is the same data its source job already counted.** Copy volume
  is reported separately as *Copied in* rather than added to the repository's primary data.

**Backup copy topologies can contain cycles** - a repository that copies out and receives a
return copy. Lane assignment uses Kahn's algorithm over the acyclic part, then breaks each cycle
by promoting its entry node and resuming the sort. Relaxing through a cycle instead saturates,
and lane compaction then folds the whole component into one lane, which turns ordinary forward
edges into false "return copy" arrows. Return copies render as dashed amber arrows.

**The diagram is a 1080-wide canvas, expanding downward only.** Width is the fixed dimension.

*Width is fixed.* Lane width always divides the 1080. The arrow gutter is derived from the lane
rather than held constant, so the box width is `lane − gutter` and is strictly narrower than its
lane - adjacent lanes can never overlap, however many copy hops the estate has. Beyond about
seven lanes the boxes become too narrow to carry full labels; the map reports that it is
compressed, suppresses the right-aligned size (kept in the tooltip and the table), and clips the
remaining labels with an ellipsis.

*Height expands to fit.* Repository boxes are a fixed 64 px and job chips 40 px; each repository
is given a block tall enough for its own jobs and centred against it. The canvas grows to
whatever that needs, with a 360 px floor.

**The diagram is drawn on demand.** The tab renders its summary, table and findings
immediately, but the SVG is built only when the user presses *Draw map*. A large estate
produces roughly 21 KB of SVG at about 600x1600, and forcing the browser to lay that out on
every upload costs more than it is worth for a tab most sessions never open. The button yields
once before building so its state paints, and it recovers cleanly if the build throws.

Findings surfaced: idle repositories (configured but targeted by no job - a substantial fraction in some environments), absence of any backup copy flow, return copy cycles,
unresolvable copy sources, jobs with no destination, and tape jobs excluded because they target
media pools rather than repositories.

Declared limits: `VMC.log` never records job names, so nodes are labelled by repository and job
GUIDs are shown as 8-character prefixes. In one environment 220 backup copy source references
name jobs the log never enumerates; those arrows cannot be drawn and the count is reported.

#### expandable per-repository job detail
The Backup map's repository table is now interactive: click any repository row to expand the
individual jobs writing to it, each with full detail - job ID or captured name, type, platform,
source data, retention, encryption, schedule and last result. This is independent of the diagram's
40-job threshold, so on a large estate where the diagram shows aggregate counts,
you can still drill into any one repository's jobs. The PDF export now lists jobs grouped by
repository the same way, replacing the previous flat table that was suppressed above 40 jobs.

#### optional PowerShell capture enrichment for the Backup Map
`VMC.log` cannot record three things the Backup Map wants: job names (it stores GUIDs only),
replica target hosts (it stores nothing), and whether a replica points at a host that still
exists. The `VeeamAdvisor-MapCapture.ps1` companion collects exactly these from a live VBR
server. Uploading its output alongside the log now enriches the map.

Drop the capture `.txt` on the same drop zone as the log, in either order. The tool detects the
format, and:

- **Job nodes show real names**: "Backup Job 2", "Replication Job 1" - instead of GUID prefixes.
- **Replica destinations resolve to real hosts.** Where VMC.log could only say "not named in
  VMC.log", the capture supplies the real target host and path, drawn with a solid
  border instead of dashed.
- **Replica jobs targeting a deleted host are flagged.** If the capture resolved a job's target
  host id to "not found", the destination is drawn in red and a finding warns that the job is
  configured against infrastructure that no longer exists and would fail to run.

On the Backup map tab, a panel now offers a one-click **Download MapCapture.ps1** and an **Upload capture output** control, so the whole round-trip happens from the tab itself; the script is served by the deployment (staticwebapp.config.json already excludes .ps1 from the SPA fallback). The User Guide gains a dedicated Backup map section (9a) covering the diagram and the capture workflow.

The enrichment is safe by construction. It is entirely optional - the map is unchanged without
it. Job IDs are the join key, so a capture from a different server (no IDs in common) is detected
and ignored with a notice rather than applied. Nothing is fabricated: a field the capture did not
resolve falls back to the log-only rendering.

#### MTU on the Network Interfaces panel
`VMC.log` records `MTU` on an indented continuation line inside each `Network Interface`
block. It is now parsed and shown as a column alongside adapter, status and inferred speed.

The value is read only from the interface's **own** block - bounded by the next
`Network Interface,` header - so an adapter that omits `MTU` cannot inherit the value from
the interface that follows it. Interfaces with no recorded MTU show an em dash; an adapter
reporting `MTU: -1` shows *unknown*.

Findings added:

- **Reduced MTU** (below 1500) - normally a VPN or overlay tunnel; backup traffic across the
  path fragments and throughput drops.
- **Jumbo frames** (9000+) - informational, with the caveat that every device in the path must
  use the same MTU or a single 1500-byte hop silently fragments the traffic.
- **Mixed MTU** across interfaces - prompts a check that backup and storage paths are
  consistent end-to-end.
- **Consistent MTU**: confirmation when all interfaces agree.

Across the reference logs, most detected interfaces record an MTU; all are 1500.

#### Feedback & Bug Fix Requests
A `mailto:` link is added to the tool header, the User Guide header, and the PDF export header.


### Changed

#### "Backup map" tab renamed to "Resiliency map"
The tab is now called **Resiliency map**, reflecting what it is really for: seeing how well
protected the estate is - idle repositories, jobs with no second copy, 3-2-1 gaps, copy loops -
rather than just its structure. Only the user-facing label changed (tab, headings, PDF page,
guide); the underlying data, capture format, and behaviour are unchanged.

Major release. A repository-parsing rebuild grounded in a forensic audit of 22 production
`VMC.log` files, a full retro arcade re-theme, removal of Fleet View, and a set of
accessibility fixes. Reconciliation of the repository list against the log's own
authoritative type summary improved from **9/22 to 17/22 exact matches**.

#### PDF export now includes the diagram without drawing it first
Previously the PDF's Backup map page only carried the drawn diagram if the user had opened the
Backup map tab and pressed Draw; otherwise it fell back to tables only. Export now rasterises the
map itself (off-screen) before building the PDF, so the diagram image is always present. If the
map is already drawn, the cached image is reused with no re-render; if there is no map, or the
browser blocks the canvas, it falls back to the tables as before.

#### Retro arcade colour scheme
The palette is drawn from a supplied 1990s arcade reference. Cabinet-black header with a neon
accent rule, monospace display font on headings, and borders lifted from 0.5px to 1px.

- All **22 hardcoded hex colours** across the tool are replaced with tokens.
- Semantic tokens (`--green`, `--amber`, `--red`, `--purple`, `--blue`) resolve to the
  **text-safe** stop. An audit showed they are used overwhelmingly as `color:` (the large majority of sites), and every `background:` site pairs them with white text - which the
  deep stops serve at 6.4:1 or better. Bright arcade hues remain available as `--arcade-*`
  for chrome where contrast is not load-bearing.
- Four tint backgrounds (`--gl`, `--al`, `--rl`, `--pl`) have no equivalent in the supplied
  palette and are lightened from their source hue. Each is validated against its paired text
  stop. `--bl` uses the supplied `#e8f8ff`.
- **Zero WCAG AA failures** in light or dark mode. Dark mode is retained and retuned.

#### Sub-terabyte repositories
Repositories under 0.1 TB displayed `0.0 TB`. They now display GB / MB. Empty object-storage
repositories display *empty* rather than an em dash.

#### PDF export
The report header now carries the tool version and the feedback contact. The disclaimer banner
is restyled to the arcade palette. PDF output remains light mode.


### Fixed

#### MapCapture.ps1 ignored -VBRServer when a local session existed
When run with `-VBRServer <remote>` while a local VBR session was already active (e.g. the Veeam
console open on the workstation), the script reused that local session - capturing localhost
instead of the requested remote host. An explicit `-VBRServer` now takes precedence: the existing
session is reused only if it is already to the requested host; otherwise the script disconnects it
and connects to the host you asked for. Without `-VBRServer`, any local session is reused as before.

#### provider panel now uses the log's authoritative tenant data; capture replica undercount
Two related fixes after comparing the map against the VBR console:
- The Cloud Connect provider panel drew its tenant detail from the PowerShell capture, which
  under-reported replica resources (showed 0 while the console and the VMC.log both show 1). The
  panel now reads the VMC.log's [Tenants] line as the authoritative source for each tenant's
  backup, replica, server and workstation counts and type, and enriches with the capture's
  friendly repository name where available. It also renders regardless of whether a capture was
  loaded, so a provider log alone (including STARTLOGSEXPORT exports that carry the [Tenants] line)
  now shows the panel with backup/replica counts, hardware-plan counts and the gateway.
- The capture script's tenant "Replica resources" count read a property that returned 0 on this
  Veeam version. It now probes the ReplicaResources / ReplicaResource collections and falls back
  to Get-VBRCloudTenantResource, and lists the assigned hardware-plan names - matching the
  console's Replica Resources view. Still read-only (zero write cmdlets).

#### Cloud Connect provider not detected in log-export files
A VMC.log produced by "Export Logs" (STARTLOGSEXPORT) stops after the license block and omits the
[Cloud Connect Infrastructure] line the Cloud Connect tab relied on to set provider status - so a
genuine provider was shown as "Cloud Connect is not configured". The license block's CCProvider: Yes
flag was parsed but never used for this. Provider status now falls back to that flag when the
infrastructure line is absent (promote-only, so an explicit infrastructure line still wins, and a
CCProvider: No / absent flag never promotes). The tab notes when detection came from the license
flag alone and points to a full VMC.log or MapCapture.ps1 for tenant and gateway detail.

#### repository boxes not enriched with real names from a capture
The capture's Section 1 lists each repository's real name (e.g. Default Backup Repository, Veeam
Vault), but the map only ever read job data from the capture - so repository boxes kept showing
their type (WinLocal, VeeamDataCloudObjStgVersion2) instead of the real name after an upload. The
capture parser now reads Section 1, scoped strictly to the REPOSITORIES block so it can't pick up
Section 2's similarly-shaped job lines, and the map matches those names to the repository nodes on
full GUID. When enriched, the box heading and the tables show the real name with the type kept as a
subtitle; without a capture, behaviour is unchanged (type shown as before).

#### Repository parser (major)
The repository-definition gate previously required optional companion fields
(`ConcurrentTaskLimit`, `RepositoryGroupType`, a numeric `TotalSpace`). Repository types that
legitimately omit them were silently dropped - no error, no warning, just missing rows.

The gate is rebuilt to anchor on the definition line's invariant shape,
`RepositoryID: <guid>, Type: <type>`, and to accept whatever space field is present. The
word-boundary anchor excludes `CacheRepositoryID` / `ObjectStorageID` / `GatewayHostID` and
job-line repository references, so the change is strictly more precise, not merely broader.

Recovered:

- **`VeeamDataCloudObjStgVersion2`**: reports `UsedSpace` and carries
  `RepositoryGroupType: ArchiveRepository`, but has no `ConcurrentTaskLimit`, which the old
  gate required. One production log was under-reporting ~106 TiB.
- **All `*External` types** (`AzureStorageExternal`, `ExternalPlatform`, ...) - carry `UsedSpace`
  and `RepositoryGroupType: ExternalRepository` but no `ConcurrentTaskLimit`.
- **Offline repositories**: `TotalSpace: null` or `-1`. Now listed and labelled *offline*
  rather than dropped.
- **`SanSnapshotOnly`**: carries no space field at all, by design (storage snapshots hold no
  backup files). Now listed with *n/a* capacity. Guarded by `RepositoryGroupType` so
  Veeam Agent schema lines (`TotalBackupsSize`) are still correctly skipped.

#### `LimitStorageConsumption` quota handling on object/archive repositories
`LimitStorageConsumption` always carries a `Value` and `Unit`, **even when `Enabled: False`**.
Veeam Data Cloud v2 repositories emit `{ Enabled: False, Value: 10, Unit: TB }` on a
repository holding 106 TiB. Reading `Value` without first testing `Enabled` would cap a
106 TiB repository at 10 TB. The parser reads the quota only when it is enabled; otherwise the
repository is treated as having no declared capacity. Across the reference logs there are 155
disabled and 33 enabled quota declarations, so this distinction is load-bearing.

Where an enabled quota **is** present, `Used` is now read from `UsedSpace` directly rather than
derived as `total − free`. Because `free` clamps at zero, the derived figure would report the
quota rather than actual consumption once a repository exceeds its limit - a repository holding
106 TiB against a 10 TB quota would have displayed `10.0 TB`. Repositories over their configured
limit are now shown in red with an explanatory tooltip.

The quota regex also tolerates the escaped `\{` brace form for consistency with the summary-line
parser.

#### PDF map image missing on large estates unless redrawn; button wording
On a large estate (over ~120 jobs) the PDF's Backup map page came out tables-only unless
the user had pressed the map button first. Two causes: the map raster was never cached during the
on-screen draw (only an export-time off-screen rasterise existed, which could be tainted or race
the print), and `window.print()` fired before the embedded image data-URL had decoded. Now the
draw caches the PNG from the live on-screen SVG (the reliable path), a cold export triggers that
same draw and waits for it, and printing waits for the embedded image to finish loading (bounded
by a timeout). The map button now reads **Draw map** consistently rather than switching to
"Redraw map" after the first draw.

#### replica destination edges dropped after a capture upload
After a PowerShell capture enriched the map, the arrows from replica jobs to their destination
nodes disappeared (the destination boxes floated unconnected). The destination-node key was
derived in two places - the node builder and the edge drawer - with identical logic. Enrichment
re-keyed the nodes from the platform-based fallback (`onprem|WinServer...`) to a host-based key
(a host-based key, e.g. `host|<name>` or `deleted|<id>`), but the edge drawer still computed the old key, so its lookup
missed and the edges were silently skipped. Both now call a single shared `bmReplicaKey()`, so the
edges follow the nodes in every enrichment state. Verified: edge count preserved across upload on
both a tenant capture and a Cloud Connect provider capture.

#### PDF export did nothing; PNG export failed silently
Two defects in the map export path, both now fixed:

- **Export PDF button did nothing.** `exportPDF()` referenced `_bmMapPng` (the cached map image
  for the PDF page), but that global's declaration had been lost in an earlier edit - only its
  uses remained. Reading an undeclared variable throws a `ReferenceError` before `window.print()`
  is reached, so the button silently failed. The declaration is restored; all reference logs now
  export cleanly.
- **PNG export flashed an error and produced nothing.** The generated `<svg>` root carried no
  `xmlns` attribute. It renders on screen (the browser supplies the namespace implicitly) but a
  namespace-less SVG cannot be parsed by `new Image()`, so rasterising to PNG failed via
  `onerror`. The same defect would have left the PDF's embedded diagram and the SVG download
  malformed. `xmlns="http://www.w3.org/2000/svg"` is now emitted on the SVG root, with a
  serialisation guard in the export path. A PNG failure now shows a persistent, readable message
  (pointing to the SVG download) instead of a one-second toast.

#### MapCapture.ps1 console noise and agent-job coverage
A real capture run surfaced two script defects (the file output was correct throughout; these were
console-only or completeness issues). The helper functions `H` and `W` collided with PowerShell's
built-in `h` alias for `Get-History`, whose first parameter is `-Id [Int64]` - so `H "VERSION"`
emitted "Cannot bind parameter 'Id'" on the console. Renamed to `Section` and `Emit`. And
`Get-VBRJob` on v13 warns that it no longer returns computer/agent backup jobs; the script now
unions `Get-VBRComputerBackupJob` so agent jobs are captured and the warning is pre-empted. A
the capture format and workflow are documented in the user guide.

#### Repository type summary read the wrong collection pass
`VMC.log` repeats its `Repository types:` summary on every collection pass. The tool matched
the **first** occurrence, so a repository added between passes was under-counted. It now reads
the **last** summary, and repository rows are scoped to the final completed enumeration pass so
repositories removed between passes no longer linger.

#### Escaped-brace summary lines
Some exported logs escape the summary's opening brace as `\{`, which defeated the regex and
produced a zero repository-type count. The pattern now tolerates it.

#### False-positive immutability findings
The "immutability disabled" finding no longer fires on offline repositories, capacity-less
repositories, or External repositories. Immutability on an External repository is governed by
the native cloud tool that created the backups, not by Veeam.

#### Accessibility (pre-existing contrast failures)
- Retention table headers rendered *Monthly* in `var(--amber)` at **2.2:1** and *Yearly* in
  `var(--purple)`. Both now use text-safe stops.
- The `DR` job category was hardcoded to `#E24B4A`, byte-identical to the `--red` token it
  should always have used.

#### PDF/print output could inherit dark-mode colours
`exportPDF()` emits `var(--bdk)`, `var(--pdk)`, `var(--rd)`, `var(--bd)` and `var(--tx3)` into
the report body, and the `@media print` block forced a white background without resetting the
token values. A user whose operating system was set to dark mode would therefore export a PDF
with pale blue and salmon text on a white page (about 1.5:1) and near-invisible table borders.

`@media print` now re-asserts the full light-mode `:root` token set, so print output is light
regardless of OS preference. The same reset is applied to `user-guide.html`, where the defect
was pre-existing: printing the guide from a dark-mode OS produced dark code blocks and tint
backgrounds on a white page.


### Removed

#### Fleet View
`Veeam_Advisor_Fleet.html` is removed from the package, along with `confirm-outputs.js` (which
existed solely to load and assert against the Fleet codebase and was not part of CI). All
references are stripped from `README.md`, `user-guide.html` and
`Veeam_Advisor_v1.0_Calculations.txt`. The User Guide's section 12 is removed and sections 13
and 14 renumbered.

Changelog history above this entry is left intact: Fleet View was a real part of those releases.


### Known limitations

#### (unchanged, now reported rather than hidden)
Three of the 22 audited logs count repositories in the type summary that the log never
enumerates anywhere - no definition line, no `ExtentsIDs` membership, no job reference
(`WinLocal` x4 and `ExternalPlatform` x1 across several sample logs). No row can be
constructed for these. The parser is correct; the source data is incomplete.

An earlier working theory held that scale-out repository **extents** lacked definition lines.
This was disproved during the audit: `ExtentsIDs` resolves cleanly to enumerated repository
rows in every case.


### Notes

#### PowerShell (review only, no code changes)
`VeeamAdvisor-PowerShell.ps1` enumerates repositories with a bare `Get-VBRBackupRepository`,
which returns neither scale-out repositories (`-ScaleOut`) nor external repositories
(`Get-VBRExternalRepository`). This is the same class of blind spot corrected in the log
parser this release. Recorded for a future release; no changes made in v2.0.

## v1.1.0 - 2026-06-26

Feature release: three enhancements (per-job-type breakout, agent licence reconciliation,
perpetual sockets), plus a coverage-accuracy correction that fell out of the agent work.
Validated against the same reference logs (VBR **12.1 / 12.2 / 12.3 and 13.x**, RTF and plain,
VMware / Hyper-V / agent / Cloud Connect, instance and perpetual licences).

### Added - Per-job-type breakout (All jobs + Retention tabs)

Every configured job in `CURRENT JOBS INFO` is classified by its `Type:` into a friendly common
name - **Backup Job, Backup copy job, Agent backup, Agent backup (mgmt), SureBackup (scan only),
SureBackup (virtual labs), Config backup, Other** - and **encryption, GFS and retention are broken
out per type**.

- The **All jobs** tab gains a *Jobs by type* table (count · encryption · GFS · retention) above
  the existing per-category detail.
- The **Retention** tab gains a *Retention by job type* table covering all job types, including
  copy and agent jobs that the per-job GFS table doesn't.
- Retention reads `RetentionPolicy` (VM backup) and `RetentionSettings` (replica / copy / agent),
  both `{ Value, Unit }`, with a brace-optional pattern so RTF-stripped logs match. Records are
  de-duped by `JobID` (definition line wins).

### Added - Agent licence reconciliation (Agents tab, rebuilt)

The Agents tab is rebuilt on a corrected agent model and now **cross-checks detected agents against
the licence**:

- **Managed agents** are counted from `AgentBackup` + `AgentPolicy` jobs by their `ComputerType`:
  a **Server** agent = 1 licence instance, a **Workstation** agent = 0.33 (three workstations = one
  instance, rounded up). These reconcile against the `AgentsServer` / `AgentsWorkstation` instances
  in the LICENSE block.
- **Standalone `EndpointBackup` agents are now correctly recognised as licence-consuming**: the
  previous build assumed they were free, which was wrong (an estate with zero managed agents but a
  consumed Workstation instance is accounted for by its standalone agent).
- **Perpetual (socket)** estates are shown as socket-covered; the per-instance agent check is
  skipped because sockets cover agents. *(Corrected in v2.2.1: a socket licence allows at most
  6 agent instances - or the socket count if fewer - so sockets do not cover all agents.)*
- **BP Review** gains a warning when more server agents are detected than licensed (instance
  licences only).

### Changed - Coverage accuracy (agent-protected machines)

The agent count feeding the **protection-coverage estimate** now uses the real agent machine count
(**managed Server + Workstation + standalone**) instead of the `[Agents] EpAgentBackup` figure,
which is an agent-backup **operation / session count** - e.g. **62** on an estate with ~1 real agent
 -  and wrongly excluded `EndpointBackup`. Coverage percentages on agent-heavy logs shift to more
accurate values, and the Agents tab badge now reflects machines, not operations.

### Added - Perpetual sockets (Licensing tab)

Socket-based (**Perpetual**) licences now display **socket consumption** - sockets licensed,
sockets in use, and a **per-platform breakdown** (sockets and workloads per hypervisor) -
alongside the existing instance and capacity views. The figures are read from the authoritative
per-platform `UsedSockets` structure (`"Name": "<plat>", "UsedSockets": N, "TotalWorkloadsNumber":
M`), which is keyed by platform name and therefore covers VMware / Hyper-V / Nutanix / Proxmox /
any hypervisor - unlike the flat `SocketsViInUse` / `SocketsHvInUse` summary fields, which exist
only for VMware and Hyper-V (a socket estate on a third platform would be undercounted by the flat
fields). The flat fields are retained as a fallback for heavily RTF-stripped logs. Validated across
all perpetual reference logs; the per-platform socket totals reconcile exactly with the flat
summary on every one.

### Changed - BP Review encryption finding is now per job type

The encryption finding is evaluated per job type, so unencrypted **Backup copy** jobs (and other
types) are surfaced, not only primary VM backup jobs. Critical for primary/copy data, warning for
the rest.

### Fixed - render-path field wiring (forensic audit)

A full audit of the render path - every `d.X` the renderer/tab functions read versus the object
`render()` actually receives - found and fixed all field-name mismatches, so every documented
feature now renders:

- **The v1.1.0 render features themselves** (per-job-type breakout, agent reconciliation,
  perpetual sockets) and the per-type encryption finding are now forwarded into the render
  object. They were computed on the data object but not passed to `render()`, so none of them
  displayed and unencrypted backups were no longer being flagged.
- **Tape capacity estimate** (Tape tab) now renders. It read `d.tb` / `d.retention` /
  `d.gfsWeekly|Monthly|Yearly`, which the render object provides as `dataTB` / `ret` /
  `gfsW|gfsM|gfsY`; the size gate therefore always failed and the tab always showed the
  "upload a log" prompt even with tape data present.
- **Infrastructure tab**: "Backup proxies" now shows the proxy count (`d.proxies` ->
  `detectedProxies`) and "Replication" shows the job count (`d.replJobs` -> `replicationJobs`).
- **BP Review**: the "WAN Accelerators deprecated" advisory now fires (`d.v13` -> `vbrV13`).
  *(Corrected in v2.2.1: WAN accelerators are not deprecated; the finding is now informational.)*
- **Cloud Connect** provider label (`d.isProvider` -> `d.cloudConnect.isProvider`) and the
  appliance "sized vCPU / RAM" suffix (`d.bsCPU` / `d.bsRAM` -> `bsCPUact` / `bsRAMact`) now
  resolve to their correct fields.

Verified by a render-path audit that reports zero remaining field mismatches, and by rendering
every affected tab through the actual `render()` object across the reference logs.

### PDF export - v1.1.0 feature parity

The Export PDF report previously contained only the sizing sections and predated the v1.1.0
feature work. It now includes the v1.1.0 additions so the exported report matches the on-screen
tool:

- **Infrastructure** page - full inventory (backup server, proxies, repositories, SOBR,
  Enterprise Manager, tape, WAN accelerators, SureBackup, Cloud Connect, plug-ins, and
  **replication**) plus a security-posture summary (MFA, immutability, encryption), mirroring
  the on-screen Infrastructure tab.
- **Licensing** page - edition / type / state / expiry, plus perpetual **socket consumption**
  (per-platform sockets + workloads), **instance consumption**, and **capacity (VUL)** licensing.
- **Agents**: the licence cross-check (managed server / workstation + standalone, with the
  per-instance reconciliation table, or the perpetual-socket note).
- **Jobs by type**: per-type encryption / GFS / retention breakout.
- **Tape capacity estimate**: single GFS tape job (native LTO-9) with the full math table.

The Best Practice Review section already reflected v1.1.0, as it renders from the shared
findings. The export reads only fields present in the render object (verified by the same
render-path audit), and `exportPDF()` runs clean across the reference logs.

### Unchanged

Sizing constants and the infrastructure, immutability, backup-copy, CBT, MFA, config-backup, malware,
health-check, deleted-VM, and security / BPA checks are unchanged from v1.0.3.

---

## v1.0.3 - 2026-06-24

### Fixed - BP Review false positives

Five Best-Practice-Review findings shared one root-cause parsing fault: a value extracted
with a multi-colon regex and the `dom()` helper resolved to `"{ Enabled: X"` (it only strips
text up to the first colon), so a comparison like `c.encryption !== 'True'` was always true and
the finding fired regardless of the real setting. The single-server findings path was not
covered by the existing test harness (which exercises the fleet tool), which is why these
shipped. All five are corrected and validated against a reference logs spanning VBR
**12.1 / 12.2 / 12.3 and 13.x**, RTF and plain text, and VMware / Hyper-V / agent / Cloud Connect
deployments.

- **Backup encryption (critical) - false positive on fully-encrypted estates.** Encryption is
  now read only from VM/disk backup-job lines using a brace-*optional* pattern
  (`Encryption:\s*\{?\s*Enabled:\s*(True|False)`) so RTF-stripped logs - where `stripRTF` removes
  all braces - still match. Tape jobs (which use `IsEncryptionEnabled`) and repository-level
  encryption (on `RepositoryID` lines) are excluded by the job-line scoping. The finding now
  fires only when a job is genuinely unencrypted, reports **"N of M jobs"**, and stays silent
  when there are no backup jobs (Cloud Connect / replica-only / orchestrator logs).

- **Malware (critical) - false positive on benign extension noise.** Severity is now gated on
  infected / suspicious **restore points** (`OIBsInfectedCount` / `OIBsSuspiciousCount`, summed
  across ManuallyChecked + DetectedByVeeam) instead of raw event counters. Confirmed infection ->
  critical; suspicious restore points -> warning; scan events with no infected/suspicious restore
  point -> informational. A reference log carried thousands of ransomware-extension events with **zero**
  infected restore points - previously a "thousands of confirmed threats" critical, now informational.

- **Large job (critical) - over-rated and misleading remediation.** Re-tiered by VM count:
  **>300 critical, 100-300 informational**. Removed the "enable per-VM backup files first"
  guidance - per-VM files are the modern default and are not reliably detectable from the log
  (only some reference logs expose the field).

- **Repository health check (warning)** and **Deleted-VM retention (warning) - always fired.**
  *(Corrected in v2.2.1: "Remove deleted items data" deletes data for removed VMs; leaving it off
  keeps that data, so its absence is not a protection gap. It is now informational.)*
  Both are now evaluated per backup job by majority (same brace-optional pattern; the colon
  anchor avoids matching `FullHealthCheckEnabled`). They fire only when most jobs have the
  feature disabled. This cleared false positives on logs where the feature was actually enabled
  (across several reference environments).

### Added

- **User Guide link** in the tool header and a **download link to the companion PowerShell
  script** (`VeeamAdvisor-PowerShell.ps1`) in the drop zone, so both are reachable directly
  from the tool. Links are relative paths that resolve on the Azure Static Web App deployment
  (where `staticwebapp.config.json` already serves `.ps1` as text and keeps `.html` addressable).

### Notes

- No change to sizing constants, infrastructure calculations, or the immutability, backup-copy,
  CBT, MFA, configuration-backup, or security/BPA checks - these were audited against the same
  reference set and confirmed correctly implemented (single-colon captures or sound multi-signal
  boolean logic, not the `dom()` fault).
- `index.html` is byte-identical to `Veeam_Advisor_v1.0.3.html` (deploy convention unchanged).

## v1.0.2 - 2026-06-21

### Security

- **Defense-in-depth XSS hardening.** A crafted VMC.log could inject HTML/JS into the
  rendered report through free-text fields parsed with permissive patterns (machine /
  host name, replication source / target, gateway type, NIC status, version strings).
  Closed on three layers:
  - *Source-side scrubber* - all log-parsed strings are neutralised at the parse
    boundary (angle brackets stripped from every string; quotes and backslash also
    stripped from GUID / ID fields) before any rendering, so every render path is safe
    independent of downstream escaping. Numbers, booleans, structure and legitimate
    values (names, versions, dates, GUIDs) are untouched.
  - *Output escaping* - every log-derived value written to `innerHTML` is now
    HTML-escaped at the point of render across the main report, the tape table, the PDF
    export and the details summary box. Clears the CodeQL `js/xss-through-dom` alerts.
  - *Handler-context fix* - the clickable "copy ID" cells embed an identifier inside an
    inline `onclick`; a crafted ID containing a quote could break out of the JS string.
    Fixed by stripping quotes from ID fields and tightening the `ComponentID` /
    `HostID` captures from `[^"]+` to a GUID-safe `[\w-]+`.

  Audit confirmed no `eval` / `Function` / `document.write` / `insertAdjacentHTML`
  code-execution sinks, no log-derived `href` / `src` URLs, and no exploitable
  prototype-pollution path. The tool continues to make zero network calls and carry
  zero external script dependencies.

### Fixed

- **Parse exception handling.** File loading now wraps the parser in `try / catch` and
  adds a FileReader `onerror` handler. A malformed or unreadable file previously threw
  an uncaught exception and left the UI silently half-loaded; it now surfaces a clear
  message and flags the drop zone, with no loss of state.

### Notes

- No changes to sizing constants, calculations or analysis logic - legitimate logs
  parse and render identically to v1.0.1. `index.html` and `Veeam_Advisor_v1.0.2.html`
  remain byte-identical.

## v1.0.1 - 2026-06-20

### Fixed

- **PDF export pagination.** Removed `page-break-after: always` from the four
  `.pdf-page` report sections. A section whose content overflowed a physical page
  still forced the break, leaving large blank gaps - most visibly ~75% of the page
  after the "Proxy sizing" table. The report now flows as a continuous document.
  Added `break-after: avoid` on section headings (kept with their tables) and
  `break-inside: avoid` on stat cards, findings, and table rows so atomic blocks no
  longer split across a page boundary. Long tables (per-job retention, BPA) still
  break cleanly between rows. Validated in Chrome: a large reference export
  dropped from 11 pages to 10 with no mid-document whitespace.

- **BPA label / URL gap.** Added four previously-unmapped Security & Compliance
  Analyzer parameters to the PDF export lookup. They had been rendering the raw
  camelCase key as the label and falling back to a bare `bp.veeam.com/vbr` link:
  - `SMB1ProtocolDisabled` -> "SMBv1 disabled"
  - `BackupServicesUnderLocalSystem` -> "Services run as LocalSystem"
  - `TrafficEncryptionEnabled` -> "Network traffic encryption"
  - `JobsTargetingCloudRepositoriesEncrypted` -> "Cloud-repo jobs encrypted"

  The lookup now resolves every BPA key present across the full set of reference logs -
  0 unmapped.

### Added

- **Server identity.** The machine / host name parsed from the VMC.log header is
  now surfaced in the report metadata line (e.g. "Server: <backup-server-name>").

### Notes

- Image-only, oversized PDF output is a **print-destination artefact, not a tool
  bug**. "Microsoft Print to PDF" rasterises the page (no text layer, ~2.7 MB).
  Export via Chrome -> **"Save as PDF"** for a vector, searchable, ~4x smaller file
  (~660 KB on the same report). Both methods produce an identical layout.
- Sizing constants are unchanged from v1.0; `Veeam_Advisor_v1.0_Calculations.txt`
  remains the current calculations reference.

## v1.0 - 2026-06-08

- Initial production release. VMC.log parser (114/114 parser assertions across 11
  real-world logs); sizing calculator for proxy / repository / backup server / VSA
  with named constants, NIC bandwidth modelling, GFS retention and storage growth
  projection; 11 analysis tabs; 30+ best-practice findings sourced from
  bp.veeam.com/security and bp.veeam.com/vbr; companion PowerShell cmdlet suite.
