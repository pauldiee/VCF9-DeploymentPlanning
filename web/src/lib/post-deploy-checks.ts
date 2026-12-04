// Post-deploy settings checklist: the interactive form of docs/43-post-deploy-checks.md.
//
// docs/43 is the source of truth (the *why*, the sources, the evidence level). This
// file carries the same checks in a shape a page can tick off and export. Keep the two
// in sync: scripts/check-postdeploy-sync.mjs fails the build when the check ids, the
// scopes or the doc anchors drift apart.

export type ScopeId =
  | 'always'
  | 'vsan'
  | 'logs'
  | 'rtm'
  | 'avi'
  | 'lichub'
  | 'ldap'
  | 'entra'
  | 'extca'
  | 'disconnected';

export interface ScopeDef {
  id: ScopeId;
  /** The scope word as docs/43 uses it in its checklist table. */
  label: string;
  hint: string;
}

export const SCOPES: ScopeDef[] = [
  { id: 'always', label: 'Always', hint: 'Every VCF 9.1 fleet' },
  { id: 'vsan', label: 'vSAN', hint: 'vSAN as principal or other storage' },
  { id: 'logs', label: 'Log Management', hint: 'Log Management deployed' },
  { id: 'rtm', label: 'Real-Time Metrics', hint: 'Real-Time Metrics deployed' },
  { id: 'avi', label: 'Avi', hint: 'Avi Load Balancer, for VCF Automation or a Supervisor' },
  { id: 'lichub', label: 'License Hub / vDefend SSP', hint: 'License Hub (2.0 or 5.1.2) or the vDefend Security Services Platform' },
  { id: 'ldap', label: 'AD / LDAP', hint: 'AD or LDAP as identity source (Identity Broker or vCenter SSO)' },
  { id: 'entra', label: 'Entra ID', hint: 'Entra ID or another cloud IdP federated through the Identity Broker' },
  { id: 'extca', label: 'External CA', hint: 'Certificates signed outside VCF Operations’ configured CA' },
  { id: 'disconnected', label: 'Disconnected licensing', hint: 'Licensing without a connection to the VCF Business Services console' },
];

export interface Command {
  lang: 'powershell' | 'bash';
  code: string;
}

export interface Check {
  /** Matches the # column of the docs/43 checklist. */
  id: string;
  group: string;
  scope: ScopeId;
  title: string;
  /** One line: why this one can't be missed. */
  why: string;
  /** What to do, in order. `backticks` render as code, **bold** as bold. */
  steps: string[];
  cmd?: Command;
  pass: string;
  /** Heading anchor in docs/43 for the full explanation and sources. */
  anchor: string;
}

const A = {
  c1: '1-every-vcenter-has-its-own-file-based-backup--always',
  c2: '2-the-other-backups-are-set-and-one-has-run--always-2b-license-hub--vdefend-ssp',
  c3: '3-nsx-backups-are-daily-and-someone-cleans-them-up--always',
  c4: '4-restore-critical-secrets-are-in-the-vault--always-4b-avi',
  c5: '5-nothing-still-runs-on-the-evaluation-licence--always',
  c6: '6-licence-usage-reporting-keeps-running--always-6b-disconnected',
  c7: '7-certificates-replaced-as-designed-no-surprises-at-expiry--always-7b-7c-external-ca',
  c8: '8-local-account-passwords-nothing-expires-unseen--always',
  c9: '9-identity-logins-go-through-the-agreed-source-and-its-secrets-have-a-date--always-9b-adldap-9c-entra-id',
  c10: '10-one-ntp-source-everywhere--always',
  c11: '11-esx-can-write-a-core-dump-and-vcenter-collects-it--always',
  c12: '12-every-sources-logs-arrive-in-log-management--log-management',
  c13: '13-ha-can-restart-what-fails-and-vsan-knows-its-hardware--always-13b-vsan',
  c14: '14-real-time-metrics-actually-collects--real-time-metrics',
  c15: '15-alerts-reach-a-person--always-15c-avi',
  c16: '16-fleet-components-are-up--always',
  c17: '17-lifecycle-has-a-depot--always',
} as const;

const G = {
  rec: 'Recoverability',
  dead: 'Deadlines',
  time: 'Time, diagnostics and logs',
  cap: 'Capacity and availability',
  alert: 'Alerting and fleet health',
} as const;

