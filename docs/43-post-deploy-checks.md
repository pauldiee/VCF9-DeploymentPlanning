# Post-Deploy Settings Check — the settings you can't afford to miss

A fresh VCF 9.1 deployment can be green on every dashboard and still miss
settings that only hurt later: a vCenter without a backup, a licence that
runs out, a certificate nobody renews, an alert that reaches nobody, logs
that never arrive. This page is a short check of exactly those settings. Run
it at the end of the build (deployment plan **E10, story 10.1**), and again
after a large change.

It is deliberately lean: **settings only**, and mostly settings that VCF does
*not* make for you. Bring-up, sizing, design choices and functional tests
(does a VM get an IP, does vMotion work) are in the
[Test Plan](https://vcf-planning.hollebollevsan.nl/tools/test-plan/) tool.
Each check here says why it matters, how to check it (a PowerCLI line where
one exists), what *pass* looks like, and where the rule comes from.

> **Evidence level:** every *why* quotes TechDocs or a KB verbatim, either
> directly (linked) or through a page of this guide that does. Every PowerCLI
> line ran against a vCenter 9.1.1 lab (2026-12-04, lab-verified); the pass
> values are this guide's rules, not lab results. Click-paths are VCF
> Operations or the vSphere Client, not the deprecated SDDC Manager UI.

---

## 1. Pick what you deployed

Every check has a **scope**. *Always* applies to every VCF 9.1 fleet; skip
a scoped check when you didn't deploy that part. The scope words follow the
[Deployment Plan export tool](https://vcf-planning.hollebollevsan.nl/tools/deployment-plan/).

| Deployed? | Scope | Adds checks |
| --- | --- | --- |
| ☑ always | **Always** | 1, 2a, 3, 4a, 5, 6a, 7a, 8, 9a, 10, 11, 13a, 15a, 15b, 16, 17 |
| ☐ | **vSAN** (principal or other storage) | 13b |
| ☐ | **Log Management** | 12 |
| ☐ | **Real-Time Metrics** | 14 |
| ☐ | **Avi** (Avi Load Balancer, for VCF Automation or a Supervisor) | 4b, 15c |
| ☐ | **License Hub** or **vDefend SSP** | 2b |
| ☐ | **AD / LDAP** as identity source (Identity Broker or vCenter SSO) | 9b |
| ☐ | **Entra ID** (or another cloud IdP) federated through the Identity Broker | 9c |
| ☐ | **External CA** (certificates signed outside VCF Operations' configured CA) | 7b, 7c |
| ☐ | **Disconnected licensing** | 6b |

The [checklist](#4-checklist) at the end lists all checks with their scope.
To work through them and tick them off, use the interactive
[Post-Deploy Checklist](https://vcf-planning.hollebollevsan.nl/tools/post-deploy-checks/):
pick what you deployed, and per check you get the steps, the command and the
pass condition, with export to Excel, CSV or Markdown.

The vCenter-side checks (1, 5, 7a, 10, 11, 12b, 13a and 15b) can also be run
in one go with the read-only script
[`Test-VCFPostDeploy.ps1`](https://vcf-planning.hollebollevsan.nl/scripts/Test-VCFPostDeploy.ps1),
against every vCenter at once:

```powershell
.\Test-VCFPostDeploy.ps1 -vCenterServer <mgmt-vcenter-fqdn>,<wld-vcenter-fqdn> `
    -NtpServer <ntp1>,<ntp2> -LogManagementFqdn <log-management-fqdn>
```

It prints PASS, WARN or FAIL per check with what it found, and writes a JSON
that the checklist tool loads (**Load**): passing checks are ticked with the
evidence as note, the others stay open with the finding. `-SendSyslogMark`
also sends the 12b marker from every host. Everything else in this page
still needs a look in VCF Operations.

---

## 2. Before you start

- A jump host with PowerShell 7 and VCF.PowerCLI
  ([`42-jump-host-powershell.md`](42-jump-host-powershell.md)).
- Connect once per vCenter (management and every workload domain), then run
  the lines below against it:

```powershell
Connect-VIServer -Server <vcenter-fqdn> -Credential (Get-Credential)
```

- For the fleet-side checks: an account in VCF Operations, and the read-only
  scripts [`Get-VCFBackupConfig.ps1`](https://vcf-planning.hollebollevsan.nl/scripts/Get-VCFBackupConfig.ps1)
  and [`Get-VCFCredentials.ps1`](https://vcf-planning.hollebollevsan.nl/scripts/Get-VCFCredentials.ps1).
  They change nothing.

All checks are read-only, except the test message in 12b and 15. Fixes are
in the build guide linked per check.

---

## 3. The checks

### Recoverability

#### 1. Every vCenter has its own file-based backup — *Always*

**Why:** *"vCenter backup is NOT configured by VCF."* The fleet SFTP target
covers SDDC Manager, NSX and the fleet components; each vCenter's backup is
set by hand in its own management interface (VAMI)
([`08` §1](08-backup-target.md#1-what-backs-up-to-it-and-how-often)).

**Check:** `https://<vcenter-fqdn>:5480` → **Backup** shows a schedule, or
per vCenter:

```powershell
Invoke-ListRecoveryBackupSchedules | ConvertTo-Json -Depth 5
```

**Pass:** a schedule on every vCenter (`{}` means none), the last job
**succeeded**, and it starts within the same 5-minute window as the SDDC
Manager job.

#### 2. The other backups are set, and one has run — *Always* (2b: *License Hub / vDefend SSP*)

**Why:** two central backup configs live in two different VCF Operations
menus, and setting one doesn't set the other: SDDC Manager + NSX under
*Operate → Administration → SDDC Manager*, the VCF management services under
*Build → Lifecycle → Backup & Restore* ([`08` §1](08-backup-target.md#1-what-backs-up-to-it-and-how-often)).
License Hub and the SSP Installer each have a backup of their own, and on the
SSP Installer *"SAVE validates the connection, not the ability to write"*
([`08` §6](08-backup-target.md#6-the-ssp-installer-is-the-odd-one-out)).

- **2a.** Both VCF Operations screens, and for the fleet side:

  ```powershell
  .\Get-VCFBackupConfig.ps1 -VCFOps <vcf-ops-fqdn> -FleetLCM <fleet-lcm-fqdn>
  ```

- **2b. License Hub / vDefend SSP:** *Backup and Restore* in the License Hub
  service (2.0) or the SSP Installer (SSP, License Hub 5.1.2)
  ([`15` → Backup](15-license-hub.md#backup)).

**Pass:** target, directory and a **non-empty username** set everywhere; a
backup that shows **Completed** in the history of each one (saving the config
proves nothing).

#### 3. NSX backups are daily, and someone cleans them up — *Always*

**Why:** NSX retention *"is not being honored in VCF 9.0 or 9.1
environments"*; backups are *"never being automatically deleted"* until the
target is full ([KB 442696](https://knowledge.broadcom.com/external/article/442696/nsx-backup-retention-settings-in-sddc-ma.html),
[`08`](08-backup-target.md#nsx-backups-are-never-pruned-kb-442696)).

**Check:** the NSX schedule under *Operate → Administration → SDDC Manager*,
and on the SFTP server the NSX directory and free space.

**Pass:** NSX on **daily** (default is hourly), a cleanup job for the NSX
directory on the target, and free-space monitoring on it.

#### 4. Restore-critical secrets are in the vault — *Always* (4b: *Avi*)

**Why:** the Installer *"auto-generates all component passwords"*; the
backup encryption passphrase is needed for every restore
([`06` story 5.3](06-deployment-plan.md),
[`08`](08-backup-target.md)).

- **4a.** Installer passwords (*Review Passwords*), the SFTP backup
  encryption passphrase and the License Hub / SSP backup passphrase (where
  deployed) are in the password vault, with a named owner.
- **4b. Avi:** the controller **Passphrase** from the first-login wizard is
  in the vault. It protects the controller's configuration backups; *"a lost
  passphrase makes every controller backup useless"*
  ([`14`](14-avi-load-balancer.md)).

**Pass:** each secret can be found in the vault by someone other than the
builder.

### Deadlines

#### 5. Nothing still runs on the evaluation licence — *Always*

**Why:** *"If you fail to license your VCF fleet before the evaluation
period expires, you must reinstall the software because you cannot license
a fleet with an expired evaluation period."* The 90 days start at bring-up;
each ESX host counts from its first boot
([`prerequisites`](prerequisites.md#vcf-licensing-license-server-and-registration)).

**Check:** VCF Operations → **Licensing**, and per vCenter which hosts are
still on evaluation:

```powershell
$lm  = Get-View (Get-View ServiceInstance).Content.LicenseManager
$lam = Get-View $lm.LicenseAssignmentManager
Get-View -ViewType HostSystem -Property Name | ForEach-Object {
    $a = $lam.QueryAssignedLicenses($_.MoRef.Value)
    [pscustomobject]@{ Host = $_.Name; License = ($a.AssignedLicense.Name -join ', ') }
}
```

**Pass:** every host, vCenter and VCF Operations instance licensed; the
fleet registered with the VCF Business Services console.

#### 6. Licence usage reporting keeps running — *Always* (6b: *Disconnected*)

**Why:** no usage report and licence update for **180 days** and the licence
expires; 90 days later hosts disconnect and *nothing powered off can be
powered on again* ([`prerequisites`](prerequisites.md#vcf-licensing-license-server-and-registration)).

- **6a. Connected:** the last usage report in VCF Operations → Licensing is
  recent (daily).
- **6b. Disconnected:** the generate → upload → download → import round is a
  recurring calendar task with a named owner, well inside 180 days.

#### 7. Certificates: replaced as designed, no surprises at expiry — *Always* (7b, 7c: *External CA*)

**Why:** the full CA-signed replacement is a Day-2 pass of its own, done once
all components exist ([`06` story 8.5](06-deployment-plan.md),
[`41` §5](41-certificates.md#5-the-certificate-pass)). Auto-renewal is
**opt-in**; on a fresh 9.1 fleet the *Auto-renewal Status* showed
**Deactivated** (field-observed). VCF Operations *"cannot auto-renew
certificates signed by an external CA"*, and it can't renew an expired
certificate at all ([`41` §6](41-certificates.md#6-renewal-and-expiry)).

- **7a.** VCF Operations → **Certificates**: the issuer per component is the
  CA the design names (not the VMCA default where CA-signed was agreed), and
  *Activate Auto-renewal* is on for *VCF Management* **and** each VCF
  instance, where intended. Issuer and expiry of the vCenter and ESX machine
  certificates (a VMCA-signed one shows Issuer `CA`):

  ```powershell
  Get-VIMachineCertificate |
      Select-Object Subject, Issuer, NotValidAfter, @{ n = 'DaysLeft'; e = { [int]($_.NotValidAfter - (Get-Date)).TotalDays } } |
      Sort-Object DaysLeft
  ```

- **7b. External CA:** each such certificate has an owner and a renewal date
  in the operations calendar; none renews itself.
- **7c. External CA with intermediates, on 9.1.2:** after an ESX
  certificate from *"a multi-level external CA hierarchy"* is replaced
  through VCF Operations, *"the host's CA store keeps only the first
  intermediate certificate in the bundle"*
  ([`41` §7.2](41-certificates.md#72-vcf-912-removed-roots-and-two-known-issues)).
  Test the chain from a client, per host:

  ```bash
  openssl s_client -connect <esx-fqdn>:443 -showcerts </dev/null
  ```

**Pass:** the issuer matches the design everywhere, auto-renewal on where
intended, no certificate within 60 days of expiry, expiry alerts routed
(check 15), and on 7c no *"Unable to get local issuer certificate"*.

#### 8. Local account passwords: nothing expires unseen — *Always*

**Why:** most appliance accounts expire. TechDocs lists *"Default expiry: 90
days"* for vCenter `root`, NSX Manager, Edge and VNA `root` / `admin` /
`audit`, and VCF Operations and Cloud Proxy `root`; *"365 days"* for SDDC
Manager `vcf` / `root` / `backup` and the VCF management services
`vmware-system-user`. Several of these are changed by hand: SDDC Manager `vcf`
and `root` *"In VCF 9.1, manually by using the OS"*, the management-services
accounts *"Manually by using VCF management services"*. For ESX, *"Auto-rotate
is not supported"*; scheduled rotation is set per account (*"30, 60, or 90
days"*)
([Accounts in VMware Cloud Foundation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/manage-passwords/accounts-in-vmware-cloud-foundation.html),
[Rotate Passwords](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/manage-passwords/using-sddc-manager-to-manage-passwords/rotate-passwords.html),
both read 2026-12-04).

**Check:** the account inventory with expiry dates, read-only:

```powershell
.\Get-VCFCredentials.ps1 -VCFOps <vcf-ops-fqdn>
```

**Pass:** every account with an expiry is either on a rotation schedule or has
a calendar item before its expiry date, the hand-changed 365-day accounts
included. Leave the system-managed `svc-*` service accounts alone: they
*"must not be rotated, changed, or managed by external Privileged Access
Management (PAM) tools"*.

#### 9. Identity: logins go through the agreed source, and its secrets have a date — *Always* (9b: *AD/LDAP*, 9c: *Entra ID*)

**Why:** the Identity Broker is deployed at bring-up but *configured Day-2*;
binding vCenter SSO directly is the not-recommended shortcut
([`06` story 6.3 and 8.5](06-deployment-plan.md),
[`12`](12-sso-configuration.md)). An expired bind-account password or
domain-controller certificate breaks logins at once (KB 445065); an expired
Entra client secret *"stops every federated login"* ([`12`](12-sso-configuration.md)).

- **9a.** The identity source the design names is configured, its groups are
  mapped to roles in VCF Operations and vCenter, and a named admin logs in
  with a directory account (not `admin@local` or `administrator@vsphere.local`).
- **9b. AD / LDAP:** the bind account's password expiry is known (or set to
  never expire by policy), and every DC certificate's end date is in the
  calendar. Per DC, from a Linux or WSL shell:

  ```bash
  openssl s_client -connect <dc-fqdn>:636 -showcerts </dev/null 2>/dev/null | openssl x509 -noout -enddate
  ```

- **9c. Entra ID:** the client secret's expiry date is in the operations
  calendar.

### Time, diagnostics and logs

#### 10. One NTP source everywhere — *Always*

**Why:** time drift between vCenter and VCF Operations makes SAML tokens
fail (*TimeSynchronizationException*, [KB 407724](https://knowledge.broadcom.com/external/article/407724));
the fix is the same NTP server on both
([`26`](26-vcf-operations-vvf-vcenter.md)).

**Check:** hosts:

```powershell
Get-VMHost | Select-Object Name,
    @{ n = 'NTP';     e = { (Get-VMHostNtpServer -VMHost $_) -join ', ' } },
    @{ n = 'Running'; e = { (Get-VMHostService -VMHost $_ | Where-Object Key -eq 'ntpd').Running } },
    @{ n = 'Policy';  e = { (Get-VMHostService -VMHost $_ | Where-Object Key -eq 'ntpd').Policy } }
```

vCenter appliance: `Invoke-GetTimesync` and
`Invoke-GetNtp`. VCF Operations and the other fleet appliances: their own
time settings in VCF Operations.

**Pass:** the same NTP servers on every host (service running, policy
`on`), on vCenter (time sync mode NTP) and on VCF Operations.

#### 11. ESX can write a core dump, and vCenter collects it — *Always*

**Why:** without a dump target a purple-screen leaves nothing for support
to read. The Dump Collector *"ships with every VCSA but is **not started by
default**"*, and pointing the hosts at it is *"a manual, post-bring-up host
configuration step"* ([`11`](11-esx-coredump.md)).

**Check:** on every vCenter, `https://<vcenter-fqdn>:5480` → **Services** →
**VMware vSphere ESXi Dump Collector** ([`11` §1](11-esx-coredump.md#1-enable-the-dump-collector-service-on-vcenter)).
Then the hosts (from [`11` §4](11-esx-coredump.md#4-verify)):

```powershell
Get-VMHost | ForEach-Object {
    $n = (Get-EsxCli -VMHost $_ -V2).system.coredump.network.get.Invoke()
    '{0,-30} Enabled={1} Server={2}:{3}' -f $_.Name, $n.Enabled, $n.NetworkServerIP, $n.NetworkServerPort
}
```

**Pass:** the Dump Collector **Started** with startup type **Automatic**;
`Enabled=true` and the collector's address on every host, or a deliberate
choice for the local dump file ([`11` §6](11-esx-coredump.md)). For that
choice, run the script with `-LocalCoredump`: it skips the Dump Collector
and passes every host with an active local dump file.

#### 12. Every source's logs arrive in Log Management — *Log Management*

**Why:** deploying Log Management doesn't make everything send to it.
TechDocs: *"For the following components, you must explicitly activate log
collection on that component's adapter"*: vCenter, NSX, VCF Operations HCX
and VCF Operations for networks
([Getting Started with Log Management](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/log-analysis/getting-started-with-log-management.html),
read 2026-12-04). **vCenter's own logs** need a separate switch on the
**Log Sources** page. On 9.1 the ESX syslog protocol set in VCF Operations
*"doesn't reach the hosts"* (known issue confirmed by Broadcom support, fix
planned for a later 9.1.x), so ESX is configured per host. SDDC Manager is
*"Never automatic on 9.0/9.1.0"*
([`31` §3](31-log-management.md#3-which-sources-start-sending-on-their-own),
[`31` §5](31-log-management.md#5-vcenter-and-esx)).

The only proof is an event from each source in Log Management. Work through
all four parts; allow **at least 20 minutes** after a change before you
conclude it didn't apply ([`31` §5](31-log-management.md#5-vcenter-and-esx)).

- **12a. vCenter and NSX adapters.** VCF Operations → *Administration →
  Integrations*: log collection **activated** on the VMware Cloud Foundation
  account (or the vCenter adapter) and on the NSX adapter, and vCenter's own
  logs switched on under **Log Sources**. NSX shows **Received** when healthy,
  not *active*. Same for VCF Operations HCX and VCF Operations for networks
  where deployed.
- **12b. ESX, per host.** The syslog target and certificate check on every
  host:

  ```powershell
  Get-VMHost | Sort-Object Name | Select-Object Name,
      @{ n = 'LogHost';  e = { (Get-AdvancedSetting -Entity $_ -Name 'Syslog.global.logHost').Value } },
      @{ n = 'CheckSSL'; e = { (Get-AdvancedSetting -Entity $_ -Name 'Syslog.global.logCheckSSLCerts').Value } }
  ```

  Then send a marker from every host and search for it in Log Management:

  ```powershell
  $tag = 'POSTDEPLOY_{0:yyyyMMddHHmm}' -f (Get-Date)
  Get-VMHost | ForEach-Object {
      (Get-EsxCli -VMHost $_ -V2).system.syslog.mark.Invoke(@{ message = "$tag $($_.Name)" })
  }
  $tag   # search for this text in Log Management
  ```

  The marker shows as a `mark:` entry from `Hostd`; a host without one has
  no working syslog. On that host, check `/var/log/vmsyslogd.log` for SSL
  errors and the per-host workaround in
  [`31` §5](31-log-management.md#5-vcenter-and-esx) (vCenter trusts the Log
  Management CA chain, **Refresh CA Certificates** on the host, then the two
  settings above).
- **12c. SDDC Manager.** On 9.0 and 9.1.0 the agent comes from the KB 396643
  script; 9.1.1 moves it into VCF Operations, but whether it is on by default
  is not verified. The agent **pins** the Log Management certificate, so run
  the script again after every Log Management certificate change, and add
  the `secret=` line again if agent authentication is enforced
  ([`05` §B.6](05-day2-deployments.md#b6--log-management-does-not-collect-sddc-managers-own-logs),
  [`31` §4](31-log-management.md#4-agents-and-authentication),
  [`41` §5.5](41-certificates.md#55-check)).
- **12d. The rest arrives without a switch.** VCF Operations, Identity
  Broker and VCF Automation send on their own; check they appear, nothing
  more.

**Pass:** in Log Management, events from the last hour from every vCenter
(appliance logs included), every NSX Manager, SDDC Manager, VCF Operations
and the Identity Broker, and the 12b marker from **every** host: per host
`ssl://<log-management-fqdn>:1514` (keeping any other targets the design
needs) with `CheckSSL = true`. Options after the port, such as
`?formatter=RFC_5424&framing=octet_counting`, are fine.

### Capacity and availability

#### 13. HA can restart what fails, and vSAN knows its hardware — *Always* (13b: *vSAN*)

**Why:** VCF design recommendation VCF-CLS-RCMD-CFG-001: *"Configure
admission control for one (1) ESX host failure and percentage-based failover
capacity"* ([Single-Rack vSphere Cluster Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/cluster-models/single-instance-single-availability-zone.html),
read 2026-12-04). The vSAN HCL database health check reports *"Skipped by
default if there is no Internet connectivity or the vSAN HCL DB auto update
is not enabled"* ([KB 315552](https://knowledge.broadcom.com/external/article/315552/vsan-health-service-hardware-compatibil.html),
read 2026-12-04), so a stale database can sit there unnoticed.

- **13a.** Per cluster:

  ```powershell
  Get-Cluster | Select-Object Name, HAEnabled, HAAdmissionControlEnabled,
      @{ n = 'Policy';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.GetType().Name } },
      @{ n = 'Hosts';   e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.FailoverLevel } },
      @{ n = 'CpuPct';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.CpuFailoverResourcesPercent } },
      @{ n = 'MemPct';  e = { $_.ExtensionData.Configuration.DasConfig.AdmissionControlPolicy.MemoryFailoverResourcesPercent } }
  ```

- **13b. vSAN:** per cluster, *Monitor → vSAN → Skyline Health → Hardware
  compatibility*: **vSAN HCL DB up-to-date** green. Connected: *vCenter →
  Configure → vSAN → Internet Connectivity* on (or through a proxy), so the
  auto update runs. Without internet: a recurring manual upload with a named
  owner ([`09`](09-binary-depot.md#keeping-the-vsan-hcl-database-current--vcenter-and-sddc-manager)).

**Pass:** HA and admission control on, percentage-based, for one host failure
(or the deviation recorded in the design); the vSAN HCL database current.

#### 14. Real-Time Metrics actually collects — *Real-Time Metrics*

**Why:** *"After deployment: it collects nothing until you enable it in a
policy."* *ESX Top* shows **`Deactivated` (Inherited)** by default
(field-observed, [`05` §B.0](05-day2-deployments.md#b0--real-time-metrics-is-a-maintenance-window-change-not-an-add-on)).

**Check:** VCF Operations → *Configurations → Policy Definition* → the
policy for the hosts that need it → **Real time metrics** card.

**Pass:** *ESX Top* activated in the policy assigned to the intended host
group (not fleet-wide by accident), with the agreed granularity.

### Alerting and fleet health

#### 15. Alerts reach a person — *Always* (15c: *Avi*)

**Why:** certificate, licence and health alerts need *"the notification
plugin in VCF Operations for outbound alerting"*; without a target nobody
hears them ([`41` §6.3](41-certificates.md#63-watch-expiry),
[`prerequisites`](prerequisites.md#smtp)). vCenter alarms send mail only
through its own mail settings (`mail.smtp.server`,
[Modify the vCenter Server Email Configuration](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/power-cli/latest/powercli/managing-vsphere-with-powercl/vcenter-server-and-host-management/modify-the-vcenter-server-email-configuration.html)).
Avi's Email/SMTP setting *"defaults to None — so nothing is alerting anyone"*
([`14`](14-avi-load-balancer.md)).

- **15a.** VCF Operations has an outbound Standard Email plug-in (or another
  notification target) and a test message arrived.
- **15b.** Per vCenter, the mail server is set:

  ```powershell
  Get-AdvancedSetting -Entity $global:DefaultVIServer -Name 'mail.*' | Select-Object Name, Value
  ```

- **15c. Avi:** the controller's Email/SMTP is not *None*, or it is
  recorded that Avi alerts live only in its own UI.

**Pass:** a test message from VCF Operations arrived; `mail.smtp.server` set
on every vCenter (or recorded that vCenter alarms only
reach VCF Operations); Avi as in 15c.

#### 16. Fleet components are up — *Always*

**Why:** the Installer deploys VCF Management Services, the License Server
and a Cloud Proxy at bring-up; *deployed* is not *healthy*
([`06` story 5.4](06-deployment-plan.md)).

**Check:** VCF Operations → fleet inventory and the Cloud Proxy status.

**Pass:** VCF Management Services and the License Server healthy; the
License Server FQDN resolves to an IP outside the services-runtime range;
the Cloud Proxy is collecting.

#### 17. Lifecycle has a depot — *Always*

**Why:** the fleet-wide lifecycle depot is separate from the one SDDC
Manager used at bring-up; without it there are no patches
([`06` story 6.4](06-deployment-plan.md),
[`09`](09-binary-depot.md)).

**Pass:** VCF Operations → **Build → Lifecycle** shows the depot connected
and lists the components and instances.

---

## 4. Checklist

| # | Check | Scope | Done |
| --- | --- | --- | --- |
| 1 | vCenter VAMI backup on every vCenter, last job succeeded | Always | ☐ |
| 2a | SDDC Manager + fleet backups set, one completed on each | Always | ☐ |
| 2b | License Hub / SSP backup set, one completed | License Hub / vDefend SSP | ☐ |
| 3 | NSX backups daily, NSX directory cleaned, free space watched | Always | ☐ |
| 4a | Installer passwords and backup passphrases in the vault | Always | ☐ |
| 4b | Avi controller passphrase in the vault | Avi | ☐ |
| 5 | No host, vCenter or VCF Operations on evaluation | Always | ☐ |
| 6a | Usage reporting recent (connected) | Always | ☐ |
| 6b | Disconnected licence round in the calendar, owner named | Disconnected licensing | ☐ |
| 7a | Issuer as designed, auto-renewal on where intended, nothing within 60 days | Always | ☐ |
| 7b | External-CA certificates: owner and renewal date | External CA | ☐ |
| 7c | ESX chain complete after an external-CA replace (9.1.2) | External CA | ☐ |
| 8 | Every expiring local account on rotation or in the calendar | Always | ☐ |
| 9a | Agreed identity source configured, roles mapped, directory login works | Always | ☐ |
| 9b | Bind account and DC certificate expiry in the calendar | AD / LDAP | ☐ |
| 9c | Entra client secret expiry in the calendar | Entra ID | ☐ |
| 10 | Same NTP on hosts, vCenter and VCF Operations | Always | ☐ |
| 11 | Dump Collector running on vCenter, coredump target on every host | Always | ☐ |
| 12a | Log collection activated for vCenter (own logs too) and NSX | Log Management | ☐ |
| 12b | Syslog target set on every host, marker received from every host | Log Management | ☐ |
| 12c | SDDC Manager logs arriving | Log Management | ☐ |
| 12d | VCF Operations, Identity Broker, VCF Automation logs present | Log Management | ☐ |
| 13a | HA admission control: percentage-based, one host failure | Always | ☐ |
| 13b | vSAN HCL database current | vSAN | ☐ |
| 14 | Real-Time Metrics activated in a policy | Real-Time Metrics | ☐ |
| 15a | VCF Operations notification target, test received | Always | ☐ |
| 15b | Mail server set on every vCenter | Always | ☐ |
| 15c | Avi Email/SMTP not None (or recorded) | Avi | ☐ |
| 16 | VCF Management Services, License Server, Cloud Proxy healthy | Always | ☐ |
| 17 | Lifecycle depot connected | Always | ☐ |
