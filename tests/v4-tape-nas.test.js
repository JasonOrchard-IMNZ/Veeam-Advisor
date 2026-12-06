#!/usr/bin/env node
// Tape devices and jobs, file share backup, and job schedule state (v4.0 update).
// Every test runs the real application code from index.html (tests/harness.js) on synthetic
// logs (tests/synth.js). Made-up ids and numbers only, no customer data.
'use strict';
const h = require('./harness');
const s = require('./synth');
const { full } = require('./v3-fixes.test.js');

let pass = 0, fail = 0; const fails = [];
function T(name, ok, info) { if (ok) pass++; else { fail++; fails.push(name + (info !== undefined ? '  -> ' + JSON.stringify(info) : '')); } }

const TS = s.TS, G = s.G, Z = s.ZERO;
// Records in the shapes VBR 12.3 writes them.
const infra = (servers) => TS + `[Veeam Infrastructure] ProxyServers: 2, TapeServers: ${servers}, vCenterServers: 1`;
const tapeCounts = TS + 'Tape infrastructure: { LibrariesCount: 2, DrivesCount: 2, MediaPoolsCount: 2, TapesCount: 40, VaultsCount: 0, NDMPHostsCount: 0, WormTapesCount: 0, TapeProxiesCount: 0 }';
const lib = (n, server) => TS + `[TapeLibrary] TapeLibraryID: ${G(n)}, Model: null, ServerID: ${server || Z}, Type: StandaloneDrive, DrivesCount: null, SlotsCount: null, TapesCount: 20, IEPortsCount: null, IsAutoCleaningEnabled: null, CleaningTapesCount: 0, MaintenanceEnabled: False`;
const drive = (n, libN, model, server) => TS + `[TapeDrives] DeviceID: ${G(n)}, Location: ${G(libN)}, Standalone: True, Address: 0, Enabled: True, Model: ${model}, ServerID: ${server || Z}, MinimumBlockSize: 2, IsCleaningRequired: False`;
const pool = (n, ret) => TS + `[MediaPools] MediaPoolID: ${G(n)}, Type: UserSimple, TapesCount: 20, Capacity: 16000000000000, Remaining: 2000000000000, Encryption: { Enabled: False, EncryptionType: Password }, NewMediaSetSetting: DoNotCreate, RetentionPolicy: ${ret}, IsOfflineMediaTrackingEnabled: False, ParallelDrivesCount: 1`;
const vmTape = (n, o) => { o = Object.assign({ sched: 'False', manual: 'False', src: 0 }, o);
  return TS + `PlatformId: ${Z}, PlatformName: Tape, JobID: ${G(n)}, Type: VmTapeBackup, TargetType: Tape, JobSourceType: Backup, ScheduleEnabled: ${o.sched}, Platform: ETape, MediaPoolType: Regular, SourceItemsCount: { TotalSourceJobsCount: ${o.src}, SourceRepositoriesCount: 0 }, IsEncryptionEnabled: False, IsEjectMediaEnabled: True, IsHardwareCompressionEnabled: False, RunManually: ${o.manual}, ParallelDriveSettings: { Enabled: False, Limit: 1 }`; };
const fileTape = (n) => TS + `PlatformId: ${Z}, PlatformName: Tape, JobID: ${G(n)}, Type: FileTapeBackup, TargetType: Tape, JobSourceType: Files, ScheduleEnabled: True, Platform: ETape, IsEjectMediaEnabled: True, IsHardwareCompressionEnabled: True, RunManually: False, NotificationsEnabled: True`;
const nasJob = (n, o) => { o = Object.assign({ sec: 'False', lt: 'False', enc: 'False', hc: 'False' }, o);
  return TS + `PlatformId: ${Z}, PlatformName: NasBackup, JobID: ${G(n)}, Type: NasBackup, TargetType: ObjectBackup, JobSourceType: Files, ScheduleEnabled: True, Platform: ENasBackup, RepositoryID: ${G(50)}, RepositoryType: WinLocal, Retention: { Value: 30, Unit: Day }, LongTermSettings: { Enabled: ${o.lt}, RepositoryID: ${o.lt === 'True' ? G(51) : Z}, RetentionValue: 3, RetentionUnit: Year, CopyAllEnabled: False }, ACLHandling: FolderLevel, CompressionLevel: Optimal, IsEncryptionEnabled: ${o.enc}, HealthCheck: { Enabled: ${o.hc}, Period: Monthly }, NotificationSettings: { SNMPEnabled: False, EmailNotificationsEnabled: False }, SecondaryTargetEnabled: ${o.sec}, IsBackupWindowEnabled: False, SharesInBackup: { [${G(81)}, ${G(82)}] }, FileVersionsToKeepAdvancedSettings: { TypeToKeep: All }, ExcludeObjectByPath: 2`; };