export const GROUPS: string[] = [G.rec, G.dead, G.time, G.cap, G.alert];

export const CHECKS: Check[] = [
  // --- Recoverability ---------------------------------------------------------
  {
    id: '1',
    group: G.rec,
    scope: 'always',
    title: 'Every vCenter has its own file-based backup',
    why: 'vCenter backup is not configured by VCF; each vCenter is set by hand in its VAMI.',
    steps: [
      'Per vCenter (management and every workload domain): open `https://<vcenter-fqdn>:5480` → **Backup**, or run the line below.',
      'Look at the last job in the backup history.',
    ],
    cmd: { lang: 'powershell', code: 'Invoke-ListRecoveryBackupSchedules | ConvertTo-Json -Depth 5' },
    pass: 'A schedule on every vCenter (`{}` means none), the last job succeeded, and it starts in the same 5-minute window as the SDDC Manager job.',
    anchor: A.c1,
  },
  {
    id: '2a',
    group: G.rec,
    scope: 'always',
    title: 'SDDC Manager and fleet backups set, one completed on each',
    why: 'Two backup configs in two VCF Operations menus; setting one doesn’t set the other.',
    steps: [
      'VCF Operations → **Operate → Administration → SDDC Manager**: backup target for SDDC Manager + NSX.',
      'VCF Operations → **Build → Lifecycle → Backup & Restore**: backup target for the VCF management services.',
      'Read the fleet side back with the script below.',
    ],
    cmd: { lang: 'powershell', code: '.\\Get-VCFBackupConfig.ps1 -VCFOps <vcf-ops-fqdn> -FleetLCM <fleet-lcm-fqdn>' },
    pass: 'Target, directory and a non-empty username set on both, and a backup that shows **Completed** in both histories.',
    anchor: A.c2,
  },
  {
    id: '2b',
    group: G.rec,
    scope: 'lichub',
    title: 'License Hub / SSP backup set, one completed',
    why: 'Their own backup; on the SSP Installer, SAVE validates the connection, not the ability to write.',
    steps: [
      'License Hub 2.0: **Backup and Restore** in the License Hub service.',
      'vDefend SSP or License Hub 5.1.2: **Backup and Restore** in the SSP Installer.',
      'Press **BACKUP** once and read the history.',
    ],
    pass: 'A backup that shows **Completed**; saving the configuration proves nothing.',
    anchor: A.c2,
  },
  {
    id: '3',
    group: G.rec,
    scope: 'always',
    title: 'NSX backups daily, NSX directory cleaned, free space watched',
    why: 'NSX retention is not honoured in 9.0/9.1: backups are never deleted until the target is full (KB 442696).',
    steps: [
      'VCF Operations → **Operate → Administration → SDDC Manager**: the NSX backup schedule.',
      'On the SFTP server: a cleanup job for the NSX directory, and free-space monitoring.',
    ],
    pass: 'NSX on **daily** (default is hourly), a cleanup job in place, free space monitored.',
    anchor: A.c3,
  },
  {
    id: '4a',
    group: G.rec,
    scope: 'always',
    title: 'Installer passwords and backup passphrases in the vault',
    why: 'The Installer generates every password; the backup passphrase is needed for every restore.',
    steps: [
      'Check the vault for the Installer passwords (*Review Passwords*).',
      'Check the vault for the SFTP backup encryption passphrase, and the License Hub / SSP passphrase where deployed.',
    ],
    pass: 'Each secret is in the vault with a named owner, and someone other than the builder can find it.',
    anchor: A.c4,
  },
  {
    id: '4b',
    group: G.rec,
    scope: 'avi',
    title: 'Avi controller passphrase in the vault',
    why: 'It protects the controller’s backups; a lost passphrase makes every controller backup useless.',
    steps: ['Check the vault for the **Passphrase** set in the controller’s first-login wizard.'],
    pass: 'The passphrase is in the vault with a named owner.',
    anchor: A.c4,
  },
  // --- Deadlines --------------------------------------------------------------
  {
    id: '5',
    group: G.dead,
    scope: 'always',
    title: 'No host, vCenter or VCF Operations on evaluation',
    why: 'An expired evaluation can’t be licensed: you reinstall. The 90 days start at bring-up.',
    steps: [
      'VCF Operations → **Licensing**: every component licensed, fleet registered.',
      'Per vCenter, list what each host is licensed with (below).',
    ],
    cmd: {
      lang: 'powershell',
      code: [
        '$lm  = Get-View (Get-View ServiceInstance).Content.LicenseManager',
        '$lam = Get-View $lm.LicenseAssignmentManager',
        'Get-View -ViewType HostSystem -Property Name | ForEach-Object {',
        '    $a = $lam.QueryAssignedLicenses($_.MoRef.Value)',
        "    [pscustomobject]@{ Host = $_.Name; License = ($a.AssignedLicense.Name -join ', ') }",
        '}',
      ].join('\n'),
    },
    pass: 'No host shows `Evaluation Mode`; every vCenter and VCF Operations instance licensed; the fleet registered with the VCF Business Services console.',
    anchor: A.c5,
  },
  {
    id: '6a',
    group: G.dead,
    scope: 'always',
    title: 'Usage reporting recent (connected)',
    why: 'No usage report for 180 days and the licence expires; 90 days later hosts disconnect.',
    steps: ['VCF Operations → **Licensing**: the date of the last usage report.'],
    pass: 'The last usage report is recent (daily).',
    anchor: A.c6,
  },
  {
    id: '6b',
    group: G.dead,
    scope: 'disconnected',
    title: 'Disconnected licence round in the calendar, owner named',
    why: 'Disconnected, the 180-day round is a manual file exchange that nobody gets reminded of.',
    steps: ['Put generate → upload → download → import in the operations calendar as a recurring task.'],
    pass: 'A recurring task with a named owner, well inside 180 days.',
    anchor: A.c6,
  },
  {
    id: '7a',
    group: G.dead,
    scope: 'always',
    title: 'Issuer as designed, auto-renewal on where intended, nothing within 60 days',
    why: 'The CA-signed pass is a Day-2 job of its own, and auto-renewal is opt-in (seen Deactivated on a fresh fleet).',
    steps: [
      'VCF Operations → **Certificates**: the issuer per component is the CA the design names.',
      'Turn on *Activate Auto-renewal* for *VCF Management* **and** each VCF instance, where intended.',
      'Per vCenter, list issuer and expiry of the vCenter and ESX certificates (a VMCA-signed one shows Issuer `CA`).',
    ],
    cmd: {
      lang: 'powershell',
      code: [
        'Get-VIMachineCertificate |',
        "    Select-Object Subject, Issuer, NotValidAfter, @{ n = 'DaysLeft'; e = { [int]($_.NotValidAfter - (Get-Date)).TotalDays } } |",
        '    Sort-Object DaysLeft',
      ].join('\n'),
    },
    pass: 'Issuer matches the design, auto-renewal on where intended, no certificate within 60 days of expiry, expiry alerts routed (15a).',
    anchor: A.c7,
  },
  {
    id: '7b',
    group: G.dead,
    scope: 'extca',
    title: 'External-CA certificates: owner and renewal date',
    why: 'VCF Operations cannot auto-renew certificates signed by an external CA.',
    steps: ['For each external-CA certificate, put the owner and the renewal date in the operations calendar.'],
    pass: 'Every such certificate has an owner and a calendar date before expiry.',
    anchor: A.c7,
  },
  {
    id: '7c',
    group: G.dead,
    scope: 'extca',
    title: 'ESX chain complete after an external-CA replace (9.1.2)',
    why: 'On 9.1.2 an ESX certificate from a multi-level CA keeps only the first intermediate; the rest is dropped silently.',
    steps: ['From a client that trusts only your root, test every host (below).'],
    cmd: { lang: 'bash', code: 'openssl s_client -connect <esx-fqdn>:443 -showcerts </dev/null' },
    pass: 'No *Unable to get local issuer certificate* on any host.',
    anchor: A.c7,
  },
  {
    id: '8',
    group: G.dead,
    scope: 'always',
    title: 'Every expiring local account on rotation or in the calendar',
    why: 'Most appliance accounts expire after 90 or 365 days; several are changed by hand on 9.1, and ESX has no auto-rotate.',
    steps: [
      'Read the account inventory with expiry dates (below).',
      'For each account with an expiry: set a rotation schedule (30, 60 or 90 days), or put the date in the calendar.',
      'Include the hand-changed ones: SDDC Manager `vcf` / `root` on 9.1.0, the management-services `vmware-system-user`.',
    ],
    cmd: { lang: 'powershell', code: '.\\Get-VCFCredentials.ps1 -VCFOps <vcf-ops-fqdn>' },
    pass: 'No account can expire unseen. The system-managed `svc-*` accounts are left alone.',
    anchor: A.c8,
  },
  {
    id: '9a',
    group: G.dead,
    scope: 'always',
    title: 'Agreed identity source configured, roles mapped, directory login works',
    why: 'The Identity Broker is deployed at bring-up but configured Day-2; local accounts are not the end state.',
    steps: [
      'Configure the identity source the design names in the Identity Broker (or vCenter SSO, if that is the design).',
      'Map its groups to roles in VCF Operations and vCenter.',
      'Log in as a named admin with a directory account.',
    ],
    pass: 'A directory account logs in with the intended role; nobody needs `admin@local` or `administrator@vsphere.local` for daily work.',
    anchor: A.c9,
  },
  {
    id: '9b',
    group: G.dead,
    scope: 'ldap',
    title: 'Bind account and DC certificate expiry in the calendar',
    why: 'An expired bind password or DC certificate breaks logins at once (KB 445065).',
    steps: [
      'Note the bind account’s password expiry (or confirm it never expires by policy).',
      'Per DC, read the certificate end date (below) and put it in the calendar.',
    ],
    cmd: {
      lang: 'bash',
      code: 'openssl s_client -connect <dc-fqdn>:636 -showcerts </dev/null 2>/dev/null | openssl x509 -noout -enddate',
    },
    pass: 'Both dates are in the operations calendar with an owner.',
    anchor: A.c9,
  },
  {
    id: '9c',
    group: G.dead,
    scope: 'entra',
    title: 'Entra client secret expiry in the calendar',
    why: 'An expired client secret stops every federated login.',
    steps: ['Put the client secret’s expiry date in the operations calendar.'],
    pass: 'The date is in the calendar with an owner.',
    anchor: A.c9,
  },
  // --- Time, diagnostics and logs ---------------------------------------------
  {
    id: '10',
    group: G.time,
    scope: 'always',
    title: 'Same NTP on hosts, vCenter and VCF Operations',
    why: 'Time drift between vCenter and VCF Operations makes SAML tokens fail (KB 407724).',
    steps: [
      'Per vCenter, read the hosts (below).',
      'On vCenter: `Invoke-GetTimesync` and `Invoke-GetNtp`.',
      'VCF Operations and the fleet appliances: their time settings in VCF Operations.',
    ],
    cmd: {
      lang: 'powershell',
      code: [
        'Get-VMHost | Select-Object Name,',
        "    @{ n = 'NTP';     e = { (Get-VMHostNtpServer -VMHost $_) -join ', ' } },",
        "    @{ n = 'Running'; e = { (Get-VMHostService -VMHost $_ | Where-Object Key -eq 'ntpd').Running } },",
        "    @{ n = 'Policy';  e = { (Get-VMHostService -VMHost $_ | Where-Object Key -eq 'ntpd').Policy } }",
      ].join('\n'),
    },
    pass: 'The same NTP servers on every host (running, policy `on`), on vCenter (mode NTP) and on VCF Operations.',
    anchor: A.c10,
  },
  {
    id: '11',
    group: G.time,
    scope: 'always',
    title: 'Dump Collector running on vCenter, coredump target on every host',
    why: 'The Dump Collector is not started by default, and pointing the hosts at it is a manual step.',
    steps: [
      'Per vCenter: `https://<vcenter-fqdn>:5480` → **Services** → **VMware vSphere ESXi Dump Collector**.',
      'Per vCenter, read the hosts’ network coredump setting (below).',
    ],
    cmd: {
      lang: 'powershell',
      code: [
        'Get-VMHost | ForEach-Object {',
        '    $n = (Get-EsxCli -VMHost $_ -V2).system.coredump.network.get.Invoke()',
        "    '{0,-30} Enabled={1} Server={2}:{3}' -f $_.Name, $n.Enabled, $n.NetworkServerIP, $n.NetworkServerPort",
        '}',
      ].join('\n'),
    },
    pass: 'Dump Collector **Started**, startup **Automatic**; `Enabled=true` and the collector’s address on every host (or a recorded choice for the local dump file).',
    anchor: A.c11,
  },
  {
    id: '12a',
    group: G.time,
    scope: 'logs',
    title: 'Log collection activated for vCenter (own logs too) and NSX',
    why: 'TechDocs: you must explicitly activate log collection on the vCenter and NSX adapters.',
    steps: [
      'VCF Operations → **Administration → Integrations**: log collection activated on the VMware Cloud Foundation account (or the vCenter adapter) and on the NSX adapter.',
      'Log Collection → **Log Sources**: vCenter’s own logs switched on.',
      'Same for VCF Operations HCX and VCF Operations for networks where deployed.',
    ],
    pass: 'Events from the last hour from every vCenter (appliance logs included) and every NSX Manager; NSX shows **Received**.',
    anchor: A.c12,
  },
  {
    id: '12b',
    group: G.time,
    scope: 'logs',
    title: 'Syslog target set on every host, marker received from every host',
    why: 'On 9.1 the ESX syslog protocol set in VCF Operations doesn’t reach the hosts; configure and prove it per host.',
    steps: [
      'Per vCenter, read the syslog target and certificate check on every host (first block below).',
      'Send a marker from every host (second block) and search for the printed text in Log Management; allow up to 20 minutes.',
      'A host without its marker: check `/var/log/vmsyslogd.log` for SSL errors and apply the per-host workaround in docs/31 §5.',
    ],
    cmd: {
      lang: 'powershell',
      code: [
        'Get-VMHost | Sort-Object Name | Select-Object Name,',
        "    @{ n = 'LogHost';  e = { (Get-AdvancedSetting -Entity $_ -Name 'Syslog.global.logHost').Value } },",
        "    @{ n = 'CheckSSL'; e = { (Get-AdvancedSetting -Entity $_ -Name 'Syslog.global.logCheckSSLCerts').Value } }",
        '',
        "$tag = 'POSTDEPLOY_{0:yyyyMMddHHmm}' -f (Get-Date)",
        'Get-VMHost | ForEach-Object {',
        '    (Get-EsxCli -VMHost $_ -V2).system.syslog.mark.Invoke(@{ message = "$tag $($_.Name)" })',
        '}',
        '$tag   # search for this text in Log Management',
      ].join('\n'),
    },
    pass: 'Every host has `ssl://<log-management-fqdn>:1514` with `CheckSSL = true`, and its marker shows in Log Management.',
    anchor: A.c12,
  },
  {
    id: '12c',
    group: G.time,
    scope: 'logs',
    title: 'SDDC Manager logs arriving',
    why: 'Never automatic on 9.0/9.1.0 (KB 396643 agent); the agent pins the Log Management certificate.',
    steps: [
      'Search Log Management for SDDC Manager events from the last hour.',
      'If none: run the KB 396643 script (again after every Log Management certificate change), and add the `secret=` line if agent authentication is enforced.',
    ],
    pass: 'Events with SDDC Manager `vcf_component` values from the last hour.',
    anchor: A.c12,
  },
  {
    id: '12d',
    group: G.time,
    scope: 'logs',
    title: 'VCF Operations, Identity Broker, VCF Automation logs present',
    why: 'These send on their own; a quick look confirms the pipeline as a whole.',
    steps: ['Search Log Management for events from each of them in the last hour.'],
    pass: 'Recent events from each one that is deployed.',
    anchor: A.c12,
  },
  // --- Capacity and availability ----------------------------------------------
  {
    id: '13a',
    group: G.cap,
    scope: 'always',
    title: 'HA admission control: percentage-based, one host failure',
    why: 'VCF design recommendation VCF-CLS-RCMD-CFG-001.',
    steps: ['Per vCenter, read every cluster (below).'],
    cmd: {
      lang: 'powershell',
      code: [
        'Get-Cluster | Select-Object Name, HAEnabled, HAAdmissionControlEnabled,',
        "    @{ n = 'Policy';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.GetType().Name } },",
        "    @{ n = 'Hosts';   e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.FailoverLevel } },",
        "    @{ n = 'CpuPct';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.CpuFailoverResourcesPercent } },",
        "    @{ n = 'MemPct';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.MemoryFailoverResourcesPercent } }",
      ].join('\n'),
    },
    pass: 'HA and admission control on, `ClusterFailoverResourcesAdmissionControlPolicy`, one host failure (or the deviation recorded in the design).',
    anchor: A.c13,
  },
  {
    id: '13b',
    group: G.cap,
    scope: 'vsan',
    title: 'vSAN HCL database current',
    why: 'The HCL DB health check reports Skipped by default without internet or auto update (KB 315552).',
    steps: [
      'Per cluster: **Monitor → vSAN → Skyline Health → Hardware compatibility** → *vSAN HCL DB up-to-date*.',
      'Connected: **vCenter → Configure → vSAN → Internet Connectivity** on (or through a proxy).',
      'Without internet: a recurring manual upload with a named owner (docs/09).',
    ],
    pass: '*vSAN HCL DB up-to-date* green on every vSAN cluster.',
    anchor: A.c13,
  },
  {
    id: '14',
    group: G.cap,
    scope: 'rtm',
    title: 'Real-Time Metrics activated in a policy',
    why: 'After deployment it collects nothing: ESX Top shows Deactivated (Inherited) by default.',
    steps: [
      'VCF Operations → **Configurations → Policy Definition** → the policy for the hosts that need it → **Real time metrics**.',
      'Activate *ESX Top* and set the granularity.',
    ],
    pass: '*ESX Top* activated in the policy for the intended host group (not fleet-wide by accident), with the agreed granularity.',
    anchor: A.c14,
  },
  // --- Alerting and fleet health ----------------------------------------------
  {
    id: '15a',
    group: G.alert,
    scope: 'always',
    title: 'VCF Operations notification target, test received',
    why: 'Certificate, licence and health alerts need an outbound plug-in; without one nobody hears them.',
    steps: [
      'VCF Operations: an outbound **Standard Email** plug-in (or another notification target).',
      'Send a test and confirm it arrived.',
    ],
    pass: 'A test message from VCF Operations arrived.',
    anchor: A.c15,
  },
  {
    id: '15b',
    group: G.alert,
    scope: 'always',
    title: 'Mail server set on every vCenter',
    why: 'vCenter alarms send mail only through vCenter’s own mail settings.',
    steps: ['Per vCenter, read the mail settings (below).'],
    cmd: { lang: 'powershell', code: "Get-AdvancedSetting -Entity $global:DefaultVIServer -Name 'mail.*' | Select-Object Name, Value" },
    pass: '`mail.smtp.server` set on every vCenter, or recorded that vCenter alarms only reach VCF Operations.',
    anchor: A.c15,
  },
  {
    id: '15c',
    group: G.alert,
    scope: 'avi',
    title: 'Avi Email/SMTP not None (or recorded)',
    why: 'Avi’s Email/SMTP defaults to None, so nothing is alerting anyone.',
    steps: ['Avi controller → **Email/SMTP**: set a server, or record that Avi alerts live only in its own UI.'],
    pass: 'Not *None*, or the decision recorded.',
    anchor: A.c15,
  },
  {
    id: '16',
    group: G.alert,
    scope: 'always',
    title: 'VCF Management Services, License Server, Cloud Proxy healthy',
    why: 'Deployed at bring-up is not the same as healthy.',
    steps: ['VCF Operations → fleet inventory, and the Cloud Proxy status.'],
    pass: 'VCF Management Services and the License Server healthy; the License Server FQDN resolves outside the services-runtime range; the Cloud Proxy is collecting.',
    anchor: A.c16,
  },
  {
    id: '17',
    group: G.alert,
    scope: 'always',
    title: 'Lifecycle depot connected',
    why: 'The fleet lifecycle depot is separate from the bring-up depot; without it there are no patches.',
    steps: ['VCF Operations → **Build → Lifecycle**: the depot.'],
    pass: 'The depot is connected and lists the components and instances.',
    anchor: A.c17,
  },
];

