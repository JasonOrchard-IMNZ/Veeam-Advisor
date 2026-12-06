#!/usr/bin/env node
// Security posture tab, FIPS-compliant mode, Post-Quantum Cryptography and the 13.1 check.
// Every test runs the real application code from index.html (tests/harness.js) on synthetic
// logs (tests/synth.js). No customer data.
'use strict';
const h = require('./harness');
const s = require('./synth');
const { full } = require('./v3-fixes.test.js');

let pass = 0, fail = 0; const fails = [];
function T(name, ok, info) { if (ok) pass++; else { fail++; fails.push(name + (info !== undefined ? '  -> ' + JSON.stringify(info) : '')); } }

// The daily backup-server settings record, in the shape VBR 13 writes it.
const glob = (fips, ts) => (ts || s.TS) + `[Global Options] IsParallelProcessingEnabled: True, IsStorageLatencyControlEnabled: False, IsExpirationNotificationEnabled: True, AcceptConnectionsFromInternet: False, FipsComplianceEnabled: ${fips}, GlobalExclusions: { Enabled: False, ExcludedObjectsCount: 0 }, SNMPServerAdded: False`;
const sca = (k, st) => s.TS + `{"RecommendationName": "${k}", "Status": "${st}"}`;

// FIPS mode is read from the [Global Options] record
(function () {
  T('V4-1 FipsComplianceEnabled: False -> fipsMode false', full(s.log({ version: '13.0.2.29', extraTop: [glob('False')] })).d.fipsMode === false);
  T('V4-2 FipsComplianceEnabled: True -> fipsMode true', full(s.log({ version: '13.0.2.29', extraTop: [glob('True')] })).d.fipsMode === true);
  T('V4-3 no record -> fipsMode null (not "off")', full(s.log({ version: '13.0.2.29' })).d.fipsMode === null);
  T('V4-4 the newest record in the run wins', full(s.log({ version: '13.1.0.100', extraTop: [glob('False'), glob('True')] })).d.fipsMode === true);
  const c = h.load();
  h.analyse(c, s.log({ extraTop: [glob('True')] })); h.run(c, 'resetAll()');
  T('V4-5 Reset forgets FIPS mode', h.run(c, 'D.fipsMode') == null);
})();

// 13.1 check and PQC state
(function () {
  const c = h.load();
  const st = (vbr, fips, isVSA) => c.vaCryptoState({ vbr, fipsMode: fips, isVSA: !!isVSA });
  let x = st('13.0.2.29', false);
  T('V4-6 13.0.2.29 is earlier than 13.1, PQC not available', x.ge131 === false && x.pqc === 'unavailable', x);
  x = st('13.1.0.100', false);
  T('V4-7 13.1 with FIPS off -> PQC on', x.ge131 === true && x.pqc === 'on', x);
  T('V4-8 13.1 with FIPS on -> PQC off because of FIPS', st('13.1.1.18', true).pqc === 'off-fips');
  T('V4-9 13.1 appliance without a FIPS record -> likely off (FIPS on by default)', st('13.1.1.18', null, true).pqc === 'off-fips-default');
  T('V4-10 13.1 Windows without a FIPS record -> verify', st('13.1.1.18', null).pqc === 'verify');
  T('V4-11 v12 builds are earlier than 13.1', st('12.3.2.4934', false).ge131 === false);
  T('V4-12 a later major counts as 13.1 or later', st('14.0.0.1', false).ge131 === true);
  T('V4-13 13.10 is not read as 13.1 < 13.10 trouble', st('13.10.0.1', false).ge131 === true);
  T('V4-14 no build -> unknown', st(null, false).pqc === 'unknown' && st(null, false).ge131 === null);
  T('V4-15 build with a patch suffix still parses', st('13.1.2.57 P20261101', false).build === '13.1.2.57');
})();