const share = (n, size, inc, proxies) => TS + `FileShareID: ${G(n)}, FileShareType: SMB, TotalShareSize: ${size}, BackupMode: Direct, FileProxy: { Mode: Manual, ProxyIDs: [${proxies || G(90)}] }, CacheRepository: ${G(50)}, BackupIOControlLevel: 3, NFSVersion: null, TotalFilesCount: 1000, TotalFoldersCount: 100, AvgIncrementSize: ${inc}, AvgFilesCountPerInc: 50`;
const sessions = (nas, conf) => [TS + `[Backup] Backup: 500, NasBackup: ${nas}`, TS + `[Other] ConfBackup: ${conf}, InfraStatistic: 364`];
const glob = TS + 'Global Options: IsParallelProcessingEnabled: True, SessionHistoryRetention: { KeepAll: False, KeepLastWeeksNum: 52 }, FipsComplianceEnabled: False';
// A VMware backup job with the counters vaJobFreq reads.
const vmJob = (n, o) => { o = Object.assign({ vms: 10, oibs: 80, ret: 7, unit: 'Days', sched: 'True', manual: 'False', san: 'False' }, o);
  return TS + `PlatformId: ${Z}, PlatformName: VMware, JobID: ${G(n)}, Type: Backup, IsSanSnapshotTarget: ${o.san}, IsCloudTarget: False, JobSourceType: VDDK, IncludedSize: 1099511627776, ScheduleEnabled: ${o.sched}, Platform: EVmware, OIBsCount: ${o.oibs}, VMsCount: ${o.vms}, BackupRepository: ${G(50)}, RetentionPolicy: { Value: ${o.ret}, Unit: ${o.unit} }, Storage: { Encryption: { Enabled: True, EncryptionType: Password } }, RunManually: ${o.manual}, `; };

// Tape: devices without a tape server, LTO-4, jobs not scheduled and empty
(function () {
  const top = [infra(0), tapeCounts, lib(61), lib(62), drive(71, 61, 'HP Ultrium 4-SCSI'), drive(72, 62, 'HP Ultrium 4-SCSI'), pool(63, 'Protect')];
  const r = full(s.log({ jobs: [s.backupJob({ id: 1 }), vmTape(7), vmTape(8), fileTape(9)], extraTop: top }));
  const td = r.d.tapeDetail;
  T('TN-1 two drives and two standalone drive records', td.drives.length === 2 && td.libraries.length === 2, [td.drives.length, td.libraries.length]);
  T('TN-2 drive generation read from the model', td.oldestGen === 4 && td.drives[0].gen === 4 && r.d.tapeLTO === 'LTO-4');
  T('TN-3 no tape server when TapeServers is 0 and every ServerID is zeros', td.noServer === true);
  T('TN-4 standalone drives only', td.standaloneOnly === true);
  T('TN-5 tape jobs: schedule off and no sources read per job', td.jobs.filter(j => j.sched === false).length === 2 && td.jobs.filter(j => j.sources === 0).length === 2);
  T('TN-6 no working tape job', td.activeJobs === 0);
  T('TN-7 LTO-4 is in the sizing table (not sized as LTO-9)', h.run(r.c, 'vaTapeGen(_lastRenderData)') === 'LTO-4' && h.run(r.c, 'LTO_GENS["LTO-4"].native') === 0.8);
  T('TN-8 Protect retention read from the media pool record', r.D.tapeProtectRetention === true);
  T('TN-9 ScheduleEnabled False counts as not scheduled', r.D.tapeManual === 2 && r.D.tapeScheduled === 1, [r.D.tapeManual, r.D.tapeScheduled]);
  T('TN-10 finding: no tape server', r.has(/Tape jobs have no tape server/));
  T('TN-11 finding: LTO-4 age', (r.find(/Tape drives are LTO-4/) || {}).sev === 'warn');
  T('TN-12 finding: tape jobs not scheduled', r.has(/2 of 3 tape jobs are not scheduled/));
  T('TN-13 finding: backup to tape jobs with no source', r.has(/2 backup to tape jobs have no source/));
  const tab = r.c.tapeTab(r.d);
  T('TN-14 Tape tab lists drives and jobs', /Tape drives/.test(tab) && /Tape jobs/.test(tab) && /HP Ultrium 4-SCSI/.test(tab));
  T('TN-15 Tape tab says there is no tape server', /No tape server\./.test(tab));
  T('TN-16 Tape tab pool table shows retention and encryption', /Never overwrite/.test(tab) && /<th>Encryption<\/th>/.test(tab));
  const bp = r.c.tapeBPChecks(r.d);
  T('TN-17 BP rows for tape server, generation and job sources', ['Tape server', 'Drive generation', 'Job sources'].every(n => bp.some(c => c.name === n)));
  T('TN-18 a tape estate that cannot run is not counted as a second copy', h.run(r.c, 'altSecondCopy(_lastRenderData).copy.indexOf("tape")') === -1);
})();