// --- Selection and results ------------------------------------------------------

export const SCOPE_STORE_KEY = 'vcf9-postdeploy-scope';
export const RESULTS_STORE_KEY = 'vcf9-postdeploy-results';

/** Scopes switched on. `always` is always in. */
export type ScopeSelection = ScopeId[];

export function defaultScopes(): ScopeSelection {
  return ['always'];
}

export function coerceScopes(v: unknown): ScopeSelection | null {
  if (!Array.isArray(v)) return null;
  const known = new Set(SCOPES.map((s) => s.id));
  const out = v.filter((x): x is ScopeId => typeof x === 'string' && known.has(x as ScopeId));
  if (!out.includes('always')) out.unshift('always');
  return out;
}

export type CheckStatus = 'done' | 'na';

export interface CheckResult {
  status: CheckStatus;
  date: string;
  note?: string;
}

export type CheckResults = Record<string, CheckResult>;

export function coerceResults(v: unknown): CheckResults {
  const out: CheckResults = {};
  if (!v || typeof v !== 'object') return out;
  const ids = new Set(CHECKS.map((c) => c.id));
  for (const [k, r] of Object.entries(v as Record<string, unknown>)) {
    if (!ids.has(k) || !r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    if (o.status !== 'done' && o.status !== 'na') continue;
    out[k] = {
      status: o.status,
      date: typeof o.date === 'string' ? o.date : '',
      note: typeof o.note === 'string' && o.note ? o.note : undefined,
    };
  }
  return out;
}

// --- Findings from tools/Test-VCFPostDeploy.ps1 ------------------------------------
// The script's JSON (tool: 'vcf9-post-deploy-script') is loaded next to the ticks:
// a PASS ticks the check (when it is still open), WARN and FAIL leave it open, and
// every finding stays visible on its check and in the exports.

export const FINDINGS_STORE_KEY = 'vcf9-postdeploy-findings';
export const SCRIPT_TOOL_ID = 'vcf9-post-deploy-script';
export const SCRIPT_URL = 'https://vcf-planning.hollebollevsan.nl/scripts/Test-VCFPostDeploy.ps1';

/** The checks Test-VCFPostDeploy.ps1 reads from vCenter. */
export const SCRIPTED = new Set(['1', '5', '7a', '10', '11', '12b', '13a', '15b']);

export type FindingStatus = 'PASS' | 'WARN' | 'FAIL';

export interface Finding {
  status: FindingStatus;
  summary: string;
  /** yyyy-mm-dd of the script run. */
  date: string;
}

export type Findings = Record<string, Finding>;

export function coerceFindings(v: unknown): Findings {
  const out: Findings = {};
  if (!v || typeof v !== 'object') return out;
  const ids = new Set(CHECKS.map((c) => c.id));
  for (const [k, f] of Object.entries(v as Record<string, unknown>)) {
    if (!ids.has(k) || !f || typeof f !== 'object') continue;
    const o = f as Record<string, unknown>;
    if (o.status !== 'PASS' && o.status !== 'WARN' && o.status !== 'FAIL') continue;
    out[k] = {
      status: o.status,
      summary: typeof o.summary === 'string' ? o.summary : '',
      date: typeof o.date === 'string' ? o.date : '',
    };
  }
  return out;
}

/**
 * Reads the script's JSON. Returns the findings per check id, or null when the
 * file is not a script result. Unknown check ids are ignored.
 */
export function parseScriptResult(data: unknown): Findings | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d.tool !== SCRIPT_TOOL_ID || !Array.isArray(d.checks)) return null;
  const date = typeof d.ranAt === 'string' ? d.ranAt.slice(0, 10) : '';
  const raw: Record<string, unknown> = {};
  for (const c of d.checks as Record<string, unknown>[]) {
    if (c && typeof c.id === 'string') raw[c.id] = { status: c.status, summary: c.summary, date };
  }
  return coerceFindings(raw);
}