// Security posture tab content
(function () {
  const old = full(s.log({ version: '13.0.2.29', extraTop: [glob('False'), s.TS + 'MFAEnabled: False'],
    extraTail: [sca('TrafficEncryptionEnabled', 'Violation'), sca('MfaEnabledInBackupConsole', 'Violation')] }));
  const tab = old.c.securityTab(old.d);
  T('V4-16 banner says the log is earlier than 13.1', /13\.0\.2\.29: earlier than 13\.1/.test(tab));
  T('V4-17 FIPS off is called out with advice', /FIPS-compliant mode is OFF/.test(tab) && /FIPS 140-3/.test(tab));
  T('V4-18 PQC row says it needs 13.1', /data-sec="pqc"[\s\S]*?needs VBR 13\.1/.test(tab));
  T('V4-19 network traffic row reads the Analyzer violation', /data-sec="net"[\s\S]*?Not encrypted \(Analyzer\)/.test(tab));
  T('V4-20 MFA moved here', /<td style="font-weight:500">MFA<\/td><td>Disabled/.test(tab));
  T('V4-21 encryption posture moved here', /At rest/.test(tab) && /In transit/.test(tab));
  T('V4-22 security advisories moved here', /Security advisories/.test(tab));
  T('V4-23 Analyzer results moved here', /Security &amp; Compliance Analyzer &mdash; results recorded in the log/.test(tab));
  const hc = tab.match(/https:\/\/helpcenter\.veeam\.com\/[^"']+/g) || [];
  T('V4-24 Help Center links are v13 user guide pages', hc.length >= 15 && hc.every(u => /^https:\/\/helpcenter\.veeam\.com\/docs\/vbr\/userguide\/[\w]+\.html\?ver=13(#[\w-]+)?$/.test(u)), hc.filter(u => !/userguide/.test(u)));
  T('V4-25 PQC and FIPS pages are linked', hc.some(u => /cipher_suites_protocols/.test(u)) && hc.some(u => /fips_compliance/.test(u)));

  const nu = full(s.log({ version: '13.1.0.100', extraTop: [glob('False')] }));
  const tab2 = nu.c.securityTab(nu.d);
  T('V4-26 13.1 log is highlighted as 13.1 or later', /13\.1\.0\.100: 13\.1 or later/.test(tab2));
  T('V4-27 13.1 with FIPS off shows PQC on', /data-sec="pqc"[\s\S]*?On by default/.test(tab2));
  const fo = full(s.log({ version: '13.1.0.100', extraTop: [glob('True')] }));
  T('V4-28 FIPS on explains PQC is off', /FIPS-compliant mode is ON/.test(fo.c.securityTab(fo.d)) && /turns it off/.test(fo.c.securityTab(fo.d)));

  // Moved away from the old tabs, each of which keeps a pointer
  const set = old.c.document.getElementById('results').innerHTML;
  T('V4-29 tab bar has the Security posture tab as tab 17 (File shares is 18)', /sw\(16,this\)">Security posture/.test(set) && (set.match(/class="tab[ "]/g) || []).length === 18);
  T('V4-30 summary chips show the build against 13.1 and FIPS mode', /earlier than 13\.1 \(no PQC\)/.test(set) && /FIPS mode: <b>Off<\/b>/.test(set));
  const settings = old.c.buildSettings(old.d);
  T('V4-31 security rows are flagged, so Settings leaves them out', settings.some(r => r.name === 'MFA' && r.sec) && settings.some(r => r.name === 'Compression' && !r.sec));
  T('V4-32 Settings issue count leaves out security rows', old.c.countIssues(old.d).settings === settings.filter(r => !r.sec && r.sev !== 'ok' && r.sev !== 'i').length);
  T('V4-33 Security posture badge counts its own issues', old.c.countIssues(old.d).security > 0);
  const infra = old.c.infraTab(old.d);
  T('V4-34 Infrastructure no longer repeats the security sections', !/Security posture \(Secure\)/.test(infra) && !/At rest/.test(infra) && /Security posture<\/a> tab/.test(infra));
  T('V4-35 BP Review points to the moved Analyzer results', !/results recorded in the log/.test(set.replace(tab, '')) && /Analyzer results are on the/.test(set));
  T('V4-36 BP Review still has the MFA finding (score unchanged)', old.has(/MFA/i));

  // PDF keeps the encryption section and adds the cryptography row
  h.run(old.c, '_exportPDFNow()');
  const pdf = String(old.c.document.getElementById('pdfReport').innerHTML || '');
  T('V4-37 PDF has a Cryptography row with FIPS mode and PQC', /<b>Cryptography<\/b>[\s\S]*?FIPS mode: Off[\s\S]*?Post-Quantum Cryptography: Not available/.test(pdf));
  T('V4-38 PDF still lists MFA in its settings table', /MFA/.test(pdf));
})();

// Second round: Every other tab's encryption content moved here
(function () {
  const r = full(s.log({ version: '13.0.2.29', extraTop: [glob('False')],
    jobs: [s.backupJob({ id: 1, enc: false }), s.backupJob({ id: 2, enc: true })] }));
  const all = r.c.document.getElementById('results').innerHTML;
  const tab = r.c.securityTab(r.d);
  T('V4-40 All jobs "Jobs by type" has no Encryption column', /<tr><th>Job type<\/th><th>Jobs<\/th><th>GFS<\/th><th>Retention<\/th><\/tr>/.test(all) && !/<th>Job type<\/th><th>Jobs<\/th><th>Encryption<\/th>/.test(all));
  T('V4-41 Encryption by job type is on the Security posture tab', /Encryption by job type/.test(tab) && /1 of 2 off/.test(tab));
  const infra = r.c.infraTab(r.d);
  T('V4-42 Infrastructure configuration backup row no longer reports encryption', /<b>Configuration backup<\/b><\/td><td class="cell-val">(Configured|Not found)/.test(infra));
  // Cloud Connect jobs: encryption counted on the new tab
  const d2 = Object.assign({}, r.d, { backupMap: { nodes: [{ repo: { type: 'Cloud' }, jobList: [{ enc: true }, { enc: false }, { enc: null }] }], unresolvedCopies: [{ type: 'Cloud', jobs: [{ enc: true }] }] } });
  const cc = r.c.vaEncRows(d2).rows.find(x => x.k === 'cc');
  T('V4-43 Cloud Connect jobs encryption counted on the new tab', cc && cc.cur === '2 of 3 encrypted' && cc.st === 'warn', cc);
  // Tape: the check and the hardware-encryption advice moved
  const d3 = Object.assign({}, r.d, { tapeEncOn: 1, tapeEncOff: 1, tapeServers: 1, tapeJobs: 2 });
  const tape = r.c.vaEncRows(d3).rows.find(x => x.k === 'tape');
  T('V4-44 tape encryption is critical when a tape job is unencrypted, with hardware advice', tape && tape.st === 'crit' && /LTO hardware encryption/.test(tape.act), tape);
  const tt = String(r.c.tapeTab(d3));
  T('V4-45 Tape tab no longer lists tape encryption', !/<td[^>]*>Tape encryption<\/td>/.test(tt) && !/hardware encryption<\/b>/.test(tt) && /Tape encryption is on the/.test(tt));
  T('V4-46 the PDF still has the tape encryption check', r.c.tapeBPChecks(d3).some(c => c.name === 'Tape encryption'));
})();

// The PDF reads in order: summary, review, security, infrastructure, sizing, licensing, detail.
(function () {
  const r = full(s.log({ version: '13.0.2.29', extraTop: [glob('False'), s.TS + 'MFAEnabled: False'] }));
  h.run(r.c, 'window.print=function(){}; _exportPDFNow()');
  const pdf = String(r.c.document.getElementById('pdfReport').innerHTML || '');
  const at = t => pdf.indexOf(t);
  const order = ['Environment summary', '1. Best practice review', '2. Security posture', '3. Infrastructure', '4. Sizing'];
  T('V4-47 PDF parts come in reading order', order.every((t, i) => at(t) >= 0 && (i === 0 || at(t) > at(order[i - 1]))), order.map(at));
  T('V4-48 PDF score comes before the settings table', at('Best Practice Review') < at('Current settings against best practice'));
  T('V4-49 PDF security part has the cryptography table and the FIPS note', at('Version, cryptography and encryption') > at('2. Security posture') && /FIPS-compliant mode: Off/.test(pdf));
  const settings = pdf.slice(at('Current settings against best practice'), at('2. Security posture'));
  T('V4-50 PDF settings table leaves the security rows to the security part', !/<b>MFA<\/b>/.test(settings) && /<b>MFA<\/b>/.test(pdf));
  T('V4-51 PDF jobs-by-type table has no encryption column', !/<th>Job type<\/th><th>Jobs<\/th><th>Encryption<\/th>/.test(pdf));
  T('V4-52 PDF divs are balanced', (pdf.match(/<div\b/g) || []).length === (pdf.match(/<\/div>/g) || []).length);
})();

// No log loaded: The tab exists and asks for a log
(function () {
  const c = h.load();
  T('V4-39 empty Security posture tab asks for a log', /Upload a VMC\.log to see the security posture/.test(c.securityTab({ fromLog: false })));
})();

// v4.0 update (December 2026): KB checks
(function () {
  const vsa = s.TS + 'DeploymentType: LinuxOVA, IsLinuxVbr: True, VeeamApplianceVersion: 13.1.2.57';
  const ap = full(s.log({ version: '13.1.2.57', extraTop: [vsa] }));
  const tab = ap.c.securityTab(ap.d);
  T('V4-40 appliance on 13.1+: KB4960 AMD EPYC note shown', ap.d.isVSA === true && /KB4960/.test(tab) && /jitterentropy/.test(tab));
  T('V4-41 appliance: FIPS change needs reboot, HA, domain and NTP notes', /reboot/.test(tab) && /High Availability/.test(tab) && /Active Directory domain/.test(tab) && /NTP/.test(tab));
  T('V4-42 appliance on 13.1.2.57 is listed under KB4966 (build does not change)',
    h.run(ap.c, 'vaBuildCheck("13.1.2.57",true).hits.some(function(x){return x.kb==="kb4966"&&x.verify;})'));
  T('V4-43 13.2.0.193 is not listed under KB4966', !h.run(ap.c, 'vaBuildCheck("13.2.0.193",false).hits.some(function(x){return x.kb==="kb4966";})'));
  T('V4-44 12.3.2.4934 is listed under KB4966', h.run(ap.c, 'vaBuildCheck("12.3.2.4934",false).hits.some(function(x){return x.kb==="kb4966";})'));
  const win = full(s.log({ version: '13.0.2.29', extraTop: [glob('False')] }));
  const wt = win.c.securityTab(win.d);
  T('V4-45 Windows: Edit Linux Server wizard reminder before changing FIPS mode', /Edit Linux Server wizard/.test(wt));
  T('V4-46 Windows: no KB4960 note', !/KB4960/.test(wt));
  T('V4-47 13.0 build: 13.2 upgrade note on NTLM', /Before upgrading to 13\.2/.test(wt) && /NTLM/.test(wt));
  const n132 = full(s.log({ version: '13.2.0.193', extraTop: [glob('False')] }));
  T('V4-48 13.2 build: no 13.2 upgrade note', !/Before upgrading to 13\.2/.test(n132.c.securityTab(n132.d)));
  T('V4-49 Linux Analyzer list uses the Linux wording', h.run(ap.c, 'vaScaInfo("BackupServerUpToDate",true).title') === 'Latest software updates should be installed'
    && h.run(ap.c, 'vaScaInfo("BackupServerUpToDate",false).title') === 'Latest product updates should be installed');
})();

if (require.main === module) {
  console.log(`v4.0 security posture: ${pass} passed, ${fail} failed`);
  if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f => console.log('  ' + f)); process.exit(1); }
}