// Tape: a working estate is not flagged
(function () {
  const srv = G(99);
  const top = [infra(1), tapeCounts, lib(61, srv), drive(71, 61, 'IBM ULTRIUM-HH8', srv)];
  const r = full(s.log({ jobs: [s.backupJob({ id: 1 }), vmTape(7, { sched: 'True', src: 2 })], extraTop: top }));
  const td = r.d.tapeDetail;
  T('TN-19 drives owned by a tape server are not flagged', td.noServer === false && !r.has(/no tape server/));
  T('TN-20 LTO-8 is not flagged as old', !r.has(/Tape drives are LTO/) && td.oldestGen === 8);
  T('TN-21 a scheduled tape job with sources is working', td.activeJobs === 1 && !r.has(/not scheduled/) && !r.has(/no source/));
  T('TN-22 working tape still counts as a second copy', h.run(r.c, 'altSecondCopy(_lastRenderData).copy.indexOf("tape")') === 0);
  // Older logs: a tape job line without schedule or source fields counts as working.
  const old = full(s.log({ jobs: [s.backupJob({ id: 1 }), TS + `PlatformId: ${Z}, PlatformName: VMware, JobID: ${G(7)}, Type: VmTapeBackup, IsEncryptionEnabled: True,`] }));
  T('TN-23 missing fields do not mark a tape job as broken', old.d.tapeDetail.jobs[0].sched === null && old.d.tapeDetail.activeJobs === 1);
})();