const SCRIPT_NOTE = 'Script: ';

/**
 * Applies findings to the ticks. A PASS closes a still-open check with the evidence
 * as note (or refreshes a tick the script set earlier). A WARN or FAIL reopens a check
 * only when the script ticked it itself; ticks and N/A set by hand are left alone.
 */
export function applyFindings(results: CheckResults, findings: Findings): { ticked: number; reopened: number } {
  let ticked = 0;
  let reopened = 0;
  for (const [id, f] of Object.entries(findings)) {
    const r = results[id];
    const byScript = r?.status === 'done' && (r.note ?? '').startsWith(SCRIPT_NOTE);
    if (f.status === 'PASS') {
      if (!r || byScript) {
        if (!r) ticked++;
        results[id] = { status: 'done', date: f.date, note: `${SCRIPT_NOTE}${f.summary}` };
      }
    } else if (byScript) {
      delete results[id];
      reopened++;
    }
  }
  return { ticked, reopened };
}

function findingText(f: Finding | undefined): string {
  return f ? `${f.status} (${f.date}): ${f.summary}` : '';
}

export function selectedChecks(scopes: ScopeSelection): Check[] {
  const on = new Set(scopes);
  return CHECKS.filter((c) => on.has(c.scope));
}

export function scopeLabel(id: ScopeId): string {
  return SCOPES.find((s) => s.id === id)?.label ?? id;
}

