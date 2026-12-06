# Veeam Advisor v4.0 release notes

Released 5 December 2026. Previous version: v3.0.

## v4.0 update, 7 December 2026

- **File shares** tab (tab 18): file share backup jobs and shares, with checks for no second
  copy, health check and notifications off, a single file proxy and very large increments.
- **Tape** tab: a row per tape drive and tape job, media pool retention and encryption, and
  checks for drives with no tape server, LTO-4 or older drives (Veeam supports LTO3 to LTO10),
  unscheduled tape jobs and backup to tape jobs with no source. LTO-3 and LTO-4 added to
  sizing. Tape that cannot run no longer counts as a second copy.
- **Retention** tab: the schedule state of every job as the log records it (Scheduled, Manual,
  Not scheduled, backup copy Immediate or Periodic). The log has no schedule times or run
  frequency, so none is shown. Backup jobs set to run manually are flagged on BP Review.
- **PDF**: part 4 (Sizing) now also has job schedules, tape drives and jobs, and file share
  backup.
- Tests: `tests/v4-tape-nas.test.js` adds 51 checks.

## What's new

v4.0 adds a **Security posture** tab. It pulls every security setting the log records onto one
page, and it shows three things the tool didn't show before:

- whether the log comes from VBR 13.1 or later
- whether FIPS-compliant mode is on or off
- whether Post-Quantum Cryptography (PQC) is in use

Everything still runs in the browser. Nothing is sent anywhere.

## The Security posture tab

From top to bottom:

1. A banner saying whether the backup server is on 13.1 or later.
2. FIPS mode. If it's off (the Windows default) the tab says so and explains the trade-off.
   Turning it on is only worth it if you need FIPS 140-3. It also switches off PQC and NTLM
   (Kerberos only), needs persistent guest agents, and blocks anything that isn't
   FIPS-compliant.
3. Version, cryptography and encryption: server version, FIPS mode, PQC, capacity tier
   encryption, tape encryption (with the LTO hardware encryption advice), Cloud Connect job
   encryption, network traffic encryption, backup job encryption and configuration backup
   encryption.
4. Console access and ransomware protection: MFA, auto logoff, immutability, inline malware
   scan and YARA scan.
5. Encryption by job type, then the existing encryption details (at rest, in transit, per job,
   per repository).
6. Security advisories for the detected build.
7. Security & Compliance Analyzer results.
8. Links to the matching Veeam Help Center pages.

The tab badge counts the rows that need a look.

### Where the values come from

| Item | Source |
|---|---|
| FIPS mode | `FipsComplianceEnabled: True/False` in the daily `[Global Options]` line. The newest one in the run is used. |
| Build | `Product: [Veeam Backup and Replication], Version: [...]` |
| PQC | Not in VMC.log. It's worked out from the build and FIPS mode. From 13.1 the Data Movers use a hybrid elliptic-curve + ML-KEM key exchange by default, and strict FIPS mode turns it off. Backup data is still encrypted with AES. |

The header also gets two chips: the build against 13.1, and FIPS mode. Clicking either one
opens the tab.

## What moved

| From | What moved | What's left behind |
|---|---|---|
| Settings | MFA, auto logoff, job and configuration backup encryption, immutability, inline and YARA scan | A link to the new tab. The Settings badge no longer counts these. |
| Infrastructure | Security summary, encryption details, security advisories, configuration backup encryption | A link. The configuration backup row now shows whether the job exists, its schedule and last result. |
| BP Review | Security & Compliance Analyzer results | A link |
| All jobs | The encryption column of *Jobs by type* | The table without that column, plus a link |
| Cloud Connect | The encryption column of *Jobs writing to Cloud Connect* | The table without that column, plus a link |
| Tape | The tape encryption check and hardware encryption advice | A link. The PDF still lists the check. |

BP Review findings and the BP score haven't changed, and neither has the resilience
scorecard.

## PDF report order

The PDF now reads top-down like a review, in numbered parts:

1. Best practice review: the score, resilience scorecard and findings, then the current
   settings against best practice.
2. Security posture: version, cryptography and encryption (FIPS, PQC, 13.1), console access
   and ransomware protection, encryption by job type, encryption posture, security
   advisories and the Analyzer results.
3. Infrastructure: components, platform support, upgrade readiness and the resiliency map.
4. Sizing: backup server, VSA, Windows, proxies, repository, jobs by type, per-job
   retention, job schedules, tape (sizing, media pools, drives, jobs, checks) and file
   share backup (added in the 7 December update).
5. Licensing.
6. Inventory detail.

The environment summary stays on the first page. Nothing was dropped; the security rows just
moved out of the settings table and into part 2, matching the app.

## Tests

`tests/v4-security.test.js` adds 46 checks covering the FIPS parsing, the 13.1 and PQC rules,
the tab itself, everything that moved, the chips and the PDF row. The full suite passes. The
five real v13 logs on hand (13.0.2.29, FIPS off) load without errors and show "earlier than
13.1" and "FIPS-compliant mode is OFF".

## Files

- `index.html` and `Veeam_Advisor_v4.0.html` are identical (CI checks this).
- `Veeam_Advisor_v3.0.html` stays as the v3.0 snapshot.