// File share backup
(function () {
  const top = [share(81, 400e9, 250e9), share(82, 100e9, 5e9), TS + 'Protected objects: { VMsVi: 10, NASFileShare: 2, NASFileShareSize: 500000000000, MSSQLServer: 0 }'];
  const r = full(s.log({ jobs: [s.backupJob({ id: 1 }), nasJob(80)], extraTop: top }));
  const F = r.d.fileShare;
  T('FS-1 file share job parsed', F.jobs.length === 1 && F.jobs[0].retV === 30 && F.jobs[0].retU === 'Day' && F.jobs[0].shares.length === 2);
  T('FS-2 job settings read', F.jobs[0].secondary === false && F.jobs[0].archive.on === false && F.jobs[0].enc === false && F.jobs[0].health === false && F.jobs[0].excludes === 2);
  T('FS-3 shares parsed', F.shares.length === 2 && F.shares[0].type === 'SMB' && F.shares[0].proxies === 1 && F.shares[0].mode === 'Direct');
  T('FS-4 protected share totals', F.protectedShares === 2 && F.protectedBytes === 500000000000);
  T('FS-5 finding: no second copy', (r.find(/file share backup job has no second copy/) || {}).sev === 'warn');
  T('FS-6 finding: large increments only for the share that changes a lot', /Large increments on 1 file share$/.test((r.find(/Large increments/) || {}).title || ''));
  T('FS-7 finding: one file proxy', r.has(/File shares use one file backup proxy/));
  T('FS-8 finding: health check off', r.has(/File share backup health check is off/));
  T('FS-9 file share encryption is left to the per-type encryption finding', !r.has(/File share backup is not encrypted/));
  const tab = r.c.fileShareTab(r.d);
  T('FS-10 File shares tab lists jobs and shares', /File share backup jobs/.test(tab) && /File shares<\/h3>/.test(tab) && /63%/.test(tab));
  const set = r.c.document.getElementById('results').innerHTML;
  T('FS-11 File shares is tab 18 with a job count', /sw\(17,this\)">File shares <span class="bcnt ok">1<\/span>/.test(set));
  // With a secondary target or an archive repository the second-copy finding goes away.
  T('FS-12 secondary target clears the second-copy finding', !full(s.log({ jobs: [s.backupJob({ id: 1 }), nasJob(80, { sec: 'True' })] })).has(/no second copy/));
  T('FS-13 archive repository clears the second-copy finding', !full(s.log({ jobs: [s.backupJob({ id: 1 }), nasJob(80, { lt: 'True' })] })).has(/no second copy/));
  const none = full(s.log({}));
  T('FS-14 no file share backup: tab says so, no findings', /No file share backup jobs/.test(none.c.fileShareTab(none.d)) && !none.has(/file share/i));
})();

// Job schedules: only what the job record states, nothing estimated
(function () {
  const c = h.load();
  const f = l => c.vaJobSched(l);
  T('JS-1 ScheduleEnabled True -> Scheduled', f(vmJob(1)).text === 'Scheduled');
  T('JS-2 ScheduleEnabled False -> Not scheduled', f(vmJob(1, { sched: 'False' })).text === 'Not scheduled' && f(vmJob(1, { sched: 'False' })).sev === 'warn');
  T('JS-3 RunManually True -> Manual', f(vmJob(1, { manual: 'True' })).text === 'Manual');
  T('JS-4 restore point counts never turn into a frequency', [10, 56, 80, 280].every(o => f(vmJob(1, { oibs: o })).text === 'Scheduled'));
  const copy = m => TS + `PlatformId: ${G(5)}, PlatformName: ImageLevelBackup, JobID: ${G(2)}, Type: BCSMPolicy, JobMode: ${m}, JobSourceType: Backup, ScheduleEnabled: True, SettingsRPO: { BackupRPO: { Enabled: True, ValueRPO: 1, UnitRPO: Day } }`;
  T('JS-5 backup copy immediate, with the RPO alert', f(copy('Immediate')).text === 'Immediate copy' && /RPO alert after 1 day\./.test(f(copy('Immediate')).note));
  T('JS-6 backup copy periodic', f(copy('Periodic')).text === 'Periodic copy');
  T('JS-7 a record without schedule fields says so', f(TS + `PlatformId: ${Z}, JobID: ${G(3)}, Type: Backup, VMsCount: 1`).text === 'Not in log');

  const r = full(s.log({ jobs: [vmJob(1), vmJob(4, { manual: 'True' }), vmJob(6, { oibs: 10 }), nasJob(80)], extraTop: [glob, ...sessions(1456, 364)] }));
  const L = r.d.jobSchedList;
  T('JS-8 every job gets its schedule state', L.length === 4 && r.d.jobSched[G(80)].text === 'Scheduled', L.map(x => x.text));
  const ret = r.c.jobSchedHTML(r.d);
  T('JS-9 Retention tab has the Job schedules table and no estimates', /Job schedules/.test(ret) && !/a day|a week|restore points per machine|session history/.test(ret));
  T('JS-10 finding: manual backup job', r.has(/1 backup job runs only when started by hand/));
  T('JS-11 no estimated "no recent runs" finding', !r.has(/no recent runs/));
  T('JS-12 per-job retention table has no How often column', !/How often/.test(r.c.document.getElementById('results').innerHTML));
  T('JS-13 File shares tab shows the schedule state', /<th>Schedule<\/th>/.test(r.c.fileShareTab(r.d)) && !/a day/.test(r.c.fileShareTab(r.d)));

  h.run(r.c, '_exportPDFNow()');
  const pdf = String(r.c.document.getElementById('pdfReport').innerHTML || '');
  T('JS-14 PDF has Job schedules and File share backup, no estimates', /Job schedules/.test(pdf) && /File share backup<\/div>/.test(pdf) && !/How often|a day<|a week/.test(pdf));
})();

if (require.main === module) {
  console.log(`v4.0 tape, file share and job schedules: ${pass} passed, ${fail} failed`);
  if (fails.length) { console.log('\nFAILURES:'); fails.forEach(f => console.log('  ' + f)); process.exit(1); }
}