export interface CheckStats {
  total: number;
  done: number;
  na: number;
  open: number;
}

export function checkStats(scopes: ScopeSelection, results: CheckResults): CheckStats {
  const list = selectedChecks(scopes);
  let done = 0;
  let na = 0;
  for (const c of list) {
    const s = results[c.id]?.status;
    if (s === 'done') done++;
    else if (s === 'na') na++;
  }
  return { total: list.length, done, na, open: list.length - done - na };
}

/** `backticks` → <code>, **bold** → <strong>; everything else escaped. */
export function inlineHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

/** Strip the inline markers for plain-text exports. */
export function plain(s: string): string {
  return s
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');
}

const DOC_URL = 'https://vcf-planning.hollebollevsan.nl/docs/43-post-deploy-checks/';

export function docUrl(c: Check): string {
  return `${DOC_URL}#${c.anchor}`;
}

function statusWord(r: CheckResult | undefined): string {
  if (!r) return 'Open';
  return r.status === 'done' ? 'Done' : 'N/A';
}

export function buildMarkdown(
  scopes: ScopeSelection,
  results: CheckResults,
  today: string,
  findings: Findings = {},
): string {
  const list = selectedChecks(scopes);
  const st = checkStats(scopes, results);
  const lines: string[] = [];
  lines.push('# VCF 9.1 post-deploy settings check');
  lines.push('');
  lines.push(`Date: ${today}  `);
  lines.push(`Scope: ${scopes.map(scopeLabel).join(', ')}  `);
  lines.push(`Result: ${st.done} done, ${st.na} N/A, ${st.open} open of ${st.total}`);
  lines.push('');
  lines.push('| # | Check | Scope | Status | Date | Note | Script |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const c of list) {
    const r = results[c.id];
    const note = (r?.note ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    const fnd = findings[c.id]?.status ?? '';
    lines.push(
      `| ${c.id} | ${plain(c.title)} | ${scopeLabel(c.scope)} | ${statusWord(r)} | ${r?.date ?? ''} | ${note} | ${fnd} |`,
    );
  }
  for (const g of GROUPS) {
    const inGroup = list.filter((c) => c.group === g);
    if (!inGroup.length) continue;
    lines.push('');
    lines.push(`## ${g}`);
    for (const c of inGroup) {
      const r = results[c.id];
      lines.push('');
      lines.push(`### [${r?.status ? 'x' : ' '}] ${c.id}. ${c.title} (${scopeLabel(c.scope)})`);
      lines.push('');
      lines.push(`**Why:** ${c.why}`);
      lines.push('');
      c.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
      if (c.cmd) {
        lines.push('');
        lines.push('```' + c.cmd.lang);
        lines.push(c.cmd.code);
        lines.push('```');
      }
      lines.push('');
      lines.push(`**Pass:** ${c.pass}`);
      lines.push('');
      lines.push(`Status: ${statusWord(r)}${r?.date ? ` (${r.date})` : ''}${r?.note ? ` — ${r.note}` : ''}  `);
      if (findings[c.id]) lines.push(`Script: ${findingText(findings[c.id])}  `);
      lines.push(`Details: ${docUrl(c)}`);
    }
  }
  lines.push('');
  return lines.join('\n');
}

function csvCell(s: string): string {
  return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(scopes: ScopeSelection, results: CheckResults, findings: Findings = {}): string {
  const rows = [
    ['ID', 'Group', 'Scope', 'Check', 'What to do', 'Command', 'Pass', 'Status', 'Date', 'Note', 'Script', 'Details'],
  ];
  for (const c of selectedChecks(scopes)) {
    const r = results[c.id];
    rows.push([
      c.id,
      c.group,
      scopeLabel(c.scope),
      plain(c.title),
      c.steps.map((s, i) => `${i + 1}. ${plain(s)}`).join('\n'),
      c.cmd?.code ?? '',
      plain(c.pass),
      statusWord(r),
      r?.date ?? '',
      r?.note ?? '',
      findingText(findings[c.id]),
      docUrl(c),
    ]);
  }
  // BOM so Excel opens UTF-8 (em dashes, arrows) correctly.
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
