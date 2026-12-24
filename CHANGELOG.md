# Changelog

## v7.5.9 – 2026-12-24
- **docs/43: script links fixed (#515).** The link went to the scripts folder,
  which has no page (404); it now goes to the two scripts themselves.

## v7.5.8 – 2026-12-24
- **docs/38 §12: the stuck mobility agent step is solved (#514).** The service
  mesh finished once HBR (TCP 8123) answered on the IX of both sites, after a
  restart of `hbrsrv`. Field-verified on HCX 9.1.2.0; why the service stopped
  answering is not known.

## v7.5.7 – 2026-12-23
- **docs/38: the IX takes two management addresses (#514).** Field-verified on
  HCX 9.1.2.0: two addresses in the same subnet per IX, on both sites, where
  TechDocs counts one. §3.1 describes it and advises one extra address per IX
  in the management pool; the minimum variant goes from 3 to 4 addresses per
  site.
- **docs/38 §12: service mesh stuck on the mobility agent step (#514).** The
  symptom, the log line (HBR on TCP 8123) and the test. Field-seen, the final
  cause is still open.

## v7.5.6 – 2026-12-23
- **docs/38: the minimum variant (#514).** New under *The setup in short*: when
  the VM VLANs exist on both platforms, no Network Extension is needed. Two VMs
  per site, two network profiles, three IP addresses, one compute profile; when
  it fits, and what to check before the first wave.

## v7.5.5 – 2026-12-23
- **docs/38: what each compute profile service does, and how many VMs you get
  (#514).** §7.2 explains all eight services: what it does, which appliance it
  deploys, when to tick it, including HCX Assisted vMotion (Direct) and its
  conditions. §3.3 has the number of VMs, vCPU and memory per site, from the
  minimum (2) to everything on with NE HA (5). Corrected: WAN-OPT is part of
  the IX in 9.1, not a separate appliance. SGW, SDR and SRG are explained in
  §2.

## v7.5.4 – 2026-12-23
- **docs/38: the HCX setup in the right order, and §7 in depth (#514).** §7
  had the site pair before the profiles and covered everything in five lines.
  Now: network profiles and compute profiles on both sides, then the site pair
  and the service mesh from the legacy side, each as a walkthrough of the
  wizard (what to enter, on which side, a check), plus checks before you extend
  or migrate. New at the top: *The setup in short* with a diagram
  (`hcx-setup-order`). §5 has the first setup on port 9443 step by step.
  Screenshots are linked from Broadcom's blog, not copied. Sources: TechDocs
  HCX 9.1 and blog parts 1 and 2, read 2026-12-23. The §7 anchor changed; the
  HCX story in the deployment plan follows the new order.

## v7.5.3 – 2026-12-23
- **docs/45: the field run was on VCF 9.1.2 (#510).** The evidence label, the
  checks and the open points name the version instead of 9.1.x, and the label
  says it was a proof of concept, not production.

## v7.5.2 – 2026-12-23
- **docs/45: field-verified on 9.1.x, with two corrections (#510).** New
  Part 4: an imported cluster is in a VLAN-backed VPC network span, and NSX
  refuses to move the overlay transport zone until the cluster is out of it
  (error 640419): transit gateway to the Default Span, disassociate the
  cluster, delete the span. Part 5: the overlay transport zone moves in two
  saves, not one (error 9560). Also: `vmk50` is not a TEP, plan for host
  downtime, and what the field run did not cover (workloads, VPCs, the sync,
  now Part 6). KB 454531 and KB 454415 added.

## v7.5.1 – 2026-12-23
- **docs/45: more than one vDS, and the uplink profile step by step (#510).**
  The TEP VLAN is now its own part (Part 3), before the Transport Node
  Profile: how to find which uplink profile the host switch uses, where to
  edit it, and what to check first. Part 4 (was 3) says the overlay transport
  zone must be on the host switch of the vDS that will carry the TEPs, and
  how to move it. The TEP IP pool can be created in advance. The sync is now
  Part 5, marked as not needed for the TEPs: NSX creates those itself when the
  Transport Node Profile is saved. Two VCF 9.0 TechDocs pages added as sources (read 2026-12-23).

## v7.5.0 – 2026-12-21
- **docs/45: where the host TEP VLAN is set (#513).** Part 3 step 5 now
  says the VLAN lives in the **Transport VLAN** field of the uplink profile
  the host switch already uses (System → Fabric → Profiles → Uplink
  Profiles), to be filled in there rather than in a new profile, and to
  check first that no NSX Edge shares that profile.

## v7.4.9 – 2026-12-21
- **docs/38: HCX IP addresses per site, clearer (#512).** New diagram
  `hcx-ix-network-profiles.svg`: the HCX-IX with its uplink to the peer IX
  and its three downlinks (Management, vMotion, Replication) to the local
  site, what each reaches and carries, and configuration 1 as the minimum
  (two IPs on the IX). §3.1 gains a table of what each traffic type is for,
  a four-step count per site, sizing tables for configuration 1 (IX only,
  IX + NE, IX + NE HA pair) and for a dedicated network per traffic type,
  and what adds addresses. Network Profile Considerations and Concepts
  (HCX 9.1, Last Updated 2026-12-17) re-read verbatim 2026-12-21; the spare
  IP per appliance and the /28 per pool are marked as our advice.
## v7.4.8 – 2026-12-21
- **CLAUDE.md: nav icon check (#510).** The pre-commit checklist gains
  item 8: an `icon` in `web/src/nav.ts` must exist in Font Awesome 6.5.2,
  because an unknown name renders no icon and the build doesn't catch it.

## v7.4.7 – 2026-12-21
- **VMSA page: VMSA-2026-0012.1 (#511).** Broadcom revised the advisory on
  18 Dec 2026 to add vCenter 9.0.2.0400 as the fixed version for vCenter
  9.0.x; the page showed it as patch pending. Revision, updated date, the
  vCenter 9.0 row and the note are updated (the advisory's FAQ still says
  patch pending for 9.0). VMSA-2026-0013 and the advisory list were re-read
  the same day: no change, still patch pending with workaround KBs.
- **docs/45 navigation icon (#510).** The page had no icon: `network` is
  not a Font Awesome 6.5.2 icon. Now `circle-nodes`.

## v7.4.6 – 2026-12-21
- **New page docs/45: NSX overlay after a converge or import (#510).** On
  9.1 a converge or import leaves the hosts without TEP VMkernel adapters
  (VLAN or VLAN-backed VPC by design: the 9.1 import page's table and
  KB 444225; field-verified after a converge on 9.1.x). The page covers
  whether you need overlay, the preparation (TEP VLAN, MTU, IP pool, uplinks,
  iBFT vmnics kept out) and the manual route from KB 436531: find the
  default cluster, create the TEP pool, switch the Transport Node Profile's
  overlay host switch to *Use IP Pool*, sync SDDC Manager. Also: the
  converge-time `brownfieldOverlaySpec` (only in the 9.1.2 OpenAPI
  specification) and `PATCH /v1/domains/{id}/overlay`, deprecated since
  9.1.0. The KB steps are written for 9.0; the 9.1 click-path and the
  vSphere Client route are open points, nothing is lab-verified.
- **docs/44:** §3.4 step 6 and §6 note that the 9.1 converge creates no
  TEPs, so NSX can't put TEP traffic on the iBFT vmnics until overlay is
  added by hand (docs/45).
- README, CLAUDE.md and the site navigation list docs/45.

## v7.4.5 – 2026-12-21
- **docs/44: workload domain vCenter placement and the follow-up after a
  converge or import (#509).** §3.4 gains a block before step 1 for an
  import: where the workload domain vCenter runs (`VCF-VCS-REQD-NET-001`:
  on the VM management network in the management domain; `-SSO-001`: its
  own SSO domain; vSphere HA only). Step 6 adds the import page's warning
  that the NSX VIB install can need a host reboot, which for iBFT hosts
  means one host at a time with the §4 checks. Step 7 lists the follow-up
  from the 9.1 converge and import pages: ESX root credentials through
  KB 388859 (password management of converged/imported hosts is otherwise
  not available in VCF Operations), *Review Passwords*, licence, file-based
  backup, management VMs left in place, Edge cluster sync after an NSX
  upgrade (Edge passwords reset), NSX on DVPGs on a 9.1.0.x import. The
  KB's Host Profile reset for lost root passwords is advised against (Host
  Profiles are deprecated in VCF 9); which reset 9.1 supports instead is a
  new open point in §6. Sources
  read verbatim on 2026-12-21; not lab-verified.

## v7.4.4 – 2026-12-18
- **Licence: permission for ITQ (#508).** The README License section adds
  an explicit permission for ITQ's internal documentation site, on top of
  CC BY 4.0 (as in VCFUpgradeGuide).

## v7.4.3 – 2026-12-18
- **Licence (#507).** In Paul's name: the guide text is CC BY 4.0
  (`LICENSE`), the code in `tools/`, `samples/` and `web/` is MIT
  (`LICENSE-CODE`); README gets a License section.

## v7.4.2 – 2026-12-18
- **Version Overview: vCenter and ESX 9.1.2.0100 (#506).** Broadcom opened
  the 9.1.2 patch tree on 17 Dec 2026 in a new layout: one rolling
  release-notes page per component (`vcenter-9-1-2-x-release-notes.html`)
  instead of indexes with a leaf per patch. The scraper got a 404 on the
  old index paths and fell back to the BOM, so the overview kept 9.1.2.0
  as latest. `scrape-versions.mjs` now finds a component's rolling page
  from the tree's root page and takes its newest patch section; the old
  index walk stays as fallback. vCenter 9.1.2.0100 (build 26005978) and
  ESX 9.1.2.0100 (build 26015476, live patchable) are now shown;
  vCenter 9.1.2.0100 is the 9.1.x fix for VMSA-2026-0012.
- **Scraper tripwire (#506).** Because every maintenance version so far
  got its own tree layout, the scraper now compares the highest patch
  version mentioned in a line's tree (root page and the pages it links)
  with the newest version it read. A newer one in the tree is recorded as
  a `tripwire:<line>` source error, and the refresh workflow opens one
  issue for it (`issues: write`), so a missed patch shows up the same day
  instead of passing as "no patch yet". Tested against the old code path:
  it fires on exactly the 9.1.2.0100 miss.

## v7.4.1 – 2026-12-18
- **Security advisories: VMSA-2026-0012 and VMSA-2026-0013 (#489).** Both
  published 17 Dec 2026, read from Broadcom's advisory pages on 18 Dec.
  0012 (Critical): ESX CVE-2026-149556 is fixed in the builds 0011 already
  required (ESX 9.1.2.0 GA, 9.0.2.0200); vCenter CVE-2026-149565/-149566/
  -149567 is fixed in the new vCenter patch 9.1.2.0100 only, with vCenter
  9.0 still patch pending; VMware Remote Console 13.1.2. 0013 (Critical,
  CVE-2026-126533 Kubernetes SSRF): no patch yet, workaround KBs for vSphere
  Supervisor 9.1 (KB467719), Data Services Manager 9.x (KB467771) and
  vSphere Kubernetes releases 1.33-1.37 (KB467718), with Broadcom's note
  that VCF Automation organizations can enable a Supervisor. The page's
  "newest maintenance version" note names 0012's 9.1.2.0100. Checked date
  2026-12-18; no other advisory changed since 3 Dec.

## v7.4.0 – 2026-12-16
- **Sizer re-pinned to workbook v1.9.1.200 (VCF 9.1.1 / 9.1.2) (#503).**
  `web/src/lib/mgmt-sizing.ts` follows the new formulas: services-runtime
  workers are sized without the 1.2× RAM / 1.09× CPU headroom, against
  the worker size minus 8 GB / 4 vCPU overhead, with the workbook's new
  per-profile node rules; the larger worker size now follows the Log
  Management size (Small 16 / 32, Medium and Large 24 / 48), not Real-time
  Metrics; Software Depot, telemetry and Identity Broker figures updated;
  the management SSP row no longer counts the installer node (row 16
  does); the vSAN redundancy factor follows the policy for the workbook's
  host count (ESA RAID-5 2+1 / 4+1 / RAID-6 4+2, OSA RAID-1 / RAID-5),
  and the capacity breakdown names it. Golden set recaptured from the new
  workbook with 10 extra vSAN-policy scenarios: 167/167 match
  (`web/test/sizer-golden-v1.9.1.200.json`, `Get-SizerGolden.ps1` 1.0.1).
  Broadcom's four reference fleets still match to the gigabyte.
  VVF (the tool's own model) keeps at least the VCF worker count of the
  same profile, since the new formula alone gives it one worker at
  Simple / Small and HA-Medium. `docs/04-sizing.md` describes all of it.

## v7.3.9 – 2026-12-16
- **Pinned Broadcom Planning and Preparation workbook v1.9.1.200 for VCF
  9.1.1 and 9.1.2 (#502)** as
  `reference/vcf-9.1.1-9.1.2-planning-and-preparation-workbook.xlsx`. It
  adds the *VCF Fleet Disaster Recovery* sheet and HCX deployment inputs.
  The cell mapping and the sizer still target v1.9.1.001 and v1.9.1.102;
  the follow-up is tracked in #503 (sizer), #504 (cell mapping) and #505
  (docs/38 and docs/39).

## v7.3.8 – 2026-12-11
- **`tools/Test-VCFPostDeploy.ps1` 0.1.2: check 12b accepts syslog
  options after the port (#501).** A target such as
  `ssl://<fqdn>:1514?formatter=RFC_5424&framing=octet_counting` failed
  every host in a field run of 0.1.1. `docs/43` check 12 now says options
  after the port are fine.

## v7.3.7 – 2026-12-11
- **`tools/Test-VCFPostDeploy.ps1` 0.1.1: two false WARNs from a field run
  fixed (#501).** Check 12b warned on every host when run without
  `-LogManagementFqdn` (`.Count` on an unrolled array under StrictMode).
  Check 10 warned *Index was outside the bounds of the array* on a host:
  it now reads the NTP servers (also from the `ntp.conf` lines) and the
  ntpd service from the host object instead of `Get-VMHostNtpServer` /
  `Get-VMHostService`, and a WARN names the step that failed.
  New `-LocalCoredump` for a design that keeps core dumps on the hosts:
  check 11 skips the Dump Collector, passes a host with an active local
  dump file and fails a host without any dump target. Described in
  `docs/43` check 11, the Post-Deploy Checklist tool and the README.

## v7.3.6 – 2026-12-11
- **TEP firewall flows: two field notes in `docs/07` §C.1 (#447).** A
  firewall that opened 6081, 3784 and 4784 as TCP only: host → Edge ping
  worked, BFD *Control Detection Time Expired*, tunnels partly down, fixed
  by adding UDP (name the protocol per port, open both directions, source
  port any). And an HCX network extension hides a blocked TEP path until
  the unextend, with a link to the pre-cutover check in VCFUpgradeGuide
  `docs/35`.

## v7.3.5 – 2026-12-08
- **iSCSI-boot hosts: the converge of an iBFT cluster, step by step (#499).**
  New `docs/44` §3.4: seven steps in order for an existing vSphere cluster on
  software iSCSI with iBFT that becomes a management domain (converge) or
  workload domain (import): target release first (the earliest component
  sets the VCF version, and limits later upgrades), the converge entry rules
  (finished before the reboots), the boot VMkernel adapter onto the vDS,
  one-by-one reboots as the gate, the NSX version decided up front
  (auto-selection, KB 429205), the converge itself with the iBFT vmnics kept
  out of NSX, and adding hosts afterwards in the vSphere Client (pointer to
  `docs/25` §5.6). New open point in §6: which vDS uplinks the converge hands
  to NSX is not documented. No new sources; the converge rules come from the
  pages already cited in the VCF Upgrade Guide's *Converge and Import* page.
- `CLAUDE.md` *Git remotes*: GitLab URL updated to the moved project
  (`sddc/vcf/vcf9-deploymentplanning`) (#500).

## v7.3.4 – 2026-12-07
- **HCX Migration: IP addresses per site worked out (#498).** `docs/38` §3.1
  now covers, for the source and the destination separately: the HCX Manager
  (what you enter, which network, what it must reach), what a network profile
  holds, how the service mesh appliances consume addresses (one IP per
  distinct network profile, the traffic types per appliance), how to count a
  pool including NE HA standbys and spare, a worked count, the rules for the
  pools (no overlap between profiles, KB 446376; uplink reachability; public
  IPs and SNAT over the internet; replication profile only with a replication
  VMkernel; vMotion routing; MTU) and Rainpole example values for both sites.
  Sourced from the HCX 9.1 *Network Profile Considerations and Concepts*,
  *System Requirements* and *Requirements for Network Extension* pages (read
  verbatim 2026-12-07), KB 446376 and Broadcom's blog part 2. Where the
  destination HCX Manager gets its IP isn't stated in those sources; the page
  says so.

## v7.3.3 – 2026-12-07
- **Cluster Expansion: a software-iSCSI host, start to finish (#497).** New
  `docs/25` §5.6: one checklist for adding a host to a converged or imported
  cluster on software iSCSI (what to collect from an existing host, what not
  to do, eleven steps from building the host to VCF picking it up, and
  `esxcli` checks). It pulls §5.1–§5.4 together; no new sources. Pointer from
  the §5 sequence.

## v7.3.2 – 2026-12-07
- **iSCSI-Boot Hosts: a plain "what to do and what not to do" at the top
  (#496).** First find out how the host boots (independent HBA, software iSCSI
  with iBFT, dependent hardware iSCSI), then a do / don't table per situation
  (new build, commissioning, moving an iBFT cluster, adding a host later,
  dependent-only hardware) and the rules for every SAN-boot host. The detail
  sections are unchanged and linked from each line.

## v7.3.1 – 2026-12-07
- **iSCSI-Boot Hosts: KBs read and quoted (#495).** §6 now quotes KB 324895
  (dependent hardware iSCSI has no SAN boot), KB 415469 and KB 439878 (the
  Installer and commissioning refuse a second NIC on vSwitch0 or a second
  standard switch, which an iBFT boot path brings) and KB 439437 (VMkernel
  port groups on the standard switch, VCF 5.2.3). KB 413045 is no longer
  available and was dropped. The iBFT row in §2 points to these errors.

## v7.3.0 – 2026-12-07
- **New: `docs/44-iscsi-boot-hosts.md` (#495).** ESX hosts that boot from an
  iSCSI LUN and VCF 9.1: the two boot methods vSphere 9.1 lists (independent
  hardware iSCSI HBA, software iSCSI with iBFT), which route into VCF fits
  each (bring-up, commissioning, converge/import) read against the 9.1 host
  criteria, installing ESX on an iBFT LUN, moving the boot VMkernel adapter to
  the vDS before a converge, `esxcli` checks and a controlled reboot, ESX 9
  halting on boot-device loss (KB 380716) and coredump. Broadcom documents no
  VCF procedure for these hosts; the page says so and lists the open points.
  TechDocs-sourced, not yet lab-verified. Linked from `docs/40` and the
  *Build & expand* navigation.

## v7.2.9 – 2026-12-04
- **Post-Deploy Checklist: the script is explained on the page (#494).** The
  "Run the script first" box now gives the three steps (download, run against
  every vCenter, Load the JSON from `Reports\`), what the first run asks and
  where it saves the credentials, which checks it covers and which stay
  manual, and, folded out, every parameter, what PASS / WARN / FAIL mean, the
  exit codes, how a re-run works and that the output is customer data.
- **Re-loading a script result after a fix is now correct.** A check the
  script ticked earlier opens again when a new run gives WARN or FAIL, and a
  PASS refreshes its evidence. Ticks and N/A set by hand are never changed by
  a load.

## v7.2.8 – 2026-12-04
- **New: `tools/Test-VCFPostDeploy.ps1` (#494).** Runs the vCenter-side
  checks of `docs/43` (1, 5, 7a, 10, 11, 12b, 13a, 15b) against one or more
  vCenters, read-only, and reports PASS / WARN / FAIL per check with the
  evidence. Built like the toolkits (`<host>.cred` next to the script,
  certificate prompt, log per run, exit codes); the backup, time-sync and
  coredump logic follows VCFHealthCheck. Writes a CSV and a JSON for the
  checklist tool. Lab-tested against a VCF 9.1.1 management vCenter.
- **Post-Deploy Checklist loads the script's result.** **Load** now also
  takes the script's JSON: a PASS ticks the still-open check with the
  evidence as note, WARN and FAIL stay open with the finding shown on the
  check. Checks the script covers carry a *Script* tag, a "Run the script"
  box explains it, and the findings go into Save, Excel, CSV and Markdown.
  `docs/43` §1 and the README mention the script.
- **README: the `tools/` table now has a Version column** (`| Script |
  Version | Purpose |`), with the current version of every script.
- `.gitignore` now covers `*.cred`, `creds/`, `*.tmp`, `tools/Logs/` and
  `tools/Reports/`, so a script run from the repo never commits its
  credentials or output.

## v7.2.7 – 2026-12-04
- **New: Post-Deploy Checklist tool (#493).** `tools/post-deploy-checks/`
  turns the `docs/43` checks into a checklist you work through: tick the
  parts you deployed, and per check you get the steps, a copyable PowerCLI
  line and the pass condition, with a tick box, N/A and a note. Progress
  stays in the browser; save/load as JSON, print, and export to Excel (one
  sheet, Status dropdown, live counts), CSV or Markdown. Each check links to
  its *why* in `docs/43`. A build check (`check-postdeploy-sync.mjs`) keeps
  the tool's check ids, scopes and anchors in line with `docs/43`. Linked
  from `docs/43`, the sidebar and the Tools menu.

## v7.2.6 – 2026-12-04
- **New: `docs/43-post-deploy-checks.md` (#492).** A lean check of the
  settings a fresh VCF 9.1 fleet can look healthy without, mostly settings
  VCF does not make for you: each vCenter's own VAMI backup, SDDC Manager,
  fleet, License Hub and SSP backups with a completed run, NSX backups that
  are never pruned (KB 442696), restore-critical secrets, the 90-day
  evaluation and 180-day usage reporting, the certificate pass and
  auto-renewal (opt-in) plus the 9.1.2 ESX chain issue, local account
  password expiry (90 / 365 days, some changed by hand on 9.1), the agreed
  identity source and its expiry dates, NTP, the Dump Collector and host
  coredump, log collection end to end (vCenter and NSX adapters activated,
  per-host ESX syslog with a marker test, SDDC Manager, the rest), HA
  admission control, the vSAN HCL database, Real-Time Metrics in a policy,
  outbound alerting (VCF Operations, vCenter mail, Avi SMTP), fleet health
  and the lifecycle depot. Every check has a scope (Always, vSAN, Log
  Management, Real-Time Metrics, Avi, License Hub / vDefend SSP, AD / LDAP,
  Entra ID, External CA, Disconnected licensing), a PowerCLI line where one
  exists, a pass condition and its source; a printable checklist closes it.
  Linked from story 10.1 in `docs/06` and the export tool's guide links, and
  in the site navigation under Day-2 operations.

## v7.2.5 – 2026-12-04
- **API links no longer land on the VCF 5.2 API (#491).** docs/23, 24 and
  25 linked `DomainCreationSpec`, `ClusterCreationSpec` and
  `ClusterExpansionSpec` at `vmware-cloud-foundation-api/latest`, which is
  the VCF 5.2.5 API (checked 2026-12-04). They now point at the SDDC Manager
  API 9.1.2 reference. The trimmed examples were checked against the 9.1.2
  OpenAPI spec bundle (`vcf-api-specs-9.1.2.0-25947582`): every field name
  in them exists there. docs/22 keeps the 5.2 Stretch Cluster use case as
  precedent, now with `latest` = 5.2.5 and a link to the 9.1.2 Clusters
  reference, which exists but has no worked stretch example.

## v7.2.4 – 2026-12-03
- **Security advisories: re-checked against Broadcom on 2026-12-03.** No new
  VMSA after VMSA-2026-0011. Broadcom's list shows 0009 and 0011 as updated
  on 2026-12-02, but both keep their revision (0009.1, 0011) and the VCF/VVF
  9.x Response Matrix rows are unchanged; ESX 9.0 CVE-2026-123914/-123915 is
  still *Patch Pending*. Only `_checked` in `web/src/data/vmsa.json` moves.

## v7.2.3 – 2026-11-24
- **VCF 9.1.2 across the build guides (#488)**, quoted from the 9.1.2.0
  release notes (read 2026-11-24; TechDocs only, not tested):
  - `docs/08`: vCenter 9.1.2 file-based backup (`.zst.bin` names, AES-256-GCM
    + HMAC, *Verify server identity* on by default for new schedules), the NSX
    *Backup Operation Check* timeout fixed in 9.1.2, slow backup listing on
    slow SFTP targets; §8's manual decrypt marked as pre-9.1.2 only.
  - `docs/41` §7.2 (new): SDDC Manager drops the eMudhra and Sectigo "AAA
    Certificate Services" roots (proxy, depot, backup target, directory, mail
    server); ESX certificates from a multi-level CA keep one intermediate in
    `castore.pem`; custom ESX certificates whose Base64 body is a multiple of
    253 characters break bring-up. `docs/09` step 7 points there.
  - `docs/38`: HCX 9.1.2 DVPG to DVPG extension without NSX transport nodes on
    the destination, full evaluation mode, licence through VCF Operations,
    4.11.6 backup passphrase issue.
  - `docs/05`: additional VCF Operations for networks platforms outside fleet
    lifecycle; built-in load balancing for a three-node orchestrator cluster.
  - `docs/42`: Image Builder needs Python 3.11+, Kerberos for
    `Connect-VIServer` only with a VIDB set up for integrated authentication.

## v7.2.2 – 2026-11-24
- **`docs/42`: update to PowerCLI 9.1.2 lab-verified (#490).**
  `Update-Module VCF.PowerCLI` from 9.1.1 to 9.1.2 (PowerShell 7.6.10,
  CurrentUser install) left the whole 9.1.1 set in place: 38 PowerCLI modules
  before, 74 after. A clean `Import-Module VCF.PowerCLI` still loaded only
  9.1.2. §7.4 Route B then listed exactly the 9.1.1 set (36 modules;
  StorageUtility 1.6.1 is shared and stays, SsoAdmin is left alone), removed
  it in one run without empty folders, and the §4 check came back complete.
  §2.2 and §7.4 now say this as a lab result instead of an expectation.

## v7.2.1 – 2026-11-24
- **`docs/42`: VCF PowerCLI 9.1.2 (#490).** PowerCLI 9.1.2 (build
  25952617) came out with VCF 9.1.2 and is in the PowerShell Gallery. The
  guide now picks it, and quotes its release notes: PowerShell 7.4.0 is the
  minimum for the Core edition from this release. Its manifest still pins 36
  submodules (13.5.2, with `VMware.Vim` 9.1.0 and StorageUtility 1.6.1), so
  the §4 check and §7.4 Route B work unchanged; §2.2 and §7 now say that an
  `Update-Module` from 9.1.1 leaves the 9.1.1 set on the host, to be removed
  with Route B. Offline: the download page still has only the 9.1.1 zip, so
  `Save-Module` is the way to 9.1.2 for now. PowerShell examples move to
  7.6.10; 7.7.0 (10 November 2026) ships no MSI, which the guide already
  warned about. The lab checks stay on 9.1.1; 9.1.2 is not lab-tested yet.

## v7.2.0 – 2026-11-24
- **New page: VCF 9 Security Advisories (#489).** One place for the Broadcom
  security advisories (VMSA) that affect VCF or VVF 9.x, from 9.1 GA
  (12 May 2026) on: VMSA-2026-0004, 0006, 0008, 0009, 0010 and 0011. An
  overview table gives per advisory the fixed build for the 9.1 and 9.0
  lines ("Patch pending" where Broadcom has no patch yet, as for 0008 and
  0010, with the workaround KB), and a section per advisory carries the
  VCF/VVF 9.x rows of its response matrix (vSphere 8, VCF 5.x and Telco rows
  left out), with the revision, FAQ and read date. Left out on purpose:
  0003 and 0007 (Workstation/Fusion only) and 0005 (not in Broadcom's public
  list). Data lives in `web/src/data/vmsa.json`, maintained by hand: the
  advisory portal is dynamic and release notes link an advisory before it is
  online. Linked from the sidebar, the header ("Advisories"), the home page
  and every "no longer patched" note on the Version Overview.
- **Version Overview: 9.1.1 freeze now backed by VMSA-2026-0011 (#487).** The
  advisory went online on 24 November 2026 and lists 9.1.2 as the vCenter
  (CVE-2026-123903, Critical) and ESX (CVE-2026-123910, Critical) fix for
  9.1.x.x, with no 9.1.1.x build. The 9.1.1 note now cites it instead of the
  pattern seen with 9.1.0.

## v7.1.2 – 2026-11-24
- **Version Overview: VCF 9.1.2 added, 9.1.1 shown as no longer patched
  (#487).** VCF 9.1.2.0 went GA on 24 November 2026. The page now lists 9.1.2
  and 9.0.2 as the lines that receive patches; 9.1.2 runs at its Bill of
  Materials builds (GA pill) because Broadcom has not opened
  `patch-releases-9-1-2-x` yet. The scraper already points at that tree and
  sets `hasPatchTree` from whether any row came from a patch leaf, so the line
  switches to patch builds by itself once the tree exists. 9.1.1 moves to the
  collapsed block with its last builds (9.1.1.x patch tree, last release
  19 November 2026). Unlike 9.1.0 there is no advisory that shows this yet:
  VMSA-2026-0011, linked from the 9.1.2 release notes, was not online on
  24 November. The note says so and is to be re-checked once it is published.
  A fleet on 9.1.0 is now pointed at 9.1.2, which the 9.1.2 release notes
  allow as a direct patch from 9.1.0.x.

## v7.1.1 – 2026-11-23
- **Version Overview: VCF 9.0.2 added, 9.1.0 shown as no longer patched
  (#486).** The page is now "VCF 9 Version Overview" and lists the lines that
  still receive patches: 9.1.1 and, new, 9.0.2. 9.1.0 moves to a collapsed
  block at the end with its last builds and the reason:
  [VMSA-2026-0009](https://support.broadcom.com/web/ecx/support-content-notification/-/external/content/SecurityAdvisories/0/39495)
  (19 November 2026, vCenter CVE-2026-123890, Critical) was fixed in
  9.1.1.0200 and 9.0.2.0200 only, and the 9.1.0.x patch tree has had no
  release since 29 July 2026. Broadcom publishes no written policy for this
  (KB 410435 only gives the cadence), so the page states what the advisory and
  patch trees show. The scraper gets a 9.0 manifest (9.0's own products:
  VCF Operations for logs and Fleet Management; vCenter and ESX under
  `vsphere/`, VCF Automation leaves `vcfa-...`, NSX and vSAN witness at the
  9.0.2 BOM build), reads the ESX 9.0.2 leaf header `ISO Build`, folds the
  9.0.2 BOM's "VMware Cloud Foundation ..." names, and carries a `frozen`
  line over without scraping it. The tables moved to
  `web/src/components/VersionLineTables.astro`. Home page tile and sidebar
  renamed; the tile said "refreshed weekly", it is daily.

## v7.1.0 – 2026-11-18
- **`docs/38` §8.4 and §8.6: the open HCX points settled from public
  sources.** The Deny policy-route conflict in TechDocs is resolved by
  KB 395509: a Deny match and no match both *"stay in the cloud and use the
  Tier-1/Tier-0 gateway"*; also its warning that Allow/Deny are
  counterintuitive and that the most specific prefix wins. Unextend of a MON
  network: KB 321599 (tick "Connect Cloud Network") and the VMware HCX
  technical paper *Mobility Optimized Networking with HCX and VMC*
  (March 2021): VM static routes removed, gateway enabled as a normal routed
  segment or left disabled; turning MON off returns the interface from /32 to
  the original subnet. The VPC option label is marked as TechDocs wording.

## v7.0.9 – 2026-11-18
- **`docs/38` §8.6: unextend explained as the network cutover, with a
  diagram (#485).** What unextend removes (the L2 path only; segment, port
  group and NSX interface stay), the three states (extended, unextended by
  default with the Tier-1 interface disconnected, unextended with "Connect
  cloud network to cloud edge gateway after unextending") and who holds and
  advertises the gateway in each, the dialog options including "Block reuse of
  subnet CIDR" for VPC, when to use Force Unextend, the cutover in order,
  rollback, and an open MON point to check in the proof of concept. Verbatim
  from *Removing a Network Extension* (updated 16 November 2026). New diagram
  `hcx-unextend`. §11 links to §8.6.

## v7.0.8 – 2026-11-18
- **`docs/38` §8: network extension in depth, with Mobility Optimized
  Networking explained (#484).** New subsections: how an extension works
  (the gateway stays at the source), what can be extended and the rules that
  prevent an outage (one solution per network, no overlapping VLANs to one
  router, loops and IP/MAC conflicts not detected, RARP, appliance capacity),
  the extend wizard per target type and its four overlap settings, MON (gateway
  /32 and VM routes on the Tier-1, policy routes with the RFC 1918 default and
  the Internet-at-the-source variant, Bulk vs vMotion/RAV and the Router
  Location, requirements, limitations, when to turn it on), NE high
  availability, and unextend with "Connect cloud network to cloud edge
  gateway". Verbatim from the VCF 9.1 HCX user guide (updated 16 November
  2026); TechDocs' own conflict on where Deny policy routes go is noted. New
  diagram `hcx-mon-routing` (without and with MON).

## v7.0.7 – 2026-11-18
- **Site: images in the docs are clickable, like the WordPress lightbox
  (#483).** Click (or Enter) opens the image large in an overlay; a
  diagram whose PNG links to its SVG opens the SVG, and Ctrl/Cmd/middle
  click still opens the link in a new tab. Esc, the close button or a
  click beside it closes it; arrow keys and buttons step through the
  page's images; a click on the image zooms to twice the size with
  scrolling. Plain script in `BaseLayout.astro` and CSS in `site.css`,
  no library; hidden in print. Tested in a local preview.

## v7.0.6 – 2026-11-18
- **`tools/`: `Get-Help` works again for all seven scripts.** PowerShell
  ignored the whole help block: it held a `.CHANGELOG` section (not a help
  keyword) and `<#` sat directly under `#Requires`. The changelog is now its
  own comment block after the help, with a blank line under `#Requires`;
  patch bump per script. The downloadable copies change with the next site
  build (#481).

## v7.0.5 – 2026-11-17
- **`docs/38` §3.4:** one line under the firewall tables that they cover
  vSphere sources, and that OS Assisted Migration (Hyper-V/KVM sources only)
  needs its own flows: 443 from every guest to the HCX-SGW (KB 390273), the
  rest from the Ports portal filtered on Purpose *OSAM* (#480).

## v7.0.4 – 2026-11-17
- **`docs/38` §6, §3.4, `docs/07` §G, HCX diagram: the Entitlement Server
  option, optional.** §6 now quotes KB 418818 that the legacy side
  *"will remain operational"* after its evaluation period while it is
  site-paired, and explains the optional Entitlement Server (destination
  vCenter, *"license entitlement only"*), with what the sources don't say
  (URL format, account). That option needs legacy HCX Manager → destination
  vCenter on 443 across the sites: an optional row in both tables and a
  dashed arrow in `hcx-firewall-flows.svg` (+ PNG, alt text). Field-seen
  2026-11-17: a legacy HCX Manager on 9.1.1 stayed in Evaluation Mode while
  Bulk migration ran (#479).
  The arrow's label says *443 to vCenter only*, because the diagram draws
  vCenter and NSX Manager as one box and NSX needs no such flow.

## v7.0.3 – 2026-11-17
- **`docs/38` §3.4 and `docs/07` §G: the HCX firewall table is split like the
  diagram.** Three tables: *Between the sites* (site pairing, tunnels,
  Application Path Resiliency), *Management, within each site*, and
  *Migration data between the IX and the ESX hosts* with a source and a
  destination interface column: IX management IP, ESX NFC VMkernel, vSphere
  Replication VMkernel, or management. ESX → IX 31031 / 32032 lands on the
  IX's Replication network profile IP where the compute profile has one
  (HCX 9.1 *Network Profile Considerations and Concepts*, read 2026-11-17);
  the page gives no fallback, so §3.4 says to read the IX's IPs from the
  service mesh. On the site each table gets a band in the diagram's colour:
  orange between the sites, slate within a site, set by an HTML comment
  before the table that GitHub and GitLab hide (#478).

## v7.0.2 – 2026-11-17
- **HCX firewall diagram, footnote:** now says which ports go where on the
  replication VMkernels. IX → ESX starts from the IX management interface:
  902 goes to the VMkernel tagged vSphere Replication NFC where one exists,
  80 and 443 to that VMkernel and the management IP. On the source, 31031 and
  32032 leave from the VMkernel tagged vSphere Replication, 902 from
  management. Matches the §3.4 table; `<desc>`, PNG and the `docs/38` alt
  text follow. Field-verified 2026-11-17: a forward Bulk migration that hung
  on *"Storage not accessible"* ran once 443 and 902 were open from the
  target IX management IP to the target hosts' NFC VMkernel (#477).

## v7.0.1 – 2026-11-17
- **`docs/42` §7, new: cleaning up old PowerCLI for a clean start.** The page
  said to uninstall or remove old PowerCLI in four places but never how.
  Covers closing sessions and rights, an inventory in both editions (which
  modules PowerShellGet installed, and the `-AllVersions` wildcard trap),
  route A (remove everything per TechDocs *Uninstall VCF PowerCLI*, plus the
  `VCF.PowerCLI` folder its `VMware*` filter misses, SsoAdmin left alone)
  and route B (keep the newest VCF.PowerCLI and its dependencies, remove the
  rest). Route B lab-verified 2026-11-17: 83 old VMware.PowerCLI 13.3.0
  modules removed with `Uninstall-Module`, VCF.PowerCLI 9.1.1 loads clean.
  §2.2, §3.4, §6.1 and §6.2 link to it (#475).

## v7.0.0 – 2026-11-16
- **`docs/38` §3.4, `docs/07` §G, HCX firewall diagram:** new flow HCX
  Manager → HCX-IX on TCP 8123, *"HCX Bulk Migration Control"* in the Ports
  and Protocols portal (9.1.0 and 9.1.1 listings, read 2026-11-16). Table
  row in both pages, one arrow per site in `hcx-firewall-flows.svg` (+ PNG).
  §3.4 now says that 44046 for RAV comes from KB 319757 only: the 9.1
  listings give 31031 and 32032 for ESX → IX (#473).
- **`docs/38` §3.4, §5, §12:** IX → ESX 902 is also needed on the target
  side for a forward Bulk or RAV migration: closed, it hangs in initial sync
  with *"Storage not accessible error observed"* while the service mesh
  diagnostics stay clean (KB 432334). A proxy on the HCX Manager needs local
  exclusions, or the thumbprint exchange with the HBR server fails and
  migrations with it (KB 402723). Both also in the known-issues table (#473).

## v6.9.9 – 2026-11-16
- **`tools/Set-ESXCoredump.ps1` v1.4.1:** works with only VCF.PowerCLI
  installed (what vCenter 9 needs). The check looked for the VMware.PowerCLI
  bundle and told you to install it, putting a second PowerCLI on the host.
  It now imports `VMware.VimAutomation.Core` (in both bundles), stops up front
  when PowerCLI modules of different versions are already loaded, and on a
  load failure shows the short error, the loaded `VMware.*` modules and a link
  to `docs/42`; the install hint names VCF.PowerCLI for vCenter 9 (PowerShell
  7, KB 409981) and VMware.PowerCLI for vCenter 7/8 (KB 428547). Same loader
  and messages as VDSPortGroupManager v1.3.0 (#469).

## v6.9.8 – 2026-11-16
- **`docs/42` §6.1:** the closing paragraph no longer describes the
  VDSPortGroupManager v1.2.1 loader. v1.3.0 imports PowerCLI normally, stops
  on mixed versions already loaded and links this page; scripts should
  detect a mixed host and point here, not work around it (#470).

## v6.9.7 – 2026-11-16
- **New `docs/41`: Certificates in VCF 9.1** (#463), one page for what was
  spread over `prerequisites.md`, `01`, `02`, `06` and several build guides.
  What VCF Operations manages (user-managed / externally managed /
  system-managed, components incl. the 9.1.1 additions and the HCX / Avi
  management packs, non-disruptive updates and their limits, what it can't
  do), choosing the CA (VMCA, Microsoft CA, OpenSSL for test/dev per
  Broadcom, external CA; operations per CA type; Broadcom's design defaults:
  VMCA for ESX, enterprise CA for vCenter and the management components;
  auto-renewal vs API vs manual), preparing a Microsoft CA (roles with the
  dated TechDocs conflict on same server, 9.1 vs 9.1.1; basic auth;
  template settings; service account permissions), Configure CA for Fleet
  (UPN user name), the certificate pass (SAN rules incl. no short names,
  key sizes, placeholders, configured-CA and external-CA paths, import
  rules, one batch at a time, n/total, checklist), renewal and expiry
  (auto-renewal 60 days before expiry and opt-in, manual renewal, expiry
  alerts, `vcf-cert-tool` from KB 445742 for expired certificates), and
  trust elsewhere (License Server, LDAPS, Avi / License Hub, ESX syslog,
  SDDC Manager log agent, new hosts, jump host; VVF). Flow diagram
  `certificate-pass`. Corrections carried into the existing pages:
  VMCA is a fleet CA type too, bring-up uses VMCA-signed (not self-signed)
  certificates, the Microsoft CA user name must be UPN, and the CA and Web
  Enrollment roles may be on separate servers from 9.1.1.
  `prerequisites.md` *Certificate Authority* is now the short gate with
  links; `01` §F, `02` D1, `06` story 1.4 / 8.5 and the deployment plan's
  E1 / E6 / E8 certificate stories link the new page.

## v6.9.6 – 2026-11-16
- **New `docs/42`: Jump host, PowerShell 7 and VCF PowerCLI** (#464). What
  to install (PowerShell 7.6 LTS: Microsoft ended 7.4 and 7.5 support on
  10-Nov-2026, Broadcom's minimum is 7.4; `VCF.PowerCLI` 9.1.1, not
  `VMware.PowerCLI`, KB 428547; KB 409981 for 5.1), the install with
  internet access (MSI vs WinGet vs MSIX, `Install-Module` scope, proxy,
  `-AllowClobber` / `-SkipPublisherCheck` from VMware.PowerCLI, CEIP and
  `InvalidCertificateAction`), without internet access (MSI, the offline
  zip with its MD5 or `Save-Module`, unblock the zip before extracting,
  the PowerShell 7 module path, offline updates), checks (exact-version
  completeness of the 36 required modules, blocked files, import, connect),
  Linux, and the pitfalls seen on an air-gapped jump host on 2026-11-13
  (mixed PowerCLI versions, pwsh reading the Windows PowerShell paths,
  blocked files, SsoAdmin on PowerShell 7). `prerequisites.md` *Jump host*
  and `33` §4.1 link it; the deployment plan's E4 *Access & final* story
  links it too. Every page that has you run PowerCLI now links it as well:
  `04` (core/TiB tool), `05` (`networkMoId`), `11` (fleet sweep; Dutch
  `nl/11` updated and re-stamped), `26` (role blocks, plus a lab note that
  `Connect-SsoAdminServer` failed on PowerShell 7.6 with VCF.PowerCLI 9.1.1,
  so create the service account in the vSphere Client), `31` (many hosts),
  `35` (VCF.JSONGenerator should install VCF.PowerCLI, not a second
  PowerCLI), `39` (static routes) and `prerequisites.md` (host check).

## v6.9.5 – 2026-11-13
- `docs/38` §3.4 and `docs/07` §G *HCX firewall flows* (#466): added the
  HCX-IX-to-ESX flows the Ports and Protocols portal lists (80/443 ESX
  authentication, 902 Bulk data path; 8000 now both ways; ESX-to-IX 902
  for Cold), with the migration error each one causes when closed (KB
  447075: 443 closed gives *Storage not accessible error observed*, seen in
  the field on 2026-11-13; KB 393791: 902 on a reverse migration; KB 319757:
  31031/44046 and 0% base sync). New subsection *Replication and NFC
  VMkernels*: on hosts with a VMkernel tagged for vSphere Replication
  (source) or vSphere Replication NFC (target), the replication flows use
  that VMkernel's IPs, not vmk0's (vSphere 9.1 VMkernel networking layer,
  vSphere Replication target-host page, KB 447075), while the IX always uses
  its management interface for NFC (HCX 9.1 Network Profile
  Considerations). Diagram updated and re-rendered.

## v6.9.4 — 2026-11-13
- `docs/38` §3.4 *Firewall flows* (#465): new diagram
  (`web/public/diagrams/hcx-firewall-flows.svg` + 2x PNG) with the legacy
  (source) and VCF 9.1 (destination) side next to each other: the cross-site
  flows (Manager to Manager 443 for the site pair, IX/NE uplink tunnels on
  UDP 4500 highlighted, optional Application Path Resiliency range) and the
  intra-site flows per site (HCX Manager to vCenter/NSX/ESX, IX to ESX
  vMotion 8000, ESX to IX 902/31031/32032, admin workstation, and on the
  9.1 side the VCF Identity Broker and License Server). Drawn from the same
  table; the table stays the reference.

## v6.9.3 — 2026-11-12
- Diagrams (#462): every SVG in `web/public/diagrams` now has a 2x PNG next to
  it, and the docs show the PNG with a link to the SVG (docs/36 twice,
  docs/37, docs/39). An SVG copied from the page did not paste into
  PowerPoint; the PNG does. New `web/scripts/render-diagram-pngs.mjs`
  (`npm run render:diagram-pngs`, headless Edge or Chrome) renders them and
  records each SVG's hash in `web/scripts/diagram-pngs.json`; the new prebuild
  check `check-diagram-pngs.mjs` fails the build when a PNG is missing or older
  than its SVG.

## v6.9.2 — 2026-11-12
- `docs/39` §4.4 *Firewall flows* (#461): new diagram
  (`web/public/diagrams/protection-recovery-firewall-flows.svg`) with the
  protected and recovery site side by side: the cross-site flows (appliance
  to appliance 443/5480, appliance to remote vCenter 443, ESX to ESX 32032
  enhanced replication highlighted, ESX to the recovery vSphere Replication
  server 31031/32032 legacy) and the intra-site flows per site. Drawn from the
  same Ports and Protocols listing as the table (read 2026-11-04); the table
  stays the reference. Notes that the sites swap roles after a reprotect.

## v6.9.1 — 2026-11-12
- `docs/11` new §6 *The local default: PSOD behaviour and finding the dump*
  (#459): `Misc.BlueScreenTimeout` default 0, so the host stays on the
  purple screen (KB 345100), and how to set an automatic reboot; the default
  dump file on ESX-OSData, `autoCreateDumpFile` and its placement order
  (KB 313264, lists ESX 9.0), check/add/activate commands and the software
  iSCSI/FCoE limit (KB 314320); `vmkernel-zdump` in `/var/core` or `/root`
  after the reboot, log extraction (KB 310769), encrypted dumps (KB 374266);
  when there is no dump, incl. the lost active target after an upgrade
  (KB 437765). Intro and the local-partition field note corrected (a file
  since 7.0). Automatic copy to `/var/core` at boot on ESX 9 marked as not
  verified. KBs read 2026-11-12. Dutch translation updated.

## v6.9.0 — 2026-11-11
- `docs/32` §3.3 (#457): vGPU branch table now has the branch type, latest
  release and EOL per branch: 19.7 (LTS, EOL Jul 2028), 20.3 (Production,
  EOL Mar 2027) and the new **21.0** (R620, LTS, EOL Nov 2029) with VCF 9.1
  and 9.0 packages; NVIDIA's advice to use an LTS branch in production;
  21.0 lists the same cards as 20.0. 20.x links pinned to `20.0` because
  `latest` now points at 21.x. §4.1 adds the LTS advice and a Private AI
  Foundation note (DLVM names 595.x, R620 not yet). `02-intake` H13 and
  `prerequisites` mention 21.x. NVIDIA vGPU docs, read 2026-11-11.

## v6.8.9 — 2026-11-11
- `docs/24` *Reusing an existing vDS (9.1.1+)* (#455): added the
  same-workload-domain condition, the three sharing modes (same network
  pool only for full reuse), port-group and uplink-name rules and the LAG
  route, all from TechDocs 9.1 read verbatim. New subsection on KB 449954:
  the wizard hangs (NEXT disabled, no UI error) when the source cluster has
  an NSX Edge, with the workaround. Field-verified: an upgraded 9.0 instance
  offers every cluster vDS for reuse, the Edge one included. Fixed "four
  conditions" over three bullets.

## v6.8.8 — 2026-11-11
- `docs/12` *JIT: pre-provision the groups or not* (#449): matching on the
  group name now sourced (William Lam, 9.1 SSO automation and 9.0 Keycloak
  lab; not tested with Entra); the Entra groups-claim settings per group
  type (Cloud-only group display names for assigned groups,
  `sAMAccountName` for synced groups) and the 200 (JWT) / 150 (SAML) group
  limit from Microsoft Learn; a go-live check with a negative control.
- `docs/12` *Change the Identity Provider* open point (#453): no field
  report found; added a post-switch check (Component Configuration tab,
  Entra login on each component).

## v6.8.7 — 2026-11-11
- `docs/12` new *JIT: pre-provision the groups or not* (#449): comparison of
  the wizard's two JIT group options (Just-In-Time Group Provisioning vs
  Groups Pre-provisioning): when groups exist, when roles can be assigned,
  first-login behaviour, risks, what both share (no automatic user cleanup,
  no inbound path). Recommends pre-provisioning and flags the Entra
  `groups` claim sending GUIDs by default. TechDocs 9.1, read 2026-11-11.
- `docs/12` new *The Entra provisioning agent (internal SCIM endpoint)*
  (#449): licence (Entra ID P1), server (Windows Server 2016+, 3 GB RAM),
  outbound-only network, CA trust / DNS / proxy bypass to the broker
  (KB 428509), Entra roles, install and assign steps, no auto-update, and
  redundancy with two active agents. Microsoft Learn, read 2026-11-11.
- `docs/12` *Entra side*: corrected v6.8.6. For an internal SCIM endpoint
  the SCIM app is the gallery app **"On-premises SCIM app"** (via the
  agent); the empty non-gallery app is only for an internet-reachable
  endpoint. Step 5 adds Microsoft's position on long-lived bearer tokens
  vs OAuth client credentials.

## v6.8.6 — 2026-11-11
- `docs/12` *Entra side* (#449): SCIM needs **two** Entra objects. The OIDC
  login runs on an app registration, but the enterprise app Entra creates
  next to it isn't enabled for automatic provisioning, so SCIM goes on a
  separate **non-gallery enterprise application** (Microsoft Learn,
  provisioning known issues). New table of both objects with click paths;
  step 5 now names the enterprise app, the SCIM Base URL / bearer token or
  OAuth choice, Test Connection, scope and group assignment; new step 6 on
  the fixed ~40-minute cycle, *Provision on demand* and the provisioning
  logs. *Before you start* and the 9.1 procedure point to the same app.
- `docs/12` *Procedure (9.1)* step 4 (#453): the 9.1.1 UI's confirmation
  text no longer mentions deleting the component configuration and says
  the components are retained; both wordings are now quoted.

## v6.8.5 — 2026-11-10
- `docs/40` §2 step 5 and §4 (#454): the wizard's fingerprint is the SHA-256
  of the host's SSL certificate in `SHA256:<base64>` form, the same value
  `HostPrep.ps1` writes into its HTML report (format matched to the
  commissioning UI since HostPrep 3.3.1). Replaces the "not verified which
  fingerprint" note.

## v6.8.4 — 2026-11-10
- `docs/40` §1.5 (#454): the management vCenter's `administrator@vsphere.local`
  always has access to *Unassigned Hosts* and the *Commission Hosts* wizard;
  use it as the break-glass account when a named user gets the authorization
  error, then fix that user's access. Field-verified 2026-11-10.

## v6.8.3 — 2026-11-10
- **New `docs/40-host-commissioning.md`: commissioning ESX hosts as one page
  (#454).** Until now the topic was spread over prerequisite bullets in 23, 24,
  25 and `prerequisites.md`, plus the VCFHostPreparation README. The page
  covers the network pool first (required networks per storage type), the host
  criteria from TechDocs 9.1 *Commission ESX Hosts* (DNS, hostname = FQDN,
  regenerated certificate, one NIC on the standard switch, gateway, clean
  disks, express patch parity; the 9.0 page's 10 Gbps line is gone in 9.1),
  the storage type per host (UI choice vs JSON value, OSA vs ESA can't be
  detected, VMFS on FC datastore before commissioning, converge-only types
  can't be commissioned), external-CA hosts, who can commission (the
  `SDDCAdmins` / ADMIN role table, moved here from 25 §1), the configmax limits
  (50 hosts per operation, 10 concurrent), the vSphere Client click path
  (fingerprint confirmation, Validate All, skip failed hosts), the SDDC Manager
  API 9.1.1 calls (`POST /v1/hosts/validations` → `POST /v1/hosts`,
  `HostCommissionSpec` fields, `/v1/hosts/validations/commissions` deprecated,
  `GET /v1/hosts?status=UNASSIGNED_USEABLE`), VCFHostPreparation, decommission
  and recommission (re-image, wiping old vSAN partitions, `HostPrep.ps1
  -WipeDisk`) and a failure table with KBs 399567, 408300, 412127, 415767,
  423908, 424242, 432318, 432391, 453788 and 388823. TechDocs/KB/API-sourced;
  KB 415254 is field-verified; the vSphere Client wizard (pages, fields,
  *Hosts Added* columns) and the absence of a VCF Operations route are
  lab-verified 2026-11-10. configmax limits re-checked live the same day.
- `docs/23` §2, `docs/24` §1 and `docs/25` §1 now point to 40 instead of each
  carrying their own commissioning fragment; their runbook-specific notes
  stay. Site nav entry (*Build & expand*), export-tool guide links on the
  commission stories (E7 7.2, E9 9.2), matching *Guide* lines in `docs/06`,
  README and CLAUDE.md file tables.
- `docs/22` §2 and `prerequisites.md` (FC note) also point to 40. Where the
  host-prep scripts are linked (22, 23, 24, 25, 40), the VCFHostPreparation
  blog post is linked too.

## v6.8.2 — 2026-11-10
- **Site Recovery Manager is now included with a VCF/VVF subscription
  (#444).** Broadcom stopped selling SRM standalone on 2 November 2026
  ([KB 461219](https://knowledge.broadcom.com/external/article/461219/access-to-vmware-site-recovery-manager-f.html)),
  so the "standalone Site Recovery Manager licence" advice was out of date.
  `docs/39` §1: orchestrated DR row now *included with an active VCF or VVF
  subscription, not with perpetual licences*; new §1.1 with the dated source
  conflict (TechDocs *Welcome to Protection and Recovery*, last updated
  2026-10-20, still says buy standalone), the term-limited key (10,000 VMs,
  expires 2 May 2027, Support Portal → My Downloads, replaces existing SRM
  keys) and the 9.1.3 upgrade it bridges to. Advanced Cyber Compliance rows
  (RPO under 5 minutes, cyber recovery) unchanged: the KB covers SRM only.
  Same correction in `prerequisites.md`, `02-intake.md` `H16`,
  `06-deployment-plan.md`, the export tool's DR story, `README.md`.

## v6.8.1 — 2026-11-10
- **`docs/12`: switching an existing AD/LDAP broker to Microsoft Entra ID
  (#453).** New top-level section (own row *7a* in the contents table, linked
  from the Entra subsection): *Change the Identity Provider* is a partial reset
  ([TechDocs 9.1](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/managing-identity-and-access-using-vcf-single-sign-on/what-is/managing-vmware-cloud-foundation-operations-sso/change-the-identity-provider-in-vcf-sso.html)),
  kept-vs-lost table, use Change rather than Delete
  ([KB 438369](https://knowledge.broadcom.com/external/article/438369/unable-to-reconfigure-sso-after-sso-rese.html)),
  pre-checks incl. the cert-replacement reset failure
  ([KB 411917](https://knowledge.broadcom.com/external/article/411917/replacing-the-certificate-breaks-the-ide.html)),
  AD/LDAP vs SCIM/JIT provisioning after the switch with the matching unique
  identifier (`oid` only for SCIM/JIT; a shared attribute for AD/LDAP,
  [KB 386870](https://knowledge.broadcom.com/external/article/386870)),
  9.1 and 9.0 click-paths, and a symptom table
  ([KB 423152](https://knowledge.broadcom.com/external/article/423152/error-vcf-identity-broker-encountered-an.html)).
  Open point: the 9.1 confirmation text mentions deleting the component
  configuration while the page says components are retained.

## v6.8.0 — 2026-11-05
- **`docs/39` §4.5 correction (#452): enhanced replication also connects to
  the recovery-site appliance on 32032.** The source host's `hbr-agent` logs
  in to the appliance as *brokered server* before the data goes ESX to ESX
  ([KB 393268](https://knowledge.broadcom.com/external/article/393268/unable-to-convert-legacy-replication-to.html)),
  so source hosts need a route to the appliance's replication IP too, and a
  32032 session to the appliance is not proof of legacy replication. Route
  table, a broker-vs-data table and the verify notes updated
  ([KB 392287](https://knowledge.broadcom.com/external/article/392287/error-while-moving-the-vm-from-legacy-re.html)).

## v6.7.9 — 2026-11-05
- **`docs/39` §4.5: static routes for a replication network in its own subnet
  (#452).** vSphere Replication runs only on the ESX default TCP/IP stack
  ([KB 432747](https://knowledge.broadcom.com/external/article/432747/failure-to-isolate-vsphere-replication-t.html)),
  so a routed replication subnet needs static routes: on every ESX host (both
  sites, `esxcli` / PowerCLI `New-VMHostRoute`; no vSphere Client UI) and on
  the appliance replication NIC (`systemd-networkd`, lost on upgrade,
  [KB 384776](https://knowledge.broadcom.com/external/article/384776/no-connection-to-vr-server-for-virtual-m.html)).
  Field-verified: *Override default gateway for this adapter* on the vmk did
  not fix it. Plus a *Tags: which vmk replication uses* subsection (no P&R
  setting picks a vmk; ESX uses the service tags), the fallback to vmk0, and an ESX Shell
  verify block (`traceroute`, `vmkping` incl. MTU, `nc -z` on 32032,
  `esxcli network ip connection list`).

## v6.7.8 — 2026-11-05
- **`docs/12`: MFA with Entra ID (#450).** New *MFA: enforce it in Entra, not
  in VCF* block: Conditional Access policy steps
  ([KB 429082](https://knowledge.broadcom.com/external/article?articleNumber=429082)),
  what MFA doesn't cover (local accounts, SDDC Manager UI, ESX, API/CLI and
  the 9.1 OAuth token support), keep a tested local login
  ([KB 442644](https://knowledge.broadcom.com/external/article/442644/http-500-error-in-vcf-operations-90x-aft.html)).
  Plus the 9.1.1 advice to re-import the broker SP metadata into the IdP.
- **SSO links moved to the 9.1 doc set (#451).** Broadcom republished the SSO
  section for 9.1 under *Managing Identity and Access Using VCF Single
  Sign-On*; 21 links in `docs/01`, `02`, `05`, `06`, `12`, `prerequisites.md`
  and `deployment-plan.ts` now point there (VCF Operations / Automation child
  pages map to the merged *Join or Add VCF Components* page, role assignment
  to *Assign a VCF Role*), and the "9.1 does not republish SSO" notes are
  gone. All new URLs checked HTTP 200.

## v6.7.7 — 2026-11-05
- **`docs/12`: Identity Broker with Microsoft Entra ID (#449).** New subsection
  under Step 2: OIDC vs SAML, SCIM vs JIT vs AD/LDAP provisioning, network
  paths (outbound to Entra, SCIM inbound via the Entra provisioning agent),
  Entra-side app + case-sensitive claims, the broker wizard, the `oid` unique
  identifier, and gotchas (login as `userName@domain`, no `[]` in names,
  secret expiry, break-glass, one IdP per broker, VCFA 9.1 `ssoFailure`).
  `prerequisites.md` links to it. Sourced from the 9.0 TechDocs
  [Entra ID pages](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/fleet-management/what-is/setting-up-sso/cofigure-vmware-cloud-foundation-identity-provider/configure-identity-provider-using-microsoft-entra-id.html)
  and KBs [431031](https://knowledge.broadcom.com/external/article/431031/login-to-vcenter-9x-with-entra-account-f.html),
  [441704](https://knowledge.broadcom.com/external/article/441704/error-access-denied-when-using-microsoft.html),
  [428509](https://knowledge.broadcom.com/external/article/428509/entra-id-scim-provisioning-fails-with-er.html),
  [419641](https://knowledge.broadcom.com/external/article/419641/first-name-and-last-name-shows-empty-for.html)
  and others; not lab-verified.

## v6.7.6 — 2026-11-05
- **`docs/39` §11.2: back up the Protection and Recovery configuration (#448).**
  §11 becomes *Monitor and back up the configuration*. The Configuration
  Import/Export Tool: what the XML holds (and that replications need the
  separate vSphere Replication tool), prerequisites, the three export routes
  (UI, `export.sh`, standalone `.jar`), automating it with Broadcom's cron
  example plus copying exports off the appliance and pruning them, restore by
  import, and the 9.1 "recovery settings imported once" caveat. Sourced from
  the [9.1 overview page](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/protection-and-recovery/9-1/using-site-recovery/about-vmware-live-site-recovery-installation-and-configuration/overview/exporting-and-importing-site-recovery-manager-configuration-data.html)
  and the 9.0 child pages
  ([cron export](https://techdocs.broadcom.com/us/en/vmware-cis/live-recovery/live-site-recovery/9-0/overview/exporting-and-importing-site-recovery-manager-configuration-data/export-site-recovery-manager-configuration-data-by-using-a-cron-job.html));
  not lab-verified.

## v6.7.5 — 2026-11-05
- **`docs/07` §C.1: overlay / TEP flows (#447).** Host TEP ⇄ Edge TEP and host
  TEP ⇄ host TEP, bidirectional: Geneve UDP 6081, BFD UDP 3784 + 4784, ICMP for
  path MTU. Notes on the "ping works, tunnels DOWN" symptom, the Ports &
  Protocols portal's Edge filter not showing 6081/4784, required routing
  between the TEP subnets, MTU across the routed hop (set Edge TEP MTU before
  Edge deploy), scan scope, gateway-firewall BFD drops, and verify commands.
  Sourced from Broadcom KBs [455157](https://knowledge.broadcom.com/external/article/455157/edge-to-host-transport-node-overlay-tunn.html),
  [379112](https://knowledge.broadcom.com/external/article/379112),
  [428238](https://knowledge.broadcom.com/external/article/428238/nsx-bfd-session-remains-down-when-tep-en.html),
  [429885](https://knowledge.broadcom.com/external/article/429885/cluster-bootstrap-fails-with-ssl_error_s.html),
  [422523](https://knowledge.broadcom.com/external/article/422523/unable-to-change-mtu-on-edge-fpeth-inter.html),
  [317750](https://knowledge.broadcom.com/external/article?articleNumber=317750);
  not lab-verified.

## v6.7.4 — 2026-11-04
- **New `docs/39-protection-and-recovery.md`: disaster recovery between two VCF
  9.1 sites with VCF Protection and Recovery (#444).** The licence decision
  (replication with an RPO above 5 minutes is included with VCF; recovery plans
  need a standalone Site Recovery Manager licence or Advanced Cyber Compliance),
  old vs new names, topologies and extension IDs, replication types (vSAN
  replication needs a vSAN ESA recovery cluster; 9.1 is the last release with
  vVols), appliance sizing, DNS, recovery-site networks and the firewall flows
  (enhanced replication goes ESX to ESX on TCP 32032), the OVA deploy on both
  sites, site and cluster pairing, replication, mappings, recovery plans, test /
  planned migration / DR / reprotect, monitoring, the boundary with VCF Fleet
  Disaster Recovery, converging from 9.0.x, the configmax limits (vSAN
  replication 1,000 → 5,000 VMs in 9.1.1) and the release-note caveats.
  TechDocs-sourced, not lab- or field-verified.
- Prerequisites gate, intake `H16` (+ mapping note on the hidden, legacy *Site
  Protection & DR* workbook sheet), `docs/07` §H, site nav entry, README and
  CLAUDE.md file tables.
- **Deployment-plan export tool: *Disaster recovery* per workload domain
  (#444).** Two stories at the end of that domain's epic, *Protection and
  Recovery: deploy and pair the sites* and *Protection and Recovery: replicate,
  plan and test*, linked to the guide through `GUIDE_RULES`; described in
  `docs/06`. Saved plans reload with the box off.

## v6.7.3 — 2026-11-04
- **New `docs/38-hcx-migration.md`: HCX migration from a legacy environment
  into VCF 9.1 (#443).** VCF Operations HCX 9.x on both sides (HCX 4.x crashes
  vCenter 9.1's gateway, KB 450437, and 4.10.x / 4.11.x can't pair with 9.x
  although the UI allows it, KB 427904), the upgrade hops from 4.x, deploying
  the destination manager from VCF Operations (Manage Components, per domain)
  and the legacy one from the OVA, licence inheritance on the legacy side (KB
  440126 and the licensing KBs), network profiles, sizing and firewall flows,
  site pair and service mesh, the 9.1 move from PhotonOS to NSX Edge-based
  appliances (KB 449280), network extension (vDS, NSX default project only,
  VPC subnets), migration types, waves and decommissioning. TechDocs-sourced,
  not lab- or field-verified.
- Prerequisites gate, intake `H15` (+ mapping note on the hidden, legacy *Cross
  Cloud Mobility* workbook sheet), `docs/07` §G HCX flows, site nav entry,
  README and CLAUDE.md file tables.
- **Deployment-plan export tool: *HCX migration* per workload domain (#443).**
  Ticking it appends two stories at the end of that domain's epic: *HCX:
  deploy, pair and build the service mesh* and *HCX: extend networks and
  migrate the workloads*, linked to the new guide through `GUIDE_RULES`.
  Described in `docs/06`; saved plans reload with the box off.

## v6.7.2 — 2026-11-02
- **`docs/36` §8: the verify list is now specific (#442).** 25 numbered checks in
  eight groups (transfer integrity, Harbor, images, Ubuntu mirror, drivers, VKr
  and Supervisor, Private AI Services, licensing), each with where it runs, the
  exact command and what a pass looks like, linked back to the phase that
  produced it.

## v6.7.1 — 2026-10-30
- **`docs/36`: second diagram, the order and who does what (#441).** A swim-lane
  picture (`web/public/diagrams/paif-dark-site-order.svg`) of the whole dark-site
  build by role and console: prepare, hosts, Harbor, the parallel pull and push
  (phases 3 to 7) with the air gap and Carry 2 / 3, and then the steps shared with
  the connected build, tagged with their section in `docs/37`.

## v6.7.0 — 2026-10-30
- **`docs/37` brought to the depth of `docs/36` (#441).** New flow picture
  (`web/public/diagrams/paif-connected-flow.svg`): eight steps across four roles and
  consoles. Every step now has an owner, a console and a done-when; VM class
  settings and the `use64bitMMIOSizeGB` sizing worked example; the Provider
  Management region and quota steps and their rules (reservations cannot be
  over-provisioned, guaranteed classes, the 2 GB minimum); the organization content
  library, namespace class (with the `vcf context` / `kubectl` commands and the
  namespace class YAML), project and namespace; every Quickstart page; the 9.1.1
  `deep-learning-container` swap with its commands; the Private AI Services
  activation wizard; and a troubleshooting table. Private AI Services is now §7
  (install) and §8 (activate).

## v6.6.9 — 2026-10-30
- **Site: diagrams in docs fill the article column (#441).** The PAIF flow diagram
  rendered at about 660 px inside a 1000 px column; images in rendered markdown
  now take the full column width (paragraphs that hold an image
  are exempt from the 74-character running-text cap).

## v6.6.8 — 2026-10-30
- **`docs/36` flow diagram: the three carries, larger text (#441).** New lane for
  Carry 1 (offline CLI and plug-in bundle to the admin host), a red CARRY 1 / 2 / 3
  badge on every arrow across the gap, and bigger type so it reads at page width.

## v6.6.7 — 2026-10-30
- **`docs/36`: where each step runs and when data crosses the air gap (#441).**
  A where/gap table for every phase (outside bastion vs inside admin host), a
  "three carries" schedule (1 tooling first, 2 content as each pull finishes,
  3 Private AI Services), a **Where / Gap** line under each phase heading, and
  `[Outside]` / `[Inside]` / `[Across the gap]` tags on the numbered steps of
  phases 3 to 6.

## v6.6.6 — 2026-10-30
- **`docs/36` phase 1: what the bastion and admin hosts are for, and running the
  bastion on your own workstation (#441).** Role and placement in plain words,
  the safe split (your workstation = bastion only, customer-owned admin host
  pushes), a needs table (Ubuntu 22.04/24.04, 180 GB + 100 GB, Docker 27.5 or
  earlier, customer-owned credentials; WSL2 flagged untested), a what-to-have
  checklist including the offline CLI bundle for the admin host, and a clean-up
  list. From the PAIF 9.1 PDF, KB 388470 and William Lam's PAIS walkthrough.

## v6.6.5 — 2026-10-30
- **`docs/36` deeper, with a flow diagram (#441).** New flow picture
  (`web/public/diagrams/paif-dark-site-flow.svg`): five lanes, source → bastion →
  air gap → admin host → destination. Added a network-path/allowlist table, the
  Harbor UI steps, a filled `config.env` with a failure table for the mirroring
  script, a worked `apt-mirror` + nginx Ubuntu mirror with a client test, a driver
  web-server layout with the index file, and a troubleshooting table
  (KB 388470, 415112, 451356, 431214). The site's doc renderer now rewrites
  `../web/public/...` image paths so the same markdown renders on GitHub and on
  the site.

## v6.6.4 — 2026-10-30
- **Private AI Foundation: two step-by-step companions to `docs/33` (#441).**
  `docs/36-paif-dark-site-walkthrough.md` is the ordered build for a disconnected
  site (hosts, the KB 388470 mirroring script, Harbor, Ubuntu mirror and index
  file, driver server, VKr library, Private AI Services 3.0 mirroring tool,
  verify checklist); `docs/37-paif-connected-runbook.md` is the checklist for a
  connected site (tokens, licence service, VM classes, VCFA org, Quickstart,
  Private AI Services install). Written from the PAIF 9.1 PDF and
  [KB 388470](https://knowledge.broadcom.com/external/article/388470), read
  2026-10-30; not yet run on a build. `docs/33` links to both. A follow-up pass
  added the offline CLI/`pais` plug-in install for the admin host
  ([KB 415112](https://knowledge.broadcom.com/external/article/415112/this-article-explains-how-to-install-vcf.html),
  [KB 451356](https://knowledge.broadcom.com/external/article/451356/vcf-cli-plugin-installation-fails-with-m.html)),
  the `--local-store` flag and the private-CA import for the mirroring tool
  ([William Lam](https://williamlam.com/2026/09/vcf-9-1-1-setting-up-vcf-private-ai-services-pais-using-artifact-mirroring-tool-amt-for-air-gapped-environments.html)),
  and the Supervisor registry fields.

## v6.6.3 — 2026-10-29
- **Site: the NL/EN toggle only appears on pages that exist in both languages
  (#440).** It used to show everywhere and, on an untranslated page, sent the
  reader to the other language's landing page. Now a page without a counterpart
  shows no toggle. The English start page links to the Dutch one, so the toggle (and
  a remembered Dutch choice) still works from there.

## v6.6.2 — 2026-10-29
- **`prerequisites.md`: back-in-time source versions for upgrade, converge and
  import (#397).** "Support for Back in Time Upgrades" in the VCF 9.1.1 announcement
  means: a source release that shipped *after* the target (vSphere 8.0 U3j/U3k,
  NSX 4.2.4, VCF 5.2.4, VCF 9.0.2 EP02) was blocked from 9.1.0.x and has a supported
  upgrade path to 9.1.1. New section with the by-target table (KB 450972, KB 448135,
  William Lam's two posts credited), the Import workaround for 9.1.0, and how to check
  (Interoperability Matrix with Hide Patch Releases unticked). The vCenter, ESX and NSX
  rows were re-read in the matrix's upgrade-path data on 2026-10-29 and match;
  VCF 5.2.4 and 9.0.2 EP02 are from the blog and flagged so. No Version Overview or
  deployment-plan change: the plan covers greenfield, and no upgrade sequencing in it
  changes. The vcf-knowledge plugin (§14) records the re-check.

## v6.6.1 — 2026-10-29
- **`docs/01` §B.3, intake `B23`: VCF 9.1.1 Distributed VXLAN (EVPN) connectivity
  (#396).** A third north-south option next to Centralized and Distributed VLAN,
  written from the 9.1 TechDocs (Distributed VXLAN Connectivity, Create a Route
  Controller, the new-connection and enable-services pages, the NSX 9.1.1.0 release
  notes and the VCF Automation external-connections page, all read 2026-10-29,
  *Last Updated October 26, 2026*). It lists what the fabric and NSX teams must
  provide: Route Controller HA mode and nodes, BGP interface and AS numbers, EVPN
  gateway peers, per-tenant L3 VNI / route distinguisher / route targets, the
  default-route change, Direct Prefix Routing, and the services-on-EVPN
  prerequisites (VNA cluster, ESX 9.1.1.0, Avi 32.1.3+). The release notes carry no
  technical-preview label, which is reported as an absent label, not a support
  statement. Neither pinned workbook has EVPN fields, so `B23` has no workbook
  mapping (recorded in `workbook-cell-mapping.md`). Route Controller sizes and the
  BGP firewall ports were not in the pages read and are flagged as such. `A10` /
  `H4` now point at `B23`; the DNS table gains the Route Controller nodes.
  `docs/07`, `10` and `14` unchanged. The vcf-knowledge plugin has the verified
  facts (networking-and-lb §12).

## v6.6.0 — 2026-10-29
- **New guide `docs/35`: bring-up JSON (#381).** Plan story 3.2 had one line and
  no guide. `docs/35-bringup-json.md` covers the three routes to the VCF Installer
  JSON specification (wizard download, VCF.JSONGenerator, hand-built from the
  `SddcSpec` schema), which blocks each scenario needs, the Installer's own
  validation, an API dry run through `POST /v1/sddcs/validations` (**untested**,
  from the 9.1.0.0 OpenAPI specification), a review checklist against the plan
  and handling the file as a secret. Facts are from the 9.1 TechDocs (JSON
  specification and wizard pages, read 2026-10-29): the JSON route needs VCF
  Installer 9.1.1 or later, and the downloaded spec has no passwords.
  VCF.JSONGenerator is credited to its author with links; its README warns of a
  tight coupling to the workbook version. Story 3.2 in the export tool and
  `docs/06` now name the routes and link the guide (new `GUIDE_RULES` entry); the
  guide is in the nav, README and CLAUDE.md.

## v6.5.0 — 2026-10-29
- **Export tool + `docs/33`: Private AI Services is its own per-domain option
  (#424).** A new *Private AI Services* box on each workload domain, independent
  of the GPU choice, adds the Supervisor and the install story. On a domain
  without Private AI Foundation (CPU-only, or GPU hosts without the Quickstart)
  it adds licence-and-prerequisites, (dark site) staging, and VM-class-and-Harbor
  stories first. Plans saved before keep the install story on their Private AI
  Foundation domains. `docs/33` gets §9.1 *Without GPUs, or without the
  Quickstart*, quoting TechDocs (read 2026-10-29): the setup workflow marks every
  step vGPU / passthrough / CPU-only, Private AI Services ships under the Private
  AI Foundation licence, the llama.cpp image is CPU-only (16 vCPU / 128 GB RAM
  examples), a remote-models-only instance needs no GPU capacity, and VCF
  Automation is optional per the design page but assumed by the setup workflow.
  Not stated by Broadcom, so flagged in the plan: whether SSO / vCenter Linking
  can be skipped for a Private AI Services-only install, and whether its dark
  site needs the Ubuntu package mirror. `docs/06` follows.

## v6.4.3 — 2026-10-29
- **`docs/33`: PAIF / PAIS / VMware AI Factory terminology note, and the Private
  AI Services release-notes link fixed (#423).** A short note near the top says
  PAIF is still *Private AI Foundation with NVIDIA*, PAIS is the Supervisor
  Service layer (not deprecated), and VMware AI Factory is the infrastructure
  foundation of VMware Private AI Cloud, with no public source saying it renames
  or replaces PAIF. §9 and the version table pointed "Private AI Services
  release notes" at the PAIF PDF; they now link the
  [actual release notes](https://techdocs.broadcom.com/us/en/vmware-cis/private-ai/foundation-with-nvidia/9-0/private-ai-release-notes/vmware-private-ai-services-release-notes.html)
  (3.0 of 2026-09-03; 2.1 of 2026-03-20 and 2026-05-12, as stated there). The
  Broadcom announcement page returned 403 here, so only Network World was read.

## v6.4.2 — 2026-10-29
- **`docs/10` §9.3 (vDS + Foundation Load Balancer) re-checked verbatim against
  its sources (#414).** Architecture, requirements and deployment TechDocs pages,
  [KB 438769](https://knowledge.broadcom.com/external/article/438769/vsphere-foundation-load-balancer-flb-arc.html)
  and the `VsphereFoundationConfig` API page all agree with the walkthrough.
  Fixes: the FLB management network also offers DHCP in the wizard (static
  still advised, per the requirements page); added the cluster prerequisites
  (DRS Fully Automated + HA, 3 hosts without / 4 with vSAN, 100 ms between
  clusters, no IPv6, DHCP never for VIPs); the FLB lands on one Management Zone
  of a three-zone Supervisor; *API Server DNS Names* is optional in the wizard
  (still advised); noted that the requirements page's control-plane minimum
  (4 / 16 / 16) disagrees with the wizard's Tiny size (2 / 8). Still not
  field-verified.

## v6.4.1 — 2026-10-29
- **Sizer worker count: review done, workbook formula kept (#410).** TechDocs
  *VCF Fleet Sizing Models* (Last Updated 2026-10-26) still lists the workbook's
  worker counts (Simple 2, HA-Small 3, HA-Medium 3, HA-Large 4; 2 in every
  profile of an additional instance), so Broadcom's 2026-10-13 blog figure (one
  worker fewer) is not in TechDocs or the workbook yet. `docs/04` records the
  re-check, including that the Simple model page still says 3 (VCF-MS-REQD-SIM-001);
  the sizer note says the workbook spare node is also TechDocs' figure.

## v6.4.0 — 2026-10-29
- **Management sizer: new `Stretched (vMSC)` cluster type (#438).** For an NFS /
  FC vSphere Metro Storage Cluster ([KB 417356](https://knowledge.broadcom.com/external/article/417356)):
  keeps the one-site-down (N/2) CPU/RAM check, drops the vSAN-stretch 8-host floor
  (even host count, minimum 2) and never applies the vSAN ×2 mirror. Array-side
  capacity, tiebreaker and latency stay the storage vendor's design and are stated
  as not modelled. `docs/04-sizing.md` follows. `Stretched (multi-AZ)` is
  unchanged.

## v6.3.1 — 2026-10-27
- **SDDC Manager log collection changed in 9.1.1 (#437).** The 9.1.1.0 VCF
  Operations release notes move SDDC Manager's log configuration into VCF
  Operations, replacing the KB 396643 agent install. `docs/05` §B.6 carries the
  quote and marks the script as 9.0/9.1.0; `docs/31`, `docs/07`, story 8.4 and
  the export tool follow. Default-on after deploy/upgrade is unverified.

## v6.3.0 — 2026-10-27
- **Version overview: vSAN witness rows no longer freeze when a sibling product
  patches (#436).** Broadcom's `vsan-9-1-1-0200` leaf is vSAN File Services, not
  vSAN, so the scraper's "newest leaf" had no witness header and both 9.1.1
  witness rows kept their last-known value. `scrape-versions.mjs` now tries
  leaves newest-first and takes the first whose header matches the component.

## v6.2.9 — 2026-10-23
- **`docs/31` §5: per-host workaround for ESX syslog over SSL (#228).** Until
  KB 459802 is published: make sure vCenter trusts Log Management's CA and
  intermediate CA, **Refresh CA Certificates** on the host, set
  `Syslog.global.logHost` to `ssl://<log-management-fqdn>:1514` and
  `Syslog.global.logCheckSSLCerts` to `true`, then check with
  `esxcli system syslog mark`. Confirmed on a single host in the field. Added an
  untested PowerCLI version for many hosts (CertificateManager
  `CertMgrRefreshCACertificatesAndCRLs_Task` plus `Set-AdvancedSetting`).

## v6.2.8 — 2026-10-23
- **`docs/31` §5: the ESX syslog problem is a confirmed defect (#228).** The
  placeholder is now a known-issue note. Setting the ESX log source's protocol
  (SSL or TCP) in VCF Operations isn't applied; per-host configuration works.
  Broadcom support's cause: with a three-certificate chain on Log Management's
  ingress, a certificate rotation doesn't update vCenter, so ESX fails the SSL
  handshake. ESX accepts only the CA certificate, and changes take at least 20
  minutes to show. Workaround KB 459802 is not published yet; the fix is
  planned for a later 9.1.x release.

## v6.2.7 — 2026-10-23
- **`docs/09` §6: keeping the vSAN HCL database current in a disconnected site
  (#435).** Two separate databases: **vCenter** (Skyline Health; *Update From
  File* per vCenter, the same in VCF 5 and 9,
  [KB 315556](https://knowledge.broadcom.com/external/article/315556/updating-the-vsan-hcl-database-manually.html))
  and **SDDC Manager** (prechecks, commissioning, domain creation; warning at 60
  days, failure at 90,
  [KB 373209](https://knowledge.broadcom.com/external/article/373209/downloadupload-hcl-data-for-vcf.html)).
  In VCF 9, SDDC Manager takes the HCL from the depot (`binaries download` fills
  `PROD/vsan/hcl`, which must stay unauthenticated), so re-run the download
  regularly. VCF 5.x uses SSH and `lcm-bundle-transfer-util
  --vsanHclDownload/--vsanHclUpload`. Open: whether a VCF 9 vCenter can read
  the HCL from the offline depot.

## v6.2.6 — 2026-10-23
- **`docs/24` §2 step 5 and `docs/23`: Custom + copy the Default profile, now
  field-verified (#434).** The Create SDDC Cluster wizard's Distributed Switch
  page has the same profile choice as workload domain creation, so `docs/24`
  gets the same tip and the KB 455030 same-name trap. The `docs/23` tip is
  now marked field-verified.

## v6.2.5 — 2026-10-23
- **`docs/23` §4 step 8: custom vDS and port group names (#434).** The
  predefined vDS profiles apply their names as they are. To set your own switch
  name, port group names or other settings, pick **Custom** and copy in the
  **Default** profile, then edit it. Added the trap from
  [KB 455030](https://knowledge.broadcom.com/external/article/455030)
  (VCF 9.1.0.0): a port group with the same name as its vDS fails the
  deployment, and the fix is deleting the failed domain from VCF Operations
  and redeploying.

## v6.2.4 — 2026-10-23
- **Site: tables with a long first column no longer scroll sideways (#433).**
  One CSS rule kept the first column of every table on a single line. That suits
  short ID columns, but a first column of sentences (the symptom → fix table in
  `docs/25` §1) pushed the table past the content width. The table wrapper in
  `web/astro.config.mjs` now marks tables whose first-column cells are all
  24 characters or shorter (`table-scroll--keycol`), and only those keep the
  one-line first column (`web/src/styles/site.css`).

## v6.2.3 — 2026-10-22
- **`docs/25` §1 + `docs/24`: the vSphere Client's VCF host views need
  `SDDCAdmins` (#432).** Field-verified 2026-10-22.
  - **Symptom:** *Hosts → Unassigned Hosts* in the management vCenter shows
    *"Authorization Error : Unauthorized access. There is a restriction with the
    page you are trying to reach and it cannot be displayed."* Being a vCenter
    administrator isn't enough.
  - **Fix:** add the user, or a group it belongs to, to **`SDDCAdmins`** in the
    management vCenter's SSO, then log in again. This is Broadcom's
    [KB 415254](https://knowledge.broadcom.com/external/article/415254/failed-to-load-host-details-error-under.html)
    (domain users only; `PERMISSION_NOT_FOUND` in SDDC Manager's commonsvcs log).
  - **VCF SSO user with vCenter linking:** the same error, or a redirect to
    another management vCenter. Fix: the ADMIN role in **each** SDDC Manager
    ([KB 440968](https://knowledge.broadcom.com/external/article/440968/unassigned-hosts-page-fails-to-load-or-r.html)).
    `docs/25` now has a symptom → fix table for all four variants.
  - **Look-alikes:** a VCF SSO user whose views are just missing hits an nginx
    SAML-token size limit
    ([KB 425591](https://knowledge.broadcom.com/external/article/425591/unassigned-hosts-and-network-pools-not-v.html)).
    The same message in VCF Operations Lifecycle comes from the VCF adapter's
    collection state
    ([KB 447493](https://knowledge.broadcom.com/external/article/447493/authorization-error-unauthorized-access.html)).

## v6.2.2 — 2026-10-22
- **`docs/15`: new *Backup* subsection in the License Hub 2.0 section
  (#431).** The full backup setup, field-verified 2026-10-22 (SAVE succeeded
  and a backup ran):
  - What a backup holds and what it restores to.
  - Password-once-then-key login.
  - Preparing `authorized_keys`: non-empty, owned by the account.
  - The ECDSA host key as a `.key` file.
  - A field-by-field table for the form, SAVE then BACKUP.
  - The five-step error ladder.
- **Also:** the full sequence gets a *Back up the hub* step, and `docs/08` §6
  links to the new subsection.

## v6.2.1 — 2026-10-22
- **`docs/08` §6: License Hub 2.0 SFTP backup, end to end (#431).**
  Field-verified 2026-10-22: SAVE succeeded and a BACKUP ran.
  - **New *How it connects: two keys, not a password*:** VCF logs in with a
    password every time. License Hub 2.0 and the SSP Installer log in with the
    password once, add their own key to `authorized_keys` over SFTP, and log in
    by key from then on. The host key is checked on every connection.
  - **`authorized_keys` must exist beforehand, be non-empty, and be owned by
    the backup account.** Includes a placeholder-line recipe and an SFTP check
    as the account.
  - **New *error ladder*:** the five errors in the order they appear, from
    `no key found` to `file does not exist`, `no key found` again (from an
    empty file), `host key mismatch` and `permission denied`, each with its
    cause and fix.
  - **New *Getting the host key into the form*:** use the server's **ECDSA**
    host key (the one accepted); the other types give `host key mismatch`.
    BROWSE only offers `.pem` / `.key` / `.cert` and loads the file's content
    into the textarea. Includes a Windows encoding check, and a note on the
    certificate shown in Broadcom's
    [Day 2 walkthrough video](https://www.youtube.com/watch?v=XyAUMWDX0Zk). Per
    [Back Up and Restore (License Hub 2.0)](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-service/back-up-and-restore.html).
  - **Not yet verified:** the chroot `AuthorizedKeysFile` step, which is
    reasoned from how sshd works.
- **`docs/15`:** the License Hub 2.0 section now summarises the backup catches
  and links `docs/08` §6. It also notes, field-verified, that the 5480 UI has
  no SSH toggle; SSH is set only at OVA deploy.

## v6.2.0 — 2026-10-22
- **`docs/15`: License Hub 2.0 firewall and proxy flows (#430).** New
  *Firewall and proxy flows* subsection, from Broadcom's
  [Ports and Protocols](https://ports.broadcom.com/) portal (product *License
  Hub for VMware vDefend and VMware Avi Load Balancers* 2.0, 22 flows, published
  2026-08-15).
  - **Proxy:** only the **appliance IP** needs internet access. The four
    Broadcom hosts are `access.broadcom.com`, `portal.pulse.broadcom.com` and
    `prod-cdn-downloads` / `prod-cdn-uploads.pulse.broadcom.com`, on 443, in
    connected mode. The pool IPs are inbound only.
  - **Tables:** inbound flows (NSX / SSP / Avi → pool 1st IP 443, NSX → pool
    9092) and outbound flows.
  - **Open question:** the portal puts management-client 443 on the pool's 1st
    IP, while TechDocs and the field deploy reach the product UI at the
    appliance FQDN. Until confirmed, allow both.

## v6.1.9 — 2026-10-22
- **`docs/15`: License Hub first-boot troubleshooting confirmed (#429).**
  - **Redeploy confirmed as the fix (field-verified 2026-10-22):** with the
    corrected DNS server, Workload Cluster finished 5/5 within ~15 minutes of
    power-on and the instance came up **Healthy**.
  - **New "not a failure" note:** during a healthy deploy, the 5480 Home page
    shows *"Parameter 'platform-id' in path has an error: must have a value"*
    while Platform Service is still running. Tell the two apart with Deployment
    Status: it's filling in a healthy deploy and empty in a failed one.

## v6.1.8 — 2026-10-22
- **`docs/15`: License Hub 2.0 first-boot troubleshooting expanded (#429).**
  Field case, 2026-10-22: a fresh deploy with a **wrong DNS server in the OVA
  wizard** fails the same silent way as a wrong Kafka A record.
  - **Symptoms** (new table): the product UI is down, the console ends at
    *"Starting vsx-license-hub-deploy.service"*, **Deployment Status** is empty,
    and *Diagnostic* shows **Mgmt Cluster: Critical** with *"Failed to execute
    troubleshooting component 'Mgmt Cluster'. Error: record not found"*.
  - **Diagnosis, fastest first:** the VM's **vApp Options** in the vSphere
    Client show the OVF values as typed in the wizard, with no login needed;
    then the journal over SSH or the VM console (filtered commands, since the
    console has no scrollback); then `nslookup`.
  - **Fix by cause:** a wrong DNS record → correct it and restart the service.
    A wrong wizard value → redeploy. Editing vApp properties afterwards is not
    tested on License Hub.

## v6.1.7 — 2026-10-22
- **`docs/15` restructured: less wall of text (#428).** No facts were dropped,
  and the page went from 738 to ~600 lines, with half as many callout lines.
  - **New at the top:** an *At a glance: 2.0 or 5.1.2* comparison table (shape,
    download, footprint, IPs, FQDNs, internal CIDR, passwords, immutables,
    upgrades) and a contents list.
  - **New order:** 2.0 → **Register the hub (both versions)** → Licensing vDefend
    endpoints → 5.1.2 (legacy) → References. The shared registration content
    (connected vs disconnected, the Cloud Console URL, the account holder, proxy,
    the disconnected loop) used to sit inside the 5.1.2 section, which the 2.0
    section had to point down into. It's now its own section.
  - **H3 subheadings throughout.** Long bullets are now tables: 2.0 addresses/DNS,
    the two UIs, endpoint-onboarding fields, feature enablement, 5.1.2 pools and
    one-way doors.
  - The 5.1.2 → 2.0 migration steps moved into the 5.1.2 section as *Moving from
    5.1.2 to 2.0*. The 2.0 internal-CIDR detail now links to `docs/34`.
  - **Anchors:** the three H2 anchors other pages use are unchanged
    (`license-hub-20-standalone-ova`, `license-hub-512-ssp-installer-flow`,
    `licensing-vdefend-endpoints`). `docs/18`'s link to the 5.1.2 wizard table
    now points at the new `#instance-deploy-wizard`.

## v6.1.6 — 2026-10-22
- **`docs/15`: splitting a vDefend / Avi licence across License Hubs (#427).**
  New callout in *Licensing vDefend endpoints*. You split the key in the
  Broadcom Support Portal (**My Entitlements → ⋮ → Split License**; the
  quantities must add up to the full total, and the original key becomes
  invalid), not in the Avi Cloud Console. Then you assign each new key to its
  own License Hub in the Cloud Console. Split before the irreversible LIC2
  upgrade if older deployments need the legacy key. **Split and per-hub
  assignment are field-verified (2026-10-22).** Assigning part of a single key
  in the Cloud Console is not verified. Sources:
  [KB 405972](https://knowledge.broadcom.com/external/article/405972/split-vmware-license-keys-in-broadcom-su.html),
  [Upgrading Licenses](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/security-services-platform/5-1/licensing-overview/managing-licenses-and-registration-using-avi-cloud-console/license-assignment-process/upgrading-licenses.html),
  [License Hub 2.0 Licensing Workflow](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-overview/licensing-workflow.html).

## v6.1.5 — 2026-10-22
- **New `docs/34-internal-cidrs.md`: every internal, non-routed CIDR in one
  table (#426).** Covers the services runtime and VCF Automation, License Hub
  2.0, vDefend SSP pods, the Cloud Proxy Docker subnet, Supervisor / VKS and the
  NSX transit ranges. Each row has the default, the alternatives, where it's set,
  and whether it can change later. Sources, each linked in the doc and quoted
  verbatim: TechDocs
  ([Deploy VCF Management Services … Upgrade to 9.1](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-cloud-foundation/deploy-vcf-management-services.html),
  [First VCF Instance FQDNs and IP addresses](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/planning-and-preparation/vcf-components-fqdns-and-ip-addresses/first-vcf-instance-fqdns-and-ip-addresses.html),
  [VKS 3.5.0 ClusterClass](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vsphere-supervisor-services-and-standalone-components/latest/managing-vsphere-kuberenetes-service-clusters-and-workloads/provisioning-tkg-service-clusters/using-the-cluster-v1beta1-api/using-the-versioned-clusterclass/using-builtin-generic-v350-cluster-class-with-vks-350-and-later.html)),
  KBs [388890](https://knowledge.broadcom.com/external/article/388890/overriding-default-ssp-pod-cidr.html),
  [392302](https://knowledge.broadcom.com/external/article/392302/connectivity-issues-between-cloud-proxy.html) and
  [428847](https://knowledge.broadcom.com/external/article/428847/modifying-tier0-gateway-fails-with-error.html),
  and the [NSX 9.1.1 Tier0 API schema](https://developer.broadcom.com/xapis/nsx-t-data-center-rest-api/latest/schemas_Tier0.html).
  The page is in the site's Reference menu.
  - **New fact: sharing is allowed.** TechDocs says the services runtime
    instances for VCF Management Services and VCF Automation can use the same
    internal block. `docs/01` used to say no two blocks may overlap; it now
    names this exception and links the new page.
  - **`docs/05` §C correction:** the VCF Automation internal cluster CIDR is
    API-only on **9.1.0** only. From **9.1.1** it can be set in the VCF
    Operations UI (TechDocs, quoted).
  - **Example-value trap flagged:** Broadcom's VKS guest-cluster service
    example `10.96.0.0/12` contains the Supervisor Service CIDR example
    `10.96.0.0/23`.

## v6.1.4 — 2026-10-22
- **VCF 9.1.1: UI network picker for VCF Automation (Day-N) and VCF Management
  Services (upgrade) (#425).** Source:
  [William Lam, 2026-10-19](https://williamlam.com/2026/10/vcf-9-1-1-new-ui-support-for-deploying-vcf-management-services-vcfms-vcf-automation-vcfa-on-non-management-networks.html),
  from the post's screenshots. Not yet verified in this repo, and the post doesn't
  show which network types the picker lists.
  - **`docs/05`:** the D4 row and the "every non-shared placement is API-only"
    callout are now version-aware, with a dated timeline. 9.1.0 is API-only
    (field-verified). On 9.1.1+ the wizard has a *Port group for VCF management
    traffic* picker, and the API stays the fallback. The §D section is renamed
    *"— UI (9.1.1+) or API"*; the `docs/16` link to it is updated.
  - **`docs/01`:** the VCF Automation contiguity callout notes that the 9.1.1
    Day-N wizard's *VCF services runtime nodes IP pool* takes a CIDR or
    individual IPs (minimum 5).
  - **`docs/06` + export tool:** stories 8.1 / 8.2 give the 9.1.1 wizard route
    and the 9.1.0 API route. Story 5.4 notes the VCF Management Services picker
    on the upgrade path.
  - The VCF Management Services IP minimums in the screenshot (12, or 30 for
    expansion) already match `docs/01` (`/28`–`/27`).

## v6.1.3 — 2026-10-22
- **Deployment plan / tracker / test plan: a "None" NSX connectivity option
  (#421).** Besides Centralized and Distributed, the management domain and each
  workload domain can now be set to **None (no NSX north-south, VLAN-backed
  only)**. NSX Manager is still deployed, but no Edge cluster / Tier-0 and no
  Transit Gateway / VNA cluster is built.
  - **Management domain:** E1 1.2, E4 4.2 / 4.3 and E6 6.1 switch to the
    no-north-south wording. An NSX Overlay Segment or NSX VPC placement for VCF
    Automation gets a warning task saying north-south has to be added first.
  - **Workload domain:** the connectivity story (9.4 / 9.6) keeps its number so
    saved tracker progress stays valid. A Supervisor on such a domain runs on
    VDS networking, so the built-in NSX/VPC LB is replaced by the Foundation LB
    (Avi stays available, on a vCenter cloud). A Private AI Foundation domain
    can't be set to None, because its VCF Automation org runs on VPC networking.
  - **Test plan:** TP-505 / TP-506 drop out for such a domain, and TP-510 gets a
    VDS-networking check.
  - `docs/06-deployment-plan.md` is updated to match.
- **Deployment plan: vDefend always needs the on-prem License Hub (#422).**
  The *Security add-on & licensing* section now says this plainly. vDefend has
  no cloud-licensing route, so ticking it adds License Hub with or without Avi.
  The *Avi licensing* box now appears only when Avi is in scope, and with
  vDefend ticked it is fixed to License Hub (Cloud Licensing can't be picked,
  because the hub is there anyway). The License Hub story's reason text and
  `prerequisites.md` (License Hub) say the same.

## v6.1.2 — 2026-10-21
- **Backups: firewall flows, retention fields and NSX retention (#420).**
  - **`docs/07` §F (new):** TCP 22 to the SFTP target, per source.
    - The **whole VCF Management Services runtime pool**, field-observed in
      `docs/08` §5.
    - SDDC Manager, and every NSX Manager node.
    - The VCF Automation `/29` (inference, not verified).
    - vCenter, when its VAMI backup uses the same target.
    - The
      [Ports and Protocols portal](https://ports.broadcom.com/) (queried
      2026-10-21) lists no SFTP backup flow for SDDC Manager, NSX, VCF
      Management Services, Identity Broker, VCF Automation or VCF Operations.
      Only vCenter's appear.
  - **Firewall-request CSV template:** the backup row now names those
    sources.
  - **`docs/08` §1, retention fields:** the three SDDC Manager retention
    fields, from the
    [BackupRetentionPolicy schema](https://developer.broadcom.com/xapis/sddc-manager-api/9.0/data-structures/BackupRetentionPolicy/).
    Covers the ranges, the rule that a backup is kept if any rule matches,
    the default 10/2/15, what 14/0/0 means at daily vs hourly frequency, and
    how state-change backups shorten the window.
  - **`docs/08` §1, NSX retention:**
    [KB 442696](https://knowledge.broadcom.com/external/article/442696/nsx-backup-retention-settings-in-sddc-ma.html).
    NSX retention is not applied in 9.0/9.1 and backups are never deleted.
    The NSX row no longer implies a 7-day retention. The section covers the
    daily-cadence workaround and manual cleanup.

## v6.1.1 — 2026-10-21
- **Every component FQDN resolves to an IP outside the services-runtime pool
  (#419, follow-up to #418).** TechDocs
  [First VCF Instance FQDNs and IP addresses](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/planning-and-preparation/vcf-components-fqdns-and-ip-addresses/first-vcf-instance-fqdns-and-ip-addresses.html)
  (Last Updated 2026-10-15): *"Each FQDN must resolve to a unique, currently
  unassigned IP address, and those IP addresses must not overlap with any IP
  ranges already reserved for VCF services runtime nodes or VCF Automation
  nodes."* The pool holds only Log Management and real-time metrics worker
  IPs.
  - **`docs/01`:** the Identity Broker and VCF services runtime (VCF
    Management Services) DNS rows no longer say "services-runtime block".
  - **IP plan:** the old "Identity Broker, no extra VM Mgmt IP" row is
    replaced by a *VCF Management Services FQDNs* row: fleet components,
    instance components, services runtime and Identity Broker, 4 discrete
    IPs. The total goes from ~32–50 to ~36–54.
  - **Replica IPs:** a dated note on the source conflict. The design page
    (2026-10-19) says 1 IP per Small/Medium replica and 2 per Large; the FQDN
    page (2026-10-15) says 2 per additional replica.
  - **Elsewhere:** same fix in the `docs/05` Identity Broker row,
    `prerequisites.md`, the Rainpole sample (Identity Broker `.24`, Log
    Management VIP `.25`) and the IP/DNS CSV template (`.35` / `.36`).

## v6.1.0 — 2026-10-21
- **`docs/01`: the Log Management VIP resolves to an IP outside the
  services-runtime pool (#418).**
  - The DNS table row said "services-runtime block". Now: VM Mgmt subnet, a
    discrete IP **outside** the pool, with A + PTR created before the deploy.
  - The IP-plan row now separates the worker-node IPs (from the pool) from
    the VIP's own IP (outside it).
  - Backed by
    [Deploy Log Management](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/manual-deployment-of-components-to-complete-your-vcf-platform/installing-vcf-logs.html):
    the wizard takes only an FQDN, which *"should not point to any IP
    addresses already assigned to VCF services runtime nodes"*.
  - Same fix in the IP-plan total note, the Rainpole sample
    (`samples/01-network-dns-plan-rainpole.md`) and the IP/DNS CSV template.
    The template also dropped the old "+2 per extra replica" rule for the
    current one (#401).

## v6.0.9 — 2026-10-21
- **`docs/31` §7: forwarding logs out to a SIEM or syslog server (#417).**
  Taken from
  [Configuring Log Forwarding (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/infrastructure-operations/log-analysis/configuring-log-forwarding.html).
  - **Click-path:** VCF Operations → Operate → Administration →
    Configurations → Log Forwarding.
  - **Fields:** every field explained. Covers Syslog vs Raw (Raw for
    third-party SIEMs; both report Log Management as the source), SSL with a
    valid SAN, and filters.
  - **Limits:** 10 rules, filtering beats forwarding, no loops, size the
    receiver, and re-enabling forwarders after an import.
  - **Firewall:** which flow to open, with the sending IP marked as an
    assumption.
  - README and CLAUDE.md file-table rows updated.

## v6.0.8 — 2026-10-21
- **`docs/12` LDAPS step 3: get the DC chain from the vCenter appliance
  (#416).** It is now the first option, using the `openssl s_client -showcerts`
  command from
  [KB 316596](https://knowledge.broadcom.com/external/article/316596).
  Explains how to spot the root in the output (subject equals issuer), and why
  Windows DCs often don't send the root at all
  ([KB 380859](https://knowledge.broadcom.com/external/article/380859/adding-a-vcenter-server-single-signon-ac.html)).
  Also covers running it per DC, the expiry check
  ([KB 445065](https://knowledge.broadcom.com/external/article/445065/an-expired-domain-controller-certificate.html))
  and the *"Could not read certificate from stdin"* error
  ([KB 441900](https://knowledge.broadcom.com/external/article/441900/error-could-not-read-certificate-from-st.html)).

## v6.0.7 — 2026-10-21
- **`docs/12` Step 2: On-Demand Lookup and LDAPS certificates (#416).**
  - **On-Demand Lookup (VCF 9.1.1+):** new subsection on the wizard's *Enable
    on-demand lookup for user and group provisioning* checkbox. With it on,
    the broker reads group membership from the directory at each login. With
    it off, it uses a pre-provisioned copy refreshed by the weekly sync. Adds
    a comparison table and when to pick which, plus the availability
    trade-off. Source:
    [VCF blog, 9.1.1 On-Demand Lookup](https://blogs.vmware.com/cloud-foundation/?p=34595).
  - **LDAPS how-to:** test whether the DCs serve LDAPS on 636/3269 (Windows
    PowerShell 5.1 snippet), what certificate a DC needs
    ([Microsoft: Enable LDAP over SSL](https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/enable-ldap-over-ssl-3rd-certification-authority)),
    and three ways to get the root CA in PEM for the *Encrypted Connection*
    field: `certutil`, MMC Base-64 export, or chain export from the TLS
    session. Also covers CA changes and renewal.

## v6.0.6 — 2026-10-20
- **`docs/19`: aligned with the 2026-10-19 revision of Broadcom's
  [*Securing VCF Automation Deployment*](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-blueprints-for/application-modernization/multi-tenat-design-for-a-modern-private-cloud/implementation-of-self-service-multi-tenant-private-cloud/securing-vcf-automation.html)
  design page (#415).**
  - **TGW `policy-vcfa`:** seven new rows. The health and synthetic checks
    (TCP 22462, 30005-30006, 30136), the second `allow-web`,
    `allow-vcf-management` (VCFA to vCenter, NSX, VCF Operations and SDDC
    Manager, missing until now) and SSH / ICMP from jump hosts. New groups and
    services to match, and the design's renamed rules (`VCFA-to-Orchestrator`,
    `VCFA-to-Supervisor`).
  - **Ports caveat:** [Ports and Protocols](https://ports.broadcom.com/)
    (queried 2026-10-20) sources 30005-30006 from the fleet manager, not `Any`,
    does not list 22462 / 30136, and adds TCP 30000-30001 for lifecycle.
  - **Second `allow-web` caveat:** from `Any`, it bypasses the Avi WAF and the
    portal locking.
  - **`policy-mgmt-access`:** narrowed to SSH to the Service Engines, now that
    the design itself covers SSH and ICMP to VCFA.
  - **Build order:** the design's new order of operations (dedicated NSX
    Project, virtual service as L4 passthrough before the VCFA install, SEs on
    the exclusion list first).
  - **IP origin:** which IP comes from the public subnet and which from the
    external IP block.
  - **Exclusion list:** a note on the design page's own contradiction about
    removing the VCF management components from it.
- **`docs/05` §D:** the `configSpec.ingress.vcfa` block (three ingress IPs) from
  the same design page.
- **`docs/14`:** the passthrough-first build order for the VCFA virtual service.
- **`docs/07`:** a pointer to the Pattern 3 flows in `docs/19`.

## v6.0.5 — 2026-10-19
- **`docs/10` §9.3: vDS + Foundation Load Balancer walkthrough (#414).** The
  three-line stub is now a full section for the path VVF (no NSX) takes:
  what the FLB is (built into vCenter, Layer 4, zero-touch lifecycle,
  one VM or an active-passive pair with only a *soft host* anti-affinity
  rule, so not site-aware on a stretched cluster); the two-arm, one-arm and
  one-arm one-NIC topologies; a fully separated layout and a minimal
  two-port-group layout for proofs of concept, with its fallback; FLB and
  control plane sizing; the firewall flows from
  [KB 438769](https://knowledge.broadcom.com/external/article/438769/vsphere-foundation-load-balancer-flb-arc.html);
  pre-wizard checks (a vSphere Zone is needed even for a single-cluster
  Supervisor); the activation wizard screen by screen; a `LoadBalancer`
  smoke test; and known issues. Sourced from the 9.1 TechDocs pages
  [*Architecture*](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration/deploying-vsphere-supervisor-with-foundation-load-balancer/architecture-of-vsphere-supervisor-with-foundation-load-balancer.html),
  [*Requirements*](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration/deploying-vsphere-supervisor-with-foundation-load-balancer/requirements-for-deploying-vsphere-supervisor-with-foundation-load-balancer.html)
  and [*Deploy a Supervisor with Foundation Load Balancer and VDS Networking*](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration/deploying-vsphere-supervisor-with-foundation-load-balancer/deploy-a-supervisor-with-foundation-load-balancer-and-vds-networking.html)
  (all last updated 2026-10-15) and the
  [`VsphereFoundationConfig`](https://developer.broadcom.com/xapis/vsphere-automation-api/9.1/data-structures/Vcenter%20NamespaceManagement%20Networks%20Edges%20VsphereFoundationConfig/)
  API reference. Marked TechDocs-sourced, not yet field-verified.

## v6.0.4 — 2026-10-16
- **`docs/01` §C: no `.local` DNS domain for the fleet services (#413).** A
  new callout plus a checklist item. TechDocs 9.1
  ([*Deploy VCF Management Services and License Server for vSphere Foundation*](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/upgrading-your-vsphere-foundation-to-9-1/install-vcf-management-services-to-vsphere-foundation-environment.html))
  rejects `.local` for the management-services FQDNs. The Broadcom blog
  [*Bridging the (.Local) Gap*](https://blogs.vmware.com/cloud-foundation/2026/04/17/bridging-the-local-gap-a-split-domain-design-for-vmware-cloud-foundation-deployment/)
  (2026-04-17) adds the Identity Broker, VCF Automation and vSphere
  Supervisor. VCF Operations, vCenter, NSX and SDDC Manager still accept
  `.local` "for now". The callout summarises the blog's split-domain design
  (forest trust or DNS forwarding, both zones in the search domains, an IdP
  that recognises both) and notes that the blog validated it on 9.0 only.

## v6.0.3 — 2026-10-16
- **`docs/27` Step 4: check you have the right Cloud Proxy OVA (#412).** Seen
  on 9.1.1.0100. The Cloud Proxy (collector) OVA's *Configuration* page
  lists exactly four options: Classic / Unified × Small / Standard. The VCF
  Operations analytics-node OVA, which is easy to mix up on the Support
  Portal, shows Extra Small … Extra Large plus Witness. Also noted:
  KB 324340, linked from the wizard, now points to Configuration Maximums
  for 9.1.x.

## v6.0.2 — 2026-10-16
- **`docs/26`: patching the License Server replaces its certificate (#411).**
  Field-reported: VCF Operations, the Cloud Proxies and the License Server
  were patched from 9.1.1 GA to the 9.1.1.0100 Express Patch. The License
  Server came back with a new self-signed certificate, and the manual
  trusted-root import had to be repeated. The workaround now says to
  re-import on each vCenter after every License Server update. Step 2 notes
  that the field case imported the self-signed certificate directly.

## v6.0.1 — 2026-10-16
- **`docs/26`: License Server certificate trust — the flow, and a manual
  workaround (#411).** A new section explains how vCenter comes to trust the
  License Server, pieced together from the KBs' log lines and API names
  (Broadcom doesn't document it in one place).
  - **VCF Operations installs the trust.** It pushes the License Server's
    certificate into vCenter's trusted roots with the vCenter adapter
    account, via `trusted_root_chains.create`. [KB 443480](https://knowledge.broadcom.com/external/article/443480)
    shows *"Failure to propagate LS Cert to VC"* when that fails.
  - **Then vCenter contacts the License Server itself** on 443 for
    entitlements.
  - **The "SSL certificates are not trusted" message is a catch-all.**
    Privileges, vCenter's proxy and simply missing trust all produce it.
  - [KB 424533](https://knowledge.broadcom.com/external/article/424533)'s
    checklist (time, DNS, FQDN, uppercase UUID, disk) is summarised, and
    [KB 443714](https://knowledge.broadcom.com/external/article/443714)'s
    526 case is noted.
  - **New workaround, field-reported:** fetch the certificate with
    `openssl s_client` and import it in the vSphere Client under
    *Administration → Certificates → Certificate Management → Trusted Root*.
    Import the CA-flagged certificate, because vSphere accepts only CA
    certificates, per the 9.1 TechDocs. Caveats: nothing re-pushes it on a
    certificate change, every failing vCenter needs it, and a support case
    is still advised.
  - The troubleshooting table gets a matching row.

## v6.0.0 — 2026-10-16
- **Sizer: a note pointing to Broadcom's 9.1.1 worker figures (#410).** The
  services-runtime readout and the plan export now say the count comes from
  the workbook formula. Broadcom's
  [VCF blog of 2026-10-13](https://blogs.vmware.com/cloud-foundation/2026/10/13/customer-favorite-capabilities-accelerating-your-path-to-vcf-9-1-1/)
  shows one worker fewer per profile before Day-N services, which is the
  workbook's spare node. The readout links to `docs/04`.
- The sizing is unchanged: it stays on the 9.1.1 workbook formula. A review
  is planned around 2026-10-23 (#410).

## v5.9.9 — 2026-10-16
- **VCF 9.1.1 management-services footprint, from Broadcom's blog (#409).**
  [Customer Favorite Capabilities: Accelerating Your Path to VCF 9.1.1](https://blogs.vmware.com/cloud-foundation/2026/10/13/customer-favorite-capabilities-accelerating-your-path-to-vcf-9-1-1/)
  (2026-10-13), read word for word including its charts. `docs/04` adds the 9.1.0
  → 9.1.1 baseline table:
  - Simple: 1 control + 1 worker, 16 vCPU / 34 GiB.
  - **Small HA, new in 9.1.1:** 3 control + 2 workers, 32 / 62.
  - Medium HA: 3 + 2, 36 / 78.
  - Large HA: 3 + 3, 56 / 106.

  The blog's Small HA row labels its workers "Control Plane", which is a typo.
  Worker sizes match the workbook. Counts are **one lower than the sizer's in
  every profile**, which is the workbook's per-profile +1 node. The tool keeps
  the workbook formula (one worker on the safe side), and the dated
  Simple-worker conflict table now reads 3 → 2 → 1. HA-Small is marked
  9.1.1-only; the 9.1.0 workbook has no such profile.
- **`prerequisites.md`:** the VCF Installer 9.1.1 UI's single-ESX-host
  deployment, for lab / PoC only; production keeps the host minimums.

## v5.9.8 — 2026-10-16
- **New guide: Private AI Foundation, connected and dark site (#408).**
  [`docs/33-private-ai-foundation.md`](docs/33-private-ai-foundation.md) covers
  VMware Private AI Foundation with NVIDIA 9.1 / 9.1.1 above the GPU hosts. It
  starts with the scope decisions (deep learning VMs / VKS / Private AI
  Services 2.1 or 3.0, connected or disconnected; the Quickstart needs both
  deep learning VMs and VKS prepared). Then: NVIDIA licensing (a cloud License
  Service, or the on-site **DLS** appliance on a dark site), VM classes and GPU
  reservations, and the dark-site path. That path covers the bastion and admin
  hosts, a table of every artifact with its source, staging location and
  method, the Ubuntu mirror (≥ 800 GB) and driver web server, and mirroring
  into Harbor ([KB 388470](https://knowledge.broadcom.com/external/article/388470)).
  It also covers the VKr and deep learning VM content libraries, the VCF
  Automation organization (All Apps, VPC, region quota, reserved VM classes),
  the platform Harbor, and the Quickstart (the 9.1.1 `deep-learning-container`
  swap, and the GPU Operator v25.3.1 → v26.3.1 update in
  [KB 439984](https://knowledge.broadcom.com/external/article/439984)).
  Private AI Services is the last part: Data Services Manager, an OIDC
  provider (not VCF SSO), and the install source. Sourced from the
  [PAIF 9.1 PDF](https://techdocs.broadcom.com/content/dam/broadcom/techdocs/us/en/pdf/vmware/private-ai/private-ai-nvidia/vmware-private-ai-foundation-with-nvidia-9-1.pdf);
  not lab- or field-verified.
- **Deployment-plan tool:** a Private AI Foundation workload domain now asks
  *connected / disconnected (dark site)*, switches Supervisor on, and gets
  six stories (eight on a dark site) after the Supervisor stories, each linked
  to its section of `docs/33`. This replaces the "not yet in this plan"
  placeholder. `docs/06` describes them.
- **Planning flow:** a *Private AI Foundation* gate in `prerequisites.md`
  (always + dark-site checklists), intake `H14` and its
  `workbook-cell-mapping.md` rows.
- **`docs/32` §8:** names the licence service type: the cloud License Service
  instance, or the **DLS** appliance on a dark site.
- **Dark site: the outside staging (§4.2a).** A field note: getting the
  images inside is the hard part, because everything is prepared and hosted
  outside first and it is a lot of data. Then how to plan the staging
  storage and transfer, and how to reduce and move the data: trim the set
  (Ubuntu release / arch, partial mirror, pinned BOM, deliberate models),
  replicate registry to registry per layer instead of per-image tars,
  deduplicate before writing to media, reuse the VCF depot pipeline, and
  make refresh a scheduled job. Marked as general practice, not tested on
  PAIF here. Also a prerequisites item and the first task of the dark-site
  story.

## v5.9.7 — 2026-10-16
- **New build guide: GPU hosts (#407).**
  [`docs/32-gpu-hosts.md`](docs/32-gpu-hosts.md) gets NVIDIA GPUs in ESX hosts
  ready on VCF 9.1, in order: choose passthrough, vGPU time-slicing or MIG; the
  licence layers (VCF, the Private AI Foundation add-on only for its features,
  NVAIE for vGPU, none for passthrough); check the card on **both** the
  [Broadcom Compatibility Guide](https://compatibilityguide.broadcom.com/)
  (by PCI VID / DID / SVID / SSID) **and** NVIDIA's
  [vGPU support matrix](https://docs.nvidia.com/vgpu/latest/product-support-matrix/vmware-vsphere.html).
  The two disagree: on 2026-10-16 Broadcom still listed the Tesla M10 and V100
  for ESXi 9.1 vGPU, which NVIDIA's current 20.x branch dropped. Then: pick a
  vGPU release with a *VCF 9.1* package (19.4+ or 20.x), download from the
  NVIDIA Licensing Portal or NGC, enable SR-IOV, put the host driver into a
  vLCM image and import it via VCF Operations *before* the domain is created,
  and configure Shared Direct / DirectPath / MIG, `vgpu.hotmigrate.enabled` and
  NVIDIA guest licensing. The
  [Private AI Foundation 9.1 requirements](https://techdocs.broadcom.com/content/dam/broadcom/techdocs/us/en/pdf/vmware/private-ai/private-ai-nvidia/vmware-private-ai-foundation-with-nvidia-9-1.pdf)
  still say the image must be "available in SDDC Manager"; the guide follows the
  [9.1 lifecycle page](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/lifecycle-management/lifecycle-management-of-vcf-components/managing-vsphere-lifecycle-manager-images-for-vmware-cloud-foundation/import-a-vsphere-lifecycle-manager-image-to-a-vcf-instance.html)
  (VCF Operations) and records the conflict with dates. TechDocs- and
  vendor-doc-sourced, not lab- or field-verified.
- **Wired into the planning flow.** A *GPU hosts* gate in `prerequisites.md`;
  intake `H13` (per cluster) with its `workbook-cell-mapping.md` rows. The
  visible workbook sheets have no GPU fields; the 9.1 workbook's hidden, legacy
  *Private AI Ready Infrastructure* sheet is noted as not to be used. In the
  deployment-plan tool, each workload domain gets a **GPU** choice: *No GPUs*,
  *GPU for VMs* (plain vGPU / passthrough) or *Private AI Foundation*. Either
  GPU choice adds the GPU image task to the host story and a *GPU hosts:
  configure vGPU / passthrough* story after the connectivity story. *Private
  AI Foundation* also adds the 3-GPU-host minimum and a *licence, SSO and
  vCenter Linking* story (from the PAIF 9.1 workload-domain workflow). Plain
  GPUs for VMs don't get those steps. `docs/06` and `docs/32` describe the
  difference. The Private AI Foundation setup above the hosts (incl. the
  disconnected / dark-site path) is not covered yet; tracked in #408.

## v5.9.6 — 2026-10-15
- **Dead License Server links fixed (#406).** TechDocs moved
  `licensing/register-vcf-operations/add-license-server.html` (now 404).
  `docs/06` Story 5.4 now links
  [License Server Overview](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/licensing/license-server-overview.html),
  and `docs/27` links
  [Register an Additional License Server with the VCF Business Services Console](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/licensing/register-vcf-operations/register-an-additional-license-server-with-the-vcf-business-services-console.html)
  at its new address.
- **`docs/04`: size check notes (#405).** No figures changed. The Cloud Proxy
  sizes are the Unified Cloud Proxy figures in
  [KB 397782](https://knowledge.broadcom.com/external/article/397782). The
  License Server has no official figure beyond the workbook. The 9.1 Supervisor
  page lists 32 GB storage and no XLarge where the workbook uses 48 GB and has
  an XLarge. A dated table records Broadcom's conflicting Simple worker counts
  (2 vs 3; 9.1.1 removed one) and that
  [KB 455842](https://knowledge.broadcom.com/external/article/455842) excludes VVF.

## v5.9.5 — 2026-10-15
- **Sizer: VVF / Standalone profile and a licensing panel (#405).** The
  management sizer gets a **Platform** switch. *VMware vSphere Foundation (VVF)*
  counts vCenter, VCF Operations (single node or HA), an optional Cloud Proxy,
  the License Server, and **VCF Management Services as an option** (on by
  default, as the VCF Installer deploys them). The *Include / Leave out*
  choice sits right under the platform switch, and *Leave out* warns that the
  VCF Installer doesn't offer it (manual build only). Log Management requires
  the management services: with them left out it is set to *Exclude* and
  locked. VVF mode shows no VCF-only selections, and lists Supervisor / Avi /
  License Hub last as *Add-ons*, since most VVF environments use none of them.
  Optional extras: Supervisor, Avi and License Hub. There is no SDDC Manager,
  NSX, workload domains or VCF Automation. Defaults follow the Installer's VVF
  wizard (Medium vCenter, Medium VCF Operations, Small management services). The
  workbook has no VVF sheet, so the component list is sourced from the TechDocs
  9.1 VVF deployment and FQDN pages, linked in `docs/04`. The management
  services' worker count reuses the VCF formula with only the VVF service set.
  VVF also shows the vCPU / RAM left for workloads at N-1.
  A new **Licensing** panel (VCF and VVF) counts cores to license (16-core
  minimum per CPU, from a new *CPUs per host* input), the vSAN TiB included
  (VCF 1, VVF 0.25 per core, rounded up) and the add-on still to buy, per
  [KB 313548](https://knowledge.broadcom.com/external/article/313548).
  `verify-sizer.mjs` now also checks the panel against all six KB examples for
  both platforms (12/12); the 157 workbook scenarios are unchanged. Also fixes
  a page bug: `.sizer label { display: block }` overrode the `hidden`
  attribute, so the toggled fields (e.g. *Supervisor size*) never actually hid.

## v5.9.4 — 2026-10-15
- **`CLAUDE.md`: the GitLab sync is manual (#404).** The Git remotes
  section said "Run that after a `pushall`" about
  `Sync-VCFReposToGitLab.ps1`, and Claude read it as an instruction. It
  now says Paul runs the sync manually and Claude never runs it. The
  script path is corrected to `..\PRIVATE\`.

## v5.9.3 — 2026-10-15
- **`docs/10`: Supervisor control-plane backup and restore (#403).** New
  section, from the 8.0 U3 / 9.0 / 9.1 TechDocs *Backing Up and Restoring
  vSphere Supervisor* pages. It covers the VAMI **Supervisors Control Plane**
  option (8.0 U3 minimum), what that backup captures versus the vCenter
  backup, Velero and NSX, and when not to back up or restore (a Kubernetes
  version mismatch blocks the restore). It also covers the separate restore
  workflow (vCenter first, then the Supervisor) and the known backup and
  restore failures
  ([KB 412555](https://knowledge.broadcom.com/external/article/412555),
  [413151](https://knowledge.broadcom.com/external/article/413151),
  [437859](https://knowledge.broadcom.com/external/article/437859),
  [429913](https://knowledge.broadcom.com/external/article/429913)).
  Linked from pauldiee/VCFUpgradeGuide#92, whose
  [KB 457944](https://knowledge.broadcom.com/external/article/457944)
  recovery needs this backup. The old "enabled by default since 9.0.2" line
  is reworded: it isn't in the current 9.1 release notes.

## v5.9.2 — 2026-10-14
- **Ops & Logs sizer repositioned as a planning companion to the official
  estimator (#401).** Now that it matches the
  [VCF Operations Sizing Estimator](https://vcfopssizer.broadcom.com/) (#400),
  it leads with what the estimator doesn't give:
  - **Renamed** to *Ops & Logs Planning Sizer* in the tool, menus, sidebar,
    nav and docs. The URL is unchanged.
  - **New "Services runtime footprint" summary**, shown first: Log Management
    worker nodes (vCPU / GB), the **IPs to reserve in the services-runtime
    block**, ingestion VIPs and log storage, plus Real-Time Metrics, with a
    total. It's also in *Copy summary*. Engine: `footprint()`, covered by the
    verify script (345 checks).
  - Results now run footprint → Log Management → Real-Time Metrics → Cloud
    Proxies → **VCF Operations, labelled a quick estimate** that points to the
    official estimator for the final node size.
  - [`docs/30`](docs/30-ops-logs-sizing.md) gets a *What the planning sizer
    adds* section; `docs/04`'s cross-link is updated.
  - **Log Management IP count corrected** in `docs/01` (Step 1), `docs/05` §B
    and the Rainpole sample. They said "+2 per additional replica". The
    [Log Management Detailed Design](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/vcf-operations-design/vcf-operations-for-logs-deployment-models.html)
    says *"6 IPs for an initial log management installation plus 1 IP for
    every small or medium replica and 2 IPs for every large replica"*, which is
    what the sizer already used.
- **Nav: the Rainpole worked example is now reachable on desktop (#402).** A
  nav audit found every doc and tool listed, except the worked Step 1 plan:
  it was only in the mobile menu. It's now in the *Planning Flow* menu and
  linked from the top of `docs/01`.

## v5.9.1 — 2026-10-14
- **Ops & Logs sizer now matches Broadcom's official estimator (#400).** The
  [VCF Operations Sizing Estimator](https://vcfopssizer.broadcom.com/) (build
  2026-10-05) was compared like-for-like through its public API. Where it
  differs from the published pages, the tool now follows the estimator:
  - **VCF Operations:**
    - Metrics are estimated per object kind (VM 262, host 292, vCenter 230,
      datastore 93).
    - A fixed +20% buffer is applied before growth.
    - HA/CA doubles objects but not metrics.
    - Simple can run multi-node without HA.
    - Preferred size: the smallest whose single node holds the load (Small at
      half in HA/CA), with KB 397782's fewest-nodes rule as the fallback.
  - **Log Management:**
    - 200 events/sec per host (250 per TechDocs, settable).
    - 400 bytes per event, × 1.25 storage factor, binary GB.
    - GB/day per replica is a limit.
    - No spare replica by default (N+1/N+2 optional).
    - Size switch at 5 / 12 replicas.
    - 9,000 GB disk cap per replica.
  - **Result:** all 75 reference scenarios (39 VCF Operations, 36 Log
    Management) now give the same answer as the estimator. Those results are
    stored in `web/scripts/ops-logs-estimator-fixtures.json`, and
    `verify-ops-logs-sizer.mjs` re-checks them on every build (342 checks).
  - [`docs/30-ops-logs-sizing.md`](docs/30-ops-logs-sizing.md): rules
    rewritten, plus a dated *How this compares with the official estimator*
    table. (`vropssizer.broadcom.com` is the same app under its old name.)
  - **Defaults changed:** growth 0% (the buffer covers the old 20%), events/sec
    per host 200, 400 bytes, factor 1.25, no spare. Older share links keep
    their saved values.

## v5.9.0 — 2026-10-14
- **New guide: getting logs into Log Management, for VCF and VVF (#399).**
  [`docs/31-log-management.md`](docs/31-log-management.md) works on its own,
  outside the deployment plan. It covers:
  - **Can your platform run it?** In 9.1, Log Management is a VCF Management
    Services component. VVF 9.1 *without* the management services has no Log
    Management, per
    [TechDocs](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/deploy-vmware-vsphere-foundation-using-the-deployment-wizard/deploying-vmware-vsphere-foundation-9-1-without-vcf-management-services.html).
    The guide shows how to add the management services with VCF Installer
    9.1.1+ first. The 9.0 VVF standalone OVA page has no 9.1 equivalent.
  - **Deploy** from VCF Operations (*Build → Lifecycle → VCF Management*), the
    same on both platforms, including the import follow-ups.
  - **Per source:** which ones send automatically and which need work
    (SDDC Manager → `05` §B.6, Linux VMs → agent). Each source is marked VCF
    or VVF.
  - **Agent secrets:** optional by default in 9.1, but enforcing them drops
    unauthenticated agents. That includes the KB 396643 SDDC Manager agent,
    whose `liagent.ini` has no `secret=` line; `05` §B.6 now says so.
  - **Cloud Proxy Log Forwarder** as a second ingestion target.
  - **Firewall flows in and out**, from the
    [Ports and Protocols portal](https://ports.broadcom.com/view/) (Log
    Management 9.1.0 + 9.1.1, read 2026-10-14).
  - The **vCenter/ESX section is a placeholder** until #228's support case is
    settled.
- Linked from `05` §B.6, `07` §E, `27` step 8 and deployment plan Story 8.4
  (as a guide link when Log Management is selected). Added to the site nav
  under *Day-2 operations*, and to the README and CLAUDE.md file tables.

## v5.8.1 — 2026-10-14
- **Log Management doesn't collect SDDC Manager's own logs: documented the
  manual agent install (#398).** In VCF 9.0 and 9.1 nothing forwards SDDC
  Manager's logs to Log Management automatically. The fix is a script attached
  to
  [KB 396643](https://knowledge.broadcom.com/external/article/396643/deploy-and-configure-vcf-operations-for.html),
  run by hand.
  - New [`docs/05-day2-deployments.md` §B.6](docs/05-day2-deployments.md#b6--log-management-does-not-collect-sddc-managers-own-logs):
    prerequisites, the run steps, and what the script does (it pins the
    certificate from port 9543 as the agent's only trust anchor, fetches the
    package metadata with `curl -k`, and overwrites `liagent.ini`
    entirely). Three items are marked unverified: re-running after a
    certificate replacement, CA-signed chains, and survival across an SDDC
    Manager upgrade. The Log Management row in §B's table points to it.
  - [`docs/07-firewall-ports.md` §E](docs/07-firewall-ports.md#e-fleet--operations-cloud-proxy-license-server-syslog):
    new flow SDDC Manager → Log Management, TCP 9543, plus a gotcha bullet.
    Checked against the [Ports and Protocols portal](https://ports.broadcom.com/view/)
    for SDDC Manager 9.1.0 (2026-09-23 capture).
  - Deployment plan Story 8.4 (doc + export tool): when Log Management is
    selected, a task for the agent install (re-run after 8.5's certificate
    replacement) and an acceptance check that SDDC Manager logs arrive.

## v5.8.0 — 2026-10-14
- **New tool + guide: VCF Operations & Log Management Sizer (#394).**
  [`docs/30-ops-logs-sizing.md`](docs/30-ops-logs-sizing.md) and
  `/tools/ops-logs-sizing/` take your object, host and log-volume numbers and
  recommend:
  - a **VCF Operations** node size and count (Simple / HA / CA), using HA's
    and CA's halved capacity, the CA fault-domain limits and the
    fewest-nodes rule;
  - the **Unified Cloud Proxy** size and count;
  - a **Log Management** size and replica count, with the per-replica disk,
    VIPs, IPs and services-runtime workers;
  - a **Real-Time Metrics** size.

  Sources are
  [Configuration Maximums](https://configmax.broadcom.com/) (VCF Operations
  9.1.0),
  [KB 397782](https://knowledge.broadcom.com/external/article/397782/vcf-operations-90-sizing-guidelines.html)
  and the 9.1
  [Log Management Detailed Design](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/vcf-operations-design/vcf-operations-for-logs-deployment-models.html),
  read 2026-10-14. The guide shows where they disagree:
  - Medium Log Management is 24 / 48 on the deploy page (the worker node)
    but 16 / 32 for the replica.
  - The connections per VIP are printed in opposite orders; the tool uses
    the lower figure.
  - The Large replica minimum is 3 in TechDocs but 6 in the workbook.

  Storage needs two assumptions Broadcom doesn't publish: 350 bytes per
  event (implied by ConfigMax) and no compression. Both are adjustable in
  the tool. The engine is checked on every build by
  `web/scripts/verify-ops-logs-sizer.mjs` (30 cases, including KB 397782's
  own 4 × Extra Large example). The tool is linked from the header and
  sidebar Tools menus and from `docs/04-sizing.md`.

## v5.7.5 — 2026-10-14
- **Version Overview: ESXi rows show whether the patch is live-patchable
  (#393).** The scraper now reads the "Live Patchable" row from each ESX
  patch release note. The ESXi row gets a **Live patch** pill (no host
  reboot) or a **Reboot** pill. Today that is 9.1.1.0100 → Live patch
  and 9.1.0.0200 → Reboot. If the row is missing, the scraper shows no
  pill rather than guessing. The page note points to the per-host
  blockers in
  [KB 419942](https://knowledge.broadcom.com/external/article/419942/prerequisites-for-enabling-vsphere-lifec.html)
  and [KB 428958](https://knowledge.broadcom.com/external/article/428958/vmkernel-live-patch-is-incompatible-beca.html).
  The full 9.0 / 9.1 history is in the upgrade guide's
  [patching doc](https://github.com/pauldiee/VCFUpgradeGuide/blob/main/docs/20-patching-an-existing-vcf9-fleet.md#which-esx-patches-are-live-patchable).

## v5.7.4 — 2026-10-13
- **docs/26: adding the licensing privileges in the vSphere Client
  (#392).** Before this, adding `Global.Licenses` and Certificate
  Management → Create/Delete (below Admins priv) to an *existing* role was
  documented as PowerCLI only (`Set-VIRole`). A new subsection,
  [vSphere Client — add the licensing privileges to an existing role](docs/26-vcf-operations-vvf-vcenter.md#vsphere-client--add-the-licensing-privileges-to-an-existing-role),
  gives the click-path: Administration → Access Control → Roles → Edit. It
  also covers the built-in-role catch, the LicenseService.Administrators
  group requirement, and the Activate Management step.

## v5.7.3 — 2026-10-13
- **Version Overview: builds checked against the VCF Download Tool depot
  listing (#391).** A depot listing for the 9.1.1.0100 wave matched the
  site build for build, except for:
  - **Real-Time Metrics.** The
    [0100 release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/vcf-operations/9100100/real-time-metrics-9-1-1-0100-release-notes.html)
    print 25801571, which is the Metrics Store build. Since 9.1.0.0200 the
    Store has shipped with the same build as VCF Services Runtime (see the
    [9.1.1.0 BOM](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/vmware-cloud-foundation-9-1-1-0-release-notes/vmware-cloud-foundation-9-1-1-0-bill-of-material.html));
    at 9.1.0 GA it shared the Real-Time Metrics build instead.
    The depot ships Real-Time Metrics as **25794546**.
  - **Real-Time Metrics Store.** It was patched to 9.1.1.0100 (build
    25801571) without release notes of its own, so TechDocs only had its
    GA build.
  - **Cloud Proxy and License Server** are also in the depot at 9.1.1.0100.
    They're left off the page on purpose: they're part of VCF Operations
    and get patched with it, so the VCF Operations row already covers them.
  - A new `depotVerified` entry in the component list records the depot
    build. It applies only while TechDocs still shows the exact value it was
    written for, so the next patch replaces it automatically. Rows that use
    it get a ‡ marker and a footnote.
  Data refreshed in the same change.

## v5.7.2 — 2026-10-13
- **Version Overview: VCF Operations 9.1.1 was stuck at GA (#390).** The
  9.1.1 leaf is spelled `vcf-operations-9-1-1-0100-…` with a dash, while
  9.1.0 uses `vcfoperations-…`. This is the same split VCF Automation had
  in #353. The scraper now accepts both spellings, so the row shows
  [VCF Operations 9.1.1.0100](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/vcf-operations/9100100/vcf-operations-9-1-1-0100-release-notes.html)
  (build 25795063) instead of 9.1.1.0. Data refreshed in the same change.

## v5.7.1 — 2026-10-13
- **Version Overview: missed 9.1.1.0200 patches, plus vSAN Witness and
  Tools rows (#390).**
  - **Renamed indexes in the 9.1.1 patch tree.** SDDC Manager's index is
    `vcf-installer.html` in the 9.1.0 tree but `sddc-manager.html` in 9.1.1.
    The VCF Download Tool index went from `vmware-download-tool.html` to
    `vcf-download-tool.html`. The scraper got a 404 on both and fell back to
    the 9.1.1.0 GA build. A component's `indexPath` can now list several
    candidate paths. Both rows now show **9.1.1.0200**
    ([SDDC Manager](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/sddc-manager/sddc-manager-9-1-1-0200-release-notes.html),
    [VCF Download Tool](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/vcf-download-tool/vcf-download-tool-9-1-1-0200-release-notes.html)).
  - **vSAN ESA Witness / vSAN OSA Witness** rows added under Core, read
    from the
    [vSAN patch release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/vsan/vsan-9-1-1-0100-release-notes.html).
    vSAN itself has the ESX build because it ships inside ESX, so only the
    witness appliances get rows of their own.
  - **New Tools section:** VCF PowerCLI, read from the
    [PowerShell Gallery](https://www.powershellgallery.com/packages/VCF.PowerCLI),
    and the VCF SDK for Python, read from
    [PyPI](https://pypi.org/project/vcf-sdk/). Their release notes are on
    developer.broadcom.com, which a plain fetch can't read.
  Data refreshed in the same change.

## v5.7.0 — 2026-10-13
- **Version Overview: catch the 9.1.1.0100 patch wave (#389).** The
  2026-10-12 patches (vCenter, ESXi, NSX, the VCF Operations components,
  VCF Automation, Fleet/SDDC Lifecycle and more) weren't on the page yet.
  Two causes:
  - **Late scheduled runs.** The daily scrape is set for 06:17 UTC, but
    GitHub has been starting it at 12:30–15:30 UTC. Yesterday's run finished
    before the patch pages went up. The workflow now also runs at 18:17 UTC.
  - **NSX parse miss.** The
    [NSX 9.1.1.0100 release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-1-x/nsx/nsx-9-1-1-0100-release-notes.html)
    header has no `Build` word (`NSX 9.1.1.0100 | 12 OCT 2026 | 25762940`).
    The scraper now also accepts a bare 8-digit build there.
  Data refreshed in the same change.

## v5.6.9 — 2026-10-13
- **New build guide: single-pNIC builds (#387).**
  [`docs/29-single-pnic-build.md`](docs/29-single-pnic-build.md) is the
  step-by-step companion to the `prerequisites.md` single-uplink note (#386).
  It has three worked layouts, each with its bring-up `dvsSpecs`:
  A, management (`vmk0` + appliance VMs) on a single-uplink vDS with
  vMotion/vSAN/NSX on a dual-uplink vDS; B, management-only single uplink
  with NFS on its own vDS; C, the whole host on one pNIC. It also covers a
  dated table of the Broadcom
  sources, which disagree (TechDocs
  [Commission Hosts](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/commission-hosts.html)
  and the workbook support it API-only;
  [KB 441799](https://knowledge.broadcom.com/external/article/441799) says
  two uplinks are the minimum but cites Cloud Builder and a 5.x spec shape;
  KB 441194 has been withdrawn); host and fabric prep; the bring-up JSON with
  one vDS and one uplink (`vmnicsToUplinks`, `FAILOVER_ORDER`,
  `failover_explicit`, checked against the
  [VCF Installer API 9.1.1](https://developer.broadcom.com/xapis/vcf-installer-api/9.1.1/data-structures/DvsSpec/)
  schemas); validation snags (KB 441799, the vMotion/vSAN connectivity check
  in [KB 437248](https://knowledge.broadcom.com/external/article/437248/91-vcf-installer-fails-on-vmotion-networ.html),
  NFS); the vSphere HA redundancy warning, which only applies where HA's
  network is single-uplink (with vSAN, HA uses the vSAN network:
  [KB 313261](https://knowledge.broadcom.com/external/article?legacyId=2033250)); a
  fabric failover test; and the
  [SDDC Manager API 9.1.1](https://developer.broadcom.com/xapis/sddc-manager-api/9.1.1/data-structures/PortgroupSpec/)
  fragments for later workload domains, clusters and expansions.
  TechDocs-sourced, not yet lab- or field-verified. Added to the site nav
  under *Build & expand*.
- **`prerequisites.md`:** KB 441194 now returns 404, so the single-uplink
  note links an
  [archived copy](http://web.archive.org/web/20260611100122/https://knowledge.broadcom.com/external/article/441194/vcf-91-deployment-fails-nfs-datastore-co.html)
  and says it was withdrawn. The note now also covers the management-only
  single-uplink layout, not only the whole-host one, says when the HA warning
  applies, and points to the new guide.
- **`23-workload-domain-creation.md` §5: the create call is `POST /v1/domains`,
  not `PUT` (#388).** It's also validate-then-POST, not validate-then-PATCH,
  per the
  [SDDC Manager API 9.1.1 Domains reference](https://developer.broadcom.com/xapis/sddc-manager-api/9.1.1/domains/).
  The list of reasons to use the API instead of the wizard now includes
  single-pNIC hosts, linked to the new guide.

## v5.6.8 — 2026-10-12
- **`prerequisites.md`: citations for the single-uplink note (#386).** The
  UCS *Action on Uplink Fail = Link Down* line now quotes
  [Cisco: HyperFlex and the Network Control Policy](https://www.cisco.com/c/en/us/support/docs/hyperconverged-infrastructure/hyperflex-hx-data-platform/215030-hyperflex-and-the-network-control-policy.html):
  *Link Down* is the default, and *Warning* risks black-holed traffic. The
  vSphere HA line now quotes
  [KB 317612](https://knowledge.broadcom.com/external/article/317612/network-redundancy-message-when-configur.html)
  for the warning text and `das.ignoreRedundantNetWarning`. The KB's
  click-paths are from older vSphere clients, and the note says so.

## v5.6.7 — 2026-10-12
- **`prerequisites.md`: single-uplink caveats (#386).** New note under the
  management-domain hardware table for hosts with one pNIC whose redundancy
  comes from the fabric (e.g. Cisco UCS fabric failover). It covers: bring-up
  is API-only (workbook: *"Single NIC is supported with API Only"*); there's no
  teaming at the host, so failover is invisible to vCenter and NSX, and the
  fabric must also take the vNIC down on upstream uplink loss; the vSphere HA
  management-redundancy warning (`das.ignoreRedundantNetWarning`); NFS
  fragility on one pNIC
  ([KB 441194](https://knowledge.broadcom.com/external/article/441194/vcf-91-deployment-fails-nfs-datastore-co.html));
  later hosts must match the NIC layout
  ([KB 442933](https://knowledge.broadcom.com/external/article/442933/steps-for-adding-new-host-to-workload-do.html)).
  Recommendation: two vNICs, one per fabric, without fabric failover. Source
  for support:
  [Commission Hosts (9.1)](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/commission-hosts.html).

## v5.6.6 — 2026-10-09
- **New build guide: Memory Tiering over NVMe (#385).**
  [`docs/28-memory-tiering.md`](docs/28-memory-tiering.md) covers using a
  local NVMe device as a second memory tier on VCF 9.1: whether it fits
  (active memory under 50 % of DRAM, the fixed ~80 % trigger, no memory
  overcommit), picking the device (vSAN SSD class D, F/G, ≥ 3 DWPD, dedicated)
  and sizing it (1:1 default, 4 TB cap), keeping it out of vSAN, enabling it
  per cluster (Configuration Profiles) or per host (`esxcli memtier`),
  software mirroring, encryption, the VMs that stay in DRAM, vMotion / DRS /
  HA behaviour, monitoring and device health, failure behaviour, known KBs,
  and what differs on 9.0. Sources: the 9.1 TechDocs section, read verbatim
  ([Memory Tiering over NVMe](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-resource-management/memory-tiering-over-nvme.html)),
  Broadcom's VCF blog, Duncan Epping and William Lam.
- **Where sources disagree, the newest one wins.** On nested VMs, the 9.1
  launch blog (2026-05-07) says they tier like any other workload; Duncan
  Epping's FAQ (2026-07-16) and the TechDocs page (last updated 2026-09-29)
  describe an opt-in for VBS VMs only, for testing. The guide follows the
  later two.
- **Not verified:** whether the 9.1 VCF Installer / workload-domain vSAN
  setup auto-claims the tiering device (documented for 9.0 in Broadcom's
  [Design & Sizing Part 4](https://blogs.vmware.com/cloud-foundation/2025/12/16/nvme-memory-tiering-design-and-sizing-on-vmware-cloud-foundation-9-part-4/)).
  The guide gives the safe path: keep the device out until the cluster
  exists.
- **`prerequisites.md`:** new *Memory Tiering over NVMe (only if in scope)*
  checklist, and a bring-up gate line to keep the tiering NVMe out of vSAN.
- Site nav: *Memory Tiering* in the **Build & expand** group; README and
  CLAUDE.md updated.

## v5.6.5 — 2026-10-09
- **Reference guides regrouped (#383).** The site nav and the README had an
  **Operations** band of seven unrelated guides and two bands of one guide each.
  The build guides now sit in eight bands:
  - **Foundation services:** backup target, binary depot, ESX coredump, SSO.
  - **Build & expand** (new): workload domain, cluster creation, cluster
    expansion, stretch.
  - **Network & security services:** License Hub, Avi and vDefend SSP, merging
    the old *Load balancer & licensing* and *Security services* bands.
  - **Supervisor & VKS** and **VCF Automation:** unchanged.
  - **Day-2 operations:** shutdown / startup, config artifacts, remove
    components.
  - **VVF / Standalone:** unchanged.
  - **Reference data:** Firewall & Ports (moved here from Foundation) and the
    workbook mapping.

  URLs and file numbers are unchanged, so no links break.
- **Previous / next pager removed** from doc pages (#383). It sat below long
  pages where nobody saw it; the header menu is the way between guides.
- **"On this page" stays reachable on long docs (#384).** The sticky TOC lists
  every heading level (#339), so on long guides it ran past the bottom of the
  screen. It is now capped at the viewport height and scrolls on its own, and
  the highlighted section is kept in view inside it as you read. No visible
  scrollbar (it narrowed the column); a fade at the bottom shows there is more.

## v5.6.4 — 2026-10-08
- **First-host NFS VMkernel IP corrected (#382).** `prerequisites.md` said the
  VCF Installer's NFS IP range must *include* the IP of the hand-built NFS
  VMkernel on the first host. Field experience on VCF 9.1 says the opposite:
  use an address in the NFS subnet but **outside** that range, because the
  Installer hands out the whole range and an in-range address risks a conflict
  or validation failure
  ([Hands-On Guide: How to install VCF 9.1 on NFS Principal Storage](https://configmgr.nl/vmware/hands-on-guide-how-to-install-vcf-9-1-on-nfs-principal-storage/)).
  The doc now recommends the out-of-range address and flags that
  [TechDocs](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/preparing-esx-hosts-for-vmware-cloud-foundation-or-vmware-vsphere-foundation/mount-nfs-datastore-to-an-esx-host(1).html)
  says otherwise. The rule was also wrongly attributed to
  [KB 446573](https://knowledge.broadcom.com/external/article/446573/vcf-installer-prevalidation-fails-at-nfs.html),
  which only covers port group name, MTU and the export ACL. The layout table
  now says "an IP in the NFS subnet" instead of "from the NFS network range".

## v5.6.3 — 2026-10-01
- **Deployment plan links our own guides (#380).** Every story this site has an
  install or configuration guide for now carries it: a **Guide** line in the
  export tool, the tracker and the Markdown export, and the CSV's **Reference**
  column (empty for stories until now). Links are absolute, with section anchors,
  so they still work after a Jira / Azure DevOps / GitLab import, and they replace
  the epics' bare-filename `Ref:` lines. 57 links from one rule table
  (`GUIDE_RULES`), e.g. Avi → `14-avi-load-balancer`, License Hub → `15`, VCF
  Automation → `17` and `19`, stretch → `22`, workload domain → `23`, Supervisor →
  `10` and `20`, as-built → `21`, handover → `13`.
- **New build check** `web/scripts/check-plan-guides.mjs`: every guide link the
  generator can emit must reach a real doc and heading, so a renamed heading fails
  the build instead of shipping a dead link into someone's backlog.
- `06-deployment-plan.md` gets the same pointers in prose (stories 5.1, 5.2, 6.4,
  8.2, 8.3, 8.5, 10.2, 10.3, the E9 Avi and Supervisor text, vDefend → `18`).
- **License Hub wording tightened** (follow-up to #374) in `01`, `07` (both
  places), `09`, `prerequisites.md` (URL table) and `06` story 8.2a: needed for
  vDefend, or Avi on on-prem licensing; with Cloud Licensing the Avi Controllers
  need the `portal.pulse.broadcom.com` flow themselves. `09`'s depot callout now
  covers License Hub 2.0 (one ~11 GB OVA) as well as the 5.1.2 SSP Installer pair.

## v5.6.2 — 2026-10-01
- **Avi licensing route (#374)** — the deployment plan no longer assumes every
  Avi fleet needs License Hub. A new *Avi licensing* choice: **On-prem License
  Hub** (default; required for disconnected / air-gapped sites) or **Cloud
  Licensing**, where each controller registers directly with the Avi Cloud
  Console (TechDocs: *"Avi Controllers that cannot run a License Hub can connect
  and register directly to the Avi Cloud Console"*). License Hub is now gated on
  `vDefend || (Avi && hub)`, matching the sizer. Cloud Licensing gets its own
  story (E8 `8.3b`, and per workload domain in E9) and test case **TP-427**;
  TP-413 applies to the hub route only. Saved plans load as License Hub, so they
  don't change.
- Docs aligned: `06-deployment-plan.md` (story 8.3b, E8/E9 licensing prose),
  `05-day2-deployments.md` (D6, B.3), `prerequisites.md` (License Hub heading,
  with its links in `09` and `15` updated), `15-license-hub.md` (gate wording).
  The plan's vDefend hint now describes License Hub 2.0 (one ~11 GB OVA), not
  the 5.1.2 SSP Installer download.

## v5.6.1 — 2026-10-01
- **Sizer: Advanced Management Domain Sizing (#379)** — the workbook's R24–R32
  overrides for the management vCenter size / storage, NSX Manager model / size,
  VCF Operations model / size, Cloud Proxy size and VCF Automation size, following
  its rows 24–27 and the host-count rule (the NSX Manager model sets the minimum).
  30 advanced scenarios added to the workbook check: **157 / 157 match**.
  One documented difference: the workbook reads some advanced cells even while
  the mode is off; the tool applies them only while it is on.
- **Deployment profiles explained** — under *Deployment model* / *Deployment
  size* the sizer describes the chosen profile in plain words (what it deploys,
  where it fits, Broadcom's reference footprint), updating as you change it, with
  a link to the four-way comparison in `docs/04-sizing.md`. VCF Automation is
  marked optional throughout, and HA-Small's smaller services-runtime workers
  (10 vCPU / 16 GB) are called out. All four reference fleets from the Fleet
  Sizing Models page appear in the comparison, and all match.
- **Sizer form rewritten for people without much VCF knowledge.** Inputs are
  ordered as a walk-through (1. fleet → 2. hosts → 3. management infrastructure
  → 4. VCF management software → 5. optional services → 6. disaster recovery →
  7. workload domains → 8. advanced overrides, marked for experts). Every field
  has a plain label, one line on what it is (with former product names such as
  Aria Operations for Logs), and a **"Not sure?"** safe default. The scale
  guidance for the deployment size comes from the vCenter size limits in the 9.1
  hardware requirements.

## v5.6.0 — 2026-10-01
- **Sizer re-pinned to the VCF 9.1.1 Planning & Preparation Workbook
  (`v1.9.1.102`) and verified against it (#378).** The engine reproduced
  `v1.9.1.001`; a check against Broadcom's 9.1 docs found the newer workbook
  agrees with TechDocs where the old one did not. Changes:
  - **Tables generated from the workbook's named ranges**, not retyped. Notable
    differences: vCenter disk now matches the 9.1 TechDocs storage table;
    services-runtime workers are smaller (e.g. HA-Medium 12 vCPU / 24 GB);
    VCF Operations is 1:1 with the profile (HA-Small 2× Small, HA-Medium
    3× Medium, HA-Large 3× Large — it was one size up); SSP Medium
    64 / 222 / 3,260; VCF Automation disk 600 / 900 / 1,200; Ops for Networks
    XL / XXL with a single platform node.
  - **New profile HA-Small**, and the workbook's new rows: management-domain
    **Supervisor**, **SSP Installer** (one per five SSP deployments), and
    per-workload-domain **Avi**, **SSP** and Global Manager size.
  - **Services-runtime workers sized from demand** (Day-0 services + Log
    Management / Real-time Metrics / Software Depot / Identity Broker, with the
    workbook's 1.2× RAM / 1.09× CPU headroom), including the larger Day-N worker
    size on a first instance with logs or metrics. Log Management, Real-time
    Metrics and Software Depot no longer appear as separate rows; Real-time
    Metrics now uses the workbook's figures instead of derived ones.
  - **License Hub is an explicit choice** (as in the workbook), no longer added
    automatically for every Avi fleet — closes the sizer part of #374.
  - **VCF Operations: Include / Existing / Exclude**; **protection blueprints**
    (Site Protection & DR scope, Ransomware Recovery) replace the fixed
    protection reserve.
  - **Verification:** `web/scripts/verify-sizer.mjs` compares the engine with the
    workbook's own Excel-computed results for 127 scenarios, row by row — all
    127 match, including Broadcom's Fleet Sizing Models totals for HA-Medium and
    HA-Large to the gigabyte. It runs in `prebuild`; `web/scripts/sizer-golden/`
    regenerates the golden data for a future revision.
  - Plans saved, shared or exported by the previous version are migrated on load.
  - `docs/04-sizing.md` rewritten for the new model and validation; README,
    `CLAUDE.md` and `workbook-cell-mapping.md` note that the cell mapping stays on
    the 9.1 workbook for now. The 9.1.1 workbook is committed in `reference/`.

## v5.5.3 — 2026-10-01
- **Sizer: vSAN-only inputs and outputs are now explicit (#377).** Switching
  principal storage to NFS / FC already changed the math, but the page kept
  vSAN labels, so it looked unchanged. Now:
  - the storage fit row reads **Datastore capacity (GB)** for NFS / FC;
  - the breakdown is titled per storage type and only shows the steps that
    apply (vSAN: FTT factor, reserve %, growth %, stretched ×2 when stretched;
    NFS / FC: VM disk + swap + growth);
  - the reserve input is renamed **vSAN rebuild + operations reserve (%)**,
    tagged *vSAN only*, and disabled with a hint for NFS / FC;
  - a hint appears for stretched + NFS / FC (the ×2 mirror is vSAN only;
    array replication isn't modelled);
  - *Storage / host (N-1)* shows *n/a (shared datastore)* for NFS / FC;
  - the fit-table note and the copied summary match.

  No calculation changed. `docs/04-sizing.md` describes the per-storage-type
  breakdown.

## v5.5.2 — 2026-10-01
- **New `prerequisites.md` section: VCF licensing (License Server and
  registration) (#376).** Verified against the 9.1 TechDocs licensing pages and
  KB 391605 / 443240. Contents:
  - connected vs. disconnected mode, and the network access each needs;
  - the **90-day evaluation**, including Broadcom's *"you must reinstall"* if
    the fleet's evaluation expires unlicensed;
  - the 180-day usage reporting, the 90-day grace, and what stops (nothing
    powered off can start again);
  - License Server availability;
  - the documented setting to keep the FQDN out of registration.

  It links to the upgrade guide's new *Licensing: what is sent to Broadcom*
  for the field-by-field file contents. The bring-up gate summary now flags
  licensing as the one Day-N item with a hard clock.
- **License Hub wording (#374, docs part):** `prerequisites.md` and intake
  `E17` no longer say every Avi fleet needs License Hub. The Avi Controller
  can use Cloud Licensing directly, and the hub is for disconnected sites. The
  sizer code change stays open in #374.
- **`docs/27`:** the evaluation-mode note is now a real warning, linking to
  the new section.

## v5.5.1 — 2026-10-01
- **`docs/04-sizing`: VCF Operations figures now cross-checked (#375).** The
  vCPU / RAM per node size match VMware Configuration Maximums, VCF Operations
  9.1.0 (KB 324340 points there for 9.1.x). Disk stays a workbook figure. Links
  to the upgrade guide's new VCF Operations sizing and scaling doc for the
  object / metric limits and scale up / out. The "no Broadcom table to
  cross-check" caveat now only covers Automation, VCFMS, Cloud Proxy and
  Ops-for-Networks.

## v5.5.0 — 2026-09-30
- **Dutch translation pilot (#290).** English stays the default and the
  canonical text; this adds the machinery and one translated doc to see
  what a translation costs to keep up.
  - **One pilot doc:** `docs/nl/11-esx-coredump.md`, a machine first pass
    that is labelled on the page as not yet reviewed by a person.
  - **Site:** Dutch docs render at `/nl/docs/<slug>/`, with a small `/nl/`
    landing page listing what is translated. Doc links inside a Dutch page
    stay in Dutch where a translation exists and fall back to English
    otherwise. The English and Dutch routes share one page component.
  - **Language toggle** in the header, next to the theme toggle. It is a
    plain link to the other language and remembers the choice
    (`localStorage` key `itq-lang`). First visit is always English.
  - **Drift check:** each Dutch file records the hash of the English file
    it was translated from. When the English file changes, the Dutch page
    shows a "may be out of date" banner and the build prints a warning
    (`web/scripts/check-nl-sync.mjs`; `--strict` fails, `--stamp` records a
    new hash).
  - **Human review queue:** each Dutch file carries `reviewed: "no"` until
    a person has read it, and the build lists what is waiting. The queue
    and its rules are in `docs/nl/README.md`.
  - `docs/nl/README.md` holds the sync procedure and the do-not-translate
    glossary; `CLAUDE.md` gains a pre-commit checklist item.
  - Not in the pilot: site navigation, search UI, the tools, README and the
    CSV templates stay English.

## v5.4.9 — 2026-09-30
- **docs/14: the Avi security score lags its fix — resolved (#250).** The
  callout said 18 points stayed unaccounted for after the CA-signed
  certificate and the cipher fix. Field-verified on the same deployment:
  about a day later the score was back at 100 with nothing else changed.
  The fixes were sufficient; the score recovers slowly. The callout now
  says to wait a day and re-read the score before looking for another
  cause, and keeps the TechDocs pointer to the per-factor breakdown on the
  virtual service's Security tab.

## v5.4.8 — 2026-09-30
- **Remaining License Hub docs lead with 2.0 (#373).** Follow-up to #364
  and #236. `05-day2-deployments.md` §B.3 and its §E checklist,
  `02-intake.md` `E17` and the password table, `workbook-cell-mapping.md`
  `E17`, and `08-backup-target.md` §6 described only the 5.1.2 SSP
  Installer flow. They now lead with the standalone 2.0 appliance (one
  ~11 GB OVA, 6 vCPU / 12 GB / 256 GB, three IPs, two FQDNs with the Kafka
  name on the second pool address, internal cluster CIDR, built-in SFTP
  backup) and keep 5.1.2 as the noted older flow. `08` §6 says its three
  field-verified differences were seen on the SSP Installer and not
  re-tested on 2.0. No intake IDs changed. Sources:
  [License Hub Appliance System Requirements](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-appliance/license-hub-appliance-system-requirements.html),
  [Deploy a License Hub Appliance](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-appliance/deploy-a-license-hub-appliance.html),
  [Back Up and Restore](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-service/back-up-and-restore.html).

## v5.4.7 — 2026-09-30
- **Tools describe License Hub 2.0, with 5.1.2 as a pointer (#364).** The
  Deployment Plan, Test Plan and sizer described only the 5.1.2 flow (SSP
  Installer, two files, three FQDNs, three VMs). They now describe the
  current standalone 2.0 OVA and send 5.1.2 sites to `15-license-hub.md`:
  - **Deployment Plan story 8.2a** (tool and `06-deployment-plan.md`): one
    ~11 GB OVA, three IPs and two FQDNs with the Kafka FQDN on the second
    pool address, the internal cluster CIDR, DNS before power-on, the two
    UIs, and a backup task.
  - **Test Plan:** TP-408 checks the 2.0 appliance and service; TP-410 is
    now "License Hub backup is configured and proven" instead of the SSP
    Installer backup.
  - **Sizer:** the License Hub row is **6 vCPU / 12 GB / 256 GB, one VM**,
    from TechDocs'
    [License Hub Appliance System Requirements](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-appliance/license-hub-appliance-system-requirements.html),
    down from the workbook's 5.1.2 figure of 10 / 30 / 710 across three
    VMs. `04-sizing.md` records the divergence from the workbook and what a
    5.1.2 site adds by hand.
  - Backup scope and restore prerequisites are quoted from
    [Back Up and Restore](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/vdefend/license-hub/2-0/license-hub-service/back-up-and-restore.html).
    TechDocs-sourced; the deploy-time behaviour comes from docs/15's
    lab-verified notes. The backup steps are not lab- or field-verified.

## v5.4.6 — 2026-09-30
- **Test Plan: SDDC Manager UI click-paths replaced (#363).** Eight steps
  in TP bring-up, TP-302, TP-304, TP-502, TP-503 and TP-509 used the
  deprecated SDDC Manager console as the primary path. Each now uses the
  console TechDocs documents for 9.1, read verbatim, with an SDDC Manager
  API check alongside:
  - Hosts and network pools: vSphere Client **Global Inventory Lists →
    Hosts → Unassigned Hosts / Network Pools**
    ([View ESX Host Inventory](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/view-host-inventory.html),
    [View Network Pool Details](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/about-network-pools/view-network-pool-details.html)).
  - Domains: VCF Operations **Operate → Overview → Inventory → Detailed
    View → VCF Instances**
    ([Import an Existing vCenter](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/import-an-existing-vcenter-to-create-a-workload-domain.html),
    [Delete a Workload Domain](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/delete-a-workload-domain.html)).
  - Stretched state and domain capacity: TechDocs documents no UI view
    for either, so these are API checks (`GET /v1/clusters` →
    `isStretched`, `GET /v1/domains` → `capacity`), run from the API
    Explorer path in
    [Stretch a vSAN ESA or OSA Cluster](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/stretching-clusters/stretch-a-cluster.html).
    Endpoints and fields checked against the 9.1.1.0 SDDC Manager OpenAPI
    spec. TechDocs-sourced, not lab- or field-verified.

## v5.4.5 — 2026-09-30
- **`.gitignore` covers `.claude/settings.local.json` (#372).** The shared
  `.claude/settings.json` is committed on purpose (#360); the personal
  local file was only excluded by a machine-global git ignore rule. The
  repo now ignores it itself.

## v5.4.4 — 2026-09-30
- **docs/24 is described as a vSphere Client runbook everywhere (#371).**
  The README contents table, `CLAUDE.md`'s file-layout table and the site
  nav blurb still said "the SDDC Manager Add Cluster wizard"; docs/24 itself
  has used the vSphere Client **Create SDDC Cluster** wizard since #330.
  All three now say so. `CLAUDE.md`'s file-layout table also gains the
  missing docs/27 row.

## v5.4.3 — 2026-09-30
- **Version Overview: VCF Download Tool added (#370).** The tool patches on
  the same cadence as the other components and has its own
  [patch release-notes tree](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/patch-releases-9-1-0-x/vmware-download-tool.html),
  but was not listed. It is now scraped per release line and shown under
  Management next to Software Depot; a line without a patch leaf falls
  back to its Bill of Materials build.

## v5.4.2 — 2026-09-30
- **README: "VVF / Standalone" band added (#369).** The site nav has eight
  reference bands, the README had seven and listed docs/26 and docs/27
  under Operations. They now sit in their own band, docs/27 first, matching
  the site.

## v5.4.1 — 2026-09-30
- **docs/14: Avi security-score callout gets its source links and a next
  step (#250).** The callout named Broadcom's
  [Health Score Codes](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/avi-load-balancer/avi-load-balancer/31-1/monitoring-and-operability-guide/application-monitoring/health-score-codes.html)
  page without linking it. Added the link, plus what
  [SSL Visibility and Troubleshooting](https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/avi-load-balancer/avi-load-balancer/31-1/monitoring-and-operability-guide/application-troubleshooting/ssl-visibility-and-troubleshooting.html)
  adds: the per-factor SSL Score sits on the virtual service's Security
  tab, eight factors are named (not three), and penalties are multiplied
  by 5 (untrusted certificate = local penalty 4 = 20 points). Quoted
  verbatim from the Avi 31.1 pages; not field-verified. The unexplained
  -18 stays open.

## v5.4.0 — 2026-09-30
- **docs/05 §D: "license Avi first" gate at the VCF Automation deploy
  (#299).** The pointer to docs/14's *An unlicensed controller half-builds
  its objects* only sat in §B.3. §D, where the deploy method is chosen, now
  carries the same gate for sites where Avi serves the Supervisor load
  balancer or fronts Automation. Field-reported; no new content.

## v5.3.9 — 2026-09-30
- **docs/09: contents table no longer links to moved sections (#368).**
  Three rows pointed at in-page anchors for 5.1-5.3, which moved to
  `27-vcf-operations-ha-cloud-proxy-vvf.md`. They are replaced by one row
  linking to the "moved" stub and to docs/27. Found by a link check over
  every relative `.md` link in `docs/` and the README (634 links, these 3
  broken).

## v5.3.8 — 2026-09-30
- **docs/22-27: openers summarize the page (#367).** The six newer
  runbooks opened with a blockquote starting *"Closes #NNN. Companion
  to..."*. Each now opens with a plain summary of what the page covers, in
  the style of docs/01-21, followed by the same cross-links to the
  neighbouring docs. The issue references are gone from the openers; no
  content change below them.

## v5.3.7 — 2026-09-30
- **docs/23 + docs/24: pointer to the converge/import-only storage route
  (#366).** The import/converge research from #356 and #357 never reached
  the two creation runbooks. Both now open with a callout: NFS 4.1, iSCSI,
  FCoE and NVMe-oF can't be picked as principal storage in host
  commissioning or the workload-domain / cluster wizards, so those builds
  go through build-then-import instead. Links to `prerequisites.md` →
  Principal storage and `25-cluster-expansion.md` §5. No new research
  ([KB 416270](https://knowledge.broadcom.com/external/article/416270),
  [Storage Models](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/vmware-cloud-foundation-concepts/storage-models.html));
  not field-verified.

## v5.3.6 — 2026-09-29
- **docs/26: licensing fix confirmed in the field, plus the proxy trap
  (#365).** The licensing privilege set is now field-verified. The
  PowerCLI uses `CertificateManagement.Manage` by ID (KB 443480) instead
  of a lookup. `CertificateManagement.Administer` is not needed, since the
  `trusted_root_chains.create` API accepts either (VMware SDK sample). The
  troubleshooting table gains two rows for *"The license server SSL
  certificates are not trusted by the vCenter instance"*: the KB 443480
  certificate privilege, and, field-verified, vCenter 9.x routing License
  Server traffic through its outbound proxy. Disabling the proxy for the
  assignment fixed it; excluding it from the proxy, preferably via VAMI,
  is the lasting fix (not yet verified end-to-end). Links to
  VCFUpgradeGuide `docs/16`, which also records that hand-editing the
  9.x proxy `config.json` broke vCenter's proxy service.

## v5.3.5 — 2026-09-29
- **docs/26: licensing privileges for the VCF Operations vCenter account
  (#365).** Field-observed on a VVF 9.1 upgrade: a role without
  `Global.Licenses` leaves the vCenter monitoring-only and missing from
  License Management → vCenter Systems. Step 1 now lists TechDocs' "Add
  License to vCenter" privileges (Global > Licenses, Certificate
  Management > Create/Delete (below Admins Priv)) with an untested PowerCLI
  block, plus how to add it to an existing role and check effective
  privileges. Step 2 adds the `LicenseService.Administrators` SSO group,
  Step 4 adds Activate Management and the 15-minute appearance delay, and
  a field note maps ManagementAdapter log lines to KB 436471 / 407724 /
  440471 / 449286 (time drift also logs the Global.Licenses error).

## v5.3.4 — 2026-09-29
- **Tool sweep against already-verified facts (#362).** Checked the Deployment
  Plan, Test Plan and sizing tools plus `tools/*.ps1` for claims corrected
  elsewhere (stretch/vMSC, `isDefault`/`hostName`, VCF Operations floating
  IP, VCF Automation built-in LB, License Hub vs License Server, vVols, Avi
  placement, Supervisor LB, Identity Broker at bring-up, CA types, API doc
  versions, Sync Inventory, VCF Ops internal API path, `/16` transit block,
  `vra*` naming). Most held. Fixed: Test Plan TP-509 still told readers to set
  `networkProfiles[].isDefault` to `false` for a workload-domain stretch; that
  field doesn't exist on the stretch network profile (#343), so the step now
  checks the `/validations` pass and a distinct AZ2 TEP subnet instead.
  Split out: deprecated SDDC Manager UI click-paths in 7 Test Plan steps
  (#363), and License Hub 2.0 missing from the plan/test/sizing tools (#364).

## v5.3.3 — 2026-09-29
- **Correct "only vSAN can be stretched": FC and NFS stretch as a vSphere
  Metro Storage Cluster (vMSC).** The 9.1
  [Storage Models](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/vmware-cloud-foundation-concepts/storage-models.html)
  function matrix marks stretched clusters as supported for vSAN, FC and NFS,
  footnote: *"Fibre Channel and NFS stretched cluster can be achieved using
  vSphere Metro Storage Cluster (vMSC). See KB 417356"*.
  [KB 417356](https://knowledge.broadcom.com/external/article/417356):
  *"VMware Cloud Foundation is unaware of vMSC and treats it the same as a
  vSphere cluster."* Only VCF's **automated** stretch workflow (docs/03,
  docs/22, epic E7) is vSAN-only. `prerequisites.md` → Principal storage now
  describes both models and the vMSC constraints from the KB (vendor-tested
  with VCF 9.x, "Stretch all Layer-2 Networks" for the management domain's
  initial cluster, ≤ 10 ms RTT, no Storage I/O Control, manual HA/DRS,
  doubled host counts), and flags that the matrix and the KB disagree on
  iSCSI/NVMe. `06-deployment-plan.md` scope table and a pointer in
  `03-multi-az-prep.md` updated to match. Introduced in v5.2.8/v5.2.9 and
  older in docs/06. #361.

## v5.3.2 — 2026-09-29
- **Register the `vcf-knowledge` Claude Code plugin for this repo.** New
  committed `.claude/settings.json` declares the `pauldiee-vcf` plugin
  marketplace (`pauldiee/vcf-knowledge`, private) and enables its
  `vcf-knowledge` skill: verified VCF 9.x facts, gotchas and research rules,
  shared across Paul's VCF repos. People without access to the private repo
  can't install it; the setting is harmless for them. See the
  [Claude Code marketplace docs](https://code.claude.com/docs/en/plugins/host-marketplace#register-the-marketplace-for-everyone-in-a-repository).
  #360.

## v5.3.1 — 2026-09-29
- **docs/prerequisites: cross-host PowerCLI check for VMFS on FC.** The
  two per-host `esxcli` lines in the VMFS-on-FC section left you comparing
  output host by host. They are replaced by one PowerCLI snippet that
  connects to each standalone host and prints a single comparison table:
  datastore present, backing device, VMFS version, path selection policy,
  active/dead paths, HBA model/firmware/driver. A "what a pass looks like"
  list follows it. Parses under PowerShell 7 and Windows PowerShell 5.1;
  `esxcli` options checked against the ESX 9.1 reference; not yet
  lab-tested. Marked as interim: the full cross-host storage-readiness
  check (FC, NFS v3, converge-only types) is tracked in
  [VCFHostPreparation#10](https://github.com/pauldiee/VCFHostPreparation/issues/10).
  #359.

## v5.3.0 — 2026-09-29
- **docs/25: state which vSphere Client runs *Add Unassigned Hosts*.**
  [KB 442933](https://knowledge.broadcom.com/external/article/442933/steps-for-adding-new-host-to-workload-do.html)
  says the option *"is not available the Workload Domain vCenter"*, and
  the standard method is the *"Management vCenter UI"*. That matches the
  TechDocs prerequisite on
  [Add an ESX Host to an SDDC Cluster](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/expand-a-workload-domain/add-a-host-to-a-vsphere-cluster-using-the-sddc-manager-ui.html)
  (management domain vCenter access, or VCF SSO + vCenter linking), which
  docs/24 already carried but docs/25 did not. §1 gains the prerequisite;
  §2 gains a note on reaching a workload-domain cluster (VCF SSO +
  [vCenter linking](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/linking-vcenter-systems-in-vmware-cloud-foundation-operations.html),
  otherwise the §3 API; the KB's SDDC Manager UI suggestion kept only as a
  deprecated last resort) and step 1 now names the vCenter. docs/24 needed
  no change. #358.

## v5.2.9 — 2026-09-29
- **docs/prerequisites: new *Principal storage* section — 9.1 options
  matrix, converge-only options with drawbacks, and FC bring-up prep.**
  - **Options matrix** reproduced verbatim from Broadcom's 9.1
    [Storage Models](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/vmware-cloud-foundation-concepts/storage-models.html)
    page (mgmt default cluster / mgmt additional clusters / workload
    domain), with the key reading: a greenfield build offers only vSAN,
    VMFS on FC and NFS v3; stretch is vSAN only; vVols is absent from the
    9.1 matrix. #356.
  - **Converge / import-only options** (NFS 4.1, iSCSI, FCoE, NVMe-oF): the
    [KB 416270](https://knowledge.broadcom.com/external/article/416270)
    build-then-converge route, plus the drawbacks — manual storage plumbing
    per host, every future cluster repeats the route (iSCSI/NVMe
    supplemental-only in additional mgmt clusters), Day-2 host changes via
    the vSphere Client and no VCF Ops password management for imported
    hosts, the [converge entry bar](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/supported-and-not-supported-configurations.html),
    and the principal-datastore priority order trap. #356.
  - **VMFS on FC** bring-up prep: the Installer requires the datastore
    *"already created and mounted on all ESX hosts"* — HBAs, zoning, LUN
    masking, VMFS 6, Round Robin, name match, per the 9.1
    [Fibre Channel Storage Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/storage-models-9-x/fibre-channel-storage.html).
    #355.
  - The v5.2.8 NFS section moved under the same heading (*NFS v3*); bring-up
    gate checklist gains the storage-decision and FC items.
  - `02-intake.md` A7/H6 now say *NFS v3* and point converge-only types at
    the new section (no renumbering; mapping unchanged).
- **docs/25: new §5, expanding converged/imported clusters on converge-only
  storage.** Commissioning only knows vSAN / NFS / VMFS on FC / vVol, so a
  host for an iSCSI, NFS 4.1, FCoE or NVMe-oF cluster follows the manual
  route from [KB 416270](https://knowledge.broadcom.com/external/article/416270)
  and [KB 405095](https://knowledge.broadcom.com/external/article/405095/unable-to-add-or-decommission-esxi-hosts.html):
  build the host to match (image, NIC count, static VMkernels), configure
  the storage by hand (per-type table with vSphere 9 Storage links and
  array-side ACLs), add it in the vSphere Client, check NSX (transport node
  profile) and vLCM compliance, then Sync Inventory on 9.0 (not required on
  9.1). Also covers host removal. §1 points these clusters at §5. #357.
- **Source re-check** of material cited in v5.2.8/v5.2.9 before shipping:
  KB 388859 is a script adding missing ESX root credentials to SDDC Manager
  (now described as such); the datastore priority order applies to the
  converged *default cluster* (quote corrected); the ELM restriction is
  converge/NSX-specific (reworded); the NFS dedicated-VLAN rule is scoped to
  a dedicated NFS VMkernel and attributed to William Lam; the FC section's
  `esxcli` checks were confirmed against TechDocs.
  TechDocs/KB-sourced, not field-verified.

## v5.2.8 — 2026-09-29
- **docs/prerequisites: add an NFS principal-storage bring-up section.**
  When the management domain uses NFS v3 and NFS should run on its own
  VMkernel, that VMkernel (plus port group, and the datastore mount on the
  host running the VCF Installer) must be built **before** bring-up. New
  *NFS principal storage (only if in scope)* section covers the three
  TechDocs layouts ([Mount NFS Datastore to an ESX Host](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/preparing-esx-hosts-for-vmware-cloud-foundation-or-vmware-vsphere-foundation/mount-nfs-datastore-to-an-esx-host(1).html)),
  the Installer match-ups that otherwise fail pre-validation at *"NFS
  Datastore Configuration"* ([KB 446573](https://knowledge.broadcom.com/external/article/446573/vcf-installer-prevalidation-fails-at-nfs.html):
  port group name, NFS IP pool, MTU, export ACL), and William Lam's
  [single-NIC gotcha](https://williamlam.com/2025/07/workaround-for-single-nic-using-nfs-storage-with-vcf-9-0.html).
  Also added to the bring-up gate checklist. TechDocs-sourced, not
  field-verified. #354.

## v5.2.7 — 2026-09-18
- **docs/13: add a timing-budget section for shutdown/startup.** New §7
  pulls together the wait times Broadcom actually documents across the
  shutdown/startup TechDocs pages — VCF Operations cluster offline/online
  (~1 hour each), NSX Manager startup ("several minutes" to Stable), and
  VCF Management Services startup (control nodes "several minutes",
  **worker nodes ~20 minutes**, with a caution that "the startup operation
  might redeploy some of the worker nodes") — against the steps that have
  no documented figure (the services-runtime shutdown script, the vSAN
  shutdown/restart wizard, per-host iLO/iDRAC power-on). Also folds in a
  field note from Ward Vissers' blog: power off VCF Automation VMs before
  running `vcf_services_runtime_shutdown.sh`, to avoid interfering with
  automation tasks. Closes #352.

## v5.2.6 — 2026-09-17
- **docs/26: add the Extension-privileges PowerCLI block (vSphere Client
  plug-in warning).** Follow-up field report to #350: adding the vCenter
  system also warns *"The credentials you use do not have the Extension
  Privileges assigned. The vSphere Client plug-in will not be
  available."* A third, narrower privilege category (`Extension.Register`
  / `.Unregister` / `.Update`) than both the base/monitoring set and the
  action set added in v5.2.5. Added an opt-in `$extensionPrivs` block to
  Step 1 (same resolve/abort pattern) and a Step 4 note that the warning
  is safe to dismiss unless the vSphere-Client-embedded plug-in is
  wanted. **Field-verified** the same way — all 3 privilege IDs resolved
  against the live vCenter 9 lab. Closes #351.

## v5.2.5 — 2026-09-17
- **docs/26: add the action-privilege PowerCLI block for Operational
  Actions.** Field report: enabling Activate for Operational Actions in
  Step 4 warned the service account was missing privileges, because Step
  1's role-creation script only built the base + monitoring set — the
  action-oriented privileges (VM power/snapshot/config, cluster edit,
  resource migration) were only described in prose, not given as concrete
  PowerCLI privilege IDs. Added an opt-in `$actionPrivs` block, sourced
  from Broadcom's "Performing vCenter Actions" privilege table, using the
  same resolve/abort-on-missing pattern as the base script.
  **Field-verified** same day against a live vCenter 9 lab: all 12 action
  privilege IDs resolved and a combined 25-privilege role created/removed
  cleanly. Closes #350.

## v5.2.4 — 2026-09-17
- **Rename docs/26 and docs/27's titles to a consistent Deployment /
  Post-Deployment Configuration pair.** docs/26's title ("vCenter Adapter
  Setup") had gone stale after hostname-rename, password-expiry, and
  AD/LDAP sections were added — it's now "VCF Operations in
  VVF/Standalone — Post-Deployment Configuration". docs/27 becomes the
  matching "— Deployment (Nodes, HA, Cloud Proxy, License Server)".
  Filenames/slugs unchanged, only titles, nav labels/blurbs, and the
  README rows.

## v5.2.3 — 2026-09-17
- **docs/27: add License Server deployment (Step 5).** VVF/standalone has
  no Fleet LCM to auto-deploy the first License Server the way a fleet
  does at bring-up — this is the only path to one. Sourced from
  Broadcom's "Deploy a License Server" TechDocs (a third source tree,
  separate from the Upgrade-path pages Steps 1/2/4 and the
  Advanced-Architectures page Step 3): obtaining the Unique Registration
  Key from VCF Operations first, the OVA Customize Template property
  table, and registering with the VCF Business Services Console
  afterward. Cross-linked into the existing "no outbound path to
  Broadcom" Field note — the OVA's own Egress proxy fields corroborate it
  (they're for reaching VCF Operations, not the internet). Updated the
  doc title, nav label/blurb, and README row. Closes #348.

## v5.2.2 — 2026-09-17
- **docs/26: add AD/LDAP authentication source setup for VVF/standalone.**
  No Identity Broker in this topology (VCF-fleet-only) — VCF Operations'
  own native Authentication Sources mechanism is the equivalent: Open
  LDAP source type, Basic vs. Advanced integration mode, Search Criteria
  defaults to verify against your directory's schema, and the Test
  button's real limits (doesn't validate Base DN/Common Name). Flagged the
  separate, easy-to-confuse admin-interface-level AD/LDAP integration
  (grants cluster admin access, not product login) via a callout so the
  two aren't conflated. Closes #349.

## v5.2.1 — 2026-09-17
- **Fix scrape-versions.yml: retry the version-data push on a rejected
  (non-fast-forward) push.** The Versions page showed "Last updated 15
  Sept" — the daily scrape ran and detected real changes on 2026-09-16 but
  its bare `git push` got rejected because `main` moved during the run
  (other commits landing in the same window); the workflow had no
  fetch/rebase/retry, so it just failed. Added a 3-attempt
  fetch-rebase-push retry loop. Caught by Paul. Closes #347.

## v5.2.0 — 2026-09-17
- **Add docs/27: VCF Operations HA cluster + Cloud Proxy build guide for
  VVF/standalone.** New doc covering the full flow a VVF deployment needs
  by hand (no Fleet LCM to do it automatically): OVA-deploy each node,
  run the setup wizard (with HA activatable inline), the Day-N HA-enable
  path as an alternative, and deploying/registering a Cloud Proxy —
  sourced verbatim from Broadcom's VCF 9.1 Upgrade TechDocs tree (same
  OVA/wizard as a fresh deployment) plus the non-upgrade "Configuring
  Advanced Architectures for VCF Operations" HA procedure. Sits before
  docs/26 in the doc sequence (deploy VCF Operations itself, then connect
  it to vCenter). Moved docs/09's §5.1 (VVF proxy), §5.2 (SSL-inspecting
  proxies), and §5.3 (Cloud Proxy OVA proxy fields) into docs/27's Step 4
  / Field notes, since none of it was really about the binary depot;
  docs/09 now stubs to docs/27. Fixed four now-stale cross-references in
  docs/05, docs/07 (×2), and docs/26. Closes #346.
- **docs/26 Step 2: document the (optional) service-account password-expiry
  problem and two ways to fix it.** Left alone, the service account's
  password expires on the domain's normal schedule and silently breaks the
  vCenter adapter integration (`PasswordExpiredException` in
  `/var/log/vmware/sso/websso.log`, invisible from VCF Operations). Added
  as optional, not a hard requirement — some environments already rotate
  this credential on a shorter schedule and don't need either fix. Two
  options: raise the domain-wide SSO password policy (simple, but affects
  every local account) or override just this one account via `dir-cli user
  modify --account <name> --password-never-expires` (per Broadcom KB
  367383; SSO admin credentials, not root). Also documented the
  non-interactive `--login`/`--password` form (per the official dir-cli
  Command Reference) and the `appliancesh` vs. BASH shell gotcha for
  scripting it end to end. Closes #345.

## v5.1.8 — 2026-09-17
- **docs/26: add a "Renaming a node hostname" section for VVF/standalone
  VCF Operations.** Per Broadcom KB 337564, this is explicitly VVF/standalone
  only — not supported on a VCF 9.x fleet-managed cluster, where the
  supported fix is removing and redeploying the node via Fleet LCM instead.
  Covers analytics node steps (cluster offline → `sethostname.py` → restart
  → cluster online), Cloud Proxy steps, and the `casa.db.script` fixup
  needed on every analytics node if the old hostname was used at cluster
  enrollment. Closes #344.

## v5.1.7 — 2026-09-17
- **docs/22: remove the `isDefault` management-vs-workload gotcha — it
  doesn't apply to the stretch endpoint.** Cross-checked the real VCF
  OpenAPI spec across 9.0.0.0, 9.1.0.0, and 9.1.1.0: the stretch call's
  network profile type (`StretchClusterNetworkProfile`) has no `isDefault`
  property in any of the three versions — only the separate
  cluster/domain-*creation* `NetworkProfile` schema has it. Differential
  lab test against Holodeck (9.1.1) confirmed no observable effect,
  including an intentionally-wrong-type control that should have failed
  schema validation if the field were real. Removed the gotcha text and the
  `"isDefault": true` line from the example JSON; flagged (not fixed) that
  `VCFJsonSpecCreators/New-VCFvSANStretchSpec.ps1` still prompts for it.
  Closes #343.

## v5.1.6 — 2026-09-17
- **docs/22: fix `hostname` → `hostName` casing bug; document the deprecated
  `secondaryAzOverlayVlanId` field, both verified against the real VCF
  9.1.1 OpenAPI spec.** Paul downloaded the actual spec bundle from
  developer.broadcom.com/sdks/vcf-api-specification (`sddc-manager-openapi.json`,
  `info.version: 9.1.1.0`) — a properly version-pinned source, unlike #341's
  5.2.x docs page. Confirmed `HostSpec.hostName` (capital N) is the real
  field name (the example JSON had lowercase `hostname`, which the schema
  silently drops rather than rejects — same class of TechDocs-vs-real-API
  mismatch flagged once before). Confirmed `clusterStretchSpec.secondaryAzOverlayVlanId`
  is real, `deprecated: true`, superseded by `uplinkProfiles[].transportVlan`
  — directly explains the original `SECONDARY_AZ_OVERLAY_VLANID cannot be
  blank` error from the internal-Broadcom-channel thread. Closes #342.

## v5.1.5 — 2026-09-17
- **docs/22: correct sourcing on the AZ2 TEP pool reuse shorthand — the
  linked Clusters API doc is VCF 5.2.x, not 9.x.** v5.1.3 cited
  developer.broadcom.com's Clusters API docs as "Broadcom's own" without
  checking which VCF line it covers; its version selector shows `latest` =
  5.2.4, with no 9.x Clusters API reference published there at all. Reworded
  the callout to lead with the independent Holodeck lab verification
  (VCF 9.1.1) as the actual source for this repo's claim, and demote the
  5.2.x doc to corroborating precedent rather than a VCF-9-confirmed
  citation. Caught by Paul. Closes #341.

## v5.1.4 — 2026-09-17
- **docs/22 step 2: cross-reference the AZ2 TEP pool reuse shorthand added in
  v5.1.3.** The step 2 callout said flatly not to pre-build a TEP pool
  in NSX since it "conflicts with what step 4 creates for you" — true for
  the default path, but doesn't cover the retry case where the pool object
  already exists. Added a pointer to step 4's `ipAddressPoolsSpec[]`
  by-name-only shape instead of duplicating the explanation. Closes #340.

## v5.1.3 — 2026-09-17
- **docs/22: clarify AZ2 TEP pool reuse is officially supported at the API
  level, distinct from the "must be a new subnet" design rule.** Broadcom's
  own [Clusters API docs](https://developer.broadcom.com/xapis/vmware-cloud-foundation-api/latest/clusters/#_usecase_stretchCluster)
  document referencing an
  already-existing NSX IP pool by `name` alone (`subnets` omitted) as a
  supported shorthand — separate from the architectural requirement that
  AZ2's TEP address range itself be distinct from AZ1's. Lab-reproduced the
  `ipAssignmentType not found for the NSX overlay VDS` failure independently
  against a Holodeck cluster to confirm it's a real failure mode, not
  evidence pool-object reuse is unsupported. Closes #340.

## v5.1.2 — 2026-09-17
- **docs on-page TOC now includes every heading level (H2/H3/H4), not just
  H2.** Several docs have real subsections (docs/24's "Reusing an existing
  vDS", docs/19's 26 H4s) that never appeared. Nested visually under the
  same vertical line with increasing indent, quieter the deeper it goes.
  Scroll-spy and anchor scroll-margin extended to cover H4. Closes #339.

## v5.1.1 — 2026-09-17
- **docs on-page TOC restyled to match the mega-menu mockup: sticky
  right-hand column, not a horizontal chip list.** Left untouched in
  v5.1.0 since it predated that work, but it didn't match the style Paul
  liked in the mockup. Article + TOC now sit in a two-column grid
  (single column when a page has ≤2 sections); added scroll-spy
  (IntersectionObserver) so the active section highlights for real,
  instead of the mockup's static highlight. Hidden at <900px. Closes
  #338.

## v5.1.0 — 2026-09-17
- **Replace the docs sidebar with a top mega-menu nav.** The Reference band
  had grown to 8 items while others had 1-2; explored via an Artifact
  mockup through several rounds, then brought to the live site.
  Planning Flow (ordered dropdown), Reference (3-column mega-panel by
  band), Tools (dropdown), Versions (plain link) — all one hover/click
  away instead of a long persistent scroll. Breadcrumb (Reference → Band
  → Page) added above content. Header actions trimmed to an icon cluster
  (search, theme, version → CHANGELOG, feedback, blog, GitHub). The sticky
  blue footer band is gone — replaced with a quiet one-line colophon,
  which also fixed a real bug: `position: sticky` + flex `margin-auto`
  were fighting, pinning the old footer over content that hadn't scrolled
  into view yet at narrow widths. `Sidebar.astro` is repurposed (not
  deleted) as the <900px hamburger-toggled mobile panel. Existing
  `doc-toc`/`doc-pager` untouched. Built and browser-verified at desktop
  and mobile widths on a branch, not yet merged to main. Closes #337.

## v5.0.4 — 2026-09-16
- **Site footer: fix stale post-rebrand text, drop the templates/Rainpole
  line.** The rebrand commit (51e8774) updated the header product name to
  "VCF 9 Deployment Planning and Operations" but missed the footer
  paragraph, which still said "VCF 9.1 deployment-planning helper
  material" — fixed to match. Also dropped "Generic templates only,
  Rainpole-style placeholders." per Paul's request. Closes #336.

## v5.0.3 — 2026-09-16
- **`docs/24-cluster-creation.md` §1: give the VCFHostPreparation link its
  own bullet.** It was a trailing clause on the network-pool bullet from
  v5.0.2 and easy to miss on a read-through — split out for visibility.
  Closes #335.

## v5.0.2 — 2026-09-16
- **Link VCFHostPreparation wherever a doc instructs commissioning hosts
  as a step.** Repo-wide sweep of every "commission" mention — most were
  incidental (background context, decommission, precondition callbacks),
  not instructional steps. `docs/06`, `docs/22` §2, and `docs/23` §2
  already linked it correctly. `docs/24` §1 and `docs/25` §1 treated
  commissioning as a precondition without pointing at the script — fixed.
  Closes #334.

## v5.0.1 — 2026-09-16
- **Flag vVols as deprecated everywhere it's mentioned as a storage
  option.** TechDocs-verified (KB 401070): deprecated beginning VCF/VVF
  9.0, all vVol certifications for 9.0 discontinued effective immediately,
  full removal planned in a future release — still works in 9.1 today.
  `02-intake.md` H6 carries the full callout; `docs/23`,
  `docs/24`, `docs/25` each flag their primary storage-type mention
  inline, cross-referencing H6 rather than repeating the notice. Closes
  #333.

## v5.0.0 — 2026-09-16
- **New CLAUDE.md convention: SDDC Manager UI is deprecated in VCF 9 —
  never document it as the primary click-path.** Broadcom has deprecated
  SDDC Manager's own web console in VCF 9 (removal planned in a future
  release); workflows moved to VCF Operations and the vSphere Client.
  TechDocs page titles/URLs are inconsistently named (a page slugged
  "...using-the-sddc-manager-ui" often documents a VCF Operations or
  vSphere Client flow instead), so always verify the actual click-path in
  the page body. Carve-outs: the API/backend, and a menu literally named
  "SDDC Manager" *inside* VCF Operations (e.g. the backup-config section in
  `08-backup-target.md`).
- **Swept docs/22, 23, 24, 25 for SDDC-Manager-UI click-paths and fixed
  the two live ones**, TechDocs-verified: network pool creation
  (docs/22 §2) is a vSphere Client task (Global Inventory Lists → Hosts →
  Network Pools → Create Network Pool), and the workload domain "Add
  Domain" wizard (docs/23 §4) actually lives in VCF Operations (Operate →
  Overview → Inventory → VCF Instances → Add workload domain → Create
  new), not SDDC Manager. docs/24 and docs/25 already had this right; their
  cross-references to docs/23 as "genuinely SDDC Manager UI end to end"
  were now wrong and updated. Closes #332.

## v4.9.2 — 2026-09-16
- **`docs/25-cluster-expansion.md`: fix a stale cross-reference calling
  `docs/24-cluster-creation.md` an "SDDC Manager wizard end to end."** No
  longer true after v4.9.1 corrected docs/24 to vSphere Client's Create
  SDDC Cluster flow. docs/25's own vSphere Client click-path was checked
  against TechDocs and is correct as written — only the docs/24 comparison
  needed fixing; docs/23 remains the genuinely SDDC-Manager-UI-end-to-end
  one. Closes #331.

## v4.9.1 — 2026-09-16
- **`docs/24-cluster-creation.md`: correct the manual cluster-creation path
  to the vSphere Client's Create SDDC Cluster wizard, not SDDC Manager's UI.**
  TechDocs-verified: Datacenter → Actions → New Cluster → Create SDDC
  Cluster is the documented primary route (SDDC Manager UI is TechDocs'
  stated *alternative*), matching how docs/25 already treats the vSphere
  Client as primary for host addition. Wizard pages reordered/renamed to
  TechDocs' actual 6 pages, plus the image-remediation consequence TechDocs
  flags. Noted the vSphere Client flow has no "skip failed hosts" toggle or
  standalone validation page — those are API-only, §3 updated to match.
  Closes #330.

## v4.9.0 — 2026-09-16
- **`docs/24-cluster-creation.md` and `docs/25-cluster-expansion.md`: add
  API walkthroughs (`ClusterCreationSpec` / `ClusterExpansionSpec`),
  matching docs/23's depth.** Both operations turned out to have live,
  reference-documented API endpoints neither doc previously covered — docs/24
  said outright there was "no dedicated 9.1 API walkthrough page"; docs/25
  only documented the vSphere Client click-path. New §3 in each: lookups,
  a trimmed and syntax-validated JSON example, field-by-field breakdown.
  docs/24 covers `advancedOptions` (EVC mode / HA), not exposed by the
  wizard at all; docs/25 covers `interRackExpansion` and flags the
  stretched-cluster-only fields (`witnessSpec` etc.) plus two deprecated
  flags. Both cross-reference docs/22/23 for shared substructures instead
  of duplicating them. Acceptance sections renumbered §3→§4 in both.
  Closes #329.

## v4.8.9 — 2026-09-16
- **`docs/23-workload-domain-creation.md` §5: expand the DomainCreationSpec
  API walkthrough to match `docs/22-stretch-execution.md`'s depth.** Was a
  top-level shape with `"..."` placeholders; now has the lookups needed
  first (host IDs, cluster image ID, NSX license key), a full trimmed JSON
  example (2 hosts, one cluster, vSAN) verified against the VCF API
  reference (`DomainCreationSpec`, `VcenterSpec`, `ComputeSpec`,
  `NsxTSpec`, `SsoDomainSpec`, `VdsSpec`, `HostNetworkSpec`,
  `VsanDatastoreSpec`), and a field-by-field breakdown. Cross-references
  docs/22 for the `networkSpec`/`nsxClusterSpec` structure shared between
  both specs rather than duplicating it; ties `ssoDomainSpec` back to the
  `vsphere.local` guidance from #326. Closes #328.

## v4.8.8 — 2026-09-16
- **`docs/23-workload-domain-creation.md`: align the `DomainCreationSpec`
  JSON's `ssoDomainSpec` comment with the SSO domain guidance from v4.8.7.**
  Swept the rest of the doc for similar "choice"/"decide with architect"
  framing — nothing else found — but the JSON snippet still said "new vs
  joined SSO domain" neutrally, inconsistent with the corrected callout
  right above it. Closes #327.

## v4.8.7 — 2026-09-16
- **`docs/23-workload-domain-creation.md` + `docs/02-intake.md` H2:
  correct the SSO domain guidance — always a new/separate domain, always
  named `vsphere.local`.** Previously framed as "a real fork, not a
  formality" to decide with the architect; it isn't a choice to weigh —
  always keep it separate, and always use the default name for KISS (one
  name across every domain, matching TechDocs' own examples). Intake H2's
  example changed from `sfo-w01.local` accordingly. Closes #326.

## v4.8.6 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md` Step 2: recommend a local SSO
  service account, not AD.** Matches how VCF handles every other
  system-managed service account in the fleet — a local account keeps the
  vCenter adapter working independently of the identity provider (AD
  outage/misconfig/broken trust doesn't take it down too). Closes #325.

## v4.8.5 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md`: field-verified role script
  (vCenter 8 and vCenter 9), with `Connect-VIServer -Menu` multi-vCenter
  support.** `-Menu` prompts an interactive picker that can select more than
  one vCenter; passing `-Server $vc` through `Get-VIPrivilege`/`New-VIRole`
  creates the role on all of them in one pass. Role script drops its
  `UNTESTED` marker (now field-verified); the Step 3 permission script
  stays `UNTESTED` and is aligned to the same `$vc`/`$rolename` variables.
  Closes #324.

## v4.8.4 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md`: mark all three PowerCLI
  scripts `# UNTESTED` inline, not just in surrounding prose.** Visible at
  the copy-paste point instead of requiring a read of the caution text
  below the code block. Closes #323.

## v4.8.3 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md`: PowerCLI role script now
  aborts if any privilege ID fails to resolve, instead of warn-and-skip.**
  A role silently created with a reduced privilege set is a trap this repo
  specifically warns against elsewhere (the Docker Subnet CIDR gotcha in
  docs/09, the workbook-formula-referencing-a-missing-cell note in
  CLAUDE.md) — it looks fine and breaks quietly later, with nothing
  pointing back to the role. Closes #322.

## v4.8.2 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md`: tighten the privilege-ID
  caution — cross-checked against vSphere 8.0's Defined Privileges reference
  (all IDs confirmed there), not a 9.0-specific source or a live VCF 9
  vCenter.** Answers Paul's question about whether the script's privilege
  IDs are vCenter-9-based: they're stable API IDs, not something pulled from
  a 9.0-specific TechDocs page (none exists yet). Closes #321.

## v4.8.1 — 2026-09-16
- **`docs/26-vcf-operations-vvf-vcenter.md`: add PowerCLI one-liners for
  every manual step, and add the guide to the site nav (Operations band).**
  `New-VIRole` for the role (warn-and-skip on any privilege ID your vCenter
  build doesn't recognize, rather than a hard fail — TechDocs' privilege
  tables list display names, not raw IDs, so the mapping is best-effort),
  `VMware.vSphere.SsoAdmin`'s `New-SsoPersonUser` for a local service
  account, and `New-VIPermission` against the root folder for the
  permission assignment. Build-verified locally (`npm run build`). Closes
  #320.

## v4.8.0 — 2026-09-16
- **New `docs/26-vcf-operations-vvf-vcenter.md`: standalone build guide for
  connecting VCF Operations to vCenter in VVF/standalone.** No Fleet LCM in
  this topology to auto-register vCenter, so this walks the full manual
  flow: create the vCenter role (base Read Only privileges +
  monitoring/action layers, TechDocs-cited), create the service account,
  assign the permission on the top-level vCenter Server object (not Global
  Permissions) with Propagate to children, then add the vCenter adapter
  instance in VCF Operations (Integrations → Accounts → Add, page by page).
  `docs/05-day2-deployments.md` §B.5 and `docs/09-binary-depot.md` §5.1 now
  cross-link to it instead of carrying the detail inline. Closes #319.

## v4.7.4 — 2026-09-16
- **Moved the VVF/standalone vCenter adapter account note (v4.7.3) out of
  `docs/09-binary-depot.md` into a new `docs/05-day2-deployments.md` §B.5.**
  It's a VCF Operations topic, not a binary-depot one — §5.1 in docs/09 now
  just cross-links to it. No content change beyond the move. Closes #318.

## v4.7.3 — 2026-09-16
- **`docs/09-binary-depot.md` §5.1: note the VVF/standalone vCenter adapter
  needs a dedicated vCenter service account/role, created manually.** No
  Fleet LCM to provision one in this topology. TechDocs-quoted base Read
  Only role (`System.Anonymous`/`System.View`/`System.Read`), the
  top-level-folder + Propagate to children requirement, and the option to
  split monitoring vs. action privileges across two accounts. Closes #317.

## v4.7.2 — 2026-09-16
- **`docs/09-binary-depot.md` §5.3: note the Cloud Proxy OVA Unique
  Registration Key expires 24 hours after generation.** TechDocs-quoted; no
  repair path other than deleting the proxy and deploying a new one, or
  Regenerate Key before a long deploy runs past the window. Closes #316.

## v4.7.1 — 2026-09-16
- **`docs/22-stretch-execution.md`: explain `deployWithoutLicenseKeys` /
  `witnessTrafficSharedWithVsanTraffic` instead of punting on them, and
  surface the management-vs-workload `isDefault` switch before the JSON
  example rather than ~100 lines after it.** `deployWithoutLicenseKeys`
  defers license-key validation (leave `true` unless you want the call to
  hard-fail on a missing key); `witnessTrafficSharedWithVsanTraffic` is the
  vSAN witness traffic separation toggle, and the doc's own step 3 (witness
  routed over ESX Management, not vSAN) already implies `false` is correct
  here. Closes #315.

## v4.7.0 — 2026-09-16
- **New `docs/25-cluster-expansion.md`: cluster expansion runbook.** Adding
  hosts to an existing, non-stretched cluster. Broadcom documents this
  operation through the **vSphere Client** (Actions → Add Hosts → Add
  Unassigned Hosts), not a dedicated SDDC Manager wizard — noted verbatim,
  including the caveat that an SDDC Manager alternative exists but isn't
  click-path documented. Covers pre-checks (matching principal storage type,
  static TEP pool headroom, commissioning), the wizard steps, and what's
  auto-configured per storage type (NFS/vVols auto-mount; VMFS on FC needs
  manual zoning). Cross-linked from `24-cluster-creation.md` and
  `22-stretch-execution.md`. Closes #314.

## v4.6.0 — 2026-09-16
- **New `docs/24-cluster-creation.md`: cluster creation runbook.** Adding a
  cluster to an **existing** workload domain (distinct from creating a
  domain and its first cluster together, `23-workload-domain-creation.md`).
  Broadcom documents this only through the SDDC Manager Add Cluster wizard
  for 9.1 — no dedicated API walkthrough page carried forward from older VCF
  versions, so this runbook follows the wizard end to end (8 pages) rather
  than an annotated API spec. Covers network-pool/host-commissioning prep
  and the 9.1.1+ vDS-reuse conditions (same network pool + data center,
  neither cluster stretched, vDS ceilings). Cross-linked from
  `23-workload-domain-creation.md` and `25-cluster-expansion.md`. Closes
  #313.

## v4.5.0 — 2026-09-16
- **New `docs/23-workload-domain-creation.md`: workload domain creation
  runbook.** Same manual-vs-automated framing as `docs/22-stretch-execution.md`:
  network/host prep (network pool, commissioned hosts matching the principal
  storage type, HOST TEP static pool/DHCP, DNS records), then the creation
  step — the SDDC Manager UI wizard walked page by page (Broadcom's primary
  documented path), plus the `DomainCreationSpec` API alternative for LACP
  networking or a no-cluster domain. Flags the SSO-domain-isolation and
  Supervisor-requires-a-later-Edge-cluster gotchas verbatim from TechDocs.
  Cross-linked from `06-deployment-plan.md` E9. Closes #312.

## v4.4.0 — 2026-09-16
- **Rebrand: "VCF9-DeploymentPlanning" → "VCF 9 Deployment Planning and
  Operations."** The repo has grown past pure planning content
  (`docs/13-shutdown-startup.md`, `docs/16-remove-components.md`,
  `docs/22-stretch-execution.md`, and more operations runbooks landing next),
  so the display name now says so. Branding/title text only — README H1,
  `CLAUDE.md` header, site `<title>`/header product name, and the test-plan
  export tool's credit line. The GitHub repo slug, GitLab mirror, and all
  URLs are unchanged.

## v4.3.3 — 2026-09-16
- **Add an annotated stretch-spec JSON walkthrough to `docs/22-stretch-execution.md`.**
  Step 4 previously described the API call only at a high level. Added the
  two prerequisite lookups (AZ2 host IDs via `GET /v1/hosts`, cluster ID via
  `GET /v1/clusters`), a trimmed full example `clusterStretchSpec` (fields and
  shape verbatim from Broadcom's SDDC Manager API Explorer walkthrough), and
  a field-by-field explanation tying each block back to the doc's existing
  gotchas — the sub-TNP naming/`isDefault` behaviour, the AZ2 TEP subnet
  living in `nsxClusterSpec.ipAddressPoolsSpec`, the name-reference wiring
  between `nsxtHostSwitchConfigs` and the pool/uplink profile, and why a
  vmnic-to-vDS mismatch on new AZ2 hosts fails the join. Two fields
  (`deployWithoutLicenseKeys`, `witnessTrafficSharedWithVsanTraffic`) are
  flagged as present-but-undocumented in TechDocs rather than guessed at.

## v4.3.2 — 2026-09-16
- **Clarify: the AZ2 host-TEP (overlay) IP pool is not a manual step.**
  `docs/22-stretch-execution.md`'s TEP gotcha didn't say where the AZ2 TEP
  subnet actually gets configured, leaving it ambiguous enough that a reader
  could go build a TEP profile/pool in NSX Manager by hand, mirroring the
  network pool step next to it. Verified against Broadcom TechDocs
  (`stretch-a-cluster.html`): the AZ2 TEP IP pool and its transport-node
  sub-profile are declared inline in the stretch API JSON
  (`ipAddressPoolsSpec`) and created **by the stretch call itself** —
  *"SDDC Manager automatically creates this sub-TNP during the stretch
  operation... Do not create the profile manually before submitting the API
  request."* Added an explicit note distinguishing this from the network
  pool (which genuinely is a manual pre-created object). Also swept the full
  TechDocs procedure for other gaps — witness, network pool, and commissioned
  hosts remain the only three manual "must exist beforehand" items; nothing
  else missing.

## v4.3.1 — 2026-09-16
- **Fix: AZ2 network pool creation was missing/mis-ordered in the stretch
  runbook.** `docs/22-stretch-execution.md` buried "build the AZ2 network
  pool" as an afterthought bullet placed *after* host commissioning, with no
  description of what the pool contains. Verified against Broadcom TechDocs
  (`stretch-a-cluster.html`), which lists "Create a network pool for
  availability zone 2" and "Commission ... hosts for availability zone 2" as
  two separate, ordered prerequisites — pool first. Restructured step 2
  accordingly, and separated the network pool (vMotion/vSAN) from the
  unrelated host-TEP gotcha it had been bundled under. Also added the missing
  4th stretch-blocking precondition (vSphere Supervisor enabled). Same fixes
  applied to `docs/06-deployment-plan.md` E7/E9 (stories 7.2/7.4, 9.2/9.5)
  and their generator, `web/src/lib/deployment-plan.ts`, to keep all three in
  sync.

## v4.3.0 — 2026-09-16
- **New `docs/22-stretch-execution.md`: stretch execution runbook.** A
  standalone, linear guide separating manual steps (commission AZ2 hosts,
  build the AZ2 network pool incl. the per-AZ host-TEP subnet gotcha, deploy
  + route the witness) from what the single stretch `PATCH` API call does for
  you (fault domains, host balancing, storage-policy flip, edge multi-AZ
  wiring), plus the hard-fail preconditions and how to read the
  `/validations` response. Covers both the management domain and a workload
  domain. Cross-linked from `03-multi-az-prep.md` and `06-deployment-plan.md`
  E7/E9. Closes #311.

## v4.2.11 — 2026-09-15
- **`CLAUDE.md` / `tools/Get-VCFCredentials.ps1`: generalize where
  per-engagement customer data belongs.** A hard-coded local folder
  reference is now generic "separate per-engagement storage" language – a
  public repo shouldn't spell out local filesystem layout.
  `Get-VCFCredentials.ps1` bumped to v1.2.1.

## v4.2.10 — 2026-09-15
- **`CLAUDE.md`: simplify the no-customer-data-with-Claude wording.**
  Dropped the internal memory-persistence detail from v4.2.9's addition –
  this file is public, and explaining Claude's memory mechanics there
  reads oddly to an outside reader. Now a plain, unqualified statement:
  customer data is never used with Claude on this repo, period.

## v4.2.9 — 2026-09-15
- **`CLAUDE.md`: explicit no-customer-data-with-Claude rule.** Added a
  paragraph under "Customer data hygiene" stating plainly that real
  customer names, IPs, hostnames, credentials, or other identifying data
  are never entered into a Claude session or included in a shared
  screenshot while working on this repo, and nothing customer-specific is
  ever persisted in Claude's memory for it.

## v4.2.8 — 2026-09-15
- **docs/05: document the normal Cloud Proxy going-online delay (~15 min)**
  (#310). Field finding: a Cloud Proxy showed connected/"going online" in
  VCF Operations for a while before settling — turned out to be normal
  registration time, not the Docker Subnet overlap gotcha (docs/09 §5.3) it
  first looked like. One-line note added to the Cloud Proxy row: expect up
  to ~15 minutes before chasing that as a fault.

## v4.2.7 — 2026-09-15
- **docs/05: promote §B.4 to `##` so it appears in the site's "On this page"
  list** (#309). The new root-password-complexity section from v4.2.6 was
  written as `###` — same pattern as #298/#302/#307. B.0–B.3 stay as `###`
  (unchanged siblings). Verified with `npm run build`.

## v4.2.6 — 2026-09-15
- **docs/05: document root password complexity for VCF Ops-family
  appliances** (#308). Field finding: hit a complexity error after
  deploying the Cloud Proxy OVA, which pointed at Broadcom KB 325005 ("Reset
  root password for VCF Ops nodes and Cloud Proxies"). New §B.4 — the
  complexity rule (min 8 chars, 1 upper, 1 lower, 1 number, 1 special char
  from `!@#$%^&*+=`), screenshot-verified against the KB directly since its
  main content is actually the lockout-recovery procedure, with the
  complexity rule tucked into an easy-to-miss "Additional Information"
  section. Applies to both VCF Operations nodes and Cloud Proxy appliances.
  Cross-linked from both table rows.

## v4.2.5 — 2026-09-15
- **docs/09: promote §5.1–§5.3 to `##` so they appear in the site's "On this
  page" list** (#307). The new proxy-configuration subsections from v4.2.4
  were written as `###`, so the H2-only TOC filter
  (`web/src/pages/docs/[...slug].astro`) skipped them — same pattern as
  #298 and #302. Anchor IDs unchanged, so the cross-doc links from docs/07
  and docs/05 still resolve. Verified locally with `npm run build`.

## v4.2.4 — 2026-09-15
- **docs: move proxy-configuration content from docs/07 to docs/09 §5**
  (#306). docs/07-firewall-ports.md's §A.1 callout and §E.1 had grown into
  full proxy-configuration procedure (VCF Operations Test Connection
  behavior, Cloud Proxy Custom CA field, Docker Subnet CIDR field, VVF
  standalone proxy UI steps) — out of scope for a page about "what port to
  open." That material now lives with the rest of the proxy-configuration
  content in docs/09-binary-depot.md §5, as new §5.1 (VVF/standalone
  proxying), §5.2 (SSL-inspecting proxy behavior), §5.3 (Cloud Proxy OVA
  fields). docs/07 keeps short pointers to those subsections; docs/05's
  Cloud Proxy row repointed accordingly. Verified locally with `npm run
  build` — all cross-doc anchors resolve.

## v4.2.3 — 2026-09-15
- **docs/07 + docs/05: document the Cloud Proxy OVA's Docker Subnet CIDR and
  Friendly Name fields** (#305). Field finding on 9.1.1: the deploy wizard
  asks for a Docker Subnet CIDR with no suggested value. §A.1 gains the
  field note — TechDocs' `/27`-or-larger requirement and default-auto-assign
  behavior, KB 392302's overlap symptom (traffic silently routed *inside*
  the Cloud Proxy instead of out, with no fix after the fact short of
  recreating the Docker networks), and a concrete recommendation (a `/24`
  from a block that's certain not to be routed anywhere in the estate).
  docs/05's Cloud Proxy row gains a one-line note on Friendly Name (a
  display label TechDocs doesn't document by name) and a pointer to the
  Docker Subnet note.

## v4.2.2 — 2026-09-15
- **docs/07: field note — Test Connection blocks an SSL-terminating proxy,
  but Save doesn't gate on it** (#303). §A.1's SSL-inspection callout gains
  the exact Test Connection error text (*"SSL-terminating proxy detected.
  VCF Operations requires a pass-through (non-SSL-terminating) proxy."*) and
  a field-verified note that saving the proxy config **without** passing
  Test Connection first still persists it, and licensing activation
  succeeded through the same SSL-terminating proxy anyway. Framed as an
  unsupported workaround-of-last-resort, not a recommendation — the
  no-inspection bypass rule is still the correct fix.
- **docs/04: document core counting for VCF/VVF licensing** (#304). New
  "Licensing: counting cores" section — physical CPU cores only
  (hyperthreading/logical cores excluded), with a 16-core-per-CPU minimum
  applied per socket (Broadcom KB 313548, verbatim example: 2 CPUs × 8 cores
  licenses as 2 × 16 = 32 cores). Distinguished explicitly from the sizing
  tool's "per-host cores" capacity input, which is a different question.

## v4.2.1 — 2026-09-15
- **docs/07: promote §E.1 to `##` so it appears in the site's "On this page"
  list** (#302). The new VVF/standalone-VCF-Operations proxy section from
  v4.2.0 was written as `###`, so the site's H2-only TOC filter
  (`web/src/pages/docs/[...slug].astro`) skipped it — same pattern as the
  docs/10 break-glass section fix in v4.1.8 (#298). Verified locally with
  `npm run build`.

## v4.2.0 — 2026-09-15
- **docs/07: document the SSL-inspection bypass need and the VVF (no-VSP)
  licensing proxy path** (#301). §A.1 gains a callout: VCF Operations' own
  proxy setting doesn't support SSL-inspecting proxies at all (TechDocs,
  verbatim: *"SSL termination proxy is not supported in VCF Operations"*) —
  the fix is a no-inspection bypass for `eapi.broadcom.com`/`vcf.broadcom.com`
  on the proxy side, not a client-side trust setting; Cloud Proxy is the one
  appliance where a Custom CA field exists, but that only covers Cloud
  Proxy's own path. New §E.1 documents the proxy path for a VVF deployment
  with VCF Operations deployed standalone (no VCF Management Services runtime
  / `VSP` to PATCH via Fleet LCM): Administration → Global Settings → Network
  Settings → HTTP Proxy on VCF Operations itself, and reconfirms the License
  Server needs no proxy at all (KB 441747: redeploy without one).

## v4.1.9 — 2026-09-15
- **docs/07: add vCenter <-> ESXi host management, VCF Operations, and License
  Server port detail** (#300). Section B gained the vCenter <-> ESXi host
  management row (443 vpxa, 902 heartbeat/NFC) that was missing entirely.
  Section E's collapsed "Collected endpoints / Cloud Proxy -> VCF Operations"
  row is replaced with the actual endpoint VM -> Cloud Proxy -> cluster/ESXi
  flows, and License Server flows (vCenter -> License Server 443 license sync;
  License Server -> VCF Operations 443 status updates) are added — neither was
  documented anywhere in the repo before. Verified against the Broadcom Ports
  and Protocols portal (VCF release 9.1, `VCF Operations` + `VCF Management
  Services` products, 118 rows total).

## v4.1.8 — 2026-09-10
- **docs/14: field note — "An unlicensed controller half-builds its objects"**
  (#299). An unlicensed / eval-expired Avi accepts config (VS green, pool up) but
  does not program the data path — SE placement blocked, listeners left
  unconfigured — so a "healthy" VIP still times out. Field signatures (depot /
  image-proxy VIP `i/o timeout` on :80, Supervisor Services stuck
  `ReconcileFailed` with `vendir` 502, VCFA "Services are not available for this
  namespace"), how to verify it is licensing (LICENSE USAGE not Connectivity,
  `license` events, `show licensestatus`, AKO logs), and recovery (assign licence
  → restart AKO → retry Supervisor Services → sweep other VSes).
  - **docs/05 §B.3** licensing-chain bullet: finish it before deploying VCFA /
    activating an Avi-backed Supervisor; pointer to the docs/14 note.
  - **docs/10 §4.1**: "deployed is not the same as licensed" callout before
    Supervisor activation; **§8** new failure signature for the image-proxy 502 /
    stuck Supervisor Service, pointing at docs/14 and docs/20.
- **docs/10: promote the break-glass control-plane access section to `##`** so it
  appears in the site's "On this page" list (H2-only). Renamed to *Break-glass
  access to the Supervisor control plane*, pulled out of §8 as its own unnumbered
  section (same pattern as *Container image registry connectivity*), Contents row
  added, docs/19 cross-link anchor updated.

## v4.1.6 — 2026-09-10
- **docs/10 §8: document break-glass root / admin-`kubectl` access to the
  Supervisor control plane** (#298). New subsection — decrypt the rotating
  control-plane `root` password on vCenter (`/usr/lib/vmware-wcp/decryptK8Pw.py`),
  SSH from the VCSA to a CP VM, use the pre-loaded `/etc/kubernetes/admin.conf`
  context. Framed as a support-diagnostic path (broader than the `vcf context
  create` SSO login), with the auto-rotation / management-network-only / does-not-
  persist caveats. Fills the gap left by the existing "SSH the control plane and
  run journalctl..." bullet, which never said how to get on it.
- **docs/19**: the "confirming a Supervisor-path drop" troubleshooting note gains
  a third check — get a cluster-admin `kubectl` on the Supervisor (docs/10 §8)
  and confirm `get svc,supervisorservices` is healthy there, to split "Supervisor
  is down" from "path to the Supervisor is blocked".
- **docs/19: add TCP 443 (WCP auth) to the VCFA -> Supervisor firewall path**
  (#297). Field finding: after the TGW gateway-firewall hardening, VCF Automation
  9.1 hit *"Services are not available for this namespace"* — [Broadcom KB
  449287](https://knowledge.broadcom.com/external/article/449287/error-services-are-not-available-for-thi.html).
  The design page's rule opens only **6443** (kube API); VCFA also needs **443**
  (WCP login / token exchange), and `default-deny` was dropping it.
  - `allow-vcfa-supervisor` now carries **HTTPS (443) + `svc-vsphere-supervisor`
    (6443)**; `allow-api-server` (Any-sourced) stays 6443-only. Updated the
    `grp-vsphere-supervisor` / `svc-vsphere-supervisor` descriptions, the
    Validate list, the "full sequence" step 4, and the port field-caveat.
  - New field-caveat note: on the runtime/pod deployment model, confirm a
    Supervisor-path drop by reading the TGW GFW log (source IP = the runtime's
    egress/SNAT address, what `grp-vcfa` must contain) or testing from the
    automation pod's netns (`kubectl exec` / `debug --target`), not from an SSH
    session on the runtime node. KB 449287 added to References.
- **docs: group the reference build guides into bands** (#296). The flat
  "Reference" bucket (docs/07-21 + workbook mapping, 16 items in filename order)
  is split into **Foundation** (07, 08, 09, 11, 12) / **Load balancer &
  licensing** (15, 14) / **Supervisor & VKS** (10, 20) / **VCF Automation**
  (17, 19) / **Security services** (18) / **Operations** (13, 16, 21) /
  **Reference data** (workbook mapping).
  - `web/src/nav.ts` — new `band` field + `REFERENCE_BANDS`, `navFlowItems()`,
    `navReferenceBands()`; array reordered into band order (also the prev/next
    pager order). Sidebar and home page render the bands with subheadings; the
    per-page eyebrow now shows the band.
  - **No files renamed** — `docs/NN-` numbers stay as stable identifiers; only
    the presentation/grouping changed. README "Reference — per-component build
    guides" resectioned to match.
- **tools: `Get-VCFDeploymentArtifacts.ps1` v1.1.0** (#295, Phase 3).
  - **Supervisor** group — `GET /api/vcenter/namespace-management/clusters/{id}`
    per Supervisor (with a note that the vSphere Client *Export Configuration*
    is the officially re-importable form); **vCenterProfiles** group —
    `GET /api/esx/settings/clusters/{id}/configuration` per cluster. New
    `-vCenter` / `-vCenterCredential`; vSphere `POST /api/session` auth, session
    released after.
  - **`-Tokenize`** — after sanitising, a three-pass replace of every FQDN /
    IPv4 / CIDR across the output with `{{FQDN_n}}` / `{{IP_n}}` / `{{CIDR_n}}`
    (public + `*.cluster.local` names left alone; loopback / link-local /
    multicast skipped; CIDR before IP so `/nn` stays attached; unused tokens
    pruned), plus a `token-map.json` (placeholder → real value — flagged as
    real environment data). `00-manifest.json` gains `tokenised` + the vCenter
    endpoint.
  - **docs/21 §2.0 recast as tables** (site convention) — a `Script | What it
    does` row plus a `Group | Captures | Needs` table so `-Include` values and
    their required endpoints are visible at a glance; §3.2 notes what
    `-Tokenize` does vs what to finish by hand. README / `CLAUDE.md` rows
    updated.

## v4.1.2 — 2026-09-10
- **tools: `Get-VCFDeploymentArtifacts.ps1` v1.0.0** (#295, Phase 2) — read-only
  capture of re-submittable spec JSON from a built VCF 9.1 instance.
  - Captures **BringUp** (`GET /v1/sddcs/{id}`), **Domains** / **Clusters**
    (`GET /v1/{kind}/{id}`, pruned of `status`/`tasks`/`capacity`), **Fleet**
    (`GET /fleet-lcm/v1/components` → **every `VSP`** → `/{id}` + `/{id}/config`),
    and **NSX** (a curated set of `GET /policy/api/v1/infra/...` scopes).
  - **Sanitises on write** — keys matching `password|secret|privateKey|token|…`
    → `"__REDACTED__"`, 5×5 licence keys masked, NSX realised-state / `_revision`
    fields stripped so a `PATCH` back is accepted. `-Raw` keeps the untouched
    responses under `.raw/`.
  - `-Include` / `-Exclude` per group, `-WhatIf` lists the endpoints, one
    `00-manifest.json` per run. WinPS 5.1 + PS7; the `Get-VCFProxyConfig.ps1`
    auth-chain / cert-shim pattern.
  - Auto-published to the site (`…/scripts/Get-VCFDeploymentArtifacts.ps1`);
    README + `CLAUDE.md` tool tables and `docs/21` §2 updated.

## v4.1.1 — 2026-09-10
- **docs/21: rewrite the data-hygiene section as generic reader guidance.** It
  referenced `CLAUDE.md` (a repo-internal file) and a hard-coded personal
  OneDrive path — consultant-for-customer framing that does not belong on the
  public site (#89). Now *"Handle the output as sensitive data"*: the raw
  capture and any filled template are the same sensitivity class as a completed
  planning workbook — store them in a secure / private location, circulate only
  fully sanitised **and** tokenised artifacts, gitignore the output directory,
  re-check working copies before sharing.

## v4.1.0 — 2026-09-10
- **docs: new `docs/21-config-artifacts.md` — capture reusable config artifacts
  from a built environment** (#295, Phase 1). The reverse of the workbook flow:
  pull re-submittable spec JSON out of a running VCF 9.1 instance, sanitise,
  parameterise and validate it into a template library.
  - **Reusability map** — round-trippable (bring-up spec, Fleet LCM component
    specs *for every `VSP`*, Supervisor UI Export Configuration, the NSX
    `GET/PATCH /policy/api/v1/infra` hierarchy, VKS cluster + `TkgServiceConfiguration`)
    vs reconstructed (workload domains / clusters via `GET` + the `POST` schema;
    vCenter config profiles — partial) vs read-only context.
  - **Capture** — the token → `GET` → `jq`-prune → save pattern, with concrete
    `curl`/`jq` per component (incl. the "loop every `VSP`" and NSX
    realized-state stripping).
  - **Sanitise + parameterise** — redact rules (`*password*` / `*secret*` /
    license keys / cert PEM / NSX `_revision` etc.), optional tokenising with a
    `token-map.json`, baseline + overlay + `jq -S` diff.
  - **Validate before reuse** — `POST …/validations` per layer + the
    fake-host-UUID trick (`"host not found"` = schema passed).
  - **Data hygiene** — `.raw/` + filled templates are customer data → OneDrive,
    not the repo; `artifacts/` and `.raw/` added to `.gitignore`.
  - `web/src/nav.ts`, README and `CLAUDE.md` file-layout rows added. Phase 2 —
    `tools/Get-VCFDeploymentArtifacts.ps1` — tracked in #295.

## v4.0.9 — 2026-09-09
- **docs/09 + docs/20: the services-runtime proxy must be set on *every* `VSP`
  component — VCF Automation's runtime is its own.**
  - `docs/09` §5: "find the runtime" → "find the runtime**s** — plural". There
    is one `VSP` per VCF services runtime, and once VCF Automation is deployed
    its `vspClusterSpec` cluster (the `/29`–`/27` node block) is a **separate
    `VSP`** with its own `/config`; it does **not** inherit the primary
    runtime's proxy. `PATCH` each; verify each. New callout quoting Broadcom's
    *"perform this procedure on **each** VCF services runtime instance"*.
  - The whole-node-block `peer-proxy-precheck` gotcha now spelled out as
    **per-runtime**: the netcat fires from the primary runtime's nodes **and
    again from VCF Automation's own runtime nodes** — open the proxy port from
    **both** blocks. `Set-VCFProxyConfig.ps1` note: one `-VspComponentId` per
    run; `Get-VCFProxyConfig.ps1` already reads every `VSP`.
  - `docs/20` "VCF Automation reaches the OCI registry too": VCFA runs on its
    **own** services runtime; the proxy is set per `VSP`, and its node block
    must be opened to the proxy separately. New "count the proxies" upshot — a
    proxied site has **≥ 4** independent proxy settings (Supervisor,
    `TkgServiceConfiguration`, primary-runtime `VSP`, VCFA-runtime `VSP`).
- *(`4.0.9` is the last patch on the `4.0` line — the next CHANGELOG bump rolls
  to `4.1.0`.)*

## v4.0.8 — 2026-09-09
- **docs/20: expand every step to full detail** (720 lines, was ~420). Each step
  in all three paths now has the exact command / click path, a filled example
  with Rainpole-style placeholders, an **Expect:** line, and a
  symptom → meaning → fix table where it helps.
  - **§2 Direct** — a 3-step mini-walkthrough (open the firewall by FQDN;
    verify *from a workload subnet* with a `curl -sI … → 401`; a table
    distinguishing `401` / timeout / DNS-fail / a stray `407` or proxy banner).
  - **§3 Proxy** — Step 1 now a table (URL encoding, an interception test
    `curl -x … -vI …`, `base64 -w0` the CA); Step 2 a full no-proxy table with
    example CIDRs and *why* each entry; Step 3 the vSphere Client click path
    **and** a complete `PATCH …/namespace-management/clusters/<id>` body **and**
    the DCLI form; Step 4 a filled `TkgServiceConfiguration` YAML with commented
    CIDRs + a `jsonpath` confirm; Step 5 a concrete `kubectl annotate` reconcile;
    Step 6 a 5-check ordered validation.
  - **§4 Air-gapped** — `git clone` the helper repo, the `imgpkg` install
    one-liner, the full VCF CLI + plugin install, `yq` to pull the
    `imgpkgBundle.image` ref out of the `*-legacy-*.yml`, concrete
    `oci_image_depot_migrator.py download/upload/copy`, `_catalog` spot-check,
    the `toggle_…` enable/disable with expected JSON, the full
    `manage-depot-image-proxy.sh add` arg list + a `depot-image-proxy` reachability
    test, the Harbor bundle-image YAML rewrite, and a 4-step deploy/validate that
    greps every pod image for `projects.packages.broadcom.com`.

## v4.0.7 — 2026-09-09
- **docs: new `docs/20-supervisor-image-registry.md` — proxy + air-gapped
  walkthroughs for the Supervisor/VKS container image registry** (split out of
  `docs/10` §"Container image registry connectivity" so `docs/10` doesn't
  balloon).
  - **B — Proxy walkthrough** (numbered steps 1–6): gather details → build the
    no-proxy list → set the **Supervisor** proxy (vSphere Client / API / DCLI;
    `VC_INHERITED` / `CLUSTER_CONFIGURED` / `NONE`; changeable post-enablement,
    no redeploy) → set the VKS **`TkgServiceConfiguration`** `proxy` block
    (`httpProxy` / `httpsProxy` / `noProxy[]`, `trust`, with a YAML sample) →
    roll it to existing clusters → validate. The **no-proxy list** is its own
    step (Pod/Service/Namespace CIDRs, `.svc` / `.svc.cluster.local` /
    `cluster.local`, Supervisor / vCenter / NSX, the depot image proxy).
    **[documented]**
  - **C — Air-gapped walkthrough**: the 9.1 model — relocate Supervisor
    Services + VKS Standard Packages into the **OCI registry inside the VCF
    Software Depot** (no external registry needed for system images). Bastion +
    admin hosts, `oci_image_depot_migrator.py download/upload/copy`,
    `toggle_software_depot_oci_image_upload.sh`, `manage-depot-image-proxy.sh` →
    `depot-image-proxy.kube-system.svc.cluster.local`, Harbor Supervisor Service
    / Bootstrap Registry Appliance only for **user** images, deploy + validate.
    **[field-reported]** — sourced from the community `vmware/vsphere-supervisor`
    `airgapped/` guides, not a single TechDocs page.
  - **VCF Automation reaches the OCI registry too — a different path**: VCFA
    runs on the VCF services runtime, so its image path follows the
    *services-runtime* proxy / depot (Fleet Management → *Configure a Proxy
    Server for VCF Management Services Components and VCF Automation*, KB 447542;
    the same `G5` family as `09-binary-depot.md` §5) — **not** the Supervisor
    proxy. Also: when VCFA is deployed it *provides* the Supervisor Management
    Proxy (`depot-image-proxy`) that the air-gapped Supervisor path otherwise
    sets up by hand.
  - `docs/10` registry section slimmed to the framing + a chooser table + a
    pointer to `docs/20`; §2 pre-flight line updated; `web/src/nav.ts`, README
    and `CLAUDE.md` file-layout tables gain the `docs/20` row.

## v4.0.6 — 2026-09-09
- **docs/10: promote §5.6 to its own H2** — *Container image registry
  connectivity*. As an `### 5.6` subsection it never showed in the site's "On
  this page" sidebar (which lists H2 only); now a top-level `##` section (still
  right after §5), so it appears there and in the Contents table (as a `—` row).
  Anchor changed to `#container-image-registry-connectivity`; the three
  cross-references updated.

## v4.0.5 — 2026-09-09
- **docs/10: list §5.6 (container image registry connectivity) in the Contents
  table** — its own `5.6` row instead of only a clause on the §5 row.

## v4.0.4 — 2026-09-09
- **docs/10: new §5.6 — *Container image registry connectivity — the three
  options*.** The Supervisor and every VKS node pull **runtime container
  images** (Antrea, CoreDNS, cluster-agent extensions, add-ons, `pause`) from
  Broadcom's OCI registry `projects.packages.broadcom.com` — a separate supply
  chain from the content libraries / Software Depot, reached from the *workload
  / node* networks and **not** covered by the fleet `G5` proxy. Documents the
  three choices with a how-to and a chooser table: **A** direct egress (verify
  `curl -I …/v2/` → 401 from a node subnet), **B** proxy (set per Supervisor and
  per VKS cluster in the containerd / TKG proxy config, with the no-proxy list),
  **C** air-gapped local registry (Harbor — full mirror, or proxy-cache middle
  ground). §5 intro reframed as "two supply chains"; §2 pre-flight gains a
  registry-reachability line; the §5 Contents row updated. Also fixed two
  pre-existing broken in-page anchors in this file.

## v4.0.3 — 2026-09-09
- **research: new `research/` folder for scratch notes not published on the
  site.** First note — `research/ipv6-vpc-vcfa-external-access.md`: as of VCF
  9.1 the VPC model + VCF Automation have **no supported/documented path for
  IPv6 external access to applications** (Supervisor/VKS is explicitly
  IPv4-only, the VCFA deploy schema is IPv4-only, and NSX VPC constructs have no
  documented IPv6 support); workaround is a dual-stack front-end outside the
  VPC/Supervisor scope. README file-layout table gains a `research/` row.

## v4.0.2 — 2026-09-09
- **docs/14: rewrite the HTTP/2 gotcha as a buildable procedure** (#292). Was a
  single prose paragraph; now a numbered walkthrough — *why* HTTP/2 is required
  (VKS cluster-management gRPC), *why* it can't just be turned on (Avi 32.1.1
  rewrites `HEAD` response `Content-Length` to `0` → `ErrImagePull`), and the
  build: client-side HTTP/2 on the VS, a second pool that talks HTTP/1.1 to the
  backend, an HTTP Request Policy content-switching only `HEAD` to it, attach,
  validate (`curl -sI` gets a real `Content-Length`; the `auto-attach` pull
  succeeds). Retitled *HTTP/2 for VKS — enable it, then work around the Avi
  32.1.1 HEAD bug*; credited Fojta; version-scoped to 32.1.1.

## v4.0.1 — 2026-09-09
- **docs/19: add a *Setting it up* how-to to the Split DNS section, + Fojta's
  failure-mode note.** The section described the concept but not the procedure.
  Now: the external IP block splits into an **internal range** (node IPs,
  service-runtime, Avi SE ingress / VS pool) and an **external/public range**
  (the FQDN / VIP only, design example `172.16.49.0/24` vs `10.200.0.0/24`); the
  **VCFA deploy JSON is unchanged**; the node pool + ingress IPs come from the
  internal range and the Avi VS VIP from the external range; and the two DNS
  views spelled out as A-record recipes (internal → node pool + service-runtime
  FQDN; external → the VS VIP, no service-runtime). Plus the *Result* end state.
  Added a **[field caveat]** from Tom Fojta's *Load Balancing VCF Automation
  with Avi*: a VCFA install's FQDN can't be changed post-install, and without
  the split-DNS entry the external VIP *"will start redirecting subsequent calls
  to the internal VIP"* — so it is closer to required than optional. Fojta's
  post added to *References* (also flags an HTTP/2 / VKS-gRPC requirement with an
  Avi 32.1.1 HEAD-request workaround — a `docs/14` follow-up).

## v4.0.0 — 2026-09-09
- **docs/19: cross-link the in-repo prerequisites.** The top note only pointed at
  `docs/14`; it is now a **Prerequisites** list that links a guide for each
  dependency in build order — `docs/14` (Avi + the VCFA VS), `docs/05` (deploy
  VCF Automation), `docs/10` + `docs/17` (the Supervisor VCFA runs on, the Edge
  cluster / Tier-0, the region), `docs/15` (vDefend + Avi licensing via License
  Hub), `docs/18` (vDefend SSP for Security Intelligence / NDR). Layer 2's
  *Licensing gates* and layer 4's WAF licensing note now link `docs/15` for the
  licence itself (they previously linked only `docs/14`'s *attach* step); the
  References list adds `docs/10` and `docs/17`.
- *(Version rolls from `3.9.9` to `4.0.0` — `.9` was the last value on both the
  patch and minor components; see the CHANGELOG rule in `CLAUDE.md`.)*

## v3.9.9 — 2026-09-09
- **docs/19: full coherence pass against the Broadcom *Securing VCF Automation*
  design page** (#288).
  - **Naming (P3).** Adopted the design page's NSX naming scheme page-wide —
    groups `grp-*`, custom services `svc-*`, firewall policies `policy-*`,
    rules `allow-*` — replacing the previous two-styles split (unprefixed in
    layer 1, `grp-`/`plcy-`/`svc-` in layer 5). Predefined NSX services keep
    their names; each rule table now carries a *Design name* column mapping to
    the design page's rules table. Supersedes the #285 "keep both styles"
    decision.
  - **Content gaps (P1).** New **Split DNS and split networking** section
    (internal DNS → node IPs, external DNS → VIP; two external-block ranges;
    service-runtime FQDN internal-only) with the design's **10-IP / ≥/27 / ≥/28**
    addressing. Added the **`allow-api-server`** rule (`Any → grp-vsphere-supervisor
    : 6443`) from the design's TGW table. Added **"activate the DFW first"**
    (`NSX Manager > Security > Distributed Firewall > Settings`) to layer 2.
    Added the **Active/Standby TGW / Active/Active Tier-0** connection note to
    layer 1, folding in the active-active-across-two-VRFs → `ERR_CONNECTION_RESET`
    field finding. New **Validate the whole tenant path** end-to-end section.
    New **References** section (design page + Lateral Security + Exclusion List +
    Efficient Rules).
  - **Alignment (P2).** WAF `SecRule` corrected to the design's literal
    (`id:5000020`, `t:lowercase`). New **VM web console ports (443 vs 902)**
    note (design table says HTTPS, naming section says `svc-vc-webconsole` TCP
    902 — it is both: 443 to vCenter + 902 to the host). Linked the *Lateral
    Security for vDefend* TechDocs page where layers 2 and 5 defer to it. Noted
    the design's **`vsvip` CLI** (`… _AVISEPARATOR_ … _PUBLIC`, pool default
    port 443, `System-HTTP`) alongside `docs/14`'s UI method.
  - The design's `vsvip` CLI form is noted as the hand-built-NSX-VPC path only;
    `docs/14`'s Advanced-UI-wizard method is the one for a VCF-Operations-managed
    Avi and needs nothing added. Verbatim values (regex, ports, rule IDs) still
    want a human check against the live design page.
  - *(Next CHANGELOG bump rolls to 4.0.0 — `3.9.9` is the last `.9`.)*

## v3.9.8 — 2026-09-09
- **docs: bring the remaining build guides to the same walkthrough format**
  (follow-on from #280). Added a `## The full sequence, start to finish` lead-in
  list — numbered, each step linking the section on the same page — to the six
  guides that were step-ordered but lacked a consolidated sequence:
  `11-esx-coredump`, `12-sso-configuration`, `13-shutdown-startup`,
  `17-vcfa-tenant-config`, `18-vdefend-ssp`, and `19-securing-vcf-automation`
  (the five hardening layers, outer to inner, with the licensing and
  stage-before-enforce notes up front). Placed after the intro / Contents, no
  section renumbering. Every guide except `07-firewall-ports` (a lookup matrix)
  now carries a walkthrough. All added anchors verified against the built HTML.

## v3.9.7 — 2026-09-08
- **docs/19: fix the Edge-log read command** (#286, field-reported). SSHing to
  an NSX Edge as `admin` is the NSX CLI, not a shell — the *Reading the
  gateway-firewall log* subsection now uses `get log-file syslog | find firewall`
  (and `... follow | find <tag>` for a live tail) instead of `grep
  /var/log/syslog`, with a note that a root shell is support-gated and usually
  disabled on a VCF-managed NSX.

## v3.9.6 — 2026-09-08
- **docs/19: how to read the gateway-firewall log.** New *Reading the
  gateway-firewall log* subsection shared by both walkthroughs — tag the staged
  rules, where the log lives (Edge transport nodes / VCF Operations for Logs),
  the `grep -i firewall /var/log/syslog` on an Edge, and using the logged
  5-tuple on the `Default-Deny` / `default` rule to build the missing allow
  rules before switching to Deny/Drop.
- **docs/19: reconcile firewall object names across the page** (follow-up to
  #285). The page keeps its two local naming styles (unprefixed in the TGW
  walkthrough, `grp-`/`plcy-`/`svc-` in the Avi management-plane walkthrough),
  but the cross-section clashes are fixed:
  - `grp-Mgmt-Admin` and `Mgmt-Admin` were the **same object** (operator /
    jump-host source networks) — collapsed to one `Mgmt-Admin` group,
    cross-referenced so it is built once and used by both firewalls.
  - `grp-Avi-SE` → **`grp-Avi-SE-Mgmt`** (the SE *management* interfaces) so it
    no longer looks like the TGW section's `Avi-SE` (SE *data / VIP*
    interfaces).
  - `grp-VCFA` → **`grp-VCFA-Backend`** (the internal LB VIP + nodes the SEs
    proxy to) so it is distinct from the TGW section's `VCFA` (node IPs).

## v3.9.5 — 2026-09-08
- **docs/19: simplify the TGW group table** (#285). The three-column
  *Group | Members | Role in step 3* table from #283 was too dense — reverted to
  a two-column *Group | Members* table, with the source/destination usage moved
  to a short "How step 3 uses them" block (sources vs destinations) and the two
  clarifying points (three VCFA addresses; `Avi-SE` ≠ `grp-Avi-SE`) kept as
  notes below.

## v3.9.4 — 2026-09-08
- **docs/19: optional `Policy-Mgmt-Access` in the TGW gateway firewall
  walkthrough** (#284, mirrors #282). Adds a `Mgmt-Admin` source group and an
  **optional** policy with a `mgmt-ssh` rule (`Mgmt-Admin → VCFA, Avi-SE` on
  SSH/TCP 22), placed above `Default-Deny`, so operators keep SSH to the DMZ-VPC
  VCFA nodes and Service Engines across the TGW once default-deny is enforced.
  Flagged as **not prescribed by the Broadcom design page** (which assumes
  bastion-in-segment or out-of-scope admin access); note that provider-portal
  web/UI access is separate — already carried by `allow-web` and restricted at
  L7 by the Avi HTTP policy. Stage / validate steps updated.

## v3.9.3 — 2026-09-08
- **docs/19: clarify the TGW gateway firewall group table** (#283). Step 2 of
  the *Segregating tenant traffic at the Transit Gateway* walkthrough gains a
  *Role in step 3* column (source/destination use per group) and expanded member
  descriptions. Explains that `VCFA`, `VCFA-Management-IPs` and `VCFA-VIP` are
  one system / three addresses (app interface outbound, management NIC outbound
  to ESXi, published VIP inbound) — equal on a single-homed deploy but kept
  separate so each rule stays pinned to one interface and direction — and calls
  out that `Avi-SE` here (SE data/VIP interfaces) is **not** `grp-Avi-SE` from
  the Avi management-plane section (SE management interfaces, different
  firewall).

## v3.9.2 — 2026-09-08
- **docs/19: optional `allow-mgmt-ssh` rule in the `plcy-Avi-UX` walkthrough**
  (#282). Adds a `grp-Mgmt-Admin` source group and an **optional** rule allowing
  SSH (TCP 22) from the management / jump-host networks to
  `grp-Avi-Controllers`, `grp-Avi-SE` and `grp-VCFA`, so operators keep direct
  access once the `default` rule enforces default-deny. Flagged as **not
  prescribed by the Broadcom design page** (which covers SE↔Controller and
  SE→VCFA only) — add it only if operators SSH to those nodes directly rather
  than via a bastion in the segment. Validation step gains a post-Drop SSH
  reachability check; the default-rule references are now by name, not number.

## v3.9.1 — 2026-09-08
- **docs/19: `plcy-Avi-UX` management-plane firewall walkthrough — create the
  custom L4 services, and collapse the rule set** (#281, field-reported). NSX
  ships **no predefined service for TCP 8443 or TCP 9001**, so the walkthrough
  now has a *"Create the custom L4 services"* step (`svc-Avi-keyx-8443` /
  `svc-Avi-objstore-9001`) before the policy step, with a note that any other
  non-standard Avi port needs the same. The rule table is collapsed from seven
  rows to three: one `allow-SE-to-Controller` rule carrying the four
  SE→Controller services as a list, one `allow-SE-to-VCFA` rule, and the
  `default` drop — an NSX rule takes a service list, so one rule per
  source/destination pair. Step renumbering and the "default rule" references
  updated to match.

## v3.9.0 — 2026-09-08
- **docs: add a consolidated *"The full sequence, start to finish"* walkthrough
  to the five build guides that lacked a single linear path** (#280, follow-on
  from #279's `docs/10` §6). Each new section is a numbered list whose steps link
  the detailed sections on the same page; placed right after the intro / Contents,
  no renumber of existing sections. All added intra-page anchors verified against
  the built HTML.
  - **`docs/08-backup-target.md`** — size/schedule → placement + FIPS baseline →
    build the box → verify (forced FIPS negotiation) → register both fleet
    backup configs in VCF Operations → per-vCenter VAMI backup → field notes →
    cold-maintenance / decrypt.
  - **`docs/09-binary-depot.md`** — pick the path (online / offline / manual);
    then the offline-depot sequence: start the activation code early → web
    server + auth split → Download Tool → pull binaries (+ UMDS) → transfer →
    connect VCF → runtime proxy → upgrade loop.
  - **`docs/14-avi-load-balancer.md`** — prerequisites → deploy the controller
    cluster from VCF Operations → first-login setup → licensing chain → **Service
    Engine infrastructure** (called out as the most-missed step) → validate →
    optional external-facing access.
  - **`docs/15-license-hub.md`** — confirm need (vDefend *or* Avi) → pick the
    flow (2.0 standalone OVA vs 5.1.2 SSP Installer, no upgrade path between) →
    deploy per flow → the shared post-deploy registration + licensing chain →
    ongoing usage reporting.
  - **`docs/16-remove-components.md`** — get `cleanup_component.py` onto the SDDC
    Manager VM → check the fleet-wide runtime credential first → `list
    vsp-component` → quote every value → remove per component (`vsp-component` vs
    `vsp-cluster`) → verify + redeploy.
  - Out of scope: `07` (lookup matrix), `12` / `13` / `17` / `19` (already
    explicitly step-ordered), `11` / `18` (linear but short).

## v3.8.0 — 2026-09-08
- **docs/10 + web: combined vSphere Supervisor prep CSV templates (9.0 + 9.1),
  reconciled with a colleague's Config Sheet, plus an end-to-end walkthrough in
  the guide** (#279). Origin: the *Config Sheet - vSphere Supervisor* created by
  **Albin Qorri** (ITQ) — 4 sheets (VPC Networking, Supervisor Configuration,
  Deployment Tasks, Firewall Rules), credited in both the templates and the
  guide. Compared against `docs/10-supervisor-enablement.md`; the
  sheet's structure was sound (VPC + Centralized Transit Gateway, the guide's
  primary path) but missing several pre-flight inputs and carrying some
  9.0-era detail.
  - **New templates** — `web/public/templates/supervisor-prep-plan-9.1.csv` and
    `-9.0.csv`: one combined fillable sheet per build, 16 sections
    (`How to use` · pre-flight platform · vSphere Zones · VPC networking
    edge/BGP/IP-blocks · NSX project/tenant · load balancer · Supervisor
    identity/mgmt-network/service-CIDR/storage · content libraries & depot ·
    VKS guest clusters · ordered deployment tasks · firewall matrix). Gaps
    filled vs the original sheet: the single-vs-three-zone decision +
    pre-creation + irreversibility, the Supervisor Images library / Software
    Depot *populated* check, an explicit load-balancer choice with the Avi
    controller-endpoint-in-cert-SAN / SE-management-network / SE-group-storage
    inputs, the cluster-readiness pre-flight (DRS Fully Automated, HA,
    lowercase host names, host count/CPU/RAM, NTP), MTU 1700 end-to-end + BFD,
    and the API FQDN → LB VIP (not the management network) note. Cleanup pass:
    retired the `wp-content` CDN library URLs for 9.1 (depot-based), TKG → VKS
    naming, activation via VCF Operations (not the SDDC Manager UI on 9.1),
    typo fixes, and de-consultant-ified wording. 9.0 ↔ 9.1 deltas kept small
    and documented — private transit-gateway block is `/16` in **both**, and
    `vcf context create` is the CLI in **both** (verified against the 9.0
    TechDocs); the real splits are content-library source (CDN vs depot),
    Avi licence format, Easy Supervisor, and `cidr` vs `cidr_list`.
  - **`docs/10-supervisor-enablement.md`** — a *Planning template* callout near
    the top and a *Planning template* entry in §10; §2 pre-flight now points at
    the sheet; **§5.5 VKS guest clusters — planning inputs (after enablement)**
    added (Albin's day-2 layer: pod/service CIDRs, node counts, containerd size,
    CA trust, CNI, ingress); **§6 rebuilt as an end-to-end walkthrough** — a
    12-step *full sequence, start to finish* from locking the shape through
    validation, with the existing screen-by-screen wizard reference moved under
    **§6.1**. No renumber of §7–§10.
  - README file-layout + templates rows and `docs/prerequisites.md` (template
    list + the vSphere Supervisor section) updated to link both CSVs.

## v3.7.0 — 2026-09-07
- **docs: incorporate Broadcom's *Securing VCF Automation* (Pattern 3) design
  page as a new build guide, `docs/19-securing-vcf-automation.md`** (#277,
  split out under #278) — five walkthrough **H2** sections, following the
  design page's own layering, outer to inner. Started life inside
  `docs/14-avi-load-balancer.md`; moved to its own guide once it reached
  ~500 lines, with `docs/14` keeping a pointer from its *VCF Automation
  (external/customer access)* section. Duplicate `### Walkthrough` headers
  made unique per section and the over-long "Layer 7 protection with Avi…"
  heading renamed to "Protecting tenant traffic with vDefend and Avi" as part
  of the move. README, `CLAUDE.md` file-layout table (+ the missing `docs/18`
  row), and `web/src/nav.ts` updated. The five sections:
  - **Segregating tenant traffic at the Transit Gateway** — the north-south
    perimeter: `Policy-Infra-Services` / `Policy-Avi` / `Policy-VCFA` /
    `Default-Deny` on the **TGW** stateful gateway firewall (DNS, LDAP,
    allow-web TCP 80/443 → Avi SE, VCFA→Orchestrator/Supervisor 6443,
    gw-health-check 8008, VC webconsole), staged Allow+Logging before Deny.
  - **Layer 7 protection with Avi** — the non-VS parts of the *vDefend + Avi*
    chapter: one-arm SE placement in the DMZ VPC services subnet, the DFW
    **exclusion-list sequence** (add SEs before install, remove after; optional
    removal of `VCF-Created-Virtual-Machines`), and the licensing gates.
  - **Locking the portals to known client IPs** — the *HTTP configuration*
    chapter: **Provider Users** / per-tenant IP groups, the **Provider
    redirect** HTTP Policy Set (`/provider` path + `/login?service=provider`
    query → `automation/`, Keep Query off), per-tenant redirect sets, attach,
    `curl -sI` validation; "keep a way back in" warning and the client-source-IP
    / no-SNAT caveat.
  - **Web Application Firewall on the VCFA virtual service** — the *WAF
    Configuration* chapter: WAF Profile (add PUT/PATCH/DELETE, `*+json` / `*+xml`
    content-type mapping), the safe-characters String group, the Positive
    Security group (Miss Action **Flag or Reject**; rules **10001** on
    `/blueprint/api/blueprints` and **10002** on the five VM-Apps API paths),
    the WAF Policy exceptions (Pre-CRS `ruleRemoveById=920600` for JSON, plus
    `ARGS:body` exceptions for XSS `941` and response-splitting `921130`),
    attach, and a Detection-first field caveat over the design's straight-to-
    Enforcement.
  - **Protecting the Avi management plane** — the *Protecting Management
    Traffic* chapter: the **`plcy-Avi-UX`** policy on the **Tier-1** behind the
    Avi management segment (keyx 8443, SSH, NTP, object-store 9001,
    backend-pool 8443, SE→VCFA 443, logged default drop), plus the
    `VCF-Created-Virtual-Machines` exclusion note (VCFA management traffic is
    policed only at the TGW / vDefend, never the DFW).

## v3.6.9 — 2026-09-04
- **docs: incorporate Broadcom's official "Deployment Pattern 3" design page**
  (#275) — a colleague surfaced Broadcom's new "VCF Automation Deployment
  Models 9.x" design-library section; incorporated the one page covering the
  external-facing / DMZ-VPC pattern (the other ~12 sibling pages are a
  possible follow-up, out of scope here). `docs/05-day2-deployments.md`'s NSX
  VPC section gains the design library's **Benefits** / **Drawbacks** lists
  and the note that the **Distributed (DTGW)** Transit Gateway architecture is
  equally supported, not just the **Centralized (CTGW)** one shown in the
  diagram. `docs/14-avi-load-balancer.md`'s external/customer-access section
  gets a callout that this shape — DMZ VPC + Mgmt App VPC + Transit Gateway +
  Tier-0 — is now an **official Broadcom design pattern**, not only Tom
  Fojta's field-reported walkthrough, plus the same CTGW/DTGW note.

## v3.6.8 — 2026-09-03
- **Sizer: fix the Supervisor/Edge warning and take it per workload domain**
  (#273, follows #271) — the warning no longer fires for a VNA or Excluded Edge
  selection: those are legitimate no-Edge Supervisor paths (VPC + Distributed
  Transit Gateway on a VNA cluster; vDS networking with no NSX). It now fires
  only for an **NSX Edge Small / Medium** selection, where an Edge-backed
  Supervisor genuinely needs Large. The check is now also on **each workload
  domain row** — new `NSX Edge form factor` + `Supervisor planned` fields,
  advisory only (a WLD Edge runs on WLD hosts, so it is not added to the
  management-domain totals). Both ride the share link and the Markdown summary.
  docs/04 callout corrected to drop the "VNA cannot back a Supervisor" claim.

## v3.6.7 — 2026-09-03
- **docs/04: NSX Edge / VNA form-factor table** (#271) — added the per-node
  vCPU/RAM/disk table (Small 2/4/200, Medium 4/8/200, Large 8/32/200, XLarge
  16/64/200; VNA identical, mgmt Edge cluster is 2 nodes so the sizer doubles
  it), with a callout that a vSphere Supervisor needs its Edge cluster at
  **Large** minimum and a VNA cannot back one (no Tier-0).
- **Sizer: flag an under-sized Edge when Supervisor is planned** (#271) — new
  "vSphere Supervisor planned" checkbox in the Management components fieldset.
  When ticked, a warning fires under the NSX Edges dropdown if the selection is
  Excluded, a VNA tier, or NSX Edge Small/Medium. Advisory only — it does not
  change the footprint math or the selection. New `supervisorEdgeWarning()`
  helper in `mgmt-sizing.ts`; the copied Markdown summary carries the flag.

## v3.6.6 — 2026-09-03
- **Version Overview: corrected the Sources footer** (#269) — dropped the stale
  "vCenter build KB" link (vCenter has read from the TechDocs patch tree since
  #230, not KB 326316) and the unused `_sources.ga` field. The footer now points
  at the one Broadcom VCF 9.1 release-notes landing page and describes the real
  provenance: per maintenance version, its patch-release tree — or that
  version's Bill of Materials where no Express Patch has shipped — plus each
  add-on's own release notes, with every row linking its exact source. Trimmed
  the duplicate provenance sentence from the closing note. `_sources` is now
  just `{ releaseNotes }`.

## v3.6.5 — 2026-09-03
- **Version Overview: meta description reflects the per-maintenance-version
  layout** (#267) — the `<BaseLayout description>` string still read as a single
  flat component list; it now says "per supported maintenance version (9.1.1,
  9.1.0)". Title and route unchanged.

## v3.6.4 — 2026-09-03
- **Version Overview: support VCF 9.1.1 and future maintenance versions** (#265)
  — the page was hardwired to the `9.1.0.x` patch train. `scrape-versions.mjs`
  now drives off a `LINES` config (one entry per maintenance version, newest
  first) with `{ v, z, ga, patch, bom }`: `patch` is the `patch-releases-9-1-Z-x`
  tree, or `null` until Broadcom opens one — while it is null the whole line
  runs at its Bill-of-Materials (GA) builds. The ~20 component leaf regexes are
  parameterised by the maintenance digit `z`, and a new BOM row-parser replaces
  the three hardcoded GA `fallback` builds (VSP, Telemetry, Identity Broker).
  Output shape is now `{ _family, lines[], addons[] }`. `version-overview.astro`
  renders one section per line (**VCF 9.1.1** all-GA, **VCF 9.1.0** at real patch
  levels) plus a shared **Add-ons** section, and gains a short X.Y.Z.EEHH
  version-scheme note (Upgrade vs Patch). Adding 9.1.2 later is one `LINES`
  entry; wiring up the 9.1.1 patch tree when it ships is one field.

## v3.6.3 — 2026-09-02
- **docs/15: expanded the "no 5.1.2 → 2.0 upgrade" note into a callout** (#264)
  — the one-line paragraph is now a blockquote spelling out that moving to 2.0
  is a rebuild: deploy 2.0 fresh, re-register with the Avi Cloud Console
  (nothing migrates), re-load licences, re-onboard every endpoint, decommission
  the old 5.1.2 instance — but keep the SSP Installer if it is also deploying
  the vDefend SSP. Notes that within-2.0 upgrades exist (Lifecycle Management
  tab) and that greenfield sites should deploy 2.0 directly.

## v3.6.2 — 2026-09-02
- **docs/15: `ADD LICENSE` greyed in the Avi Cloud Console until keys are
  upgraded to LIC2** (#263) — field-verified. A vDefend/ATP entitlement visible
  in the old Broadcom license portal does not surface in Cloud Console, and the
  ADD LICENSE button stays disabled, until at least one key is upgraded to the
  LIC2 secure/subscription format in the Broadcom Support Portal. Added as a
  gotcha under the "three licensing layers" note, with the field case (perpetual
  NSX Data Center Advanced covering DFW+IDS/IPS, separate vDefend-ATP cores
  stuck in the old portal) and the role / Site-division checks.
- **docs/15 + docs/18: check the Distributed Firewall Service toggle is On**
  (#263) — field-verified. *Security → Distributed Firewall → Distributed
  Firewall Service* is on by default but can be turned off; DFW policy does not
  apply until it is re-enabled. Corrected the stale "Distributed Firewall is
  already active" wording in `docs/15` and added the check as a step in
  `docs/18` §4 (feature enablement builds on the DFW data path).
- **docs/15: incognito workaround for a blank Avi Cloud Console Licenses page**
  (#263) — field-verified. The page loaded in an incognito window when the
  normal session would not render it; clear the Cloud Console cache/cookies.

## v3.6.1 — 2026-09-02
- **docs/15 + docs/18: "three licensing layers" note** (#262) — a shared
  callout spelling out that vDefend/Avi licensing spans three places, not just
  the Pulse portal: (1) `portal.pulse.broadcom.com` for registration,
  subscription-to-hub assignment, disconnected licence-file generation and
  usage reporting; (2) the on-prem License Hub for loading the file, onboarding
  endpoints and assigning licences to them; (3) the endpoint — NSX Manager is
  the vDefend licence authority that gates SSP feature activation, Avi has the
  On-prem License Hub toggle. Added to `docs/15` "Licensing vDefend endpoints"
  and `docs/18` §5.

## v3.6.0 — 2026-09-02
- **New doc: `docs/18-vdefend-ssp.md`** (#261) — standalone build guide for
  deploying and first-time-configuring the vDefend **Security Services
  Platform** (the analytics platform behind Security Intelligence, NDR, NTA and
  Malware Prevention — distinct from the SSP Installer and from License Hub).
  Covers prerequisites, form factors + footprint + IP-pool sizes (Medium /
  Large / XL), the SSP Installer deploy wizard (cross-referencing the
  field-verified License Hub instance flow in `docs/15`), onboarding NSX
  Manager from the Getting Started tab, activating features per licence, the
  licensing pointer to `docs/15`, and the SSP Installer backup pointer to
  `docs/08` §6. TechDocs-scaffolded against SSP 5.1/5.2; unverified steps
  marked **[verify]**. Added to the README contents table and the site nav
  (`web/src/nav.ts`).

## v3.5.3 — 2026-09-02
- **docs/15: new "Licensing vDefend endpoints" section** (#260) — deploying and
  registering License Hub licenses nothing by itself; added the vDefend-side
  chain: load the licence file, put the hub VMs on the NSX DFW exclusion list,
  onboard NSX Manager (Cluster VIP, enterprise-admin creds, full cert chain in
  one paste) and the SSP if deployed, assign the licence, then point NSX at the
  hub. The "point NSX at the hub" step is marked **[verify in-product]** pending
  a field check (NSX may reflect the assignment automatically rather than
  needing an Avi-style Cloud-vs-On-prem toggle). Notes that DFW / IDS-IPS /
  Malware / Gateway FW features are enabled separately in NSX once the licence
  is live.

## v3.5.2 — 2026-09-02
- **docs/14: Avi pool fronting VCF Automation needs an SSL Profile selected, not
  just SSL enabled** (#259) — field-verified. An SSL-enabled pool with the
  **SSL Profile dropdown left empty** makes Avi talk plaintext to VCFA's
  internal 443 VIP; the backend drops it and the client gets a **503 relayed
  from the server** (not `NO_AVAIL_POOL`), even if the health monitor's own SSL
  profile keeps the member reading up. Added pool-side SSL (enable + profile +
  SNI = VCFA FQDN) to the "Building the virtual service" Pool row plus a
  dedicated 503 gotcha callout.

## v3.5.1 — 2026-09-01
- **Version Overview: track License Hub as its own add-on** (#258) — License Hub
  is a standalone product since 2.0 (standalone OVA, no longer the SSP
  Installer), licensing vDefend + Avi from its own release-notes tree with its
  own 8-digit build. Added a `page`-strategy row to
  `web/scripts/scrape-versions.mjs` (currently **2.0 / Build 25630952 / 05 Aug
  2026**) and taught `isoDate()` the `Month D, YYYY` header format that page
  uses, so the Released column populates.

## v3.5.0 — 2026-09-01
- **Documented the SFTP service-account password character trap** (#257) — new
  bullet in `docs/08-backup-target.md` section 2. `!&` in the password is not
  escaped by the backup deployment scripts, so the run fails with an
  unrelated-looking error; safe set is alphanumerics plus `~ @ # % ^ , . /`
  starting with a letter, and the vCenter (VAMI) file-based-backup password must
  be ≤ 20 characters. Field note credited to
  [vcfwizard.nl](https://vcfwizard.nl/?p=489) in section 9 References.

## v3.4.9 — 2026-08-31
- **Documented the VCFA tenant Bills 500 caused by an unset VCF Operations Cost
  currency** (#256) — new gotcha subsection in `docs/05-day2-deployments.md`
  section D. A tenant org's Administer → Bills page throws
  `[<uuid>] Internal Server Error` until **VCF Operations → Administration →
  Global Settings → Cost/Price → Currency** is set (not the same as any "global
  currency" set elsewhere); cost calculation is a daily 21:00 job with no manual
  recalculate; a pricing card must be assigned to the org; and an
  unregistered/eval VCF Operations can gate cost features. Browser-diagnosed on
  a 9.1 lab 2026-08-31. One-line pointer added from
  `docs/17-vcfa-tenant-config.md`'s "After the four steps" section.

## v3.4.8 — 2026-08-31
- **Added the delayed symptom to the SE-local-datastore gotcha** in
  `docs/14-avi-load-balancer.md` (#255, follow-up to #254) — the misplacement
  is invisible at deploy time; the first visible sign is an ESX upgrade or
  host maintenance-mode task stalling on an SE VM that will not vMotion, or a
  VIP dropping when a host enters maintenance.

## v3.4.7 — 2026-08-31
- **Documented the "Avi Service Engines land on host-local datastores" trap and
  its remediation** (#254) — new gotcha callout in
  `docs/14-avi-load-balancer.md`'s Service Engine infrastructure section:
  datastore choice is an SE-Group setting (not a Cloud setting) and Avi's
  default picks the chosen host's local datastore when no shared storage is
  pinned via a storage policy or Placement Scope → "Data Store for Service
  Engine Virtual Machine". Remediation is two steps — correct *every* in-use
  SE Group plus the template (the consumer clones one group per Supervisor /
  instance and Default-Group changes do not propagate), then relocate the
  existing SEs (Storage vMotion one at a time, or delete + let the Controller
  recreate), because the config change does not move them. Notes that editing
  the SE Group is safe on a VCF-Ops-managed Avi (unlike the controller
  certificate) and to confirm shared storage is actually presented to every
  host in the SE cluster. Cross-referenced from
  `docs/10-supervisor-enablement.md` beside the "storage policy lives on the
  SE Group" note.

## v3.4.6 — 2026-08-31
- **New build guide `docs/17-vcfa-tenant-config.md`** (#253) — first-time VCF
  Automation tenant/organization configuration, the manual path from the
  **Login Provider → Manual setup** screen. `docs/05-day2-deployments.md`
  covers deploying the appliance; this picks up at first login: Step 1 create a
  region (name is immutable; storage class needs a vSphere storage policy first,
  and a new policy needs Connections → Refresh storage classes to show up),
  Step 2 external IP block (CIDR, ranges, exclusions, allocation limits), Step 3
  external connection (Tier-0 + IP block; a public connection may need a new NSX
  Edge cluster), Step 4 organization (portion/full quota + Supervisor zone,
  VM/storage classes, networking, and Avi org-managed vs provider-managed +
  service units). Field-verified 2026-08-31 on a customer deployment and
  cross-checked against Broadcom TechDocs (VCF 9.1) — region name *and* NSX
  Manager are immutable, "IP space" → external IP block and "provider gateway"
  → external/centralized connection are the 9.1 renames, and the portion/full
  region-quota split is verbatim doc language; the storage-policy prerequisite
  and the *Connections → Refresh storage classes* step are field observations
  not in the docs. Includes a References section. README + CLAUDE.md
  file-layout tables updated. Site nav entry (`web/src/nav.ts`) deferred to a
  web branch with local preview.

## v3.4.5 — 2026-08-31
- **Structural reader-friendliness pass on `docs/09-binary-depot.md`** (#252) —
  the doc had grown to ~925 lines with no way in. Added a "Which path do I
  need?" decision table at the top of §1 (keyed on air-gapped? / one-off? /
  already deployed? / fleet has internet? → which sections to read); added a
  "happy path" bare-command block at the top of §2 for the repeat visitor, each
  line cross-referenced to its step; moved the ~105-line Photon OS build out of
  §2 Step 1 into a new **Appendix A — air-gapped Photon + nginx, end to end**,
  leaving a one-line pointer in Step 1 so the seven steps read cleanly. Contents
  table updated (Photon row removed, Step 5b and Appendix A rows added). No
  wording changes to the field-verified gotchas.

## v3.4.4 — 2026-08-31
- **Added a dedicated "Step 5b — ESX patch data (UMDS)" subsection to
  `docs/09-binary-depot.md` §2** (#251) — `esx download` was previously only a
  second unexplained command inside Step 5. The new subsection spells out that
  the `--type INSTALL` set carries the ESX ISO but not patch data; that
  `esx download` wraps UMDS (replacing the standalone UMDS install / OBTU) and
  writes a hardcoded `umds-patch-store/` that must be served without basic auth;
  the `--proxy-server` rule; that the run lands root-owned and is not covered by
  the §6 post-download hook, so permissions must be re-applied; a curl
  reachability check; and the Day-N refresh loop (re-run + CHECK BINARY
  AVAILABILITY), noting ESX major-version upgrades come from
  `--type UPGRADE --component ESX_HOST` instead. Step 5's command block dropped
  the stray `esx download` line and now points to Step 5b.

## v3.4.3 — 2026-08-27
- **Corrected the CA-signed cert claim in `docs/14-avi-load-balancer.md`**
  (#250) — #249 implied a CA-signed cert clears the VCFA Virtual Service's
  Avi security-score deduction. Field-verified same day: cert swap recovered
  only 1 point (-20 to -19); removing an insecure SSL/TLS cipher recovered
  another (-19 to -18); HSTS was checked next and found already enabled, no
  score change. Broadcom's documented SSL Score factors (cert, cipher, HSTS)
  are necessary but not provably sufficient — 18 points remain unaccounted
  for and the GUI never explains the breakdown. Updated the callout and the
  related memory note to reflect this rather than claim a fixed checklist.

## v3.4.2 — 2026-08-27
- **Called out that the external-facing VCFA Virtual Service needs a
  CA-signed certificate, not the Avi default self-signed one**, in
  `docs/14-avi-load-balancer.md`'s "Building the virtual service" section
  (#249) — field-verified 2026-08-27: a self-signed cert on that VS costs a
  -20 hit on Avi's security score even when everything else scores 100.

## v3.4.1 — 2026-08-26
- **Clarified the site homepage and README contents overview** (#248) — the
  homepage's card grid never listed the 5 interactive tools (Sizing
  Calculator, Deployment Plan Export, Deployment Tracker, Test Plan, Version
  Overview), only reachable via the sidebar or individual docs. Split
  `web/src/pages/index.astro`'s grid into "The planning flow, in order," a
  new "Interactive tools" section, and "Reference: per-component build
  guides"; renamed "Related tools" to "External tools" to disambiguate.
  Split README.md's flat 40-row Contents table into six labeled sections.
  Also shrunk the hero banner (`web/src/styles/site.css`) so the planning
  flow is visible closer to the fold.

## v3.4.0 — 2026-08-26
- **Reconciled the conflicting Supervisor per-cluster host minimums in
  `docs/10-supervisor-enablement.md` §2** (#225) — the doc stated a flat "3
  without vSAN, 4 with vSAN" as if it were one number from one source.
  Verbatim TechDocs fetches show two different pages answering different
  questions: the general [Requirements for Supervisor deployment with NSX
  VPC](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration/supervisor-networking-with-virtual-private-clouds/nsx-vpc-workflow-for-supervisor/requirements-for-supervisor-deployment-with-nsx-vpc.html)
  page gives a technical minimum of 1 host without vSAN (3 recommended), 3
  with vSAN (4 recommended), 8 CPU/64 GB per host; the [vSphere Zones
  creation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration/supervisor-networking-with-virtual-private-clouds/nsx-vpc-workflow-for-supervisor/create-vsphere-zones-for-a-multi-zone-deployment-with-nsx-vpc.html)
  page gives production guidance of 2 for NFS/FC (4 for HA), 3 for vSAN (4
  for HA), and separate 1/2-host POC floors. Both sources agree on vSAN (min
  3, HA 4); rewrote the doc to state minimum vs recommended vs HA explicitly
  per source instead of a single blended number, and recommend 3/4 as the
  safe production baseline. Checked `docs/prerequisites.md` and
  `docs/04-sizing.md` — neither states a Supervisor-specific host minimum, so
  nothing to align there.

## v3.3.9 — 2026-08-26
- **Fixed `docs/16-remove-components.md`'s VCF Automation section** (#245) —
  it claimed VCFA brings its own separate VCF Services Runtime instance with
  its own `admin@vsp.local`, distinct from the fleet-wide one. That was
  wrong: all four removal steps (list/delete `vsp-component` x2, list/delete
  `vsp-cluster`) authenticate against the **fleet-wide** VCF Management
  Services runtime, the same credential used for every other component in
  the doc. Corrected the doc and superseded the related memory note.
- **Clarified the VCF Automation section's closing VM-check line** (#246) —
  "confirm the VCFMS VMs are gone" now reads "confirm VCFA's VCFMS VMs are
  gone", since the page covers multiple products' VMs elsewhere.
- **Moved the `admin@vsp.local` credential explanation up to the top of
  `docs/16-remove-components.md`** (#247) — it was buried under the VCF
  Automation section but applies to every component's commands on the page,
  since they all authenticate against the same fleet-wide VCFMS runtime.

## v3.3.8 — 2026-08-25
- **Expanded `docs/16-vcf-automation-cleanup.md` into a general Day-N
  component removal reference, renamed `docs/16-remove-components.md`**
  (#244) — `cleanup_component.py` isn't VCFA-specific; William Lam's [VCF 9.1
  Quick Tip: Uninstalling Optional Day-N
  Components](https://williamlam.com/2026/06/vcf-9-1-quick-tip-uninstalling-optional-day-n-components.html)
  covers the same tool for Log Management, Real-time Metrics (two
  components — the metrics service and its store), VCF Operations for
  Networks (VON, the `ova-component` type, plus the manual VCF Operations
  integration-removal step it still needs), and Depot Service/Identity
  Broker (non-primary VCF Instances only). VCFA's existing detailed
  procedure — the `admin@vsp.local` VCFMS-instance subtlety, the
  vsp-component (×2)/vsp-cluster delete order — is kept as a
  subsection. Updated `README.md`, `CLAUDE.md`, `web/src/nav.ts`, and
  `docs/05-day2-deployments.md` for the new filename.
- **Reworked `docs/16-remove-components.md` into one page with a per-product
  TOC** (Log Management, Real-time Metrics, VON, Depot Service, Identity
  Broker, VCF Automation each as their own section in the original
  numbered-procedure style), dropped the shared `${VAR}` env-var setup block
  in favor of the same literal `<placeholder>` style already used in the VCF
  Automation section throughout, and added a recommendation to copy
  `cleanup_component.py` to the SDDC Manager VM and run it from there over
  SSH as root — it ships with Python by default, and the VCF Automation
  `delete vsp-cluster` step already requires running from there, so it's one
  consistent place to run every component's cleanup from. Updated the nav
  label in `web/src/nav.ts` to "Remove Components" to match.

## v3.3.7 — 2026-08-25
- **Added a "VCF Automation (external/customer access)" section to
  `docs/14-avi-load-balancer.md`** (#239) — how to actually configure Avi's
  virtual service to front VCF Automation, which nothing in TechDocs or the
  practitioner blogs checked (VMware's own Avi/VCFA blog, the Load
  Balancing blog, vStellar's home-lab series) documents end-to-end. Sourced
  from Tom Fojta's DMZ-VPC walkthrough, credited and marked
  **[field-reported]** throughout per the sourcing convention already used
  in `10-supervisor-enablement.md`, with explicit notes on which steps a
  VCF-managed Avi deploy already handles (the NSX Cloud/vCenter linkage)
  versus what remains manual (the DMZ VPC build, SE Group tuning, the
  virtual service itself). Covers the DNS-cutover gotcha (VCFA's FQDN can't
  be changed, so the *same* FQDN's record has to move to the new VIP) and a
  real HTTP/2 gotcha breaking Supervisor image pulls on Avi 32.1.1.
- **Added a canonical "Service Engine infrastructure" section to
  `docs/14-avi-load-balancer.md`**, porting the field-verified
  Cloud/content-library/SE-Group procedure from
  `10-supervisor-enablement.md` §4.5 (#239) — the same NSX Cloud mechanism
  applies regardless of consumer, so it belongs in the Avi doc rather than
  staying Supervisor-only. Covers what VCF Operations leaves undone: the SE
  management network (build on NSX, select on the Cloud — red with
  `"Configured management transport zone '' of type ''"` if missed, and no
  SEs deploy), the hand-built SE content library (not created by VCF
  Operations; the SE OVA push on save is a usable checkpoint), the storage
  policy living on the SE Group rather than the Cloud object, and that IPAM
  is not required for VPC networking. The VCF Automation section's SE Group
  bullet now points at this canonical section instead of restating it.
- **Field-verified (#240): License Hub's endpoint-onboarding Certificate
  field wants the full chain, pasted in one go.** Onboarding a VCF-managed
  Avi Controller means the leaf certificate and the CA certificate both go
  into the same paste box in a single action — no separate leaf/CA fields —
  and since the controller's cert is auto-generated by VCF Operations, it
  has to be extracted from the controller first rather than already being
  on hand. Added to `docs/15-license-hub.md`, and cross-referenced as an
  explicit step in `docs/14-avi-load-balancer.md`'s Licensing section so
  it's not missed from the Avi side either.
- **Field-verified: the VCF Automation virtual service needs Avi's Advanced
  create wizard, not Basic** — added to `docs/14-avi-load-balancer.md`. The
  custom Application Profile, TLS SNI health-monitor setting, and specific
  certificate the virtual service needs aren't exposed in the Basic flow.

## v3.3.6 — 2026-08-25
- **Code blocks across the site now wrap fully and get a copy button.**
  Previously `.prose pre` used `overflow-x: auto`, so a long single-line
  command was clipped behind a horizontal scrollbar rather than shown in
  full. Switched to wrapping (`white-space: pre-wrap`), and added a small
  inline script in `BaseLayout.astro` that adds a copy button (SVG icon,
  swaps to a checkmark for 1.5s on click) to every code block in rendered
  doc/sample content, site-wide.

## v3.3.5 — 2026-08-25
- **Split the VCF Automation cleanup/reinstall procedure out of
  `docs/05-day2-deployments.md` into its own doc**,
  `docs/16-vcf-automation-cleanup.md` (#241) — the `cleanup_component.py`
  sequence is general-purpose, not specific to the non-management-network
  deployment path it was nested under. Reformatted the commands as
  single-line invocations with every variable substitution double-quoted
  (unquoted values fail silently rather than erroring, the same trap class
  as the `$`-interpolation lockout already documented elsewhere in this
  repo), and documented the actual credential to use:
  `VCFMS_USERNAME=admin@vsp.local`. Updated `README.md`, `CLAUDE.md`, and
  `web/src/nav.ts` for the new doc.
- **Correction to the above: the "`admin@vsp.local` shares its password
  with `vmware-system-user`" fact is about the fleet-wide VCFMS instance
  only**, not VCFA's own separate instance — the initial commit wrongly
  attributed it to VCFA's own instance, directly contradicting the doc's
  own callout that the two instances are distinct. Fixed in
  `docs/16-vcf-automation-cleanup.md`.

## v3.3.4 — 2026-08-25
- **Split the Avi Load Balancer and License Hub deep-dive content out of
  `docs/prerequisites.md` into two new build guides** (#237), matching the
  precedent already set by `10-supervisor-enablement.md`: `prerequisites.md`
  now carries a compact prereq-gate checklist for each (what to decide/
  collect before you start), while the full deploy-wizard field tables,
  first-login setup, licensing chain, and field-verified gotchas moved to
  `docs/14-avi-load-balancer.md` and `docs/15-license-hub.md`. Trims
  `prerequisites.md` from ~1500 lines back down to a scannable gate
  checklist; no content was cut, only relocated. Updated `README.md`,
  `CLAUDE.md`, and `web/src/nav.ts` for the two new docs.
- **Fixed `docs/01-network-dns-plan.md`'s License Hub sizing row and subnet
  total — still written for the 5.1.2 flow** (#236). Now version-aware:
  **2.0** needs only **3 routed IPs + 2 FQDNs** (down from 5.1.2's ~9 IPs +
  3 FQDNs), so the `/24` subnet-sizing total's "+9 if License Hub" was
  overstating 2.0's footprint. Also added 2.0's non-routable internal
  cluster CIDR (default `10.10.0.0/16`, field-confirmed) to the same
  "separate internal networks" callout that already covers VCF Automation's
  and the fleet runtime's internal CIDRs, since it does not belong in the
  routed subnet math at all.

## v3.3.3 — 2026-08-24
- **Added a License Hub 2.0 section to `docs/prerequisites.md`** (#236).
  License Hub 2.0 (GA 2026-08-05) drops the SSP Installer/`.tar` dependency
  and deploys as a single standalone OVA with different network/IP-pool
  requirements (an appliance FQDN/IP, a 2-address Kafka pool, and a
  non-routable internal cluster CIDR needing ≥512 addresses). The existing
  5.1.2 material (SSP Installer, 3-VM instance, node/service pools) is left
  in place and now labelled by version rather than replaced, since it still
  applies to sites running 5.1.2 and the new section is pending field
  verification against a live 2.0 deploy.
- **Field-verified (#236): a mismatched Kafka FQDN DNS record fails License
  Hub 2.0 first boot silently.** `vsx-license-hub-deploy.service` hard-fails
  if the Kafka FQDN doesn't resolve to the pool's second IP — the appliance
  and its 5480 admin UI come up fine regardless, with no error surfaced there,
  only in `journalctl -u vsx-license-hub-deploy`. Documented the exact log
  line and recovery steps (fix DNS, `systemctl restart`) since the official
  tooltip's wording undersold how strictly this is enforced.
- **Field-verified (#236): License Hub 2.0's post-deploy behaviour, fully
  confirmed against a live lab deploy.** Two separate UIs (port `5480` admin
  shell vs. the actual product on plain HTTPS, FQDN-only — the IP does not
  work); first boot stands up a real Kubernetes workload cluster and installs
  the product as a Helm chart (`licensing-ssp`); and the post-deploy
  Registration → Licenses → Endpoint Management → Usage Reporting chain is
  unchanged from 5.1.2, including "Avi Cloud Console" being the shared
  registration backend for vDefend **and** Avi (not a sign a second appliance
  is needed).

## v3.3.2 — 2026-08-24
- **Version Overview stopped updating on 4 August despite the daily scrape
  running and committing successfully every day since** (#235). The scrape
  workflow pushes with the default `GITHUB_TOKEN`, and GitHub deliberately
  does not fire other workflows' `push` triggers for `GITHUB_TOKEN`-authored
  commits (anti-recursion safeguard) — so `deploy.yml`'s `web/**` path filter
  never saw the bot's commits, and the last real Pages deploy was 2026-08-04.
  `scrape-versions.yml` now explicitly dispatches `deploy.yml` via
  `gh workflow run` after a successful data commit (skipped on no-op days).

## v3.3.1 — 2026-08-04
- **Version Overview — the pin marker now actually gets a colour** (#234), found
  while tokenising for dark mode. Both `.vo-note--pin i` and `.vo-pin` named
  `--itq-royal`, a token that does not exist (the palette defines
  `--itq-royal-blue`). An undefined custom property is invalid at computed-value
  time, and for an inherited property like `color` that resolves to *inherit* —
  no build error, no console warning, the glyphs simply took the body colour. So
  the informational-not-a-warning distinction #214 deliberately built for a
  pinned row was never being drawn. Both now use `--text-muted`, which reads
  quieter than body text (closer to the #214 intent than matching it) and follows
  the dark scheme for free.

## v3.3.0 — 2026-08-04
- **The site has a dark mode** (#233), built on a surface ramp rather than a
  palette inversion. Painting the page in ITQ Royal Blue was the obvious move and
  the wrong one twice over: at full saturation it glares across a screen of body
  text, and if the page *is* Royal Blue then every card, callout and table sits on
  the same colour and nothing can show elevation. So the dark scheme runs a ramp —
  a near-neutral dark derived from Royal Blue for the page (`#14152b`), raised
  surfaces stepping up from it (`#1c1d38`, `#232447`), and saturated Royal Blue
  kept for deliberate bands (hero, footer). Orange stays the accent in both
  schemes; body text is never pure white and never black.
  - The bulk of the work was tokenising, not theming. Component styles reached
    straight for `--itq-white` / `--itq-mist` / `--itq-royal-blue`, which are
    light-mode-only by construction — flipping a palette underneath them changes
    nothing. Surfaces, text and borders across `web/src/**` now go through
    semantic tokens (`--surface-*`, `--text-*`, `--border-*`, plus `--status-*`
    for the sizing verdicts and the test plan's P/F1/F2/NA chips).
  - New `web/src/styles/theme.css` holds the scheme. Every token is defined once
    with `light-dark()`, so one definition covers both the `prefers-color-scheme`
    default and the explicit toggle. It lives in `web/src` on purpose:
    `web/public/itq/` is a vendored copy of the ITQ design system and stays
    untouched so it can still be re-synced from upstream.
  - Header toggle (sun / moon) sets `data-theme` on the root, wins over the media
    query in both directions, and persists to `localStorage`; an inline script in
    `<head>` applies the stored choice before first paint, so there is no flash of
    the wrong scheme. The wordmark swaps to the white logo in dark, and Pagefind's
    search UI is driven off the same tokens.

## v3.2.2 — 2026-07-30
- **Binary Depot — a fresh download lands root-owned, and the fleet reports it as
  a vROps problem** (#232), field-verified during a 9.1 upgrade precheck. The VCF
  Download Tool runs as root and writes new bundles root-owned; nginx runs as
  `nginx`, cannot read them, and answers **403**. The `chown`/`chmod` in §2 Step 1
  covers the store the day you build it, so the doc read as a one-time setup step
  — every subsequent `binaries download` re-breaks it. What makes this expensive
  is the distance between cause and symptom: the fleet surfaces no 403 at all, it
  fails a **VCF Operations upgrade precheck** at subtask *Stage Precheck Binaries*
  (`preCheckBinaryOnly=true`, component `OPS`) with failed stages
  `download_bundle_file, stage_bundle_file` and a generic `ops.task.stage.failed`
  — which reads as an environment-readiness failure when the precheck never ran
  at all. Added a §6 gotcha section carrying the symptom, the re-apply commands
  (with why `a+rX` and its capital `X`), a 401-vs-403 curl to separate an auth
  failure from a permissions one on the auth-protected `/PROD/COMP` and
  `/PROD/metadata`, and `namei -l` for the parent-directory traversal case where a
  `700` mountpoint blocks a `755` tree beneath it. The durable fix is documented
  two ways: a **systemd path unit** watching the store (recommended — catches every
  writer, incl. `esx download` and a manual store transfer across the air gap),
  and a simpler **download wrapper script**, with the caveats on each. §2 Step 1
  now carries a forward pointer so the build step no longer reads as one-and-done.

## v3.2.1 — 2026-07-29
- **Test Plan — every case now names the component under test** (#231), from the
  first field run of the tool (#218). The feedback was that a case's title tells
  you the *behaviour* and its steps name *commands*, but not which product you
  actually log in to — so a sheet handed to a network engineer and a platform
  engineer could not be split by eye, and a failure had no obvious owner. `epic`
  / `story` point back at the deployment plan, not at a product, so they did not
  fill that gap. Added a required `component` field on `TestCase`, from a fixed
  29-value product-level vocabulary (`TEST_COMPONENTS`: ToR fabric, DNS, NTP,
  Active Directory, Certificate authority, ESX, vCenter, vSAN, NSX, Avi Load
  Balancer, VCF Operations, Log Management, License Hub, Supervisor, …) — one
  primary component per case, so sorting an export by component yields disjoint
  groups. Populated for all 97 cases across TP-0..TP-6. Shown as a badge in the
  case header, ahead of the Critical / Automatable tags, and carried into every
  export: a `Component` column in the CSV and in the XLSX phase sheets (which
  shifts Status from column F to G), a `**Component:**` line in the Markdown
  runbook, and a Component column in the verification report's full-results
  tables. Three titles that were ambiguous on their own were tightened rather
  than left to lean on the badge: TP-108, TP-112 and TP-417 now name their
  product in the title. Case ids are unchanged.

## v3.2.0 — 2026-07-29
- **Version page was missing vCenter patches — scraper now reads TechDocs, not
  the KB** (#230). vCenter was the only core component on `strategy: 'kb'`,
  pointed at the versions/builds KB 326316. On 2026-07-29 that KB had not picked
  up **9.1.0.0300 / build 25629530** — released the same day, resolving
  **CVE-2026-59310** (VMSA-2026-0006) — while the TechDocs patch tree already
  carried the leaf. The page therefore reported a superseded build no matter how
  often the action ran, which is precisely the failure `extractLeafBuild` already
  warns about: "A wrong build is worse than a missing one". Switched vCenter to
  the `techdocs` strategy every other core component uses, against
  `patch-releases-9-1-0-x/vsphere/vcenter.html`; verified locally that it now
  resolves 9.1.0.0300 / 25629530 / 2026-07-29. `scrapeKb()` and its dispatch
  branch removed — vCenter was its last consumer. Worth recording for future
  source choices: the depot catalog (`vcf-download-tool binaries list`) had this
  release first, TechDocs the same day, and the KB lagged by at least a day on a
  critical security patch.

## v3.1.9 — 2026-07-29
- **`09-binary-depot.md` §6 — filling the depot for a fleet upgrade** (#229),
  field-verified. The doc covered **install** binaries only; nothing described
  patching an already-deployed fleet. VCF Operations' *CHECK BINARY AVAILABILITY*
  exports a `manage-binaries.json` and says to "use it with the VCF Download
  Tool" **without naming the flag** — it is `--download-spec-file`. New section
  documents the sync → check → export → download → re-check loop and three ways
  to get the binaries: the spec file, a filtered catalog pull, or by binary
  **ID**. States the size trade plainly — a bare release line returns *every*
  patch line, so a `0300 → 0400` hop drags in four vCenter builds at 28.7 GiB
  each, over 100 GiB total. Full filter table (`--vcf-version` accepts `a.b.c.d`
  **and ranges**; `--type` is `INSTALL|UPGRADE` with no `PATCH` to pass;
  `--component`, `--id`, `--lifecycle-managed-by`), plus `binaries cleanup` with
  its three cautions: a short version matches broadly and *deletes* broadly,
  there is no `--dry-run`, and never clean while a download is writing. Notes
  that `binaries list` queries Broadcom's catalog rather than your depot. The
  `N/A` lifecycle-metadata-sync → empty-spec link is flagged as **suspected, not
  proven**, with the command to check the JSON. Sections 6 renumbered to 7.

## v3.1.8 — 2026-07-29
- **`08-backup-target.md` §6 — the SSP Installer is the odd one out** (#227),
  field-verified. The repo required the SSP Installer backup in two places
  (`prerequisites.md`, and `06-deployment-plan.md` as acceptance criteria, where
  it is "the only migration path if the vCenter FQDN/IP ever changes") without
  ever saying how to configure it. Three differences from every other client
  pointed at the same SFTP target: it authenticates with a **public key**, not
  the password its own dialog asks for; there is **no Fetch Fingerprint button**,
  so you supply the host key yourself; and **SAVE validates the connection, not
  the ability to write** — the failure surfaces only on BACKUP, making a saved
  config a false green. Adds how to read the `[none publickey]` error (the client
  never offered password auth — it wants a key) and the `authorized_keys`
  ownership trap: sshd drops to the user's uid to read it, so a root-created file
  fails with *Permission denied*, and under a chroot jail the fix fights the
  root-owned-jail rule until you move the file out with `AuthorizedKeysFile
  /etc/ssh/authorized_keys/%u`. Sections 6-8 renumbered to 7-9; inbound anchors in
  `09-binary-depot.md` and `13-shutdown-startup.md` updated. Cross-linked from
  `prerequisites.md` and `06-deployment-plan.md`, with the matching acceptance
  text in the export tool's generator changed to require a *run* backup.

## v3.1.7 — 2026-07-29
- **New `docs/13-shutdown-startup.md` — the ordered fleet shutdown / startup
  runbook** (#226), from Broadcom's new *Shutdown and Startup of VMware Cloud
  Foundation* pages under Fleet Management. The repo already documented **one
  step of the sequence without the sequence**: `08-backup-target.md` §6 covers
  `vcf_services_runtime_shutdown.sh` (KB 440874), which turns out to be step 5
  of 11 in the management-domain order. The new page carries both orders per
  domain, the pre-shutdown / pre-startup gates, and the three rules that catch
  people — VCF Operations is last out and first in *at the fleet level*; shared
  NSX moves with the first workload domain; infrastructure VMs (AD, DNS, NTP,
  DHCP) stop last, which is a planning decision if those run inside the
  management domain. Also flags the two hour-long waits (taking the VCF
  Operations cluster offline, bringing it back online) that belong in a
  maintenance-window estimate, and the *Restart Clusters* startup step that has
  no shutdown-side equivalent. Cross-linked from `08-backup-target.md` §6 and
  `05-day2-deployments.md` (the optional fleet you pick there determines the
  sequence); added to the README contents table, the CLAUDE.md file layout —
  which had drifted, missing docs 11 and 12 — and the site sidebar.

## v3.1.6 — 2026-07-29
- **vSphere Zones are now a step and a build item** (#224, reported by Henk
  Ruis). The Supervisor guide described zones only as a *property* — single vs
  three zone, 100 ms latency, what a stretched vSAN cluster does and does not
  give you — and §6 screen 2 read as a wizard selection. Nothing said a vSphere
  Zone is an object you create in vCenter *beforehand*, so following the guide
  in order left you at screen 2 with an empty picker. Added: the creation
  procedure in §1.3 (quoted from TechDocs, incl. the same-vDS constraint and the
  irreversible single- vs multi-zone choice), a pre-flight gate checklist item,
  a callout on §6 screen 2, an expanded Zones bullet in `prerequisites.md`, and
  a dedicated task on the *Enable vSphere Supervisor* story in both
  `06-deployment-plan.md` and the export tool's generator.

## v3.1.5 — 2026-07-29
- **Finished the test-plan command sweep** (#218), following a full audit of
  the file. Fixed: TP-209's char-code VM naming (`[char](64+$_)` to generate
  "A"/"B") split into two plain `New-VM` commands; the AD group-membership
  check split into "list the groups" then "list a group's members" instead
  of interleaving both in one block; the jump-host and BMC reachability
  sweeps had their pointless `$r=`/format-string dropped in favour of reading
  `Test-NetConnection`'s own table output; a no-op `Get-VIServer |
  ForEach-Object { $_.Name }` replaced with `Select Name`; and the two
  `while ($true)` polling loops (VM-restart-elsewhere, AZ-failover) got a
  "Ctrl+C to stop" note so a customer isn't left wondering how to exit them.

## v3.1.4 — 2026-07-29
- **Simplified six more test-plan commands that had grown into programs**
  (#218). Same issue as the ones fixed in v2.9.1/v2.9.3, missed in that
  sweep: TP-015's firewall-flow check (a hashtable-array `ForEach-Object`
  blob building a formatted OPEN/BLOCKED table) replaced with one plain
  `Test-NetConnection` command per zone; the two Cloud Proxy 3-port sweeps
  replaced with three plain per-port commands; three DNS forward/reverse
  `ForEach-Object` blobs (each combining `Resolve-DnsName` twice, a
  conditional, and a format string) replaced with a pointer to TP-006's
  already-simplified two-call method; three datastore-mount-across-cluster
  blobs (ternary + format string) replaced with a plain
  `Get-Datastore -Name` listing and a row-count comparison.

## v3.1.3 — 2026-07-29
- **Set-ESXCoredump.ps1 v1.4.0 — prompt/picker rework** (#221). One shared
  question/hint/default layout across every prompt, with input validated and
  re-asked on a bad answer (port range, vmk name, y/n) instead of throwing or
  silently accepting. `-CollectorAddress` now defaults to the vCenter being
  used. The firewall question moved up with the other inputs so the settings
  summary covers it. Fixed: clusters and hosts shared one number range in the
  interactive picker, so host numbers at or below the cluster count could
  never be selected — they're now `C1..Cn` / `H1..Hn`, unresolved entries are
  reported instead of passed through as a host name, duplicate picks are
  collapsed, and the selection is echoed back before anything is written.

## v3.1.2 — 2026-07-29
- **Fix: Reference section now open by default.** v3.1.1 misread "not by
  default" as "closed by default" — corrected to open unconditionally; still
  a native, user-collapsible `<details>` element.

## v3.1.1 — 2026-07-29
- **Reference section is now collapsible** (native `<details>`/`<summary>`,
  no JS). Closed by default, but auto-opens when the active page is one of
  the Reference docs (or Version Overview) so you're never looking at a
  collapsed section hiding your own current page.

## v3.1.0 — 2026-07-29
- **Leaner sidebar: build guides moved into the Reference section.** The 7
  `step: 'Reference'` docs (Firewall & Ports, Backup Target, Binary Depot,
  Supervisor, ESX Coredump, SSO Configuration, Workbook Mapping) previously
  rendered inline in the flat "Planning flow" list, pushing the actual
  1-through-Delivery sequence down and making the nav feel oversized. They
  now render under the existing "Reference" eyebrow (next to Version
  Overview) instead, so "Planning flow" reads as the short intended sequence
  again. `web/src/components/Sidebar.astro` now filters `NAV` by `step` into
  two groups instead of rendering one flat list.

## v3.0.9 — 2026-07-29
- **Corrected: vCenter does not auto-configure with the Identity Broker**
  (#222). Field-verified 2026-07-29: the doc's earlier claim that vCenter
  federates automatically once SSO/the identity provider is enabled — sourced
  from community write-ups — does not hold in a real 9.1.0.0200 lab. Both
  vCenter **and** NSX Manager need their own explicit click in the Components
  list; neither one auto-configures.

## v3.0.8 — 2026-07-29
- **Confirmed VCF Roles is the actual fleet-wide role mechanism** (#222),
  screenshot-verified against the same 9.1.0.0200 lab: assigning an AD group
  to a VCF Role (built-in: SDDC Viewer/Administrator, VCF Viewer/
  Administrator, or a custom role) grants **vCenter and NSX access
  directly** via "Access Management" on the broker — it's not merely
  layered on top of separate per-product logins as the doc previously
  hedged. Documented the four built-in roles, clarified that `vCenter
  Custom Roles` is a distinct, narrower feature (syncing vCenter's own
  native RBAC roles across every vCenter in the instance, not VCF-Roles
  group assignment), and reframed the NSX-native manual role-assignment
  steps as a fallback rather than the primary path.

## v3.0.7 — 2026-07-29
- **Corrected docs/12-sso-configuration.md against a real 9.1.0.0200 lab**
  (#222). The doc's navigation was sourced from blog write-ups against an
  earlier UI; screenshots from Paul's lab confirmed the actual structure —
  everything lives under **Identity & Access** (sub-nav: VCF SSO Overview,
  VCF Roles, vCenter Custom Roles, IAM Settings), with the overview page's
  **VCF Instances / VCF Management / Other Components** tabs replacing the
  blogged "Component Configuration grid" wording. Also corrected the VCF
  Operations for Networks claim from a flat "doesn't federate with the
  broker" to "conflicting evidence" — the live Other Components tab
  explicitly lists it as an addable candidate, contradicting the blog
  source. Confirmed **VCF Roles** and **vCenter Custom Roles** are real UI
  sections, not just release-notes text (behaviour still unverified).

## v3.0.6 — 2026-07-28
- **New field note: manually decrypting a VCSA `.enc` backup piece** (#223).
  `docs/08-backup-target.md` section 7. Field-verified 2026-07-28: neither
  the commonly-blogged PBKDF2 approach nor the legacy-KDF default (MD5) could
  decrypt a real VCF 9.1 `vpxd.gz.enc` backup piece — both failed with `bad
  decrypt` even with the confirmed-correct encryption passphrase. The working
  command uses the **legacy KDF with `-md sha512`**, matching the hash
  algorithm named in the backup's own manifest metadata. Also flags that an
  unexpectedly small `.enc` file is worth questioning before spending time on
  the decrypt command at all.

## v3.0.5 — 2026-07-28
- **New: fleet SSO configuration build guide** (#222). `docs/12-sso-configuration.md`
  covers the Day-2 *configuration* half that neither `prerequisites.md` (prep
  only) nor `06-deployment-plan.md` story 8.5 (a one-paragraph acceptance
  item) actually walked through: the identity-provider wizard on the VCF
  Identity Broker, federating vCenter (automatic, overrides existing IdP
  config) and NSX (explicit, separate role step), VCF Operations and VCF
  Automation (both explicit; Automation also has an independent native-LDAP
  path, flagged as a fork in the road), Log Management and vSphere Supervisor
  (both via a generic OIDC "Other Component"), the VCF Operations for
  Networks exception (its own separate direct LDAP, no broker federation at
  all), per-product role assignment, and troubleshooting. Cross-linked from
  `prerequisites.md` and `06-deployment-plan.md` story 8.5.

## v3.0.4 — 2026-07-28
- **Set-ESXCoredump.ps1: dropped the redundant per-host confirm prompt** (#221).
  `ConfirmImpact = 'High'` made PowerShell ask "Are you sure?" per host on top
  of the interactive cluster/host picker the script already runs. v1.3.1 uses
  `Medium`, which the default `$ConfirmPreference` doesn't auto-prompt for;
  `-WhatIf` and an explicit `-Confirm` are unaffected.

## v3.0.3 — 2026-07-28
- **Set-ESXCoredump.ps1: interactive cluster/host picker** (#221). Previously
  the host-scope prompt was a blind free-text "type a comma list" with nothing
  to pick from. v1.3.0 lists every cluster (with host counts) and host (with
  its cluster) it found in the vCenter, then accepts `A` for all or a
  comma-separated list of cluster/host numbers or names from that list.

## v3.0.2 — 2026-07-28
- **docs/11-esx-coredump.md: script download in the same table format as the
  other build guides** (#221), matching `08-backup-target.md` /
  `09-binary-depot.md`'s `| Script | What it does |` layout.

## v3.0.1 — 2026-07-28
- **Set-ESXCoredump.ps1: new -SkipInvalidCertificateCheck switch** (#221).
  Self-signed/untrusted vCenter certs (common in lab/PoC environments) hard-
  failed `Connect-VIServer` with only a suggestion to fix it manually. v1.2.0
  adds `-SkipInvalidCertificateCheck` (prompted for if not passed) that sets
  `Set-PowerCLIConfiguration -InvalidCertificateAction Ignore -Scope Session`
  before connecting.

## v3.0.0 — 2026-07-28
- **Set-ESXCoredump.ps1: clearer guidance on SSL connection failures** (#221).
  A self-signed/untrusted vCenter certificate previously surfaced as a raw
  `Connect-VIServer` exception. v1.1.3 recognizes that failure and points to
  `Set-PowerCLIConfiguration -InvalidCertificateAction Ignore -Scope Session`
  as the fix, when that's expected for the environment.

## v2.9.9 — 2026-07-28
- **Fix: Set-ESXCoredump.ps1 crashed on first run in a fresh session** (#221).
  Under `Set-StrictMode`, referencing `$global:DefaultVIServers` before
  PowerCLI has ever connected in the session throws "variable cannot be
  retrieved" instead of returning empty — hit immediately by the new
  always-prompt-for-vCenter logic. v1.1.2 reads it through a
  `Get-Variable -ErrorAction SilentlyContinue` helper that tolerates it not
  existing yet.

## v2.9.8 — 2026-07-28
- **Set-ESXCoredump.ps1: -VCenter always prompts, even with an existing
  connection** (#221). v2.9.7 only prompted for `-VCenter` when there was no
  existing PowerCLI session; if one existed it was silently reused, which
  could point the sweep at the wrong vCenter in a multi-connection session.
  v1.1.1 always prompts unless `-VCenter` is passed, showing the existing
  connection as the default to accept (blank) or override.

## v2.9.7 — 2026-07-28
- **Set-ESXCoredump.ps1 now prompts clearly for every input** (#221). Previously
  `-CollectorAddress` relied on PowerShell's unlabeled default mandatory-parameter
  prompt, and `-VCenter`/`-CollectorPort`/`-InterfaceName`/host scope/firewall
  check had no interactive path at all if omitted. v1.1.0 prompts for each with
  an explicit, labeled question (defaults shown, e.g. `[default: 6500]`) whenever
  the corresponding parameter isn't passed on the command line — non-interactive
  use (all params supplied, or hosts piped in) is unaffected.

## v2.9.6 — 2026-07-27
- **New: Set-ESXCoredump.ps1** (#221). Automates the per-host half of the new
  coredump build guide — points every host in a vCenter (or a chosen subset)
  at a Dump Collector via `esxcli`/PowerCLI, checks the firewall ruleset,
  supports `-WhatIf`. Deliberately does **not** enable the Dump Collector
  service itself (that's a one-time, manual step on vCenter) — the script
  says so loudly at startup and in its help.

## v2.9.5 — 2026-07-27
- **New: ESX Coredump / Dump Collector build guide** (#221). `docs/11-esx-coredump.md`
  covers a manual, post-bring-up host config step that's in neither the VCF
  Installer nor the workbook: enabling the vSphere ESXi Dump Collector service
  on vCenter, then pointing every host at it (`esxcli`, plus a PowerCLI
  fleet-sweep), the firewall ruleset, verification, and field notes.

## v2.9.4 — 2026-07-27
- **VCFA VCFMS remove-and-reinstall procedure** (#220). `05-day2-deployments.md`
  now documents the remove path when the VCFMS `admin@vsp.local` credential
  cannot be recovered: the three-delete order (VCF Automation component,
  Migration service engine component, then the `vsp-cluster` delete for VCFMS)
  via Broadcom's `cleanup_component.py` (KB 441333), following William Lam's
  worked example. Field-verified 2026-07-27 that VCFA's VCFMS runs its own
  separate Services Runtime, distinct from the fleet-wide one — a broken
  fleet-wide `admin@vsp.local` does not block this cleanup.

## v2.9.3 — 2026-07-27
- **Simplified TP-006's DNS check one-liner** (#218). The `Resolve-DnsName`
  `ForEach-Object` blob had grown into a program, same issue as the three
  commands fixed in v2.9.1. Replaced with the plain two-call sequence
  (`Resolve-DnsName -Type A` then `-Type PTR`).

## v2.9.2 — 2026-07-25
- **"Automatable" hint on test-plan cases** (#218). Cases that can be verified by automated
  tooling rather than by hand now carry an **Automatable** badge — so a tester knows which
  post-deployment checks to run through a tool and which to work by hand. Flows into the CSV
  (new `Automatable` column), the runbook (`_Automatable_`), and the Excel workbook (`[AUTO]`).
  Deliberately generic: the public tool only signals *that* a case is automatable, it does not
  name any specific tool or checks — that mapping is maintained privately.

## v2.9.1 — 2026-07-25
- **Simplified three test-plan commands that had grown into programs** (#218). A test
  plan should give the command, not a script to reason about. Replaced: the CIDR-overlap
  PowerShell blob (bit-shifting subnet math) with "sort the ranges and eyeball it, or use
  a subnet calculator"; the `System.DirectoryServices.DirectoryEntry` bind loop with plain
  `ldapsearch` / `ldp.exe`; and the `TcpClient`/`SslStream`/`X509Certificate2` certificate
  loop with a per-endpoint `openssl s_client … -issuer -dates -ext subjectAltName`. The
  remaining PowerCLI / `Test-NetConnection` / `Resolve-DnsName` sweeps stay — those are
  idiomatic and just automate repetitive lookups.

## v2.9.0 — 2026-07-25
- **Test Plan exports to a real Excel workbook** (#219). New **Download Excel** button
  (primary) on `/tools/test-plan/`, alongside Report / CSV / Runbook. The `.xlsx` is
  laid out like a field verification workbook so anyone who has filled one in can pick
  it up cold: **Title**, **Summary**, **Version** sheets plus **one sheet per phase**
  (TP-0…TP-6, per-WLD sheets suffixed with the domain). Each phase sheet has the
  familiar stats header block (Completed / % Actioned / % Passing / % Critical Failure
  / …) as **live COUNTIF formulas**, a **Status dropdown** (P / F1 / F2 / NA), green/
  red/amber/grey conditional formatting, section band rows from the epic/story
  grouping, a frozen header and an autofilter. The **Summary** sheet rolls every phase
  up with cross-sheet formulas and a verdict — so the whole workbook recalculates as
  the customer fills it in, not just at export time.
- **Zero new dependencies.** `web/src/lib/xlsx.ts` is a minimal writer built on the
  browser's `CompressionStream` + hand-written OOXML parts; `web/` still has exactly
  one runtime dependency (astro). The builder is lazy-loaded, so it costs nothing on
  page load. Verified in real Excel (browser-generated file opens with no repair
  prompt; dropdowns, freeze, conditional formats and formulas all live).
- Export only — CSV stays for flat imports into test-management tools. Once the
  workbook is being filled in Excel, Excel is the source of truth; it does not sync
  back into the tool.

## v2.8.1 — 2026-07-24
- **Test Plan cases now carry the actual commands and click paths** (#218). Feedback
  from the first read-through: a step saying "send an unfragmented ping at 8972 bytes"
  still makes the tester go and look up `vmkping -d -s`. Every step that has a command
  now gives it — `vmkping -I vmk1 -d -s 8972 <peer>`, `vdq -q`,
  `get bgp neighbor <peer> advertised-routes`, `iperf3 -c <ip> -P 4 -t 30`,
  `kubectl vsphere login --server=<fqdn>`, plus PowerCLI one-liners that sweep a whole
  cluster — and every GUI check names the exact path
  (**Cluster → Monitor → vSAN → Skyline Health → Retest**). Roughly 400 commands across
  104 cases; only the four genuine paperwork cases (sizing, as-built, results
  completeness, sign-off) have neither, by design.
- Checks sweep the whole estate rather than one host, because *"it worked on the first
  host"* is the recurring false pass — the forward+reverse DNS sweep over a file of
  FQDNs, the per-host datastore mount check, and the `Syslog.global.logHost` check
  across every ESX host.
- PowerShell snippets avoid PS7-only syntax, so they run on a Windows PowerShell 5.1
  jumphost.
- Commands render as inline `code` on the page and survive into the Markdown and CSV
  exports; long one-liners wrap instead of pushing the page sideways.

## v2.8.0 — 2026-07-24
- **New interactive Test Plan tool** at `/tools/test-plan/` (#218). The deployment
  plan says what to build and the tracker says how far you got; this says how you
  prove it works. `web/src/lib/test-plan.ts` takes the **same `Selection`** as
  `deployment-plan.ts`, so the scope set in the export tool drives it, and emits
  phases **TP-0 readiness → TP-1 bring-up → TP-2 config → TP-3 stretch → TP-4 Day-2
  → TP-5.n per workload domain → TP-6 handover**. Every case names the epic and
  story it proves. Per-case `P` / `F1` / `F2` / `NA` with a date stamp and a free-text
  actual-result field; results persist in the browser and save/load as a JSON file
  that carries the scope with it. Critical-only and hide-executed filters.
  71 cases on the default scope, 96 on a full one.
- **Three exports, three jobs.** **Report** is the deliverable: a verdict
  (`ACCEPTED` / `ACCEPTED WITH ACTIONS` / `NOT ACCEPTED` / `INCOMPLETE`), a
  per-phase results table, the open critical failures, the non-critical failures
  carried as actions, the recorded exclusions, and a full results table — with
  the test steps deliberately left out. It also audits itself against the plan's
  own exit criteria and lists passes with no evidence and actions or exclusions
  with no reason, so a clean sheet nobody can stand behind does not leave the
  building. **CSV** is the working sheet (every field including the steps).
  **Runbook** is the full procedure to follow while testing.
- **On-page "How to run this"** — the six-step working method: set the scope once,
  work a phase at a time and respect the gates, run TP-0 before bring-up, record a
  status per case, always fill the actual-result box, then hand over.
- **Written to close the gaps in vendor verification material**, which is
  post-deployment only and silent on: the pre-bring-up readiness gate (E1–E4),
  **Distributed connectivity** (Transit Gateway / VNA — the NSX cases all assume an
  edge cluster and a Tier-0), **stretched clusters** (no witness, no AZ-isolation
  failover), **backup verification** (including the per-vCenter VAMI file-based
  backup VCF does not configure for you), **License Hub and load-balancer
  licensing** (where a *Connected* status still reads 0 used / 0 available),
  **non-vSAN principal storage** (every vendor storage case is vSAN-only), and
  **Supervisor** beyond "the control-plane VMs booted". All case text is original.

## v2.7.4 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: air-gapped VCF Consumption CLI note** (#216).
  Field-verified: in an offline-depot deployment the Supervisor landing page reports
  "VCF Consumption CLI is not found / requested version not available on the server"
  — the same offline-content gap as §5.4, not a missed step. §7.1 step 0 now says to
  download the VCF Consumption CLI from the Broadcom Support Portal and install it on
  the jumphost.

## v2.7.3 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: §7.1 followable validation runbook** (#216).
  Field-verified against a working Supervisor. Seven ordered steps with do/pass for
  each: UI health → API by IP → API by FQDN (DNS + cert SAN) → VCF CLI login →
  namespace + workload scheduling → LoadBalancer VIP reachable from outside (the
  full Avi/External-IP-Block chain) → Avi VS/SE check, plus cleanup. Complements the
  existing summary table.

## v2.7.2 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: hand-built T0 has route re-distribution OFF
  by default** (#216). Field-verified: the guided CTGW wizard sets redistribution,
  but a Tier-0 created by hand for the SE-management overlay does not — so BGP comes
  up Established and advertises an empty route set. §4.5's overlay routing tail now
  makes this the middle of three T0 gotchas, with the two config gates (T1 → Route
  Advertisement → All Connected Segments; T0 → Route Re-distribution → BGP / Tier-1
  Connected) and the `get bgp neighbor <peer> advertised-routes` verification.

## v2.7.1 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: activation-walkthrough learnings** (#216).
  Field-verified end to end today. New **§3.4** — creating the VPC External IP
  Block (NSX *IP Address Blocks*, Visibility = External, or the vSphere Network
  connectivity page) and **attaching it to the VPC Connectivity Profile** (the
  object the wizard reads), the External-Connection allow-list gotcha, and the
  **Default Outbound NAT** decision (on = workload SNAT egress; off = routed
  workloads; VIP comes from External IP Blocks either way; not a Supervisor
  requirement), plus the wizard-caches-NSX-state note (relaunch after changes).
  **§6** gains the big one: **the API FQDN points at the load-balancer VIP from the
  External IP Block, not the management network** — with the enter-FQDN-now →
  activate → read-VIP → create-A/PTR timing.

## v2.7.0 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: reframe §5.3 as the no-depot fallback**
  (#216). The offline-depot seeding recipe (§5.4) is simpler than §5.3's
  local-publisher flow and avoids the manual DCLI item-type fix (the depot bundle
  ships proper lib.json/items.json), so §5.3 is now clearly the path for sites
  **without** an offline depot, with reciprocal signposts between the two and the
  heading/anchor updated ("Air-gapped fallback"). Stale in-page link to the old
  §5.3 anchor fixed.

## v2.6.9 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: document the VKR-vs-Supervisor download
  asymmetry in §5.4** (#216). Unlike the Supervisor content (a support-portal zip),
  **VKR has no support-portal bundle** — the Kubernetes release images live on the
  CDN (`wp-content.broadcom.com`) and are mirrored with a lib.json/items.json
  walker script, hosted under `PROD/COMP/VKR/`; only the VKS Configuration
  Manifests / AddonRepository YAML are on the portal. Notes that the job shrinks by
  scoping to shipped-version→latest (≈ v1.34.2, not the full back-catalogue) and
  that 9.1.1 removes the manual mirror. Same web-worker ownership (403) caveat
  applies.

## v2.6.8 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: §5.4 gains the offline-depot seeding
  recipe** (#216). Field-verified today. Concrete steps to seed the Supervisor
  Images library onto an offline depot: download the `VMware-vSphere-Supervisor`
  bundle, extract under `PROD/COMP/SUPERVISOR`, fix ownership, prove it serves,
  subscribe and assign, verify the tree. Calls out two traps: **copying
  `chown apache:apache` onto an nginx depot** (owner must match the web worker —
  `apache` / `nginx` / `www-data`, else 403 and an empty "synced" library), and
  **VKR being a ~500 GB mirror that is not an activation prerequisite** (it is for
  VKS guest clusters). Community-script caution added.

## v2.6.7 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: clarify the SE storage policy is on the
  Service Engine Group, not the Cloud** (#216). Field-verified — the NSX Cloud
  object has no storage-policy field; it lives on the Service Engine Group
  (Infrastructure → Cloud Resources → Service Engine Group), alongside placement
  scope and affinity. §4.5 #3 updated with the location and the not-on-the-cloud
  note.

## v2.6.6 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: SE OVA is pushed immediately on save**
  (#216). Field-verified: as soon as you save the vCenter/content-library config on
  the NSX Cloud connector, Avi pushes the Service Engine OVA into the library — it
  is not deferred to first SE deployment. Documented in §4.5 as a pre-activation
  checkpoint (confirm the SE OVA item appears in the library before activating).
  The full §4.5 required config set is now field-validated to bring a
  VCF-Ops-managed NSX VPC cloud connector green.

## v2.6.5 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: correct the SE content library — it is
  hand-built, not VCF-Ops-created** (#216). Field-verified: v2.6.4 said VCF
  Operations pre-creates the Avi Service Engine content library; it does not. You
  create an (empty) content library on the vCenter by hand and point the NSX Cloud
  connector's vCenter config at it — Avi then uploads the SE OVA and clones SEs
  from it. §4.5 requirement #2 and the short-version summary corrected.

## v2.6.4 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: note the Avi SE-image content library in
  §4.5** (#216). Field-verified — the NSX Cloud connector's vCenter/compute config
  requires a **content library holding the Service Engine OVA** (Avi clones SEs
  from it; no library = no SE deployment). Flagged as a *third* content library,
  distinct from §5's Supervisor Images and VKS libraries, and pre-created on the
  VCF-Ops path. Short-version summary updated to include it and the data-network
  transport zone.

## v2.6.3 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: correct the data-network line in §4.5**
  (#216). Field-verified — the Avi NSX Cloud config *does* require a **data-network
  transport zone** (select the workload overlay TZ), even in VPC mode; what the VPC
  handles is the data **segments/IP pools**, not the transport zone. Earlier text
  said "you do not configure the data network", which was too broad. Now: data TZ
  yes, data segments no — plus the notes that the data TZ need not match the
  management TZ and must be in the transport node profile of the ESXi hosts where
  the SEs run.

## v2.6.2 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: §4.5 gains "Building the overlay
  SE-management network — the routing tail"** (#216). Field-verified today.
  Choosing an overlay SE-management segment means it sits behind a Tier-1 and
  still has to reach the Avi Controller/vCenter/NSX on the management network — so
  if the management network is its own VRF, you need a route into it: a **dedicated
  Tier-0** peering the management VRF (or a VRF gateway), on the existing Edge
  uplinks. Documents the two settings that bite (make the T0 **Active/Active**
  since it carries no stateful services, unlike the CTGW A/S Transit Gateway; and
  **advertise BGP in both directions**), the build order, a reachability test to
  run before touching Avi, and the **VLAN-backed no-T0 alternative**.

## v2.6.1 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: SE management network is a hard
  prerequisite; IPAM correction** (#216). Field-verified on a live VCF-Ops-managed
  Avi today. §4.5's required list was reworked: **you must build a management
  network on NSX for the Service Engines** (a management transport zone + overlay
  segment behind a Tier-1, or a VLAN segment, with an IP pool) and select it on
  the Avi NSX Cloud connector — **VCF Operations leaves this blank**, so the
  connector sits red with *"Configured management transport zone ''"* and no SEs
  can deploy until it is set. Corrected the earlier error that listed a
  **placeholder IPAM profile as required**: IPAM is **not** required for VPC
  networking — the VIP comes from the **VPC External IP Block**, which is therefore
  a pre-activation dependency built in the §3.3 connectivity profile (the wizard
  only selects it). §3.3 now notes the External IP Block doubles as the Avi VIP
  source; pre-flight gate line corrected to match.

## v2.6.0 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: new §4.5 "Post-deploy configuration
  (VCF-Ops path)"** (#216). Answers "how much Avi setup do we actually have to
  do?" On the VCF-Operations path the required manual list is short and
  Broadcom-documented — **IPAM placeholder profile, NSX Cloud connector (VPC
  mode), and the Service Engine Group Default-Group** — with a verify-before-build
  note because VCF Ops pre-creates parts of the cloud connector. The longer field
  walkthroughs also include **DNS profile / Avi DNS listener / external DNS
  delegation** (GSLB only), the **Avi Management Pack** (monitoring), and the
  **single-node feature flag** — all fenced here as optional, not Supervisor
  prerequisites. Limitations subsection renumbered §4.5 → §4.6; pre-flight gate
  gains the post-deploy line. Sources: Configure the NSX Cloud connector (Avi
  9.1), Getting Started with Avi (9.1), Amaya Citta's VKS-9.1 write-up.

## v2.5.9 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: split §4 by Avi deployment model** (#216).
  Field-verified today: §4 previously read as one manual runbook (from the 9.0
  standalone book), but the 9.1 default is **VCF-Operations-managed Avi**, where
  VCF Ops owns the whole lifecycle — controller deploy, NSX cloud connector,
  Supervisor registration, and **certificate generation + trust propagation to
  NSX and vCenter**. A new callout at the top of §4 distinguishes the two models
  and warns that on a VCF-Ops-managed controller **replacing the certificate in
  the Avi UI breaks NSX trust** (re-importing the thumbprint by hand does not
  restore it); the clean recovery is to **revert to the VCF-Ops-generated cert**,
  else re-drive via VCF Operations. §4.4's manual CN/SAN steps are now fenced as
  **standalone-only**, and the pre-flight cert line is model-aware (VCF-Ops:
  NSX cloud connector green; standalone: hand-built CN/SAN). Adds the 9.1 Avi
  release notes, the "deploy from VCF Operations" page, and Amaya Citta's VKS-9.1
  write-up as sources.

## v2.5.8 — 2026-07-23
- **`docs/10-supervisor-enablement.md`: added the Avi Controller certificate step**
  (§4.4, #216). Supervisor requires a **custom** Controller certificate — the
  default cannot be used, and a private-CA-signed one can make the deployment hang
  with the Avi config silently unapplied, so self-signed is the low-risk path. The
  section pins down the field that actually gates activation: the **SAN** must
  contain the exact IP/FQDN you give Supervisor as the Controller endpoint (put
  **both**), while the **Common Name** is just the Controller's access FQDN
  (cluster VIP for a 3-node deployment). Pre-flight gate updated to check the cert
  is created and assigned.

## v2.5.7 — 2026-07-22
- **New build guide: `docs/10-supervisor-enablement.md`** (#216). `prerequisites.md`
  said *what* a Supervisor needs and `06-deployment-plan.md` carried the stories,
  but nothing covered *how to enable one*. The guide follows the shape of `08`/`09`:
  decide the shape → pre-flight gate → build the Centralized Transit Gateway →
  Avi (only if used) → content library → the wizard screen by screen → validate →
  field notes. Primary path is **VPC networking with a Centralized Transit
  Gateway plus Avi**; Distributed TGW, classic NSX segment and vDS are documented
  as alternatives.
- **"Centralized" is ambiguous, and getting it wrong changes the day** (#216).
  The guide opens by separating the **Centralized Transit Gateway** (a VPC
  connectivity mode, UI-driven and fully 9.1-documented) from **classic NSX
  Segment Networking**, which per the 9.1 release notes is **no longer deployable
  from the vSphere Client UI — API only**, and whose only current requirements
  documentation is the 9.0 Avi book.
- **The 9.1 content-library change is called out as its own section** (#216).
  The public CDN (`wp-content.vmware.com` / `wp-content.broadcom.com`) is no
  longer used; with the VCF Software Depot configured the default VKS library is
  created **automatically on first enablement**, so the real pre-flight question
  is whether the depot is configured — not whether someone built a library.
  Manual creation is the fallback.
- **Claims are marked `[documented]` or `[field-reported]`** (#216). The widely
  repeated `/16` private-transit-gateway requirement has **no TechDocs or KB
  backing** — the 9.0 page that might have carried it has been withdrawn — so it
  is recorded as field-reported with the reasoning for sizing `/16` anyway, and
  explicitly not to be presented to a customer as documented.
- **Ordering traps that cannot be fixed afterwards** (#216): the Avi
  Default-Group must be correct **before** activation (AKO creates one SE Group
  per Supervisor and later Default-Group edits do not propagate), Avi is
  unsupported in **vCenter Enhanced Linked Mode**, a stretched vSAN cluster gives
  a **single-zone** Supervisor with no conversion path, and the control-plane
  size can **only scale up**.

## v2.5.6 — 2026-07-22
- **`06-deployment-plan.md` had drifted from the export tool, and nothing was
  watching** (#215). The doc gains **story `8.2a`** (License Hub — deploy and
  load licences, *before* any Avi controller) and **`8.3a`** (onboard the
  controller, assign licences, switch it to On-prem License Hub), the note that
  licensing can pull E8 in **with Day-2 switched off**, the Avi controller's
  **first-login wizard** (including the restore-critical Passphrase), and the
  per-WLD onboarding story in E9. The old License Hub sub-bullet — *"three VMs
  and ~9 IPs"* — is replaced by the real chain.
- **A drift guard, not just a fix** (#215). `web/scripts/check-plan-sync.mjs`
  runs the actual generator across four representative selections and fails if
  it emits a story the doc does not document. Wired into **`prebuild`**, so it
  runs on every local *and* CI build with no workflow change — and it was
  verified to fail on a deliberately removed story before being trusted.
- **The doc stays hand-written** (#215). The guard checks *completeness*, not
  content: `06` is deliberately rich prose (rationale, TechDocs links, gotchas)
  that a generator would flatten. E9 is exempt by design and says so — its Avi
  and licensing stories are numbered by selection, so the doc describes them
  instead of giving them fixed numbers.
- **The drift ran both ways** (#215) — worth recording, since the instinct is to
  treat the doc as the laggard. The doc carried the **correct** Avi placement
  from #174 while the *tool* kept the wrong one until #212; then the tool gained
  the License Hub stories in #213 while the doc had none. Either side can be
  wrong, which is why the pre-commit checklist now names the pair.
- The **tracker needed nothing** (#215): it imports `selectedEpics` from the same
  module and has no scope controls of its own, so it inherited #213 for free.

## v2.5.5 — 2026-07-22
- **The deployment-plan tool never mentioned License Hub** (#213). The sizer has
  budgeted its footprint since #176, but a generated plan — the artefact people
  actually work from — never told anyone to build or license it. Two stories now
  **bracket the Avi deploy**, per the real sequence: the hub must exist and hold
  licences **before** a controller is built (`8.2a`), and the controller can only
  be **onboarded and licensed after** it exists (`8.3a` for Automation's Avi, and
  a matching story in each Supervisor-Avi workload domain).
- **New `vDefend in scope` toggle** (#213), gating on **vDefend OR Avi** — the
  same condition the sizer uses. Deliberately **not** filed under Day-2 fleet
  components: those come from the *Deploy Fleet Management Day-N* sheet, and
  vDefend/SSP comes from outside VCF fleet management entirely.
- **E8 is now pulled in by licensing as well as Day-2** (#213). A Supervisor-Avi
  fleet with no Day-2 work selected previously had nowhere for the licensing
  stories to live, so they would have silently vanished; that case now emits a
  focused *"Licensing prerequisites"* epic containing only the hub deployment.
- **Existing story IDs are unchanged** (#213) — the new stories use suffixed IDs
  (`8.2a`, `8.3a`) so saved tracker progress, which keys on
  `${epicId}:${storyId}`, still maps.
- The hub story also carries the **brownfield gate**: if the site already runs
  Avi, migrate the entitlement on the Broadcom Support Portal **before**
  upgrading, because 32.1.1 starts a 90-day clock that overrides existing
  validity dates (#211).

## v2.5.4 — 2026-07-22
- **`05-day2-deployments.md` covered neither Avi nor License Hub** (#208) — the
  two largest Day-N appliance sets in a vDefend/Avi deployment. Section B is
  scoped to the *Deploy Fleet Management Day-N* sheet, and neither comes from it,
  so a reader planning Day-N work got a complete-looking list that was missing
  both. New **B.3 — Deployed outside VCF fleet management** compares them side by
  side (when, deployed from, software source, footprint, addresses, DNS) and
  **points at `prerequisites.md`** rather than restating it, so the two files
  cannot drift apart.
- **New decision-gate row `D6`** (#208): *is vDefend or Avi in scope?* — the
  question that surfaces both, asked where the other Day-N scope questions are.
- **Section E gains a nine-item checklist** for these two (#208), covering the
  things the fleet Day-N workflows never check: the Avi cluster FQDN resolving
  first, the depot sync, the License Hub pool-then-DNS ordering, the ~9.5 GB
  manual download, certificates for every connection, the DFW exclusion, and the
  restore-critical Avi passphrase.
- **Section F gains three owners** (#208), including the **vDefend / DFW policy
  owner** for the License Hub exclusion — a distinct role from the perimeter
  firewall team, and one the matrix did not previously represent.

## v2.5.3 — 2026-07-22
- **The AD bind account is a shared dependency — a rotation breaks every
  consumer at once** (#210). Field-verified: a changed bind password took down
  all AD authentication to the Identity Broker; updating it restored logins. The
  docs covered creating the account and naming a password owner, but nothing
  about its **lifecycle**. `prerequisites.md` now states that vCenter, NSX, VCF
  Operations, Log Management and the Identity Broker each cache the credential
  **independently** — so one change breaks all of them, **silently**, until
  someone tries to log in. Either exempt the account from expiry deliberately or
  keep a maintained **consumer list** for rotations.
- **The diagnostic signature, so the next one takes seconds** (#210): *all* AD
  users failing at once **while the service's own health endpoint reports
  healthy** = bind credential or LDAPS trust. The broker's `/acs/health`
  returned `true` throughout, and the UI error (*"Authentication was
  unsuccessful…"*) is anti-enumeration — identical for a wrong password, a user
  outside the search base, a failed bind, or a missing role mapping. Confirm
  with a local-account login and a direct LDAP bind (one-liner included), and
  check **LDAPS certificate expiry** as the other cause of the same symptoms.
- **Intake `C5` now asks for the expiry policy and consumer list** (#210), not
  just a DN and a password owner — an owner alone does not prevent this.
- Sister-repo counterpart: **VCFHealthCheck#298** proposes automated detection
  (active bind probe, bind-password expiry warning, LDAPS certificate expiry).

## v2.5.2 — 2026-07-22
- **Avi 32.1.1 gives legacy licences 90 days, and that overrides their validity
  dates** (#211). TechDocs, verbatim: 25-character serial keys and YAML licences
  are **deprecated**; upgraded or newly deployed 32.1.1 controllers get *"a
  strict grace period of 90 days"* commencing *"upon the initial boot or
  completion of the upgrade"*, and *"this 90-day limit **overrides any existing
  validity dates**"* — their example expires licences that were *"originally
  valid until 2029"*. A site with paid-up legacy licences and years remaining
  gets **90 days** after upgrading. Broadcom's instruction: *"Plan the
  transition … **before initiating an upgrade**."* New intake row **`E16a`**
  makes this a **pre-upgrade gate**.
- **Corrects v2.5.1's reading of the two dates** (#211/#209). They are not a
  general Broadcom cutoff — both are **per-controller clocks started by your own
  deployment**: the licence row is the **30-day keyless evaluation**, the banner
  is the **90-day legacy grace period** from that controller's initial boot.
  That is why they sat two months apart.
- **Licensing an Avi controller is four steps, and step 1 is not in any
  appliance** (#211): upgrade the entitlement on the **Broadcom Support
  Portal** → deploy and register License Hub → allocate the licence and generate
  an activation code (connected) or signed file (disconnected) in the Avi Cloud
  Console → assign it to the controller endpoint. The entitlement upgrade is
  **one-way — an upgraded licence cannot be downgraded**.

## v2.5.1 — 2026-07-22
- **The Avi Passphrase is restore-critical** (#209). Confirmed: it protects the
  controller's configuration backups, so it now gets the same treatment as the
  SFTP **backup encryption passphrase** — chosen up front, password manager,
  **named owner**, and a plain statement that losing it makes every controller
  backup useless. It is set once, in passing, on a welcome screen no VCF-side
  document mentions, which is exactly how it goes unrecorded.
- **Connected still means zero licences — verify the count, not the status**
  (#209). Field-observed: **Connectivity Status: Connected** with a fresh
  refresh timestamp, and **0 Used / 0 Available**, because the licence file had
  not been loaded into the hub. A green indicator is not evidence of a licensed
  fleet — check **LICENSE USAGE**. The controller's ON-PREM LICENSE HUB card
  (URL, status, Last Refresh, **REFRESH LICENSES**, **DISCONNECT**) is the place
  to verify the join.
- **Legacy licences may carry two different dates** (#209). The banner's
  *"All legacy licenses are scheduled to expire on `<date>`"* and the licence
  row's own **Expiry** were observed to differ by about two months — so the
  banner reads as a **general legacy-licence cutoff**, not a restatement of the
  licence in front of you. Read both and diary both.

## v2.5.0 — 2026-07-22
- **The Avi controller has its own first-login wizard** (#209). The VCF deploy
  is not the end: **System Settings → Email/SMTP → Multi-Tenant**, none of it
  collected by the VCF-side deployment. `prerequisites.md` and intake `E16`
  updated with all three sections and their defaults.
- **A third Avi secret** (#209): a **Passphrase**, separate from the controller
  `admin` and VCF Ops admin passwords the deploy wizard takes. Nothing on the
  VCF side mentions it.
- **The controller's DNS is set at first login** (#209) — resolvers and search
  domain belong in the Step 1 plan even though the deploy never asks.
- **The Multi-Tenant page is an architecture decision disguised as a setup
  step** (#209). Whether **Service Engines are provider-shared or per-tenant**,
  and whether the **IP route domain is shared**, shape how the platform can be
  carved up later. Defaults suit single-tenant enterprise use; a fleet heading
  toward real tenant separation should decide **before** first login.
- **Registered is not licensed — licensing is a six-step chain** (#207/#209).
  Even deployed *and* registered, the hub banners *"The License Hub is
  registered, but no licenses are found."* The chain: deploy → register → **load
  the licence file from the Avi Cloud Console** → onboard each endpoint → assign
  → **switch the endpoint to On-prem License Hub**. Any of the last four left
  undone leaves a healthy, fully-deployed, **unlicensed** fleet. Written up as
  one owned task in `prerequisites.md` and intake `E17`, because stopping at
  "the hub is up" is the natural failure mode.
- **Onboarding an endpoint needs its credentials *and* its certificate**
  (#207). *Endpoint Management → Onboard an Endpoint* takes Type, Endpoint Name,
  Connection Type (**Dynamic** by default), **IP / Cluster IP / VIP / FQDN**,
  Username, Password and a **Certificate**. The hub logs in to every appliance
  it licenses — same shape as the SSP Installer's vCenter connection, same
  consequence: gather certificates up front.
- **The Avi controller must be pointed at License Hub — it does not find it**
  (#209/#175). *Administration → Licensing* offers **Cloud Licensing** or
  **On-prem License Hub**, and the controller stays on **0 Used / 0 Available**
  until someone switches it and the hub assigns it a licence via **Endpoint
  Management**. Deploying the hub is only half the job; the endpoint opts in
  from its own side. Documented from both directions — the Avi section and the
  License Hub section now cross-reference.
- **Avi licences are counted in Service Units** (#209), and the portals split by
  job: **assignment** in the Avi Cloud Console, **split/merge/upgrade** in the
  Broadcom Support Portal → Entitlements.
- **Legacy Avi licences carry an expiry countdown** (#209). The controller
  banners *"All legacy licenses are scheduled to expire on `<date>`"* against a
  **Legacy / Eval** entry with a Service Unit count — the push toward
  subscription licensing through License Hub, and a date worth reading on
  deployment day rather than at expiry.
- **Email/SMTP defaults to None** (#209) — Avi raises events with no path to a
  human out of the box. Wire it into the fleet's alerting standard deliberately,
  or record that Avi alerts live only in its own UI.

## v2.4.9 — 2026-07-22
- **Avi: reserve four IPs, type three** (#209). Settled after a wrong turn in
  v2.4.8 (now **withdrawn** — it claimed a VIP input exists; it does not). The
  wizard takes **Node 1/2/3 IP Address**, then under *"Enter the VIP for cluster
  access"* offers only **Cluster FQDN** and **Cluster Name**. **The VIP address
  is never typed** — it is reached through the FQDN, which is exactly why that A
  record must resolve **before** the deploy. The VIP stays in the IP plan: a
  real address to reserve and exclude from DHCP, just not a wizard input.
  `prerequisites.md`, `01-network-dns-plan.md` and intake `E16` all say this.
- **License Hub instance passwords are `admin` and `audit` — those two only**
  (#207), confirmed by scrolling the dialog; the earlier "there may be more"
  hedge is removed. Two instance passwords on top of the installer's four.

## v2.4.8 — 2026-07-22 — **withdrawn, see v2.4.9**
- ~~Correction to v2.4.7: the Avi wizard does have a VIP field~~ — **this entry
  was wrong**. v2.4.7's original claim was correct.

## v2.4.7 — 2026-07-22
- **The Avi cluster FQDN must resolve BEFORE the deploy** (#209). Stands as
  written — the v2.4.8 challenge to it was withdrawn; see v2.4.9.
- **A Cluster Name is a separate input from the cluster FQDN** (#209) — decide
  both up front instead of inventing one at the wizard.
- **The Avi deploy asks for the VCF Ops admin password too** (#209), on the same
  screen as the new controller `admin`. Avi's own rule, from the tooltip: min
  **15** characters with specials **`(!@#$%^&*()~)`** — recorded rather than
  inferred from the cross-component set.
- **Where Avi is deployed from, and what "optional" means** (#209): **VCF
  Operations → Build → Lifecycle → VCF Instances → *domain* → Manage
  Components**. Verbatim: *"Optional components … are **included in your
  entitlement**. Add-ons are optional appliances that are **purchased and
  managed in separate from the SDDC Manager**."* Avi is an Optional Component —
  entitled, not a separate purchase.
- **The wizard states the per-NSX-instance rule itself** (#209/#174): *"This Avi
  Load Balancer will automatically be deployed and linked to other workload
  domains sharing the same NSX manager associated with `<WLD>`."* The docs
  asserted this; it is now quotable from the product. The deploy also *"will
  create service accounts with NSX Manager and vCenter Server as required"*.
- **Real Small-tier figures** (#209): **96 GB memory, 18 GHz CPU, 1,536 GB
  disk** reserved across the three-node cluster, shown against live cluster
  availability — the Form Factor step doubles as a capacity check.
- **Avi is depot-fed, unlike License Hub** (#209/#205): *"Software bundle is
  downloaded and ready"* (`32.1.1`, ~3.8 GB). Avi cannot be deployed until the
  depot has synced it — the opposite of the SSP/License Hub manual download.

## v2.4.6 — 2026-07-22
- **The Avi Cloud Console endpoint is `portal.pulse.broadcom.com`** (#178).
  Open since the License Hub work began, because the design blueprint named the
  console but never the endpoint and it was not worth inventing. Observed in the
  registration flow. Added to **both** places #178 called out: the Public URLs
  table in `prerequisites.md` and section A.1 of `07-firewall-ports.md`,
  outbound **443**, gated on **vDefend or Avi in scope** and **connected mode**.
- **It is not on Broadcom's Public URLs list** (#178). A proxy allowlist built
  from that TechDocs page alone will miss it — which is precisely how a
  connected-mode hub fails to register on a proxied site.
- **Disconnected mode still needs the portal — from a browser** (#178). Nothing
  in the data centre reaches it, but an administrator must sign in to convert
  registration files into licences. Air-gapped does not mean nobody talks to
  Broadcom.
- **License Hub has its own Proxy Server Setting** (#178). It does not inherit
  the fleet proxy; it has to be pointed at one deliberately. This was #178's
  second open question.
- **A Broadcom customer account is a prerequisite in BOTH modes** (#178/#207) —
  connected logs in with it, disconnected needs someone able to sign into the
  console. An entitlement question, and not the vCenter administrator. Now an
  intake item.
- **The mode is chosen at first login and can be skipped** (#207) — a deployed
  hub can sit unregistered; the product marks **connected** as *Recommended*.
- **Disconnected mode is a standing loop, not a one-time import** (#207). The
  exchange is registration file → activation file → **and a licence still has to
  be generated** (*"Don't forget to generate the license in Avi Cloud Console
  after downloading the activation file"*). Usage reporting reverses it: generate
  a report, upload, import the refreshed licence *"for continued use"*.
- **Endpoint Management names the three endpoint types** (#207): *"NSX Managers,
  Security Service Platform, and Avi Controllers"* — the mix behind the
  120-endpoint scale figure.

## v2.4.5 — 2026-07-22
- **The License Hub deploy wizard, end to end** (#207). Field-observed on SSP
  Installer `5.1.2`. New table in `prerequisites.md` covering all three Configure
  steps — *Define Instance and Required FQDN(s)*, *Select vCenter Parameters*,
  *Configure Connectivity Options* — plus the `Configure → Pre-Checks → Deploy`
  flow. Nothing described the inputs beyond the installer OVA before.
- **Three FQDNs, not one — Step 1 budgeted a third of what is needed** (#207).
  The instance adds an **Instance FQDN** (required — *"Instance FQDN is
  required"*) and a **Messaging FQDN** on top of the installer's own.
  `01-network-dns-plan.md` now says **~9 IPs + 3 FQDNs**, and `ip-dns-plan.csv`
  gains four rows (both instance FQDNs and both IP pools).
- **The two instance FQDNs are pinned to the service IP pool** (#207). TechDocs:
  the Instance FQDN *"must map to the first IP address in the service IP pool"*
  and the Messaging FQDN *"to the second"*. They are not free-standing records —
  **the pool range has to be settled before the DNS records can be requested**,
  which reverses the usual "ask for the names early" order. The service pool's
  first two addresses are therefore already spoken for.
- **An unusual number of one-way doors** (#207). **Instance Name**, **Instance
  FQDN**, **storage policy** and both **IP pools** are all immutable after
  deployment; a rename or re-IP means a redeploy. Called out together in
  `prerequisites.md` rather than left scattered across field descriptions.
- **Encrypted storage policies are not supported** (#207). TechDocs: *"VM
  encrypted storage policy is not supported"* and *"You cannot use third-party
  encryption solutions."* Combined with the policy being immutable, a site whose
  management cluster defaults to encryption has a deploy-time decision to make.
- **TechDocs and the product disagree on the instance password minimum** (#207).
  The documentation says *"Minimum length: 12"*; the shipping `5.1.2` dialog
  says *"At least 15 characters in length"*. A 12–14 character password planned
  from the docs is **rejected at the wizard** — the docs here follow the
  product.
- **A password that passes the OVA can still be rejected by the instance**
  (#207). Two layers, two rules: the **OVA** enforces **min 12** with no
  dictionary words / palindromes / monotonic runs, the **instance wizard**
  enforces **15–128** with none of those extras. `02-intake.md`'s password table
  now carries both rows instead of one. The same split applies to **DNS
  servers** — **3** at the OVA, **5** at the instance.
- **The IP pools are contiguous ranges, not a count** (#207). Both are entered
  as start–end inside one subnet, so an unbroken block has to be free — the
  earlier "~9 IPs" phrasing let you plan scattered spares that will not work.
- **Three deploy-time constraints worth knowing before the wizard** (#207): it
  requires a **distributed** port group (no standard switch), a **content
  library datastore**, and it **reserves resources by default** — TechDocs calls
  the reservation *"required for a production environment"*, so check the
  footprint against management-cluster admission-control headroom rather than
  planning to switch it off.
- **The vCenter connection needs the root CA certificate in hand** (#207).
  *Connect to vCenter* takes FQDN/IP, an **administrator** credential, and the
  **certificate** — pasted as PEM or via **Browse Local Files**. There is **no
  thumbprint prompt and no accept-this-certificate button**, so it must be
  fetched first: the vCenter base URL → *"Download trusted root CA
  certificates"* → unpack the ZIP. Now a jump-host prep item; nothing in the
  docs mentioned it. No least-privilege role is documented — TechDocs asks for
  an administrator.
- **Which certificate from the vCenter ZIP — the docs never say** (#207). The
  trusted-root archive holds several; the dialog wants the **issuer of
  vCenter's machine SSL certificate** (the machine intermediate/root) — the
  VMCA root on a default vCenter, or the enterprise/subordinate CA where the
  machine certificate has been replaced. Picking the wrong file fails the
  connection, so check what signed the machine certificate first.
- **The completion banner is the DNS hand-off** (#207). It names both endpoints
  and says to share the Instance and Messaging FQDN/IP *"with your DNS
  administrator"*, confirming the **Messaging FQDN is real, gets its own
  address, and sits immediately after the instance IP** — the TechDocs
  first/second service-pool rule, observed. It also confirms DNS may legitimately
  follow the deploy.
- **The SSP Installer is welded to its vCenter** (#207). *"Changing the vCenter
  Server's FQDN or IP address after the deployment is not supported"* — the
  remedy is a **new SSP Installer instance restored from a backup**. That makes
  the post-deploy "back up the SSP Installer" step the only migration path for a
  vCenter rename or re-address, not routine hygiene.
- **Ten characters banned from vCenter object names** (#207): `/ , ' = [ ] & %
  \ "` must not appear in the data center, cluster, datastore, resource pool,
  storage policy, DVS or port group the SSP Installer uses. A constraint on the
  **existing** environment — worth checking while the fix is still a rename.
- **The 9 pre-checks, as a pre-flight checklist** (#207). Field-observed, all
  re-runnable via **RERUN PRE-CHECK** so a failure is fixed in place. They
  validate **cluster CPU and memory**, the content-library datastore, the
  storage policy, network configuration, **FQDN/domain**, NTP and **node-pool IP
  reachability** — a useful statement of what has to be true before the deploy
  starts. The domain pre-check is also why DNS is easier created **before** the
  deploy, even though TechDocs allows either order.
- **What the deploy run looks like** (#207): 4 steps, ~28 tasks — vCenter
  Configuration (6, starting with **creating a content library**), **Workload
  Cluster (18)**, Security Platform (3), Metrics (1). TechDocs states no
  expected duration.
- **License Hub needs an NSX DFW *exclusion*, not a port** (#207). TechDocs:
  *"If the License Hub VMs are running in an NSX overlay network, NSX VLAN
  segments, and security-enabled port groups, add the License Hub VMs to a
  firewall exclusion list."* No reason given. Added to `07-firewall-ports.md` —
  the one entry there that is a **policy carve-out** rather than a flow, and it
  belongs to the **vDefend DFW** owner, not the perimeter firewall team. The
  appliance that licenses vDefend being filtered by vDefend is a poor thing to
  discover after the fact.
- **Failure recovery is three different buttons** (#207). **Stop Deployment**
  *"does not undo any previous deployments"*; **Update & Redeploy** *"starts
  from the point it was stopped"* (resume, not restart); **Cleanup** *"removes
  all the previous deployment tasks"*. Normal path is Stop → fix → Update &
  Redeploy. Corrects the previous entry, which described Cleanup loosely as the
  unwind for any failed run.
- **A vCenter outage mid-deploy is the expensive failure** (#207). TechDocs:
  resources already exist, so reset may be unavailable — *"clean up the
  deployment before resetting the configurations"*, and *"If the VMware vCenter
  server is not recoverable, uninstall SSP Installer and deploy a new one."*
  Don't run this deploy in a window where vCenter may be patched or restarted.
- **Post-deploy steps, including a backup** (#207): wait for **Healthy**
  (Troubleshooting Diagnostic if not), **Done**, then in via the **Instance FQDN
  & IP** link with the Configure-step credentials — and **back up the SSP
  Installer**, which TechDocs raises as a step at this point.
- **The 4.5 GB package can be pulled by URL** (#207). *Upload a License Hub
  Package* accepts a **locally hosted URL** as well as a browser upload — the
  better path over a slow link or where the file already sits on an internal
  host. Recorded in `prerequisites.md` along with Package Management's
  in-use / not-in-use tracking.

## v2.4.4 — 2026-07-22
- **What the SSP Installer OVA actually asks for** (#206). Nothing described the
  deploy inputs. New table in `prerequisites.md`: GRUB root password + menu
  timeout, **three required appliance passwords** (`sysadmin` / `admin` /
  `audit`), **FQDN**, IPv4 address, netmask, gateway, **DNS server list**, domain
  search list, NTP server list and **Enable SSH** (**off** by default), on a
  single vNIC with **Static – Manual** IPv4.
- **The SSP Installer needs a real FQDN — Step 1 never budgeted one** (#206).
  Unlike VCF Operations for Networks, its OVA **requires** an FQDN (*"must
  contain a dot character"*). `01-network-dns-plan.md`'s License Hub row now says
  **~9 IPs + 1 FQDN**, and `ip-dns-plan.csv` gains an **SSP Installer** row — the
  template previously had no SSP or License Hub row at all.
- **Only three DNS servers are used, and the rest are dropped silently** (#206):
  *"At most three name servers can be configured (first 3 name servers passed in
  list will be used and all other will be ignored)"*. A site handing out four or
  more resolvers should choose which three rather than letting list order decide.
- **NTP is not marked required — the docs say treat it as required** (#206).
  It is a licensing and security appliance; clock skew breaks certificate
  validation and token exchange.
- **SSP passwords are stricter than the rest of the platform, and validated at
  boot** (#206). Min **12**, ≥5 distinct characters, **no dictionary words, no
  palindromes, no monotonic run >4** — well beyond the min-8 other components
  accept. And *"password strength validation will occur during **VM boot**"*, so
  a non-compliant password **deploys successfully** and forces a change at first
  login instead of failing in the wizard. Added to the `02-intake.md` password
  table and called out in `prerequisites.md`.
- **Storage clarified** (#206): **396 GB thick but only ~7 GB thin** (5.0 GB
  download) — the footprint table's 400 GB is the thick figure.

## v2.4.3 — 2026-07-22
- **SSP / License Hub software is a manual download — and it is two files**
  (#205). `prerequisites.md` covered License Hub's IPs, footprint, scale and
  connected-vs-disconnected but never said **where the software comes from**.
  Verified on the **Broadcom Support Portal** (*vDefend Security Services
  Platform*): you need **both** the **SSP Installer `.ova`** (~5.0 GB) and the
  **License Hub `.tar`** (~4.5 GB) — the OVA is deployed, then the TAR is
  *uploaded to it*, matching the TechDocs step *"Upload a License Hub
  installation package to SSP Installer."* Take them from the **same release
  page** as a matched pair (build numbers differ within a release) and keep the
  portal's SHA2/MD5.
- **Neither comes through the depot** (#205). Stated in both places it could be
  assumed otherwise: the License Hub section, and a callout at the top of
  `09-binary-depot.md` — the Fleet Depot Service and the offline depot are
  **VCF-component scoped**.
- **Air-gapped sites carry three things, not one** (#205). The `.ova`, the
  `.tar` (**~9.5 GB** together) **and** the six-monthly license file. The doc
  previously implied only the licence file was a manual burden.
- **Connected mode reports outbound too** (#205, relates to #178). Added the
  verbatim *"License usage report is consolidated and provided to the Avi Cloud
  Console **every 24 hours**"* alongside the 15-minute inbound poll, since a
  proxy allowlist has to accommodate both directions.

## v2.4.2 — 2026-07-22
- **Real-Time Metrics collects nothing until a policy enables it** (#203).
  `05-day2-deployments.md` B.0 documented the deployment *cost* but not the
  enablement step — and *ESX Top* ships **`Deactivated` (Inherited)**, so a fleet
  can pay the VCFMS scale-up and the maintenance window and still collect
  nothing. New "after deployment" block: **Configurations → Policy Definition →
  Real time metrics → EDIT POLICY**, the **two** object types the editor actually
  exposes (**Host System** with category *ESX Top*, and **vCenter** — **no VMs,
  datastores or clusters**, contrary to secondary summaries of the release
  notes), group-based scoping so 2-second collection is not switched on
  fleet-wide, and the granularity quote (20 s default, 2 s floor for ESX).
- **Correction: Ops for Networks *does* participate in certificate management,
  and its FQDN is mandatory** (#204, correcting #197). B.2 said participation was
  "not established" and framed the FQDN as optional-but-recommended. The
  *Generate CSR* dialog runs for the appliance (`Common Name:
  OPS_NETWORKS-PLATFORM…`) and **`DNS/FQDN SAN` is a required field**. So the
  records are not needed **to deploy**, but are **required at certificate
  replacement** — a site that reads "IP-only" and skips DNS hits a hard stop at
  the certificate pass. A **Large** 3-node platform needs *"FQDNs and IPs of all
  nodes"*. Corrected in `05-day2-deployments.md`, `01-network-dns-plan.md` and
  both `ip-dns-plan.csv` rows.
- **CSR dialog ships with Broadcom's placeholder subject** (#204) —
  Organization `Broadcom`, OU `vcfms`, `Palo Alto` / `CA` / United States, and
  **Key Size 2048**. Noted in `prerequisites.md` next to the bulk-CSR guidance
  from #194: replace them before generating, and check 2048 meets the site's
  crypto policy — otherwise every issued certificate carries it.
- **Greyed-out *Activate Network & Flow Collection* is a stale browser session**
  (#202). After a successful Ops for Networks deploy the checkbox can still read
  *"VCF Operations for networks Appliance is required"*; a **browser restart**
  enabled it with no fleet-side action. Documented with the order of checks,
  because the message invites the wrong conclusion (failed deploy) and the
  obvious "fix" is a second appliance to clean up.

## v2.4.1 — 2026-07-22
- **The sizer's Real-Time Metrics figures were invented** (#200). Checked against
  the pinned workbook: its *Real-time Metrics* row multiplies by a node-count
  cell (`J29`) that **does not exist in the sheet**, so the formula evaluates to
  **0 vCPU / 0 RAM** at every size. The tool had papered over that by inventing a
  node count (2, or 3 on Large) and multiplying it by the VCFMS worker figures —
  producing **48 vCPU / 96 GB** on Medium, a number from no source at all.
- **Replaced with the product's own scale-up delta** (#200). RTM deploys **no
  appliances of its own** — it grows the VCFMS runtime — so the row now shows a
  **node count of 0** and reports the scale-up cost. **Medium (32 vCPU / 43 GB)
  is observed** from the wizard; **Small and Large are derived** from the VCFMS
  worker ratio and are labelled as derived in `docs/04-sizing.md` rather than
  presented as fact.
- **Disk conflict documented rather than silently resolved** (#200): the workbook
  hard-codes **205 GB**, the wizard reports **15 GB** for the same Medium
  instance. The tool reports 205 — the only RTM figure that traces to the
  source — and `04-sizing.md` states the disagreement so a reader comparing the
  tool against the wizard does not assume one is broken.
- **`CLAUDE.md` corrected: `ImportExcel` is not installed** — it is absent from
  both pwsh 7.x and Windows PowerShell 5.1, despite the guidance saying
  otherwise. Replaced with the module-free recipe (treat the `.xlsx` as a zip and
  parse the XML parts), plus a warning learned here: **read the `<f>` formula,
  not just the cached `<v>` value** — a cached `0` may only mean the sheet ships
  with that option set to *Exclude*, and a formula may reference a missing cell.

## v2.4.0 — 2026-07-22
- **Real-Time Metrics is a maintenance-window change, not an add-on** (#199).
  New `05-day2-deployments.md` **B.0**. RTM is not a standalone appliance — it
  lands as extra worker capacity **inside the VCF services runtime**, so
  installing it forces that runtime to **scale up**, and the wizard gates INSTALL
  behind *"Scale-up affects all of the VCF management services components for
  those VCF Instances and the operation must be performed during a maintenance
  window"* plus an *"I am aware of possible service disruption"* checkbox. Also
  captured: the **Real-time metrics size** shown in the review dialog (Medium →
  32 vCPU / 43 GB / 15 GB / **6 IPs**) is the size RTM will be *deployed at*, not
  evidence the runtime has room; a pre-flight checklist; and that RTM installs on
  **all eligible instances** but must be installed **manually** on any instance
  added later. **None of this is in TechDocs** — the *Deploy Real-Time Metrics*
  page covers version support, System Managed Credential and port 443, and is
  silent on scale-up, resources, IPs, windows and disruption.
- **The `/29`-vs-5-IPs version split was cited from an *upgrade* page and applied
  to fresh deploys** (#201). `01-network-dns-plan.md` welded the split and the
  *Add VCF Automation* wizard into one sentence; nothing establishes that the
  split describes a fresh deployment at all. The callout is rewritten to
  **attribute it to the upgrade path explicitly**, and the `/29` now rests on
  what is actually observed — the fresh-deploy wizard asks for a **CIDR**
  (field-verified on `9.1.0.0200`). The source URL is recorded for the first
  time; it had been cited three times as *"TechDocs (Upgrade to VCF Automation)"*
  with **no link**.
- **Fuller quotes from that page** (#201): *"The IP addresses can be contiguous
  or non-contiguous"*, and the **field rename** across the boundary — *VCF
  services runtime nodes **CIDR*** (takes *"a valid CIDR"*) becomes *VCF services
  runtime nodes **IP pool*** (takes *"a CIDR or 5 comma-separated individual IP
  addresses"*). Both are scoped to the upgrade path in the text, not stated as
  general fact.
- **Build numbering: four digits is the real form** (#201). Release notes, the
  Version Overview and the product all use `9.1.0.0100` / `9.1.0.0200` /
  **`9.1.0.0400`**; the upgrade page writes three (`9.1.0.400`) for the same
  train. Docs now tell readers to use the **four-digit** form when checking what
  a fleet runs. Also stated: patch trains are **per component** — on 2026-07-22
  SDDC Manager, VCF Operations, Orchestrator and Log Management are at
  `9.1.0.0400` while **VCF Automation is still `9.1.0.0200`**, so the relaxed
  option is unreachable for Automation on any path.

## v2.3.9 — 2026-07-22
- **The sizer left the bring-up Cloud Proxy out by default** (#198). It was an
  opt-in checkbox defaulting to **off**, while the **License Server — deployed by
  the same bring-up** — was counted automatically. So a default first-instance
  greenfield sizing silently omitted an appliance that will certainly exist, the
  same class of under-count as #176/#177. `vcfOpsCollector` now defaults to
  **on**, with a comment and a hint on the control noting that the Installer
  deploys a unified cloud proxy automatically and that Day-N *additional*
  collectors come on top of it. Existing saved sizings keep whatever they stored.
  It stays a **checkbox on purpose** — an upgrade or existing-fleet sizing may
  already account for the proxy, so the control has to remain untickable rather
  than becoming an automatic row like the License Server.
- **VCF Operations for Networks deploys IP-only — there is no FQDN field**
  (#197). Field-observed and confirmed against TechDocs *Deploy VCF Operations
  for Networks*, whose Parameters page asks only for a password, the **platform
  node IP**, the **collector node IP** and an optional **Dual Stack** toggle —
  **DNS, FQDN and hostname are not mentioned anywhere on it**. Intake `E14`
  already said as much; the planning template and the Day-2 doc had never caught
  up. New `05-day2-deployments.md` **B.2**: records are **not required**, create
  A + PTR anyway for runbooks / firewall rules / log identification, and two
  limits stated plainly — an A record does not make the appliance use that name,
  and Ops for Networks' participation in **fleet certificate management is not
  established**, so no CA-signed cert with that name is promised.
- **Its generated password is shown once and covers three accounts** (#197).
  *"Save password to secure place. You won't be able to see it again after the
  deployment"* — and per TechDocs it is used for **`console-user`, `support` and
  `admin@local`**. Capture it **before** clicking Finish; this is the VCF
  Management side, where there is no reveal API to fall back on.
- **`ip-dns-plan.csv` gains the two missing rows** (#197) — platform node and
  collector node, marked **Day-N (if in scope)** so it is clear they are **not
  needed at bring-up**, with the IP-only / FQDN-optional caveat in the
  description. `01-network-dns-plan.md`'s IP-count row now says the same, so
  nobody plans A/PTR as mandatory.

## v2.3.8 — 2026-07-22
- **The sizer had no VCF Automation size** (#196). #193 fixed the
  deployment-plan tool but never touched the sizer, which modelled Automation as
  a bare checkbox: it inherited the **fleet** `deploymentSize` and took its node
  count from the **fleet** `deploymentModel`. That produced configurations which
  cannot exist — *Small + High Availability* gave a **3-node Small** (Small is
  1 node), *Medium + Simple* gave a **1-node Medium** (Medium is 3 nodes) — and
  it could not express the ordinary case of a Medium/Large fleet running a
  single-node Automation. VCF Automation now has its **own Small / Medium /
  Large selector**, shown when it is included, with the node count derived from
  it via the new `vcfAutomationNodes()` (**Small → 1**, **Medium/Large → 3**).
  The fleet model/size no longer feed the Automation row at all. Saved sizings
  missing the new field fall back to the default rather than erroring.
- **`docs/04-sizing.md`** states the coupling alongside the other component
  caveats, so the sizer's behaviour is explained where the figures are sourced.

## v2.3.7 — 2026-07-22
- **A `$` in the VCF Automation deploy password is silently eaten** (#195,
  follow-up to #192). Field-verified — it cost most of a day. William Lam's
  script assigns the appliance password in a **double-quoted** PowerShell string,
  and PowerShell interpolates `$…` inside double quotes, so `VMware1!$ecret` is
  sent as **`VMware1!`**. No error, no warning, and the deployment **succeeds** —
  leaving a healthy appliance built around a password nobody knows. New callout
  in `05-day2-deployments.md` section D: use single quotes, verify the literal
  value via `$OutputJsonPayload`, and — as the first diagnostic — **try the
  password truncated at the first `$`**. This is a PowerShell quoting trap, not a
  defect in Lam's script; the credit block is unchanged.
- **Why it reads as a broken appliance rather than a bad password** (#195).
  Documented because the misdiagnosis is the expensive part: the Provider UI and
  **SSH as `vmware-system-user`** fail *together* (different credentials, same
  provisioning value), VCF Operations fails to change the password with **"could
  not get a token"**, and a power-cycle changes nothing. Two independent auth
  surfaces down at once reads as a bootstrap fault.
- **Recovery is two-part if you are genuinely locked out** (#195). New
  subsection: [KB
  325916](https://knowledge.broadcom.com/external/article/325916) for the
  console/GRUB root reset (incl. the `faillock` / `pam_tally2` lockout check —
  your own retries may have locked the account), **then** [KB
  419010](https://knowledge.broadcom.com/external/article/419010/unable-to-remediate-vcf-automation-vmwar.html)
  to realign the Kubernetes secret — because `passwd vmware-system-user`
  **misaligns** it and Fleet Management then shows the password **Disconnected**.
  Doing only the first half leaves a differently-broken appliance. KB 419010 is
  scoped to **9.0.x**, so the namespace/secret naming is flagged as verify-first
  on 9.1. "Disconnected" in *Fleet Management → Passwords* also noted as a
  no-SSH diagnostic in its own right.
- **#192 closed out end-to-end.** The VPC deployment **completed**, and the
  instance **registered itself in Components with no manual sync** — the earlier
  absence was lag, not a failure, so that is now stated explicitly rather than
  leaving readers hunting. The verification-status callout no longer says
  completion is unconfirmed.

## v2.3.6 — 2026-07-22
- **The certificate pass is bulk-capable — but must be staggered** (#194).
  Field-verified 2026-07-22 on a real deployment, not a lab. **VCF Operations →
  Fleet Management → Certificates**
  lets you tick multiple components and act on them together (`Generate CSRs`,
  `Download CSRs`, `Replace With Configured CA Certificate`, `Import
  Certificates`, plus *Renew* / *Replace With Imported*), reporting progress per
  batch as an *n/total* counter. But the replace dialog carries a **mandatory
  acknowledgement**: *"Each certificate rotation can trigger automated retrust
  operations across dependent components… wait for any current or ongoing batch
  operations to be completed before starting the next."* So the planning shape is
  **fewer, larger batches with a settling wait between them** — not one sweeping
  fleet-wide action. Story **8.5** said "in one pass" in both
  `06-deployment-plan.md` and the export tool; corrected in both, with the
  acceptance criterion now requiring each batch to have settled before the next
  started.
- **Generate before replace — the replace reuses the *last* CSRs** (#194). The
  dialog states *"Last generated Certificate Signing Requests (CSRs) will be used
  for generating certificate(s)"*, so a stale CSR set is a real failure mode:
  regenerate whenever a SAN or FQDN changed. Also captured: the CA type
  (**Microsoft CA** / **OpenSSL**) is chosen **per replacement operation**, not
  only in the global Configure-CA wizard, and a bulk generate submits every CSR
  at once — an **approval-gated Microsoft CA template stalls the queue** rather
  than erroring. All added to `prerequisites.md` → Certificate Authority.
- **A failure does not stop the batch** (#194). Field-verified 2026-07-22: an
  **NSX Manager** replacement failed and the rest kept progressing. A batch is
  **partial-success by design**, so the *n/total* counter is the only signal
  something did not land — read the final count and the task list rather than
  treating "the batch finished" as "the fleet is certified", and re-run the
  failed components as their own batch once the current one has settled.
- **NSX Manager rotation vs. a running NSX backup** (#194). The failure above
  was an NSX Manager with an **NSX backup in progress**. Suspected — **not
  confirmed** — that the rotation triggers a backup and does not wait long
  enough for it. Documented as an observation with a mitigation (check for a
  running/scheduled NSX backup, give NSX Manager its own batch), not as a
  mechanism.
- **Corrected: the #189 / #190 / #192 VCF Automation findings were field, not
  lab.** The v2.3.0, v2.3.1 and v2.3.5 entries and the matching passages in
  `05-day2-deployments.md` said "Lab-verified" / "Confirmed in the lab"; that
  work was done on a **real deployment**. Reworded to `Field-verified` /
  `Field-confirmed` in nine places. No environment-identifying detail added —
  the evidential weight is the only thing that changes. (Older `Lab-verified`
  claims elsewhere in this file predate that work and are untouched.)
- **Auto-renewal is not on by default** (#194). The certificate list carries an
  **Auto-renewal Status** column, observed **Deactivated** across a fresh 9.1
  fleet. Noted in `prerequisites.md` so expiry ownership is assigned rather than
  assumed.

## v2.3.5 — 2026-07-21
- **"There is no NSX VPC option" was wrong** (#192). `05-day2-deployments.md`
  section C stated flatly that VPC placement did not exist. **Field-verified
  2026-07-21:** VCF Automation deployed onto an **NSX VPC subnet** via the Fleet
  LCM API — validation passed, node VMs landed on the VPC portgroup, the cluster
  came up and the Provider Management UI serves at `/provider`. Broadcom's design
  library documents the pattern too ([VCF Automation instance types —
  deployment](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/vcf-automation-deployment-models-9-x/vcf-automation-instance-types/deployment.html)):
  a **DMZ VPC** for external-facing services, a **Mgmt App VPC** for the VCF
  Automation appliances, and a **Transit Gateway** between them and upstream,
  with east/west firewalling on the app VPC. New section C subsection covering
  it, plus a fifth placement in the deployment-plan tool.
- **Generalised: at Day-N *every* non-shared placement is API-only** (#192). The
  Day-N *Add VCF Automation* wizard has **no network picker at all** — it asks
  only for the runtime nodes CIDR and the FQDNs, and always uses the management
  network. So Dedicated Management Network, NSX Overlay Segment, NSX VLAN
  Segment **and** NSX VPC all require the Fleet LCM API. VPC is not a special
  case. **The exception:** the VCF Installer's *deploy deferred components* path
  (the *Management Components Custom Networking* toggle at bring-up) **does**
  place onto a prepared vDS / NSX segment from a UI — a different wizard at a
  different point in the lifecycle, and worth choosing before bring-up. The
  deployment-plan tool now emits the API task set for **all** non-shared
  placements, not just the VPC.
- **VCF Automation size *is* the deployment model** (#193). The tool offered
  `Single-node` / `HA cluster` with no size concept, implying two independent
  axes. TechDocs [VCF Automation
  Models](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/vmware-cloud-foundation-concepts/vcf-automation-deployment-models.html):
  Simple is *"Single node. Applies to small appliance size"*, High Availability
  is *"Three node cluster. Applies to medium or large node sizes"*, and resizing
  small → medium/large *"automatically scales the deployment out to 3 nodes"*.
  Hence the Fleet LCM payload carrying only `"size"` and no HA flag. The
  selector is now **Small (1 node) / Medium (3) / Large (3)**, with legacy saved
  plans mapped (`single`→`small`, `ha`→`medium`) so existing files and tracker
  progress still load. Documented in `05-day2-deployments.md` section D.

## v2.3.4 — 2026-07-21
- **Step-by-step for the non-management VCFA deployment** (#192). The section D
  subsection gains an explicit **Step 0 — the target network must already
  exist**: the API takes a *reference* to an existing network, it does not
  create one. Create the NSX **VPC subnet / overlay segment** first, wait for it
  to **realise in vCenter** (no MoRef until it appears there), check the return
  path, and create both A + PTR records — pre-validation resolves them, so they
  must exist first. Then **Step 1 — get the `networkMoId`**, with the
  `Get-VDPortgroup` one-liner (and the vSphere Client address-bar fallback for
  when PowerCLI is not available), plus which VPC default subnet to target
  (`vm-default-<hash>`, not `pod-default-<hash>`).
- **Mirrored William Lam's deployment script for air-gapped use** (#192). New
  **`tools/third-party/`** directory (`web/public/scripts/` is gitignored and
  regenerated at build time, so a mirror placed there would not survive a clean
  checkout); the `prebuild` step now copies `tools/third-party/*` to the site
  alongside `tools/*.ps1`.
  `tools/third-party/fleet_lcm_deploy_vcf_automation_to_different_network.ps1`
  — **© 2022 William Lam, redistributed unmodified under the BSD 2-Clause
  Licence**, with the full licence text alongside as
  `LICENSE-lamw-vmware-scripts.txt`. The only change is a provenance header
  carrying the copyright notice, the upstream URL, the mirror date and the
  **SHA-256 of the pristine upstream file** so the copy can be verified against
  the original. Docs and README link the **GitHub original first** and label the
  mirror as frozen; it does not track upstream. Everything else under
  `web/public/scripts/` is this project's own work — this one is not.

## v2.3.3 — 2026-07-21
- **Deploying VCF Automation to a non-management network is API-only** (#192).
  New `05-day2-deployments.md` section D subsection. The Fleet LCM **UI can only
  place VCFA on the management network** and only accepts a **CIDR** for the
  node addresses (smallest legal input a `/29` — 8 addresses for a component
  that needs 5). VLAN portgroup, NSX overlay segment and **NSX VPC subnet**
  placements are **API-only**, and the API takes an explicit list of 5 IPs.
  Covers: the exact pre-validation failure text and why it is **not** saying the
  placement is unsupported (the deployment network is never *declared* — the
  fields do not exist in the UI); the declaring fields `networkMoId` /
  `gatewayCidrIpv4` / `ipv4Pool.addresses`; **NSX VPC subnets appear as
  `DISTRIBUTED_PORTGROUP`**, not `OPAQUE_NETWORK` (N-VDS era); the five API
  calls and the **two different hosts** (auth on the VCFMS runtime, everything
  else on fleet lifecycle); the `admin@vsp.local` token account (**VSP** = VCF
  Services Platform); and the depot / **VCD Migration Engine** and
  new-deployments-only prerequisites. Plus a **watch-the-right-task-list**
  callout: an API-initiated deployment appears under **SDDC lifecycle**, not
  Fleet lifecycle, so it can look like it never started.
  **Credit: William Lam** — approach, endpoints and payload shape are from his
  post and `fleet_lcm_deploy_vcf_automation_to_different_network.ps1`, cited
  inline.
- **Verification status stated, not overclaimed** (#192). Confirmed through
  validation `SUCCEEDED` → deployment task progressing → **bootstrap VM present
  in vCenter on the target VPC portgroup** (the stage that proves the placement
  was *honoured*, not merely accepted). End-to-end completion was **not** yet
  confirmed at time of writing and the section says so.
- **Fixed a leftover contradiction from #190.** The section D two-FQDN callout
  still read *"resolving into the Automation `/29` node range"* — reversed in
  #190 and missed in that pass. Now says **outside** it.
- **Non-management deployment checklist** added to `05-day2-deployments.md`
  section E, including the item pre-validation does *not* cover: the return path
  from the target network to SDDC Manager / vCenter / VCF Operations.

## v2.3.2 — 2026-07-21
- **Automation's two CIDRs separated, and the v2.3.1 "unverified" flag resolved**
  (#190). TechDocs research settles it: VCF Automation has **both** an
  **internal cluster CIDR** (`198.18.0.0/15`, or `240./250.`) *and* a
  **routable nodes CIDR**. The internal one is real but **API-only** —
  `internalClusterCidrIpv4`, set via the **fleet lifecycle API / JSON spec**
  (it appears in the services-runtime redeploy payload next to `platformFqdn`),
  which is why it is absent from the *Add VCF Automation* wizard. So
  `05-day2-deployments.md` section D was **right** — just mislabelled as a
  wizard input. The v2.3.1 "verify before relying on it" note is replaced with a
  two-row comparison table.
- **New: the contiguous `/29` is version-dependent** (#190). TechDocs *Upgrade
  to VCF Automation* — `9.1.0.0`–`9.1.0.300`: *"verify that you have a dedicated
  CIDR … For example, a /29 subnet mask as VCF Automation requires 5 IP
  addresses"*; **`9.1.0.400` and later**: *"verify that you have dedicated 5
  unique IP addresses"* — no contiguous block required. Documented in
  `01-network-dns-plan.md`, `05-day2-deployments.md` and `ip-dns-plan.csv`; a
  `/29` stays the tidier choice and is valid on every version.
- **Non-overlap rule quoted** (#190). TechDocs: *"The IP addresses and FQDN for
  the VCF services runtime instance for VCF Automation must be unique. You
  cannot reuse the CIDR block and FQDN from the VCF services runtime instance
  for VCF management services."* — independent confirmation of the #189 two-FQDN
  fix, now cited in `01-network-dns-plan.md`.
- **Rainpole sample:** Automation services-runtime FQDN renamed
  `flt-autosvcs01` → **`flt-vcfa-sr01`**, matching Broadcom's own Rainpole
  example in the redeploy API docs.

## v2.3.1 — 2026-07-21
- **Both VCF Automation FQDNs resolve *outside* the services-runtime nodes
  `/29` — `+2` VM Mgmt IPs** (#190, follow-up to #189). The *Add VCF Automation*
  → **Parameters** step states it inline: *"VCF Automation FQDN and VCF services
  runtime FQDN must resolve to IP addresses that fall outside of the provided
  CIDR."* Field-confirmed that the **VCF services runtime nodes CIDR** field takes
  a **routable `/29` from the VM Management subnet** — so the `/29` is for the
  **nodes only** (IP-only, **no DNS records**) and the Automation appliance FQDN
  and Automation's own services-runtime FQDN each need a **discrete VM Mgmt IP
  on top of it**. Corrects the `-> (VCF Automation /29 range)` example added in
  v2.3.0 **and** the older `VCF Automation -> (from /29)` row in the Rainpole
  sample, which predates #189. VM Mgmt IP budget **~30–48 → ~32–50**. Updated
  `ip-dns-plan.csv` (both FQDN rows + a new IP-only `/29` row),
  `docs/01-network-dns-plan.md` (IP-count table, totals, A/PTR sources, new
  callout), `docs/05-day2-deployments.md` (section D callout) and the
  deployment-plan tool's Automation story.
- **Flagged as unverified:** `05-day2-deployments.md` section D still describes
  the Automation *cluster CIDR* as an **internal** `198.18.0.0/15` network.
  Whether that is a **separate** wizard field from the routable `/29`, or a
  conflation in this repo, is unconfirmed — the row now carries an explicit
  "check before relying on it" note pointing at #190 rather than being silently
  rewritten.

## v2.3.0 — 2026-07-21
- **Two VCF services-runtime FQDNs, not one — v1.4.2 reversed** (#189).
  Field-verified and confirmed verbatim against the TechDocs
  [First VCF Instance FQDNs and IP Addresses](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/planning-and-preparation/vcf-components-fqdns-and-ip-addresses/first-vcf-instance-fqdns-and-ip-addresses.html)
  table, which lists the row *"VCF services runtime — 1 FQDN\*"* **twice**: once
  under **VCF Automation** and once under **VCF Management Services**. The
  v1.4.2 removal under #110 ("Automation's own services runtime is a hidden /
  internal component — it does not have or need an FQDN") was **wrong**;
  Automation's runtime needs its own lowercase FQDN, resolving into the VCF
  Automation `/29` node range. Intake `E10`/`E14` and the mapping already had
  this right since #111 — only the DNS/IP planning list was left with one row.
  Restored across `ip-dns-plan.csv` (both rows now name their parent component;
  new `sfo-m01-autosvcs01` row, E10), `docs/01-network-dns-plan.md` (IP-count
  table + A/PTR table — which was missing the **fleet** runtime record too —
  plus a "two runtimes" callout), `docs/05-day2-deployments.md` (section D
  callout), the Rainpole sample, and the deployment-plan tool's VCF Automation
  story (a task calling out both FQDNs).

## v2.2.9 — 2026-07-20
- **`Get-VCFCredentials.ps1` v1.2.0 — VCF Management account inventory** (#188).
  New `-VCFOps` mode lists the management-plane password *accounts* (VCF
  Operations, Automation, VCF services runtime — component / username / account
  type / expiry). **No secrets**: that side has no reveal, by design. Takes a
  plain `-Credential` (VCF Operations local account) just like SDDC Manager mode:
  it mints an Ops token and calls `/suite-api/internal/passwordmanagement/
  passwords/query` with the `X-Ops-API-use-unsupported` flag — the scriptable
  path (the `/vcf-operations/rest` UI path would need a live browser session).
  Auth recipe borrowed from VCFHealthCheck. Verified live against the lab. Docs
  (`05`) + README updated to describe both modes.

## v2.2.8 — 2026-07-20
- **`Get-VCFCredentials.ps1` is now a downloadable site tool** (#188). Added a
  **G. Helper scripts** section to `docs/05-day2-deployments.md` linking the
  download (`/scripts/Get-VCFCredentials.ps1`, auto-copied at build like the
  backup/proxy tools), with an ESXi example and a callout that VCF Management
  (VCF Operations) passwords are rotation/expiry-only and cannot be read back.
  Sign-off scope updated A–F → A–G.

## v2.2.7 — 2026-07-20
- **New tool: `tools/Get-VCFCredentials.ps1`** (#188). Read-only retrieval of the
  credentials SDDC Manager stores and rotates for its managed components (ESXi,
  vCenter, NSX Manager/Edge, PSC/SSO, backup) via the documented Credentials API
  (`POST /v1/tokens` → `GET /v1/credentials`) — the same endpoint PowerVCF's
  `Get-VCFCredential` uses. Server-side `-ResourceType` filter plus client-side
  `-ResourceName` / `-AccountType` / `-CredentialType`; passwords **masked on
  screen by default** (`-ShowPasswords` reveals, `-ExportCsv` writes the full
  inventory). Never writes. 5.1-safe (ASCII, own cert policy). Verified against a
  live VCF 9.1 lab (22 credentials across 6 resource types). Covers the SDDC
  Manager path; the VCF 9.1 Fleet/VCF Management credential endpoint is a
  deliberate follow-up pending lab confirmation.

## v2.2.6 — 2026-07-19
- **Version Overview: move Fleet Lifecycle Management into Management too**
  (#187 follow-up). Completes the lifecycle regrouping from v2.2.5 — Operations
  now holds only VCF Operations, VCF Operations for Networks and VCF Operations
  HCX. Display grouping only; version unchanged.

## v2.2.5 — 2026-07-19
- **Version Overview: move SDDC Lifecycle, Salt Master, Salt RaaS and Software
  Depot into the Management group** (#187 follow-up). Continues the regrouping
  from v2.2.4 — these run in the management plane. Fleet Lifecycle Management
  stays under Operations, which now holds VCF Operations, VCF Operations for
  Networks and VCF Operations HCX. Display grouping only; versions unchanged.

## v2.2.4 — 2026-07-19
- **Version Overview: scraper now walks the whole patch tree; fixes two silent
  under-reports and adds three components** (#187).
  - **Walk every sub-index, not just the newest.** The `nested` walker only
    searched the latest `vcf-operations/9-1-0-NNNN` sub-index, so any component
    whose latest patch lived in an *older* sub-index was invisible. It now
    gathers each component's release-notes leaf across **all** sub-indexes and
    takes the highest version. (Fetches are memoized per URL so the wider walk
    doesn't multiply load on Broadcom.)
  - **VSP and Identity Broker were stuck at GA.** `vsp`, `telemetry` and
    `identity-broker` were hardcoded `static` at the 9.1.0.0 Bill-of-Materials
    build on the assumption they never patch. They now walk the tree with a GA
    fallback: **VCF Services Runtime → 9.1.0.0200 / 25555874** and **Identity
    Broker → 9.1.0.0100 / 25522734** (both 13 Jul 2026); **Telemetry** has no
    patch leaf yet, so it correctly stays at GA and will auto-upgrade when one
    ships.
  - **Three components added** that exist in the tree but weren't listed: **VCF
    Operations for Networks** (0200 / 25517220) and **VCF Operations HCX** (0200
    / 25535720) as their own Operations rows next to VCF Operations, and
    **Real-Time Metrics Store** (0200 / 25555874). Table now covers 23
    components.
  - **Regrouped the VCF Operations services under Management.** Orchestrator,
    Log Management, Real-Time Metrics and Real-Time Metrics Store now sit in the
    **Management** group alongside VCF Services Runtime, Telemetry and Identity
    Broker (they run in the management plane); the VCF Operations product row
    stays under Operations. They still version independently — only the display
    grouping changed.
  - **Scraper now runs daily** (was weekly) — `.github/workflows/scrape-versions.yml`
    cron moved to `17 6 * * *`, and the page copy updated to match.

## v2.2.3 — 2026-07-19
- **Prerequisites: add three public URLs Broadcom now lists** (#186). The
  **Public URLs (online functionality)** table in `docs/prerequisites.md` was
  missing three outbound-443 endpoints that Broadcom's current
  [Public URLs Required for Online Functionalities](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/planning-and-preparation/public-urls-required-for-vmware-cloud-foundation.html)
  page carries:
  - `vcsa.telemetry.broadcom.com` — CEIP (SDDC Manager, VCF Operations, VCF
    Operations HCX) and `scapi.telemetry.broadcom.com` — CEIP (SDDC Manager, all
    VCF services runtime instances). These **supplement** the existing
    `vcsa.vmware.com` CEIP row — same program, distinct destinations — so all
    three are allowlisted, not swapped.
  - `api.prod.nsxti.vmware.com` — IDS/IPS advanced threat prevention (VMware
    vDefend), from NSX Manager. Gated: **only when vDefend IDS/IPS is in scope**,
    and it is not part of the base VCF SKU. Added a note under the table so the
    conditional row and the three-way CEIP set both read as intentional. Rows
    quoted verbatim from the Broadcom page.

## v2.2.2 — 2026-07-19
- **Docs: point live-site links at the custom domain** (#183). After the site
  moved to `https://vcf-planning.hollebollevsan.nl` (#182), the docs still linked
  to the old `https://pauldiee.github.io/VCF9-DeploymentPlanning/…` URLs. They kept
  working via GitHub's auto-redirect but showed the old domain and added a redirect
  hop. Rewrote every user-facing absolute link (README live-site URL, template
  downloads, tool links, script links) across `README.md` and `docs/` to the new
  domain. `CHANGELOG.md` historical entries are left untouched (dated record).

## v2.2.1 — 2026-07-19
- **Version Overview: correct the VCF Operations sub-component wording** (#185).
  The footnote said the indented rows under VCF Operations were "internal nodes,
  not separately-patched products" — which is inaccurate. Orchestrator, Log
  Management, Real-Time Metrics (and the Salt / lifecycle / depot services) are
  **independently-versioned components**, each with its own build; they simply
  happen to be aligned on the same Express Patch (`9.1.0.0400`) right now because
  none has shipped a divergent patch yet. The scraper already treats them as
  independent (each fetches its own release-notes leaf and build). The nesting
  stays as a **visual grouping**; only the copy (page footnote + code comments)
  was reworded to stop implying they don't version on their own.

## v2.2.0 — 2026-07-19
- **Version Overview: VCF Operations nodes, optional add-ons, and GA release dates**
  (#180, #181, #184).
  - **VCF Operations nodes** (#180): Orchestrator (`25545173`), Log Management
    (`25544947`) and Real-Time Metrics (`25544944`) now appear **indented beneath
    the VCF Operations row**, so their node builds are visible without implying
    they patch as independent products. The scraper reads their own leaves from
    the same `vcf-operations/9-1-0-0400/` tree (the Real-Time Metrics leaf slug
    carries Broadcom's `mertics` typo, which the regex tolerates).
  - **Optional add-ons** (#181): a new **Add-ons** section lists vDefend
    (`9.1`, Build `25377994`), Data Services Manager (`9.1`, Build `25367580`)
    and Avi Load Balancer / NSX ALB (`32.1.2`), clearly marked as **not part of
    the base VCF BOM**. Each lives in its own Broadcom release-notes tree (not the
    VCF `9-1-0-0NNN` patch tree), so each has a dedicated scrape strategy. Avi
    publishes no 8-digit build, so its Build column shows `N/A`.
  - **GA release dates** (#184): the Management rows (VSP, Telemetry, Identity
    Broker) now show the VCF 9.1.0.0 general-availability date (`12 May 2026`,
    from the release-notes header) instead of a blank Released column.

## v2.1.2 — 2026-07-19
- **Site now served on a custom domain: `https://vcf-planning.hollebollevsan.nl`**
  (#182). The GitHub Pages site moves off the project-path URL
  (`pauldiee.github.io/VCF9-DeploymentPlanning`) onto a clean subdomain of the
  author's blog domain. Only `web/astro.config.mjs` changed: the GitHub `SITE`
  default is the new origin and `BASE` defaults to `''` (root) — passed to Astro
  as `base: BASE || '/'`. The GitLab mirror is untouched (it sets its own
  `SITE_URL` / `SITE_BASE`). GitHub auto-redirects the old project URL, so
  existing links keep working. Hardcoded old-domain links inside the docs are
  left to a follow-up (#183); they resolve via the redirect in the meantime.

## v2.1.1 — 2026-07-19
- **Version Overview: real GA builds for the un-patched components** (#179).
  VSP, Telemetry and Identity Broker previously showed a bare "GA build" label.
  They now carry their actual general-availability build (VSP `25370367`,
  Telemetry `25181946`, Identity Broker `25368698`, all `9.1.0.0`), sourced and
  verified verbatim from the 9.1.0.0 Bill of Materials, with the source link
  pointing at the BOM page. The scheduled scraper workflow was fired once via
  `workflow_dispatch` to confirm it runs green in CI end-to-end.

## v2.1.0 — 2026-07-19
- **New: auto-updating VCF 9.1 Version Overview page** (#179). A new
  `/version-overview` page shows the current latest version + build for every
  VCF 9.1 component. In 9.1 components patch per-component and asynchronously
  (Express Patches), so any point-in-time table drifts within weeks — this one
  is refreshed **weekly** from Broadcom and stays honest. A dependency-free Node
  scraper (`web/scripts/scrape-versions.mjs`) reads vCenter from its build-number
  KB and every other component from the Broadcom TechDocs patch-release tree
  (walking hrefs, since slugs and depth vary per product), emitting
  `web/src/data/vcf-versions.json`. A scheduled workflow
  (`.github/workflows/scrape-versions.yml`, Mondays + manual dispatch) runs it
  and commits the JSON back to `main`, which the existing Pages deploy picks up.
  **Fail-safe:** on any fetch/parse miss the last-known value is kept (never
  blanked) and the failing source is flagged on the page. Un-patched components
  (VSP, Telemetry, Identity Broker) render at their GA build. Linked from the
  header nav and the sidebar Reference section.

## v2.0.2 — 2026-07-16
- **Fix: the sizer under-sized Avi-only fleets by a whole License Hub** (#176).
  The hub's footprint (10 vCPU / 30 GB / 710 GB) was folded into the *Security
  Services Platform* row and gated behind **SSP** being selected — but License
  Hub is required whenever **vDefend *or* Avi** is in scope. An **Avi-only**
  fleet (the common case here: Avi as the Supervisor LB, no vDefend) therefore
  lost the entire footprint. It is now **its own row**, added when **either** is
  selected and **once** when both are. Verified across all four combinations;
  the SSP-only total is **unchanged** (122/444/4806 — the hub only moved rows).
  `04-sizing.md` updated to match. The **710 vs 810 GB** workbook-vs-TechDocs
  divergence is documented, not silently "corrected".
- **Fix: `prerequisites.md` asked for Avi DNS records nothing consumes** (#177).
  It said **A + PTR for all four** controller addresses, while
  `01-network-dns-plan.md`, intake `E16` and `workbook-cell-mapping.md` all said
  the 3 nodes are **IP-only** and **only the cluster FQDN needs DNS** — the
  straggler #112 missed. Now aligned: **one A + PTR per set, the cluster FQDN,
  resolving to the cluster VIP**; nodes and VIP are IP-only workbook fields.

## v2.0.1 — 2026-07-16
- **Fix: Avi controllers always live in the management domain** (#174).
  Field-verified. `prerequisites.md` and `06-deployment-plan.md` both said the
  controller cluster is deployed *"into the workload domain"* for a Supervisor —
  it never is. **Controllers always run in the management domain**, whichever
  domain they serve, the same way a workload domain's vCenter and NSX Managers
  do. Only the **Service Engines** are distributed, and they are **always present
  per cluster** (min 2 for HA) in the workload domain.
  **A controller set is scoped to the NSX instance, not the WLD:** WLDs sharing
  an NSX instance share one set; a WLD with its own NSX gets its own. Knock-ons
  fixed in the same pass — `01-network-dns-plan.md` budgeted a flat *"+4 if Avi
  is in scope"* (now **+4 per NSX instance**), `04-sizing.md` lumped Avi into a
  per-WLD repeater (now split: controllers on the **management** footprint per
  NSX instance, Service Engines per **cluster** in the WLD, unmodelled), and
  intake `E16` implied one global cluster (now asked **per NSX instance**).
- **New: License Hub** (#175). The **SSP (Security Services Platform) Installer**
  deploys a licensing appliance — **License Hub** — that centrally manages
  **vDefend + Avi** subscription license files, replacing the traditional
  25-character keys. Needed **only when vDefend or Avi is in scope**. New
  `prerequisites.md` section (Day-N if in scope) + intake `E17` +
  `01-network-dns-plan.md` row + `04-sizing.md` note + mapping row. It is **three
  VMs** (installer / controller / worker) and **~9 IPs** across two pools whose
  **node and service pools cannot be changed after deployment**.
  - **It is not the `License Server`, and both exist.** The License Server is
    deployed at bring-up, tied to VCF Operations, and licenses the VCF fleet;
    License Hub is Day-N from the SSP Installer and licenses vDefend + Avi. They
    **coexist** — called out explicitly so the two names aren't conflated.
  - **Air-gapped sites: a manual license file import every six months.**
    Connected mode polls the Avi Cloud Console every 15 min; **disconnected mode
    needs a file carried in twice a year, forever** — flagged with a named owner,
    for the same audience as the offline depot in `09-binary-depot.md`.

## v2.0.0 — 2026-07-16
- **Renumbered the two split pages to plain section numbers** (#172). The #171
  split deliberately kept the old `A.`/`B.` numbering to preserve every deep-link
  while the pages moved; now that they're standalone, `08-backup-target.md` reads
  **§1–§7** (was A.1–A.7) and `09-binary-depot.md` reads **§1–§6** (was B.0–B.5 —
  the unnumbered-looking `B.0` becomes a plain §1). Headings, both Contents
  tables, intra-page cross-links and every external reference (prerequisites,
  deployment plan, intake) moved together. Cross-page references now name the
  page they point at (*"Backup Target §5"*, not a bare *"A.5"*), since a bare
  number no longer says which of the two pages it means; the two prose refs that
  crossed pages without a link (the depot's ICMP note, the proxy's Fleet LCM
  pattern) are now real links. Whole-page refs that used to read *"§A"* / *"§B"*
  just point at the page. Verified with a build: all **145** in-page and
  cross-doc anchors resolve.
- **Old `/docs/08-backup-and-depot/` URL no longer 404s** (#173). The split
  removed the page and its URL with it. Because it covered two distinct topics,
  it's a small **landing that links both new pages** rather than a meta-refresh
  to one — an auto-redirect would silently strand anyone who bookmarked it for
  the depot half. Kept out of the search index, like the `02-customer-intake`
  redirect it sits beside.
- Version rolls to **2.0.0**: `1.9.9` had both the patch and the minor component
  at `.9`, and this repo caps every component at `.9`.

## v1.9.9 — 2026-07-16
- **Split the backup-and-depot guide into two pages** (#171). It had grown to
  ~1050 lines over two distinct topics; now **`08-backup-target.md`** (the SFTP
  backup target — build, verify, field-notes) and **`09-binary-depot.md`** (the
  offline depot / VCF Download Tool), each with its own focused Contents and a
  cross-link to the other. Section headings promoted to **H2** so the site's
  sticky *On this page* nav lists every section and each gets a **back-to-top**
  button. `nav.ts` (two sidebar entries), README, CLAUDE, and every cross-doc link
  (intake, deployment plan, prerequisites) updated; existing anchors preserved.
  Also refined the §A.1 two-menus note — SDDC Manager **+ NSX** live in *Operate →
  Administration → SDDC Manager*, management services in *Build → Lifecycle →
  Backup & Restore*.

## v1.9.8 — 2026-07-15
- **A.1 note: SDDC Manager and management-services backups live in two menus**
  (#170). In VCF 9.1 the central backup isn't one screen — **SDDC Manager** is
  *Operate → Administration → SDDC Manager*, **management services** (log mgmt,
  identity broker, Salt master, VCF Automation, depot — the Fleet LCM config the
  `tools/` scripts target) is *Build → Lifecycle → Backup & Restore*, and each
  vCenter is separate again (VAMI). Added so people set all of them.

## v1.9.7 — 2026-07-15
- **A.5 note: backup `knownhosts: key is unknown` via FQDN, fixed by IP** (#169).
  Field-verified. When the backup precheck fails the SSH host-key check (banner
  received, so TCP is fine), the cause is usually the target **FQDN** fronting more
  than one host / resolving to a different box than *Fetch Fingerprint* read — the
  pinned key and the precheck's key come from different servers. Address the target
  by the single host's **IP** (a target that failed by FQDN went in flawlessly by
  IP). The ed25519-vs-RSA / `HostKeyAlgorithms` chase is a rabbit hole. New §A.5
  subsection (+ contents row) with the `getent ahosts` check.

## v1.9.6 — 2026-07-15
- **Proxy exclusions note** (#168). `08-backup-and-depot.md` §B.4: a bare
  `peerProxy` (host/port only) forces *all* services-runtime HTTP egress through
  the proxy — including internal VCF appliances and the on-prem offline depot. Set
  `excludeDomains` (internal DNS suffix) and `excludeIpAddresses` (mgmt /
  services-runtime CIDRs + the depot IP/subnet) so only internet-bound traffic is
  proxied; `Get-VCFProxyConfig.ps1` shows whether they're set.

## v1.9.5 — 2026-07-15
- **Fix: the sidebar (planning flow) scrolls when taller than the viewport**
  (#167). The desktop `.sidebar` was `position: sticky` with no height cap, so on a
  short screen the lower nav items (Tools, Example) were cut off and unreachable.
  Capped it to `calc(100vh - header - offset)` with `overflow-y: auto`; the ≤860px
  mobile rule (already `static`) resets that. Verified the sidebar scrolls and the
  last item ("Worked Step 1 plan") is reachable.

## v1.9.4 — 2026-07-15
- **`-Remove` now actually clears the proxy** (#164, script v1.0.3). Field test
  showed `peerProxy: null` was a **silent no-op** — the Fleet LCM PATCH is a
  merge, so null (and an empty object) change nothing while the task still reports
  success. Clearing requires **explicit empty values**; verified live that a blank
  host + port 0 + false flags blanks the stored proxy. `Set-VCFProxyConfig.ps1
  -Remove` now sends that, and §B.4 notes the no-op gotcha.

## v1.9.3 — 2026-07-15
- **Proxy scripts hint `-SkipCertificateValidation` on a TLS trust error** (#166).
  A `-Remove` run failed with *"The SSL connection could not be established"* — a
  self-signed-cert trust error (the flag was omitted), but it read like a `-Remove`
  bug. `Set-VCFProxyConfig.ps1` (v1.0.2) and `Get-VCFProxyConfig.ps1` (v1.0.1) now
  detect SSL/certificate/trust errors in the auth step and suggest re-running with
  `-SkipCertificateValidation`. (The two backup scripts share the same catch and
  can follow.)

## v1.9.2 — 2026-07-15
- **HTTP offline depot option (9.1)** (#165). `08-backup-and-depot.md` §B.1 Step 1:
  9.1 supports an offline depot over plain **HTTP** (VCF Installer + Fleet Depot
  Service), which skips the cert — but **has no authentication** (the Step 2 auth
  split is HTTPS-only; the Installer UI says so) and the **UI won't register it,
  only the VCF Installer API will**. nginx: `listen 80`, no `ssl_*`/`auth_basic`,
  open 80. HTTPS + self-signed + step 7 import stays the recommended path.

## v1.9.1 — 2026-07-15
- **`Set-VCFProxyConfig.ps1 -Remove` clears the proxy** (#164, script v1.0.1).
  The script was set-only (`-ProxyHost` mandatory); `-Remove` now makes
  `-ProxyHost` optional and PATCHes `peerProxy: null` to clear the configured
  proxy, keeping `-WhatIf` and the confirmation prompt. Verify with
  `Get-VCFProxyConfig.ps1`. The clear payload (`null`) is unverified against the
  API — if it wants an empty object instead, that's a one-line change (noted in
  the script). README + §B.4 scripts table updated.

## v1.9.0 — 2026-07-15
- **(Re)apply the Step 2 security after the download** (#163). Field-verified: the
  `binaries download` creates/refreshes the depot's `PROD/…` tree, so the Step 2
  auth split must be applied **after** the store is populated (not before), and
  re-checked after every Day-N `--type UPGRADE` refresh. Added a note at the end of
  `08-backup-and-depot.md` §B.1 Step 5 with the curl re-verify.

## v1.8.9 — 2026-07-15
- **VCF Download Tool proxy flags + the HCL-endpoint gotcha** (#162). Field-
  verified in a proxied site. `08-backup-and-depot.md` §B.1 Step 5:
  - **The shell proxy env vars are ignored** — the tool honors only its own
    flags. Use **`--proxy-server <FQDN:Port>`** (`-s`, no scheme), `--proxy-https`
    for an HTTPS proxy (needs the proxy cert in the tool's JRE trust store), and
    `--proxy-user`/`--proxy-user-password-file` for auth. Without it the symptom is
    `Fail to obtain access token from Broadcom OAuth Authorization server` +
    name-resolution errors (with a proxy, the proxy does the DNS).
  - **Gotcha (KB 438222):** after the proxy works, `Failed to get last updated
    time for HCL` — swap `vsan.hcl.client.endpoint` from `vsanhealth.vmware.com`
    to `eapi.broadcom.com` in both `conf/application-prod.properties` and
    `application-prodV2.properties`.

## v1.8.8 — 2026-07-15
- **openssl recipe for the depot TLS cert** (#161). `08-backup-and-depot.md` §B.1
  Step 1 said "give it a cert with FQDN+IP SANs" but showed no command. Added the
  self-signed `openssl req -x509 … -addext subjectAltName=DNS:…,IP:…` recipe (825
  days, key perms) with the gotcha that clients **ignore the CN and read only the
  SAN**, a CA-signed CSR alternative, and the reload step (`nginx -t && systemctl
  reload nginx` — a running nginx re-reads certs on reload).

## v1.8.7 — 2026-07-15
- **Photon depot variant expanded into a full offline build** (#160). The `tdnf
  install nginx` one-liner (#159) assumed internet on the one box most likely to
  be air-gapped. `08-backup-and-depot.md` §B.1 now has a *Photon OS variant
  (offline build)* subsection (+ contents row) covering it end to end: **install
  nginx offline** — the preconfigured `photon-iso` repo off the mounted full ISO
  (`tdnf --disablerepo=* --enablerepo=photon-iso nginx`) or `--downloadonly`
  RPMs from an online same-version box; **serve the store** — nginx server block,
  HTTPS, doc-root at `--depot-store`, `autoindex`, `nginx`-user perms (no SELinux
  on Photon); the **auth split** in nginx with an `openssl passwd -apr1` htpasswd
  entry (no `httpd-tools` on minimal); **open 443** in iptables; start + verify
  with `curl`. Photon specifics verified against the Photon admin docs.

## v1.8.6 — 2026-07-15
- **Photon OS variant for the depot web server** (#159). `08-backup-and-depot.md`
  §B.1 Step 1: the parts that differ on a minimal Photon image — `tdnf install`
  the web server (`nginx`/`httpd`, nothing preinstalled), point the doc root at
  the depot store + wire the Step 1 cert, and open **inbound 443 in iptables**
  persisted to Photon's `/etc/systemd/scripts/ip4save` (default firewall allows
  only SSH and drops ICMP). Auth split, cert SANs and Step 7 are unchanged.

## v1.8.5 — 2026-07-15
- **Ports for the offline depot server** (#158). `08-backup-and-depot.md` §B.1
  Step 1: the only listening port the platform needs is **inbound TCP 443
  (HTTPS)** — from the VCF Installer (bring-up) and the SDDC Manager / VCF
  Operations depot services runtime / vCenter (Day-N), the same "Needed by" set as
  the Public URLs table pointed at the depot. Open it from the management network
  **and the whole services-runtime block** (the fleet Depot Service pulls from
  there). No inbound 80; outbound only if the box also runs the VCF Download Tool.

## v1.8.4 — 2026-07-15
- **Offline depot disk sizing** (#157). `08-backup-and-depot.md` §B.1 Step 1 now
  distinguishes the actual footprint from the provisioning target: **start around
  300 GB** for the initial INSTALL depot (bundles + OVAs + ESX ISO), and provision
  Broadcom's recommended **≥ 1 TB** because the store grows every Day-N patch cycle
  (the fleet Depot Service side-loads too), a few GB per ESX patch pull. Field
  guidance — no authoritative content footprint is published.

## v1.8.3 — 2026-07-15
- **Gotcha: the peer-proxy precheck is a netcat test from the whole node block**
  (#156). Field-verified on a live 9.1 fleet. Setting the proxy is accepted, then
  a `peer-proxy-precheck` workflow runs on the VCF services runtime and does a
  plain L4 `nc` TCP connect to the proxy from a pod that can land on **any** node
  (egress SNATs to the node IP). If it times out the proxy is never applied, and
  the surfaced error is misleading ("proxy may be slow, overloaded..."). The catch:
  Broadcom's documented access doesn't list the whole services-runtime node block
  as a source, so firewalls get opened only for the depot + VCF Ops IPs and the
  precheck fails. New gotcha in `08-backup-and-depot.md` §B.4 (+ contents sub-row)
  with the `kubectl -n vmsp-platform logs ... -c main` recipe, `kubectl get nodes
  -o wide` for the source IPs, and the fix: **firewall the whole block** — the
  same lesson as the backup target in §A.5. Also flagged on the **Public URLs**
  list in `prerequisites.md` (where proxy egress is planned), linking the full
  §B.4 writeup.

## v1.8.2 — 2026-07-15
- **Field notes: safely shutting down the VCF services runtime** (#155). New
  **§A.6** in `08-backup-and-depot.md` (References → §A.7) for the cases that need
  the management plane fully down first — cold backup / VM snapshot, planned
  vSphere maintenance, a power event, or decommission. It documents Broadcom's own
  **`vcf_services_runtime_shutdown.sh`** (KB 440874) rather than reimplementing it:
  the runtime has an internal shutdown order, driven through the API (port 5480)
  on the control-plane node. Covers the prep (`curl`/`jq`/`govc`, control-plane
  node + kubeconfig) and the three modes — `--dry-run` (first), `--skip-poweroff`,
  and full with vCenter creds. Same `VSP` cluster as the §B.4 proxy. Includes a
  **"getting a `kubectl` session on the control-plane node"** recipe (SSH in as
  `root`, `kubectl` is already wired to the cluster) that the §B.4 precheck
  troubleshooting reuses.

## v1.8.1 — 2026-07-15
- **Make the proxy scripts downloadable from §B.4** (#154). They were listed as
  plain inline code; now they are a clickable download table linking
  **[Get-VCFProxyConfig.ps1](https://pauldiee.github.io/VCF9-DeploymentPlanning/scripts/Get-VCFProxyConfig.ps1)**
  and
  **[Set-VCFProxyConfig.ps1](https://pauldiee.github.io/VCF9-DeploymentPlanning/scripts/Set-VCFProxyConfig.ps1)**
  straight from the site, exactly like the backup scripts in §A.5.

## v1.8.0 — 2026-07-15
- **Proxy config for the VCF services runtime, via the Fleet LCM API** (#154).
  When the VCF Management Services components have no direct internet path, the
  fleet downloads bundles through a proxy set on the **VCF services runtime** (the
  `VSP` component). The Broadcom procedure is a wall of `curl`/`jq`; underneath
  it is the same Fleet LCM API pattern as the backup config. Two new `tools/`
  scripts, reusing the backup scripts' proven auth chain (token acquire → exchange
  for the `fleet-lcm` bearer → talk to the fleet appliance directly, **not** the
  `/vcf-operations/plug` UI route that 405s a token client, #150):
  - **`Get-VCFProxyConfig.ps1`** — read-only; shows the `peerProxy` actually
    stored on each `VSP` component.
  - **`Set-VCFProxyConfig.ps1`** — `PATCH`es the proxy (`-WhatIf`, masked secrets,
    authenticating proxy, TLS proxy via `-CertificateFile`, exclude lists).
  New **§B.4** in `08-backup-and-depot.md` (References → §B.5) with the distilled
  flow and three traps: go straight to the fleet appliance; skip the
  `/casa/services` service-key lookup (the key is the literal `"fleet-lcm"`); and
  the proxy `port` is a JSON **number**, unlike the string port in the backup
  payload. The scripts are served from the site automatically (the `prebuild`
  copies every `tools/*.ps1`).

## v1.7.5 — 2026-07-15
- **Reference the VCFJsonSpecCreators sister repo** (#153). Paul's public
  `pauldiee/VCFJsonSpecCreators` — interactive PowerShell that builds, validates,
  and submits the SDDC Manager API JSON for **Day-N expansion** (network pools,
  workload domains, added clusters, vSAN stretch), the step *after*
  VCFHostPreparation commissions the hosts. New bullet in the README **Related
  tools** section (paired with VCFHostPreparation, and distinguished from
  VCF.JSONGenerator, which builds the *initial* bring-up JSON). Threaded into the
  `06-deployment-plan.md` build stories where those specs are actually assembled
  — **7.4** (mgmt stretch), **9.3** (create WLD + network pool), **9.5** (stretch
  WLD) — and a scope pointer in `05-day2-deployments.md` separating
  fleet-component Day-N (that page) from domain/cluster Day-N (E9). More to come.

## v1.7.4 — 2026-07-13
- **The backup-config scripts are downloadable from the site** (#152). They were
  only reachable by cloning the repo. `08-backup-and-depot.md` §A.5 now links
  **[Get-VCFBackupConfig.ps1](https://pauldiee.github.io/VCF9-DeploymentPlanning/scripts/Get-VCFBackupConfig.ps1)**
  and
  **[Set-VCFBackupConfig.ps1](https://pauldiee.github.io/VCF9-DeploymentPlanning/scripts/Set-VCFBackupConfig.ps1)**
  directly, next to the field notes where someone debugging a target actually is.
  Served the same way as the CSV planning templates. The files are **copied from
  `tools/` at build time** (`prebuild`) rather than duplicated into `web/public/`:
  `tools/` stays the single source of truth and the served copies cannot silently
  drift behind a later fix. `web/public/scripts/` is generated, so it is
  gitignored.

## v1.7.3 — 2026-07-13
- **Field notes for a backup target that will not configure** (#151). A day spent
  on a 9.1 build whose backup target refused to save produced findings that are in
  no product documentation. New **§A.5** in `08-backup-and-depot.md` (References →
  §A.6):
  - **Read the sshd log correctly.** A bare `Connection closed by <ip> [preauth]`
    with **no username** is a **host-key probe, not a failure** — VCF fetching the
    fingerprint, in bursts of three, and it appears on **working** configurations
    too. **Only lines with a username mean anything.** `Accepted … for <account>`
    is success; a **UUID** as the username means the platform is sending a
    credential *identifier* instead of the account name, which is abnormal.
  - **A failed submit stores nothing.** The submit starts a validation workflow;
    if it fails, the configuration is not saved — an empty Backup & Restore table
    means the task failed, not that you forgot to save. The UI's task detail
    bottoms out at *"check the errors in the next sub-task(s)"* with no next
    sub-task.
  - **The clients are the whole services-runtime block**, on arbitrary pod
    addresses, each service with its own SSH stack: open TCP 22 **from the block**,
    not from named hosts, and **offer a superset** of algorithms — some fleet
    services are **not** FIPS-constrained (ed25519, curve25519), so narrowing
    `sshd_config` to satisfy one client breaks another.
  - **Two `sshd_config` traps:** the crypto directives are **global-only and cannot
    live in a `Match` block** — walkthroughs tell you to append their `Match` block
    at the bottom, so appending crypto after it stops sshd from starting; and
    changing the host keys **invalidates the pinned fingerprint**.
  - **Windows `ssh-keyscan` is broken** against modern servers (it offers
    `sntrup761x25519` and cannot perform it) — read the fingerprint **on the
    server**.
  - **The Fleet lifecycle API**, and the trap that cost the most: **reads *and*
    writes belong on the fleet appliance**. The `/vcf-operations/plug/fleet-lcm/…`
    path the browser uses is the **UI's session-authenticated route** — a token
    client gets **HTML on a GET and 405 on a PATCH**. Copy the payload from the
    browser, never the URL. Cross-references `tools/Get-VCFBackupConfig.ps1` and
    `tools/Set-VCFBackupConfig.ps1`.

## v1.7.2 — 2026-07-13
- **`Set-VCFBackupConfig.ps1` now actually writes** (#150, #149, script v1.0.3).
  The PATCH was aimed at the URL captured from the browser
  (`/vcf-operations/plug/fleet-lcm/…`) and came back **405 Method Not Allowed**.
  That path is the **user interface's session-authenticated route** — the
  browser's call works because it carries a logged-in Ops session's `JSESSIONID`
  cookie. A token client gets **405 on a PATCH and HTML on a GET** (#148): one
  cause, two symptoms. The error was copying the browser's request *wholesale* —
  URL, method and payload — when only the **payload** was portable. Both the
  lookup and the write now go straight to the **fleet appliance**
  (`https://<FleetLCM>/fleet-lcm/v1/sddc-lcms/{id}`), where the Bearer token is
  already accepted. **Verified live on 9.1:** 202 Accepted, and the platform
  starts a real `ConfigureBackupLocation` workflow.
- Because `-FleetLCM` is now needed for the write itself, the script **prompts**
  for it when it is missing instead of erroring out, and says where to find it:
  *VCF Operations → Build → Lifecycle → VCF Management → Components*, the **Fleet
  lifecycle** row. It already prompted for everything else it needs, so failing
  there was the odd one out. `-SddcLcmId` is deliberately **not** prompted for —
  looking up a GUID by hand is a chore; it stays the bypass for anyone who has it.

## v1.7.1 — 2026-07-13
- **`Set-VCFBackupConfig.ps1` could not find the VCF instance** (#148, script
  v1.0.2). It failed with *"The property 'id' cannot be found on this object"*.
  Root cause, and the thing worth remembering: **the two endpoints are not
  interchangeable.** The **VCF Operations proxy**
  (`/vcf-operations/plug/fleet-lcm/…`) serves the **write** — it is the path the
  product's own UI calls for the PATCH — but a **GET** against it falls through to
  the VCF Operations **web application and returns HTML**, which the script was
  then treating as an instance object. The **instance list lives on the fleet
  appliance** (`https://<FleetLCM>/fleet-lcm/v1/sddc-lcms`), which is what
  `Get-VCFBackupConfig.ps1` already used. Discovery now runs there (new
  **`-FleetLCM`** parameter) while the write still goes through the proxy — each
  endpoint used only where it is known to work. `-SddcLcmId` still skips discovery
  entirely. Verified end to end against a live 9.1 lab: the instance resolves and
  the `-WhatIf` payload matches the request the UI itself sends.

## v1.7.0 — 2026-07-13
- **`Set-VCFBackupConfig.ps1 -ShowThumbprint` stops lying about why it failed**
  (#147, script v1.0.1). It reported *"ssh-keyscan returned nothing. Is the host
  reachable on port 22? ssh-keyscan and ssh-keygen must be on the PATH"* — and
  both claims were false: the target was reachable and both binaries were on the
  PATH. The real error was being swallowed by `2>$null`:
  `choose_kex: unsupported KEX method sntrup761x25519-sha512@openssh.com`. The
  **in-box Windows OpenSSH client** (9.5p2) advertises the post-quantum
  `sntrup761x25519` key exchange and then **cannot perform it**, so `ssh-keyscan`
  dies during key exchange against any modern server and prints nothing. That is a
  **client** bug and says nothing about the backup target. The helper now checks
  the PATH before blaming it, prints **what `ssh-keyscan` actually said**, names
  the Windows bug when it sees that signature, and always offers the authoritative
  fallback that needs no SSH client at all — read the fingerprint **on the SFTP
  server**: `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` (and the `ecdsa` /
  `rsa` pubkeys). Verified against a live 9.1 lab target.

## v1.6.9 — 2026-07-13
- **`08-backup-and-depot.md` is navigable** (#146). It had grown into two long
  sections you could only scroll: it is now the page people open mid-build with a
  specific question ("how do I verify the target?", "how do I feed the Installer
  without a depot server?"), so it should let them jump straight there. Adds a
  **Contents index** (with a *use it when* column, not just section names) and
  **finer-grained headings** to land on: A.3 splits into the **Linux (chroot jail)**
  and **Windows Server** variants; A.4 into **the check** (force the FIPS
  negotiation), **three traps this catches**, and **Windows targets: a word of
  caution**; section B gains **B.0 — three ways to feed binaries** (the
  online/offline/manual decision, previously an unnamed preamble); and **B.1's
  seven steps become seven headings** (*Step 1 — Depot web server* … *Step 7 —
  Connect VCF to it*), so "the activation code needs the Product Administrator
  role and takes days" is findable without reading the section top to bottom. All
  24 index anchors verified against the rendered site.

## v1.6.8 — 2026-07-13
- **Distributed connectivity is planned to the field level, like Centralized was**
  (#142). The Centralized path had concrete inputs at every step and the
  Distributed path had none, so a Distributed fleet still left gaps after Step 1.
  `01-network-dns-plan.md` §B is now split: **B.1 BGP plan (Centralized)** and a
  new **B.2 Distributed Transit Gateway plan** — external VLAN + **gateway CIDR**
  (the VLAN **every ESX host** attaches to, replacing the Edge uplinks), the
  routable **external IP block**, the **private transit-gateway block** (**9.1:
  must be a `/16`**), the **VNA appliance FQDNs + IPs** (2 minimum for HA) and
  default outbound NAT. VLAN row 11 and the IP-count and DNS tables gained their
  VNA rows; Edge rows are marked **Centralized only**. Two clarifications that
  cost people time: **"Distributed" is not a synonym for "VPC"** (VPCs run on
  either transit-gateway type), and a **VNA cluster is not a small Edge cluster**
  (it gives a DTGW **stateful services**; no Tier-0/Tier-1 runs on it).
- **The deployment plan says so too** (#142). `06-deployment-plan.md` +
  `web/src/lib/deployment-plan.ts`: story **1.2** is now a choice (*BGP plan* **or**
  *Distributed Transit Gateway plan*) instead of BGP-only; **4.2** asks for the
  external VLAN on **every host** + the fabric gateway SVI instead of a ToR BGP
  fabric; **4.3**'s DNS acceptance lists the **VNA appliances** where the model has
  no Edge nodes; **6.1 / 9.4** carry the real build inputs, and 9.4 spells out that
  they are **per-domain** (a second Distributed WLD needs its own external VLAN, IP
  block and VNA cluster). Under Distributed, the fabric — not a Tier-0 — does the
  routing, so its sign-off is the same hard gate BGP gets. Also fixes a real error:
  the Supervisor task described the external IP block as **"BGP-advertised"** under
  Distributed connectivity, where **there is no BGP**.

## v1.6.7 — 2026-07-13
- **`tools/` — read and set the 9.1 backup configuration over the API** (#145).
  Configuring the centralized 9.1 backup (VCF Operations → Build → Lifecycle →
  VCF Management → Backup & Restore) can fail with nothing usable in the UI: the
  task detail bottoms out at *"check the errors in the next sub-task(s)"* with no
  next sub-task, while the SFTP server's `sshd` log shows the platform presenting
  a **UUID as the SSH username** instead of the service account that was typed
  into the wizard. Two scripts, both against the Fleet lifecycle API:
  - **`Get-VCFBackupConfig.ps1`** (read-only) — prints the backup target, **the
    stored username**, directory, schedule, retention and history that the
    platform *actually holds*, which is not always what was entered. Flags an
    empty username and a username that is an identifier rather than an account.
  - **`Set-VCFBackupConfig.ps1`** — performs the same `PATCH` the *Add Backup
    Location* dialog makes, for when the dialog will not take it. `-WhatIf`
    prints the payload with the secrets masked; `-ShowThumbprint` lists every SSH
    host-key fingerprint the target offers (the platform pins one, and different
    fleet services negotiate different key types).

  Endpoints, captured from the product: `GET /fleet-lcm/v1/sddc-lcms` carries
  `backupConfig.storage.sftp { host, port, username, directory }` inline, and the
  write is `PATCH /vcf-operations/plug/fleet-lcm/v1/sddc-lcms/{id}` with a
  `backupConfigSpec` wrapper (**note:** it reads back as `backupConfig`, `port` is
  a **string**, and a `thumbprint` is required). Auth is the three-call chain
  through VCF Operations. Both scripts run on Windows PowerShell 5.1 and 7+.

## v1.6.6 — 2026-07-13
- **Verify your SFTP backup target — and FIPS is on by default in 9.x** (#144).
  `08-backup-and-depot.md` explained how to *build* a target but never how to
  *verify* one, and never mentioned that in new VCF 9.0+ deployments *"FIPS
  compliance in SDDC Manager is on by default and cannot be turned off"* — which
  silently makes the FIPS-mode SSH requirements the **baseline** on every fresh
  9.1 build. §A.2 now carries the full requirement set (host key algorithms,
  plus the FIPS KEX list and the `hmac-sha2-256` MAC), and a new **§A.4 Verify
  the target before you register it** gives the decisive test: force the
  negotiation down to FIPS-approved algorithms with `ssh -o KexAlgorithms/MACs/
  HostKeyAlgorithms/Ciphers` — if it connects, SDDC Manager will. Traps called
  out: `hmac-sha2-256` vs the **ETM** variant (hardened servers often offer only
  ETM — passes a hardening scan, fails VCF), OpenSSH 8.8+ dropping legacy
  `ssh-rsa` (KB 372839), the `/C:/…` path format on Windows, and the fact that
  Broadcom's own "Ciphers" list on that page is TLS suite names that don't apply
  to the SSH handshake. Also flags the Dell/VxRail field report that Windows was
  only tested with Cygwin. Old §A.4 References → §A.5; `prerequisites.md`'s SFTP
  section points at the new check.

## v1.6.5 — 2026-07-13
- **Bring-up gates are now explicit, in the docs *and* the templates** (#143).
  You could not tell which prerequisites stop the Installer and which can wait.
  `prerequisites.md` gains a *When is each item needed?* section defining four
  markers — **Bring-up**, **Bring-up (if in scope)**, **Day-N**, **Day-N (if in
  scope)** — plus a **bring-up gate at a glance** checklist (hardware, VLANs +
  MTU, TEP addressing, BGP/ECMP if Centralized, DNS A+PTR, NTP, binaries, jump
  host, AD, public URLs). Every section now states when it is needed, and the
  Network table gained a *When needed* column. The five planning CSVs
  (`ip-dns`, `vlan-subnet`, `ntp-ad-ca`, `bgp-peering`, `firewall-request`)
  gained the same **When needed** column with the identical vocabulary, so a
  filled template can be checked straight against the doc — and the
  firewall template's ad-hoc "Bring-up blocker if missing" notes are now a
  real column.
- Two placements corrected while marking: the **NSX Edge cluster** and the
  **vSAN witness** are built *after* bring-up (E6 / E7), so they are Day-N, not
  bring-up gates; the **Cloud Proxy, License Server and Identity Broker** ship
  *at* bring-up (the Identity Broker's *configuration* is what is Day-N).

## v1.6.4 — 2026-07-13
- **NSX connectivity is now per workload domain, and a Supervisor
  prerequisite** (#141). The export tool had one global connectivity select,
  but connectivity is a per-WLD choice (intake `H4`) — each WLD row now picks
  its own **Centralized** or **Distributed** model (seeded from the
  management domain's, which the top-level select now explicitly labels).
  With Supervisor enabled, that domain's connectivity story becomes its
  **explicit prerequisite** — the story spells out the concrete build
  (Centralized: Edge cluster + Tier-0 + BGP; Distributed: Distributed Transit
  Gateway + VNA) plus the Supervisor reservations (ingress/egress CIDRs, or
  the external IP block + the `/16` private transit-gateway block), and the
  enablement story points back at it by number. Intake `H5` no longer claims
  Supervisor "requires centralized edge gateway" (Distributed/VPC is a
  supported path); `prerequisites.md` leads its Supervisor checklist with the
  connectivity prerequisite. Scopes saved before this release load unchanged
  (each WLD inherits the old global value).
- **vSphere Supervisor prerequisites section** (#140). New
  `prerequisites.md` → *vSphere Supervisor (only if in scope)* — nothing in
  it is needed at bring-up, but activation asks for all of it at once and the
  workbook carries only three Supervisor fields. The checklist: **5
  consecutive control-plane IPs** (3 nodes + floating + upgrade spare),
  **API FQDN + DNS** (FQDN login required — new optional row in the Step 1
  DNS table), Service CIDR, the LB choice, per-networking-path inputs
  (**9.1 gotcha:** the VPC **private transit-gateway IP block must be a
  `/16`** — a `/24` worked in 9.0 but never completes in 9.1), DRS/HA +
  storage policies, Kubernetes content (air-gapped: offline content
  library), the routing matrix, and the 100 ms three-zone latency bound.
  Intake `H5`, the E9 docs section and the generated Supervisor story now
  point at it.
- **Per-WLD Supervisor load-balancer choice, with an Avi story** (#139). Each
  Supervisor-enabled workload domain in the export tool now picks its LB:
  **built-in NSX/VPC LB** (default), **Foundation Load Balancer**
  (platform-packaged L4 active/passive pair for VDS networking — adds a
  deploy step to the enablement story), or **Avi** — which generates its own
  story ahead of enablement: controller cluster **into that WLD** via VCF
  Operations (Avi **32.1.1+ binaries from the depot**, content library for
  Service Engine images), cloud connector per networking path (NSX Cloud
  with **VPC mode** under Distributed — SE mgmt overlay segment behind a
  Tier-1 with DHCP, VIPs from the VPC external IP blocks; NSX/vCenter cloud
  + VIP network/IPAM otherwise) and **min 2 Service Engines**, all **before
  Supervisor activation** per the Avi-for-VCF 9.1 requirements.
  `prerequisites.md`'s Avi section now carries the depot/content-library/SE
  bullets and the corrected placement (management domain for fronting
  Automation, the WLD for Supervisor); intake `H5` captures the choice.
- **VCF Automation HA does not require Avi/an external LB — fixed, and Avi is
  now its own story** (#138). The TechDocs design library (*VCF Automation
  Load Balancing Design*) is explicit: the **native load balancer** is
  automatically configured for **both** the single-node and HA models; an
  external LB is an **optional post-deployment addition** whose pool points
  at the native VIP (L4-only, so Avi in front adds SSL termination / keeps
  user access off the management network — Tom Fojta's *Load Balancing VCF
  Automation with Avi* confirms). The export tool/tracker's warning that an
  HA cluster "needs a load balancer — enable the Avi LB option" was wrong and
  is gone; the Avi choice now generates its own **Story 8.3 — Avi Load
  Balancer in front of VCF Automation** (controller cluster deploy + virtual
  service) instead of extra tasks inside 8.2. E8 renumbered: optional fleet
  components 8.3 → **8.4**, certificates/identity/licensing 8.4 → **8.5**
  (all cross-references updated; tracker progress files saved before this
  release may show E8 ticks one story off — re-tick after loading). Same
  correction in `06-deployment-plan.md`, intake `E16`, `prerequisites.md`
  (Avi section) and the Step 1 IP-count table.

## v1.6.3 — 2026-07-12
- **Manual transfer (no depot server) documented** (#137). VCF 9.1 supports a
  third way to feed binaries besides online/offline depot: run the VCF
  Download Tool on any internet-connected machine, `rsync` the depot store to
  the VCF Installer appliance and import it there with
  `vcf-download-tool binaries upload` — no web server to build. New
  `docs/08-backup-and-depot.md` §B.2 with the steps, the
  "manual ≠ hand-picked portal downloads" clarification, and the 9.1 Day-N
  caveat (patch binaries must additionally be side-loaded into the fleet
  Depot Service — beyond a lab/one-off, the offline depot stays the smoother
  setup). §B intro now lists three ways; old §B.2/§B.3 renumbered to
  §B.3/§B.4. Intake `G1` and the `prerequisites.md` depot bullets extended
  with the third option. Refs: TechDocs *Manually Transfer Binaries to VCF
  Installer*, William Lam's side-loading walkthrough.

## v1.6.2 — 2026-07-12
- **NSX Edge needs no separate depot binary — noted** (#136). New callout in
  `docs/08-backup-and-depot.md` §B: the depot has no NSX Edge bundle; the
  edge node OVA ships inside the NSX Manager appliance (`NSX_T_MANAGER`,
  part of the `--type INSTALL` set) and NSX Manager deploys the edge VMs
  itself, so an offline depot loaded per the guide already covers a later
  edge-cluster deployment. Day-N edge upgrades ride the NSX upgrade bundle
  (`--type UPGRADE`). Verified against the Broadcom edge-cluster
  prerequisites and William Lam's depot structure deep-dive.

## v1.6.1 — 2026-07-10
- **Coscia's VCF 9.1 Network Planner referenced** (#134). Leonardo Coscia
  published a new, separate tool:
  [vcfplanner.lcoscia.fr](https://vcfplanner.lcoscia.fr/) generates a starter
  VCF 9 network design — VLAN plan, appliance IPs + FQDNs, VIPs, validation,
  XLSX/JSON export — from a handful of inputs. It stands on its own next to
  his VCF Planner (vcfplann**ing**.lcoscia.fr — mind the near-identical URL).
  Added to the landing page's Related-tools grid and to
  `docs/01-network-dns-plan.md` as a generated starting point for Step 1
  (the sizing minimums, VM-Management carve-out and the
  network-team/architect hand-off still apply per row).

## v1.6.0 — 2026-07-10
- **Site search** (#132). New `/search/` page (linked in the header) with
  full-text search across docs, samples, and tool pages — powered by
  Pagefind: the index is generated from the built HTML at build time
  (`pagefind --site dist` appended to `npm run build`, so GitHub + GitLab
  Pages both get it) and runs fully client-side; no external service, no
  queries leave the browser. Indexing is scoped to page content
  (`data-pagefind-body` on `<main>`; TOC/pager chrome ignored).
- **Doc references are now links everywhere on the site** (#131). Two gaps:
  the export tool + tracker rendered doc mentions in story text, acceptance
  criteria and epic "Ref:" lines as plain text, and the doc/sample pages
  showed code-span references (`` `01-network-dns-plan.md` ``, ~85 of them)
  as unclickable code. Both now link to the rendered doc pages — the tools
  via their linkify, the markdown pages via a new rehype transform that
  wraps known doc filenames (skips code blocks and existing links). The
  Markdown/CSV exports keep plain filenames (presentation-only change).
- **Docs/samples: back-to-top link on every H2 section** (#133). Appended at
  render time (rehype), styled as a small right-aligned "↑ Top" affordance,
  excluded from the search index.
- **Stray ITQ bullet squares fixed** (spotted while reviewing #133): the ITQ
  token stylesheet draws a brand square on every `ul > li::before`, which
  leaked into the inline chip lists — the docs' "On this page" TOC and the
  new search results. Both now opt out.

## v1.5.9 — 2026-07-10
- **docs 03: witness-appliance deploy gotchas** (#130, field-verified on a
  real 9.1 stretched deployment). The witness OVA cannot be deployed via the
  ESXi Host Client (`Invalid qualifier: ValueMap{"Management", "Secondary"}`
  — standalone-host deploys don't support the OVA's deployment options / OVF
  properties); use a vCenter, `ovftool` or `govc`. And **whatever the deploy
  method** — even via vCenter with properties filled — verify the witness's
  management + witness/vSAN VMkernel gateways afterwards; the 9.1 OVA came up
  with wrong gateways and they had to be fixed by hand.

## v1.5.8 — 2026-07-10
- **Identity Broker is a bring-up component, not Day-2** (#129,
  field-verified on a real 9.1 deployment): the broker deploys automatically
  with the VCF Management Services — no opt-in; only its **configuration**
  (AD binding / fleet SSO) and additional instances are Day-2. Framing fixed
  across: `docs/05` (D1 answer + deployable-set table), `docs/06` (Day-2
  scope block, E8 intro, stories 5.4 / 6.3 / 8.3 / 8.4),
  `docs/prerequisites.md` (identity-source intro), `workbook-cell-mapping.md`
  (C3), and the **export tool** — story 8.3 no longer "deploys" the broker,
  8.4 says configuration-not-deployment, and the scope checkbox is now
  "Fleet SSO via the Identity Broker (configure the bring-up broker)" tagged
  E8.4. (`docs/04-sizing.md` already said "additional-instance only".)

## v1.5.7 — 2026-07-10
- **ntp-ad-ca-plan template: CA enrollment service account row added** (#128).
  The CA block captured type / server / template / signing approach but not
  the **least-privileged service account** the Configure-CA-for-Fleet wizard
  authenticates with on a Microsoft CA — even though `docs/prerequisites.md`
  lists URL + account + template as the wizard's "have ready" trio. The *CA
  server or URL* example now shows the `/certsrv` Web Enrollment form with
  the Basic-authentication note; the new row flags that the OpenSSL CA type
  needs no account at all.

## v1.5.6 — 2026-07-10
- **docs 08: Windows OpenSSH SFTP-target subsection** (#127). A.3 named
  "Windows Server with OpenSSH Server" as a valid backup target but only
  detailed the Linux chroot build. New *Windows Server variant* subsection:
  capability install + `sshd` service to Automatic (install alone doesn't
  survive a reboot), firewall-rule check, non-admin service account with
  password auth, the `/C:/vcf-backups` Unix-style path gotcha, the stock
  `Match Group administrators` / `administrators_authorized_keys` quirk,
  chroot via `ForceCommand internal-sftp`, host-key re-confirmation after a
  rebuild, and pre-registration validation steps.

## v1.5.5 — 2026-07-10
- **ip-dns-plan template: *Provided by* teams aligned with the VLAN-plan flow**
  (#125). The column mixed Network (ESXi hosts), Architect (appliances) and
  Platform (Day-2 fleet) even though every FQDN + IP on the sheet is assigned
  the same way: the network team provides the subnets/ranges (captured in
  `vlan-subnet-plan.csv`), the architect assigns each address from them. All
  rows now read *Architect* and the column header spells out that flow (and
  that the AD/DNS team creates the A + PTR records). `docs/prerequisites.md`
  now lists the hand-off order explicitly: Network team fills the VLAN plan →
  Architect assigns FQDNs/IPs from it → AD/DNS team creates the records.
- **vlan-subnet-plan template: *Minimum IPs needed* column added** (#126).
  The per-network sizing guidance from `docs/01-network-dns-plan.md` (1 per
  host for mgmt/vMotion/vSAN, hosts x pNICs for host overlay, 2 per edge
  node for edge overlay, ~30-48 + a /28-/27 services-runtime block for VM
  Management) now travels with the CSV itself, so a downloaded template is
  self-explanatory. Template descriptions in `docs/prerequisites.md` synced.
  Both changes from field feedback by Jeroen Buren.

## v1.5.4 — 2026-07-09
- **Tracker: export buttons fixed** (#124). Copy Markdown / Download .md /
  Download CSV on the Deployment Tracker rendered but did nothing — their
  click handlers were never wired when the tracker split off the export
  page. Now wired to the status-bearing exports.

## v1.5.3 — 2026-07-09
- **Docs synced with the new Deployment Tracker** (#123). README contents
  table gains the `plan-tracker.astro` row (missed in the #121 merge —
  pre-commit checklist item 2), `docs/06-deployment-plan.md` now links the
  tracker next to the export tool at the top, and CLAUDE.md's `web/` layout
  row names all three interactive tools.

## v1.5.2 — 2026-07-09
- **New tool: Deployment Tracker** (#121). A dedicated page
  (`tools/plan-tracker/`) for the execution side of the plan: a checkbox per
  story, per-epic counters + progress bars, and an overall progress header.
  The scope follows what you set in the export tool (shared via
  localStorage — the tracker has no scope controls of its own); progress
  persists in the browser and travels as a JSON file that **carries scope +
  ticks together** (*Save/Load progress* — keep it with the customer's files,
  not in a repo); *Reset* needs a confirm click. The tracker's exports carry
  the state: Markdown as a GitHub-flavored task list (`- [x]` with done-dates
  and per-epic counts), CSV with `Status` + `Done On` columns. The export
  tool itself stays a pure scope-builder/exporter (its stored scope now also
  survives reloads); its Markdown gains `- [ ]` task-list syntax and the CSV
  the (empty) `Status`/`Done On` columns for a consistent schema.
- **Export tool: stale Day-2 framing fixed** (#122, follow-up to #118). The
  scope checkbox now reads "Day-2 fleet (Automation / Logs / Networks /
  Identity Broker)" (Operations removed), and story 4.3's DNS acceptance
  (doc + tool) lists the bring-up FQDNs (VCF Operations nodes + optional LB
  VIP, Cloud Proxy, License Server, VCF Management Services fleet / instance /
  identity broker / services runtime) instead of counting VCF Operations
  among the Day-2 appliances.

## v1.5.1 — 2026-07-09
- **Stretched management domain: Edge cluster order is a choice, not a
  constraint** (#120). TechDocs-verified both ways: the stretch spec carries
  `isEdgeClusterConfiguredForMultiAZ` (stretching a cluster that already hosts
  edges is a first-class path), and *"VCF 4.5 and later support deploying an
  NSX Edge cluster on a vSphere cluster that is stretched"* (new edge nodes
  land on AZ1 hosts). Noted in 03 §D and the E7 epic (doc + export tool),
  with the flag called out in story 7.4. Also sharpened: the stretch
  operation is **SDDC Manager API-only** (validate + `PATCH
  /v1/clusters/{id}`; no UI workflow) — 03 intro + story 7.4.

## v1.5.0 — 2026-07-09
- **Bring-up wizard corrections + enrichment from a 9.1 Installer walkthrough**
  (#119, follow-up to #118; source: vstellar.com part 5, all 29 wizard screens
  reviewed). Story 5.3 deferral claim refined: **VCF Automation** defers
  *indefinitely*; **VCF Operations** (+ Automation, cloud proxy, license
  server) defers only *short-term* via the *Management Components Custom
  Networking* toggle, deployed afterwards through the wizard's third path
  (*Deploy deferred components*) — 05 §C notes the Installer exposes the same
  placement choice. Story 5.2: running the Installer outside the management
  domain deploys a **separate new SDDC Manager appliance** (extra FQDN + IP).
  Story 5.3 color: milestone sequence, ~4–6 h duration, 20% headroom warning,
  auto-generated passwords (*Review Passwords*), re-uploadable JSON spec;
  licenses due within the **90-day evaluation period** (5.4). Installer input
  caps documented in 01 + intake C7/C10: **max 2 DNS / 3 NTP servers**.
  Prereq NIC row: default profile = one NSX-enabled vDS for all traffic;
  custom switch config supports **VDS LAG**. Export tool mirrors 5.2–5.4.

## v1.4.9 — 2026-07-09
- **Story 5.4 corrected: VCF Management Services, License Server & Cloud Proxy
  ARE deployed at bring-up** (#118). Lab-verified against the 9.1 Installer
  wizard + TechDocs: a unified Cloud Proxy is *"configured by default by the
  VCF Installer"*, a License Server is *"automatically deployed as part of the
  installation"*, and VCF Management Services deploys with the instance — the
  manual deploy procedure applies to the 9.0 → 9.1 **upgrade** path only.
  Story 5.4 (doc + export tool) is now a *verify* story; 05's decision gate and
  deployable-set rows mark Cloud Proxy / License Server as bring-up (Day-N =
  additional appliances only); 07 §E flows flagged as pre-bring-up. Story 5.3's
  "only VCF Automation can be deferred" confirmed correct (the Installer's
  VCF Operations option is connect-to-existing, not a deferral).

## v1.4.8 — 2026-07-08
- **Site: "On this page" section index on every doc page** (#117). The intake
  (and any other long doc) now opens with a clickable chip list of its `##`
  sections — built in the shared docs template from Astro's heading anchors,
  so all docs get it for free; anchor targets carry `scroll-margin` so
  headings land clear of the sticky header. Shown only when a doc has more
  than two sections.

## v1.4.7 — 2026-07-08
- **Intake F: per-component password requirements table** (#116). The old
  two-line blanket policy ("min 15, upper/lower/digit/special") contradicted
  TechDocs in places — the vCenter SSO administrator has **no uppercase
  requirement** (8–20), ESX root is 7–40 with 3-of-4 classes, vCenter root
  maxes at 20, SDDC Manager has two distinct rules (admin@local 15–127 +
  no triple-repeats; vcf/root/backup min 12 + no dictionary words), NSX is
  12–128. Replaced with the verbatim-verified table, the cross-component
  special-character set (`! @ # $ ^`), and a practical one-pattern tip
  (15–20 chars, all four classes) that satisfies every minimum.

## v1.4.6 — 2026-07-08
- **Edge TEP allocation detail added** (#115). The workbook's *Create an NSX
  Edge Cluster* section allocates edge TEPs as an **IP Pool (start–end)** or a
  **per-node static list** — **2 TEP IPs per edge node**, no DHCP option
  (DHCP exists only for the Host Overlay). Added the sizing/mode note to the
  vlan-subnet template's Edge Overlay row, intake `B9`, and the docs/01 §A
  pool table (example right-sized to `.11–.14` for a 2-edge cluster).

## v1.4.5 — 2026-07-07
- **VCF Operations floating-IP claim removed — no such mechanism exists**
  (#114, flagged by Paul). TechDocs (verbatim) says only *"Supports an
  optional external load balancer"* for both HA and Continuous Availability
  models — no floating IP, failover, or cluster address anywhere (the only
  "Cluster VIP" on that page is Log Management's integrated LB, the likely
  source of the confusion); the workbook likewise carries just an optional
  *Load Balancer FQDN*. Corrected everywhere to the real model — **node FQDNs
  directly, or an optional external-LB VIP**: `05-day2-deployments.md` §B.1,
  intake `E9`, `06-deployment-plan.md` + the interactive deployment-plan tool,
  `prerequisites.md`, the ip-dns-plan template row, and the "VCF Operations
  VIP" rows in the docs/01 + Rainpole-sample DNS tables (now marked
  optional / external-LB only).

## v1.4.4 — 2026-07-07
- **vlan-subnet-plan template: IP range (from - to) column added** (#113).
  Bring-up assigns per-host vMotion and vSAN VMkernel IPs from mandatory
  contiguous ranges (workbook: IPv4 address Range From / To; intake `B6`/`B7`)
  and the Host/Edge Overlay TEPs use IP pools (`B8`/`B9`) — the template now
  captures those next to the DHCP column, with per-row range examples
  (1 IP per host; TEP `nodes × pNICs`) and "n/a" guidance for the
  discrete-IP networks (ESX/VM Management, uplinks).

## v1.4.3 — 2026-07-07
- **FQDN once-over vs TechDocs + workbook: Avi and Ops for Networks
  overstated, fleet/instance components missing** (#112). Verified verbatim
  against the TechDocs FQDN/IP list and the pinned v1.9.1.001 workbook:
  **Ops for Networks** platform + collector need **IPs only** (TechDocs: FQDN
  N/A; workbook asks VM name + IP) and **Avi** needs exactly **one cluster
  FQDN** (workbook Avi section: node 1–3 + VIP are IP-only fields). Dropped
  those FQDN rows from `ip-dns-plan.csv`, the docs/01 A+PTR table and the
  Rainpole sample; added the required-but-missing **fleet components** and
  **instance components** records (lowercase family) everywhere. Intake
  `E14`/`E16` corrected; the mapping's false "no Avi input fields" claim
  replaced with the real *AVI Load Balancer {SDDC}* section mapping.

## v1.4.2 — 2026-07-07
- **ip-dns-plan template: the v1.4.1 VCF Automation services-runtime row
  removed again** (#110). Automation's own services runtime is a hidden /
  internal component — it does not have or need an FQDN, despite the workbook
  carrying a same-labelled field with a rainpole example for it. The DNS list
  keeps only the **fleet** services-runtime record (`sfo-m01-svcs01`, E14,
  example IP back to `.27`).

## v1.4.1 — 2026-07-07
- **ip-dns-plan template: VCF Automation services-runtime record restored**
  (#110, completes the #111 disambiguation). Automation's **own** services
  runtime gets back its own DNS row — `sfo-m01-autosr01` (E10; nodes from the
  Automation `/29` range) — next to the appliance row, distinct from the
  fleet-runtime row (`sfo-m01-svcs01`, E14, example IP shifted `.27` → `.28`
  to keep the examples monotonic).

## v1.4.0 — 2026-07-07
- **Intake + mapping: the two same-named "VCF services runtime FQDN" fields
  disambiguated** (#111, follow-up to #110). Verified against the pinned
  v1.9.1.001 workbook: *Deploy Management Domain* carries the identical field
  label twice — the **fleet** management-services runtime (under *VCF
  Management Services* → intake `E14`) and Automation's **own** services
  runtime (under *VCF Automation* → intake `E10`, nodes from the `B5` `/29`
  range). Intake `E10`/`E14` and the three mapping rows now say which is which
  and cross-reference each other.

## v1.3.9 — 2026-07-07
- **ip-dns-plan template: services-runtime row decoupled from VCF Automation**
  (#110). The two example FQDNs are now independent — `sfo-m01-auto01` for the
  Automation appliance, `sfo-m01-svcs01` for the services-runtime (no shared
  stem, no legacy `vra` naming) — and the services-runtime row now reads
  *Fleet management-services runtime* with intake ID **E14** (was "Automation
  runtime nodes" / E10): the two components are not related.

## v1.3.8 — 2026-07-05
- **Workbook unhide recipe documented** (#109). CLAUDE.md *Workbook handling*
  now carries the verified PowerShell recipe for the 13 hidden tabs: the 9.1
  workbook's structure protection is password-protected (SHA-512 hash), so
  the Excel Unhide UI is a dead end — strip the `workbookProtection` element
  and flip sheet states on a **copy** via direct XML edit.

## v1.3.7 — 2026-07-05
- **Host Overlay TEP + Binaries prereq once-over vs the reference workbook**
  (#108). All TEP claims verified (DHCP-optional row, `nodes × pNICs` sizing
  rule, the *Deploy Management Domain* IP-Pool sample); the *Create a New
  Workload Domain* citation upgraded **9.0 → 9.1** (verified live, same
  prerequisite sentence). Binaries section verified clean — no changes.

## v1.3.6 — 2026-07-05
- **AD + Identity Broker prereq once-over vs the reference workbook** (#107).
  The pre-create bullet now names the actual 9.1 account set (vSphere / NSX
  bind accounts, Identity Broker bind account, admin groups → VCF roles,
  intake section C) instead of deferring to the workbook's *Active Directory
  Inputs* tab — that tab is **hidden** in v1.9.1.001 and still carries
  VCF 4.x/5.x-era content (Workspace ONE Access / Aria Suite Lifecycle groups,
  `VMw@re1!` reference passwords); a gotcha note demotes it to a `svc-*`/`gg-*`
  naming-convention reference. The two identity-provider TechDocs links are
  annotated as deliberately 9.0 (verified: the 9.1 doc set doesn't republish
  the SSO section), and the Identity Broker pointer sharpened to E8 stories
  8.3 / 8.4.

## v1.3.5 — 2026-07-05
- **CLAUDE.md: Pages-deploy retry cap** (#106). New "CI / Pages deploys"
  section — the transient *"Deployment failed, try again later"* recovery is
  `gh run rerun --failed`, capped at **3 retries**, then stop and inform Paul.

## v1.3.4 — 2026-07-05
- **Jump host expanded into a tooling checklist** (#105). Placement warning
  (must survive independently of the platform it deploys), plus the practical
  kit: browser, OVF Tool, SSH client (PuTTY / built-in OpenSSH), SFTP/SCP
  client (WinSCP), PowerShell 7 + VCF PowerCLI (custom ESX ISO per TechDocs,
  linked), Excel, and DNS/NTP verification tools run from the same network
  vantage point the appliances will use.

## v1.3.3 — 2026-07-05
- **CA + SFTP prereq once-over vs the reference workbook** (#104). All four
  cert/SFTP TechDocs links upgraded **9.0 → 9.1** (verified live) and the
  "docs lag the 9.1 UI" caveat dropped. CA section gains the have-ready
  wizard inputs (CA server URL `…/certsrv`, least-privileged service account,
  issuing certificate template) and links the four-step *Prepare Your
  Microsoft CA* walkthrough. SFTP consumer list broadened per the 9.1 docs —
  VCF Automation plus the VCF management services (Log Management, Identity
  Broker, Software Depot, fleet/SDDC lifecycle, real-time metrics, Salt) —
  with a note that the workbook's own SFTP row (NSX + SDDC Manager via SDDC
  Manager) is stale in 9.1.

## v1.3.2 — 2026-07-05
- **DNS / NTP / SMTP prereq once-over vs the reference workbook** (#103). DNS
  gains the **uniqueness** rule (every FQDN → unique, unassigned IP) and the
  **lowercase-FQDN** pointer (per #96, detailed in `01` §C), and names the
  real 9.1 sheets (*Deploy Management Domain* / *Deploy Workload Domain* /
  *Deploy Cluster*) instead of the workbook prose's stale "Creation Tabs".
  NTP absorbs the dispersion rule (sources synced to different upstreams) and
  the optional `ntp0`/`ntp1` records, plus a source footer (workbook +
  TechDocs *Configure NTP on the ESX Hosts*). SMTP now names its consumer —
  VCF Operations' outbound Standard Email plug-in — with the TechDocs
  plug-in page linked.

## v1.3.1 — 2026-07-05
- **Network prereq once-over vs the reference workbook** (#102). BGP and ECMP
  rows now scoped to **NSX Centralized Connectivity / Edge clusters** (intake
  `A10`) — the Distributed model needs no BGP peering, matching how the
  stretched row and `01` §B already model it. Overlay MTU row gains the
  TechDocs 9.1 values (**1600 minimum, 1700 recommended, ≥ 9000 optimal**)
  with the *MTU guidance* page linked. Every table row now carries a
  reference: TechDocs 9.1 links on MTU / BGP / vDS teaming, plus a source
  footer anchoring the rest on the workbook's *Prerequisite Checklist*.

## v1.3.0 — 2026-07-05
- **Hardware prereq once-over vs the reference workbook** (#101). Host-count
  minimum now matches the *Prerequisite Checklist*: **2** (Simple, NFS/FC) /
  **3** (Simple, vSAN) / **4** (High Availability — the production baseline),
  with the 16 host slots moved to Notes. NIC row rewritten: 2× pNICs is the
  normal route (Installer vDS Default profile = 2 uplinks), single-pNIC
  bring-up is **API-only** per the workbook (TechDocs *Commission Hosts*
  linked), and 25 GbE for vSAN-ESA is **recommended**, not a minimum. Added
  the no-existing-partitions and single-hardware-vendor gate checks. Fixed the
  Workload Domain blockquote that misattributed the ≥ 10 GbE / VCG
  requirements to the *Preparing ESX Hosts* TechDocs page (they come from the
  workbook), and moved the 64-pNIC VI-WLD note into the WLD section.

## v1.2.9 — 2026-07-04
- **Authoritative depot-registration doc linked** (#100). `08` §B.1 step 4 now
  anchors on TechDocs *Software Depot Registration in the VCF Business
  Services Console* — from 9.1, whatever connects to Broadcom for binaries
  (Installer / depot / Download Tool) must be registered there — plus
  KB 399124 for the activation-code-not-generated failure. §B.3 references
  regrouped under "Registration / credentials".

## v1.2.8 — 2026-07-04
- **Licensing vs. depot activation code disambiguated** (#100). `08` §B.1's
  credential note now warns the VCF Operations *licensing* activation code
  (registers with `vcf.broadcom.com` for the single fleet license file) is a
  **separate credential** from the depot-download one, citing the VMware blog
  *Licensing in VMware Cloud Foundation 9.0* (Hah & Gleed) — also added to
  §B.3 references.

## v1.2.7 — 2026-07-04
- **Workbook-writer idea retired** (#99). Issue #1 (`Write-VCF9Workbook.ps1`,
  stamp intake answers into the workbook) closed as not needed — Coscia's
  planner covers the transfer step. Stale pointers cleaned: `CLAUDE.md`
  `tools/` row + scripts note, and the mapping doc's named-range intro now
  addresses anyone scripting against the workbook instead of promising a
  future writer tool (the named-range map itself is unchanged — it still
  serves VCF.JSONGenerator users).

## v1.2.6 — 2026-07-04
- **Download-credential prep documented** (#98). `08` §B.1 step 4 now walks
  the activation-code flow (software depot ID via
  `vcf-download-tool configuration generate`, then the VCF Business Services
  console), notes the **token → activation-code transition** (tokens per
  KB 390098 still work in 9.1), and flags the **Product Administrator role**
  requirement — arrange the credential days ahead, not minutes. Role gotcha
  also added to the `prerequisites.md` online-depot bullet; §B.3 references
  gain KB 390098, KB 443322 and William Lam's VCFDT cheatsheet.

## v1.2.5 — 2026-07-04
- **vCenter file-based backup is manual — noted everywhere it matters** (#97).
  Setting the fleet SFTP target does **not** configure vCenter backups: each
  vCenter's schedule/target/retention is set per instance in its own
  management interface (VAMI, `:5480`). Added as a callout + table note in
  `08-backup-and-depot.md` §A.1, and folded into deployment-plan story 6.4
  (doc + export tool) with per-vCenter acceptance.

## v1.2.4 — 2026-07-04
- **New reference doc `08-backup-and-depot.md`** (#97, #98) — build guide for
  the two pieces of your own infrastructure VCF depends on: **§A SFTP backup
  target** (what backs up and how often, the propagate-to-fleet and
  encryption-passphrase gotchas, placement, a hardened chrooted-OpenSSH worked
  example) and **§B offline depot / VCF Download Tool** (depot web server
  requirements, auth split incl. the hardcoded `umds-patch-store` name,
  activation-code prep, `vcf-download-tool` commands, transfer + connect
  steps, and using the tool standalone to pre-stage binaries). TechDocs +
  community-walkthrough references throughout.
- `prerequisites.md`: the **SFTP** and **Binaries** gate sections tightened
  and expanded in place — SFTP gains the fleet-components scope, SSH-key
  support, passphrase custody and placement bullets; Binaries now spells out
  the online vs offline depot decision (`G1`–`G4`). Both link to `08` for the
  build detail.
- New doc wired into the README contents table, `CLAUDE.md` layout, and the
  site nav (`web/src/nav.ts`, Reference section).

## v1.2.3 — 2026-07-04
- **Lowercase-FQDN requirement absorbed from the TechDocs asterisks** (#96).
  The FQDN/IP page marks the fleet-services family — VCF Automation, VCF
  services runtime, fleet components, instance components, Identity Broker,
  Log Management, real-time metrics — with *"Do not use capital letters in
  the FQDN."* Now: a **Lowercase only** warning under `01`'s A+PTR table
  (practical rule: create every VCF FQDN lowercase), a DNS-checklist item,
  "(lowercase)" tags on intake `E10`/`E14` and the four affected IP/DNS CSV
  rows.
- **Automation `/29` breakdown made exact** (#96). TechDocs: **3 node IPs +
  2 buffer** for automatic redeploy / rolling updates — replaced the "5 IPs
  used + buffer" wording in `01` and the Rainpole sample.

## v1.2.2 — 2026-07-04
- **"VCF Operations for Logs" → "Log Management" everywhere** (#95 — 9.1
  renamed the component). Renamed in the `01` carve-out + DNS rows, the `05`
  component row (keeps one "formerly VCF Operations for Logs" parenthetical)
  and don't-confuse note, intake `A17`, the Rainpole sample, the IP/DNS CSV
  row, and two sizing-engine comments. The workbook mapping row now uses the
  Day-N sheet's actual 9.1 section label **"Deploy Log management"** —
  verified against the pinned v1.9.1.001 workbook, which still carries a
  legacy "Deploy VCF Operations for Logs" TechDocs-link cell on that sheet
  (noted in the mapping).

## v1.2.1 — 2026-07-04
- **Public URLs absorbed as a prereq layer** (#94). The TechDocs *Public URLs
  Required for Online Functionalities* page (8 destinations, all outbound
  TCP 443, per-row source components) is now in the flow:
  `prerequisites.md` gains a **Public URLs (online functionality)** section —
  the full URL/purpose/source table, proxy-allowlist guidance, and the
  air-gapped note (only the **VCF Download Tool** host needs the access);
  `07` gains **A.1 Outbound public URLs** with the flows grouped by source;
  intake `G` gets a pointer note tying `G1`/`G5` to the allowlist; and the
  firewall-request CSV template gains the consolidated outbound-443 row.

## v1.2.0 — 2026-07-04
- **Correction: Log Management / real-time metrics IPs come FROM the
  services-runtime block** (#93). v1.1.9 claimed the Day-N Logs worker IPs
  land *outside* the `/28` block — the TechDocs FQDN/IP page's own note says
  the opposite: *"The IP addresses for the log management and real-time
  metrics components are allocated from the IP block for VCF services runtime
  nodes."* The row counts stand (Logs: 1 FQDN + 6 IPs, +2 per replica;
  metrics: 6 IPs), but they consume the runtime block — which is exactly why
  `/27` is the recommended block size. Corrected the `01` carve-out rows +
  total note (runtime-block row now names the Day-N headroom), the `05`
  Ops-for-Logs row, the Rainpole sample (dropped the bogus `.80–.86` /
  `.90–.95` reservations; `/28` row notes the `/27` upgrade path), and the
  CSV template row.

## v1.1.9 — 2026-07-03
- **Carve-out sweep — the remaining Day-N components** (#93, extending #90 to
  everything on the TechDocs FQDN/IP list). The `01` VM Management carve-out
  gains **VCF Operations for Logs** (integrated VIP + 6 services-runtime
  worker IPs outside the `/28` block, +2 per extra replica), **real-time
  metrics** (6 worker IPs), and an **Identity Broker** clarity row (FQDN only —
  IP from the services-runtime block); the total row now flags ~20 optional
  IPs. The `01` DNS minimum table adds the missing **required** records —
  Ops analytics nodes 1–3, Cloud Proxy, License Server, Identity Broker —
  plus the optional Ops-for-Logs VIP. Rainpole sample and the IP/DNS CSV
  template extended to match; `05`'s Ops-for-Logs row now carries the same
  worker-IP math.

## v1.1.8 — 2026-07-03
- **Operations for Networks in the Rainpole sample too** (#90 follow-up). The
  sample's VM Management carve-out gains the optional Day-2 row (platform
  `.77` + collector `.78`, reserve 2 more for a Large 3-node platform) and the
  DNS table the matching records — fleet-style `flt-opsnet01.rainpole.io` for
  the platform, site-local `sfo-opsnetc01.sfo.rainpole.io` for the collector.
- **CI: deploys now trigger on `samples/**` and `CHANGELOG.md`** (#92). The
  site renders the samples and reads the version badge from the changelog at
  build time, but neither path triggered a deploy — a samples-only push left
  the live site silently stale. Both the GitHub workflow and `.gitlab-ci.yml`
  gained the two paths.

## v1.1.7 — 2026-07-03
- **Internal-CIDR note in `01` now covers VCF Automation too** (#91). The
  note under the VM Management carve-out attributed the internal
  `198.18.0.0/15` CIDR (alternatives `240.0.0.0/15` / `250.0.0.0/15`) to the
  VCF services runtime only; VCF Automation's **cluster CIDR** is the same
  kind of internal, non-routed range with the same default and alternatives
  (intake `B21`, `05` section D) — the note now says so.

## v1.1.6 — 2026-07-03
- **VCF Operations for Networks added to the VM Management carve-out** (#90).
  The `01` carve-out table never accounted for the Ops-for-Networks platform +
  collector nodes, which land on the VM Management subnet when the Day-2
  placement is the Shared Management Network. Now: an optional carve-out row
  (2 IPs, +2 when a Large platform runs as a 3-node cluster) with the total
  row's headroom note extended, two optional A+PTR rows in the `01` DNS table,
  intake `E14` names the platform + collector in the fleet-FQDN list, and the
  IP/DNS CSV template gains the two matching optional rows (same pattern as
  the #85 Avi rows). The Day-N sheet mapping row already existed in
  `workbook-cell-mapping.md`.

## v1.1.5 — 2026-07-03
- **Generic wording pass — no more consultant-for-customer framing** (#89,
  filed via the site's Feedback button). All public-facing prose now addresses
  the reader directly as the team planning its own deployment: docs `01`–`07`,
  `prerequisites.md`, `workbook-cell-mapping.md`, the Rainpole sample, README,
  the site (hero, nav blurbs, sizing footer) and the deployment-plan export
  tool (E4 owner "Architect + infrastructure teams", handover story now hands
  over to the operations team). The NTP/AD/CA CSV template's "Provided by"
  column says `Network team` / `AD team` / `PKI team` instead of `Customer / …`.
- **Renamed `docs/02-customer-intake.md` → `docs/02-intake.md`** (#89). Page
  title is now "Step 2 — Intake (role-based)"; intake IDs (`A1`–`G…`) and the
  workbook mapping are unchanged. All cross-links, the nav slug/label, README
  and CLAUDE.md updated; the old site URL `/docs/02-customer-intake/` keeps
  working via a static redirect page.

## v1.1.4 — 2026-07-03
- **Site version in the footer + always-present Feedback button** (#87). The
  sticky footer now shows the current release version (read at build time
  from this changelog's top entry — no second version constant to bump),
  linking to the changelog on GitHub. Next to it an orange **Feedback**
  button, visible on every page, opens a pre-filled GitHub issue form
  (`.github/ISSUE_TEMPLATE/site-feedback.yml`, new `site feedback` label)
  with the current page and site version filled in.
- **CLAUDE.md: repo is public, not private** (#88). The header GitHub line
  and the remotes table still described the repo as private; corrected both.

## v1.1.3 — 2026-07-03
- **Supervisor does not require Avi — corrected** (#86, revising the #70-era
  wording; lab-verified). vSphere Supervisor needs **a load balancer** before
  activation, and **Avi is one option** — the NSX / VPC networking paths'
  built-in load balancer and the **Foundation Load Balancer** work without
  Avi. Reworded the hard "Avi required" claim in `06` (E9 Supervisor
  paragraph), the export tool (Supervisor story + WLD hint), the
  `prerequisites.md` Avi section ("needed when **Avi is the chosen LB**"),
  intake `E16`, and the `01` carve-out row.

## v1.1.2 — 2026-07-03
- **Avi Load Balancer prerequisite layer, end-to-end** (#85). The plan
  required the Avi controller cluster (Supervisor activation, Automation HA)
  without ever capturing what Avi needs. Now: `prerequisites.md` gains an
  **Avi Load Balancer** section (when it's needed, 3 controller nodes +
  cluster VIP on VM Management with A+PTR, size tiers Small/Large/XLarge, the
  two break-glass passwords, TechDocs deploy link — and the note that the
  workbook has **no Avi input fields**, sizing rows only); `01` adds the
  4-IP carve-out row + DNS records; intake gains **E16** (size, nodes, VIP)
  and **F11** (password owners) with explicit no-workbook-field mapping rows;
  `07` adds the curated flows (controller UI/API 443, SE↔controller 8443);
  the IP/DNS CSV template gains the four optional Avi rows; and the
  deployment plan's 4.3 acceptance + 8.2 Avi task (doc + export tool) point
  at the new prereqs.

## v1.1.1 — 2026-07-03
- **Versioning rule clarified + changelog renumbered** (#84). The max-10 cap
  (`.0`–`.9`) applies to **every** version component, not just the patch:
  after minor `.9` the **major** rolls (`0.9.9` → `1.0.0`, never `0.10.0`).
  Renumbered accordingly: `0.10.0`–`0.10.9` → **`1.0.0`–`1.0.9`**, `0.11.0` →
  **`1.1.0`**. `CLAUDE.md` rule wording updated. (Precedent: #28.)

## v1.1.0 — 2026-07-03
- **Full repo sweep — fixes from the three-reviewer audit** (#79–#83; minor
  rolled because 1.0.x reached `.9`):
  - **Changelog repair (#80):** reinserted the `v1.0.3` heading that the
    v1.0.4 edit had consumed (the Stage-4 bullets were merged into v1.0.4).
  - **Docs corrections (#79):** `06` — dangling "E8 8.5" → **8.4**, and the
    stretched-Edge note now points at `03` §D (E7 never covered it); `05` —
    ambiguous "(E5)" now says *deployment-plan epic E5*, the §B VCF Operations
    row is qualified as **reuse/additional-instance only**, and the fifth
    (Federation) network model links the design-library page instead of a
    non-existent `03` section; `03` — inter-AZ bandwidth now leads with the
    design library's **≥10 Gbps** figure and M3 uses the **<5 ms** form;
    mapping — added the missing **A15** and **C4** rows; README — refreshed
    the export-tool description; `prerequisites` — templates Intake-ID claim
    scoped to the IP/DNS CSV, and the mgmt **host count now follows the
    workbook** (4–16 slots, sizing sheet computes the minimum, baseline 4);
    `01` — NTP table row IDs renamed (`A-1`/`CN-1`…) so they can't be misread
    as intake IDs.
  - **Rainpole sample rework (#81):** links now use `../docs/` (and the site's
    link rewriter accepts that form); the ESX-Management row no longer claims
    the VCF Installer lives there; the reserved blocks are **CIDR-aligned**
    (runtime `.32–.47` = /28, Automation `.56–.63` = /29, avoiding the
    analytics IPs); added the missing row 12, the License Server IP + FQDN,
    and demoted the duplicate "## A." carve-out heading.
  - **Export-tool fixes (#82):** `esc()` escapes double quotes (WLD names with
    `"` no longer break the row markup); `linkify` keeps trailing punctuation
    outside the anchor (the 9.5 stretch ref rendered a broken URL); the lib's
    Centralized 6.1 carries the stretched-Edge note; WLD default names use a
    counter (no more duplicate `wld02` after remove+add); `csvCell`
    neutralizes formula-leading characters; em-dash sweep over the tool's
    chrome + the VCFHostPreparation index card (ITQ web convention).
  - **Sizing tool + CI (#83):** `sanitize()` now allow-list-validates the
    top-level enum fields (crafted imports/share hashes can't produce NaN
    totals); GitLab CI aligned to **Node 22** to match GitHub Actions.

## v1.0.9 — 2026-07-03
- **Export tool: optional Day-2 fleet components are individually selectable**
  (#78). Three new checkboxes under the Day-2 block — **Log Management**,
  **Operations for Networks**, **Identity Broker** (all on by default,
  matching previous output). Story 8.3 lists only the selected components and
  disappears when none are selected. Knock-on: with the **Identity Broker out
  of scope** (unticked, or no Day-2 fleet at all), **E6 6.3 becomes the
  identity path** (bind vCenter SSO to AD/LDAP, with acceptance) and **8.4
  drops the broker-based fleet SSO** from its tasks + acceptance. `docs/06`
  story 8.3 renamed *Optional fleet components* with a note on the behaviour.

## v1.0.8 — 2026-07-03
- **Export tool: workload domains are now truly optional** (#77). The remove
  button no longer locks at one WLD — deleting the last one yields a
  management-only scope (no E9 epic; label "management + Day-2 fleet"), with
  an empty-state hint in the list. Lede + hints updated to say zero WLDs is a
  valid scope.

## v1.0.7 — 2026-07-03
- **TechDocs references in the deployment plan** (#76). The export tool's
  generated stories (preview / Markdown / CSV) now carry authoritative
  Broadcom TechDocs links, mirrored in `docs/06-deployment-plan.md`: host prep
  (4.1, 5.1), the VCF Installer appliance (5.2) + deployment wizard (5.3),
  Centralized **and** Distributed connectivity setup (6.1), file-based backups
  (6.4), witness deployment (7.3, 9.4), fleet-networking design models +
  custom-networking deployment (8.1), Configure a CA + Identity Provider
  (8.4), and the vSphere Supervisor platform (Supervisor story). All URLs
  liveness-verified; a full-scope export now carries 15 TechDocs links.

## v1.0.6 — 2026-07-03
- **Export tool: cross-choice constraints enforced** (#72). Certain choices now
  exclude others instead of exporting contradictory plans:
  - **NFS / VMFS-on-FC principal storage excludes stretching** (VCF stretching
    is vSAN stretching) — the management-stretch checkbox is disabled and any
    stretched selection is reset, with a visible message.
  - **A stretched workload domain requires the management domain stretched
    first** — ticking a WLD *Stretched* auto-adds E7; unticking the management
    stretch resets stretched WLDs.
  - Both rules are also enforced in the library (`normalizeSelection`), so
    programmatic/exported output stays consistent regardless of UI state.
  - **Distributed connectivity + NSX Overlay Segment placement** gets a nudge
    task (the overlay placement needs an Edge cluster + Tier-0, which a
    Distributed fleet doesn't have) — deploy one first or pick a VLAN-backed
    placement. `docs/06-deployment-plan.md` scope table + 8.2 updated to match.

## v1.0.5 — 2026-07-03
- **Repo-wide Broadcom TechDocs enrichment pass** (#75) — every major claim now
  carries an authoritative link, all URLs liveness-verified:
  - `prerequisites.md`: 9.1 Planning & Preparation companion in the intro; ESX
    host-prep page under Hardware; SFTP backup requirements (ECDSA/RSA key
    support) + VCF Operations backup target; online-depot connect + offline
    VCF Download Tool under Binaries.
  - `01-network-dns-plan.md`: Edge-cluster/BGP setup under §B; Identity
    Provider under §E; Configure-a-CA under §F.
  - `02-customer-intake.md`: new **TechDocs references** section mapping intake
    IDs (A/B/C/D/H) to the pages behind them.
  - `03-multi-az-prep.md`: vSAN Stretched Cluster Bandwidth Sizing guide +
    bandwidth/latency page on the AZ1↔AZ2 row; SDDC-Manager-driven stretch
    (Stretching vSAN Clusters) in the intro.
  - `04-sizing.md`: linked the vCenter / NSX Manager / NSX Edge appliance-size
    sources the validation pass checked against.
  - `06-deployment-plan.md`: VCF Installer deployment-wizard ref on 5.3;
    centralized-connectivity ref on 6.1.
  - `07-firewall-ports.md`: syslog 514→1514 now cites Broadcom KB 430675 + the
    vCenter required-ports page.

## v1.0.4 — 2026-07-03
- **Host Overlay TEP: static IP pool is now the recommended addressing** (DHCP
  scope stays documented as the supported alternative). Flipped the
  `prerequisites.md` "DHCP (optional but easiest)" section into *Host Overlay
  TEP addressing (static IP pool recommended)*, updated the Section A VLAN
  table + IP carve-out in `01-network-dns-plan.md`, and reworded intake `B8`
  (static pool range asked for up front). The workbook's own *Deploy Management
  Domain* sample uses **IP Pool** for *IP Assignment (TEP)* — mapping row `B8`
  now names the real field labels (Host Overlay Network: VLAN ID / Gateway
  CIDR / IP Assignment (TEP) / Range From / To). (#74)
- **More Broadcom TechDocs references:** TEP addressing (WLD prerequisites +
  per-cluster TEP IP pools), the per-component FQDN/IP inventory (9.1 Planning
  and Preparation) linked from the DNS prereqs and the VM-Management sizing
  note, identity-provider configuration (per-IdP sub-pages + AD over LDAP), and
  certificate-management walk-throughs. (#74)

## v1.0.3 — 2026-07-03
- **Export tool: VCF Automation deployment model (Stage 4 — completes #72).** A
  **Deployment model** dropdown in the VCF Automation sub-block — **single-node**
  (no LB) or **HA cluster** (nodes behind a VIP). Choosing HA without the Avi LB
  adds a nudge task ("an HA cluster needs a load balancer for its VIP"), and the
  8.2 title/acceptance reflect the model (e.g. "VCF Automation (NSX Overlay
  Segment, HA + Avi LB)"). All four staged deployment choices (connectivity,
  Supervisor, storage, deployment model) are now in the tool. (#72)

## v1.0.2 — 2026-07-03
- **Export tool: principal storage choice (Stage 3).** A **Principal storage**
  dropdown (**vSAN ESA / vSAN OSA / NFS / VMFS-on-FC**) adapts the E4 hardware
  prereqs (4.1 — disk/HBA + NIC guidance) and the E5 bring-up (5.3 — "builds …
  and the vSAN/NFS/FC datastore"; acceptance names the datastore). Core epics
  read `sel.storage`. (#72)

## v1.0.1 — 2026-07-03
- **Export tool: vSphere Supervisor choice (Stage 2).** Each workload domain now
  has a **Supervisor** checkbox, plus a **control-plane size** (Small/Medium/Large).
  Enabling it appends an *Enable vSphere Supervisor* story to that WLD, with the
  dependency chain: WLD north-south connectivity in place (Centralized Edge/Tier-0,
  or Distributed NSX VPC + VNA) **and** the Avi Load Balancer deployed **before
  activation**. WLD titles reflect it (e.g. "Workload domain: wld01 + Supervisor").
  Supervisor moved out of the connectivity story into its own generated one. (#72)

## v1.0.0 — 2026-07-03
- Added the **Deployment Plan Export** tool to the sidebar **Tools** section
  (previously only the Sizing calculator was listed there; the export tool was
  only reachable via the doc link). (#73)

## v0.9.9 — 2026-07-03
- **Export tool: NSX connectivity choice (Centralized / Distributed)** — the first
  of several deployment choices being added. Drives E6 story 6.1 and the WLD
  connectivity stories: **Centralized** = NSX Edge cluster + Tier-0 + BGP;
  **Distributed** = Distributed Transit Gateway + **Virtual Network Appliance (VNA)
  cluster** for stateful services (NAT). Core epics are now selection-driven
  (`coreEpics(sel)` in `deployment-plan.ts`). Doc E6 6.1 describes both models. (#72)

## v0.9.8 — 2026-07-03
- **Export tool now has VCF Automation choices** that drive the exported plan.
  Under Day-2 fleet: **Deploy VCF Automation?** (it's deferrable), a **network
  placement** dropdown (Shared Management / Dedicated / NSX Overlay Segment / NSX
  VLAN Segment — non-shared placements add the build-the-network detail), and
  **Load-balance with Avi** (management domain). The E8.2 story title, tasks, and
  acceptance are generated from these (e.g. "VCF Automation (NSX Overlay Segment +
  Avi LB)"). `deployment-plan.ts` E8 is now selection-driven (`day2Epic`); the doc
  E8.2 describes the choices and points to the tool. (#71)

## v0.9.7 — 2026-07-03
- Added a verified reference link to the E8.2 Avi/VCF-Automation note — Broadcom's
  *Deploy Avi Load Balancer from VCF Operations* (the design page had moved / 404'd;
  this URL was HTTP-checked). Doc + lib. (#71)

## v0.9.6 — 2026-07-03
- Deployment-plan E8.2 (VCF Automation) now notes the specific case: a **clustered
  / HA** VCF Automation (or self-service load balancing) is load-balanced by an
  **Avi Load Balancer deployed in the management domain**, lifecycle-managed via
  VCF Operations — cite Broadcom's *VCF Automation Load Balancing Design*. Doc + lib. (#71)

## v0.9.5 — 2026-07-03
- Deployment-plan WLD connectivity stories (E9 9.4 / 9.6) now note the ordering
  dependency: **if you enable vSphere Supervisor, deploy and configure the Avi Load
  Balancer (NSX ALB) controller cluster first** — Supervisor activation requires it.
  Verified against Broadcom's *Deploying vSphere Supervisor with NSX and Avi Load
  Balancer*. Doc + lib. (#70)

## v0.9.4 — 2026-07-03
- **Reverted the v0.9.3 CA correction — it was wrong.** Verified in a live lab that
  VCF 9.1 fleet certificate management (VCF Operations → Fleet Management →
  Certificates → Configure CA for Fleet) offers **both Microsoft CA and OpenSSL**
  for the VCF Management fleet; there is **no** separate Microsoft-only restriction
  for management vs instance components (the TechDocs summary that implied it does
  not match the product). Restored OpenSSL as a valid CA type across prerequisites,
  `01-network-dns-plan.md`, intake `D1`, the `ntp-ad-ca` template, and E1 1.4.
- Added the real CA gotcha: the **external-CA path is CSR-based only** — VCF
  generates the CSR and keeps the private key; you **cannot import a certificate
  created entirely outside VCF** (no externally-generated private keys). (#69)

## v0.9.3 — 2026-07-03
- Corrected the **certificate-authority guidance**: for VCF 9 **management
  components only a Microsoft CA is supported** (OpenSSL is limited to VCF Instance
  components; an external/third-party CA via CSR always works). Docs previously
  listed "MS Enterprise / OpenSSL / Other" generically. Fixed the prerequisites CA
  section, `01-network-dns-plan.md` CA-type row, intake `D1`, the `ntp-ad-ca-plan.csv`
  template, and deployment-plan E1 1.4. Verified against Broadcom's *Configure a
  Certificate Authority for VMware Cloud Foundation* (9.x). (#68)

## v0.9.2 — 2026-07-03
- Added **VCF Identity Broker identity-source prep + common gotchas** to the AD
  prerequisites (`prerequisites.md`). What to prepare (bind account incl. TGGAU
  read for Global Catalog; base DN / base group DN / optional base user DN; LDAPS
  root CA in PEM; DC or DNS-SRV reachability; groups to sync incl. the admin
  group) and the traps: **login is the domain UPN, not email** (KB 393150); GC
  syncs only **universal** groups; LDAPS cert must be **PEM**; single base group
  DN scoping; nested-group sync; weekly sync + service-account expiry. Added
  matching rows to `ntp-ad-ca-plan.csv` and a pointer from deployment-plan E8.4.
  Verified against Broadcom's *Configure AD as an Identity Provider (AD/LDAP)*. (#67)

## v0.9.1 — 2026-07-03
- Added a **firewall / ports layer** (#66):
  - **`docs/07-firewall-ports.md`** — a curated reference of the deployment-critical
    cross-zone flows grouped by zone (prereq services, admin access, NSX fabric,
    multi-AZ/witness, Day-2/fleet), the 9.1 gotchas (syslog 514 → **1514** TLS;
    Cloud Proxy **443/4505/4506**), and prominent links to the authoritative tools —
    **Coscia's Ports & Protocols matrix** (1,083 entries) and the **Broadcom Ports &
    Protocols portal**. Deliberately not a full matrix copy.
  - **`firewall-request-plan.csv`** — a downloadable fill-in change-request sheet for
    the security team (source zone / destination / port / protocol / direction /
    purpose / status), pre-populated with the common flows.
  - Callouts wired into `prerequisites.md`, `01-network-dns-plan.md`, and the
    deployment plan (E4.3 core services, E5.4 Cloud Proxy ports). Nav + README/CLAUDE
    updated.

## v0.9.0 — 2026-07-03
- Generic-language sweep of the customer-facing docs: "single-AZ **artifacts**" →
  "planning docs" (`05-day2-deployments.md`, `03-multi-az-prep.md`); "**This repo
  ships** an interactive tool" → "This toolkit provides…" (`04-sizing.md`); dropped
  "**the repo's**" from the Rainpole-placeholder note (`05-day2-deployments.md`).
  (Remaining "internal" hits are legitimate technical terms and were left.)

## v0.8.9 — 2026-07-03
- Made the templates' customer-data-hygiene note generic (dropped the
  OneDrive/repo specifics): a filled copy holds real, sensitive customer data —
  store it with the customer's secure engagement material, not in a public or
  shared repository. (#65)

## v0.8.8 — 2026-07-03
- Rolled the customer-readable format out to the remaining planning templates and
  fixed the empty value columns:
  - **`ip-dns-plan.csv`** — added *What it is*, an *Example (FQDN -> IP)*, explicit
    *FQDN / IP (fill in)* columns, and *Provided by*.
  - **`vlan-subnet-plan.csv`** — added *What it is*, a combined *Example
    (VLAN / subnet / gateway / MTU)*, and *Provided by*.
  - **`ntp-ad-ca-plan.csv`** — moved to the *Setting / What it is / Example /
    Your value / Provided by / Notes* layout.
  Every header cell is now filled and each sheet has an explicit fill-in column
  (the blank value cells previously had no header). (#65)

## v0.8.7 — 2026-07-03
- Reworked **`bgp-peering-plan.csv`** to be customer-readable (was a bare technical
  matrix). New columns — *Setting · What it is (plain language) · Example · Your
  value · Provided by · Notes* — and it now covers the full picture: Edge/ToR AS
  numbers, per-node uplink IPs, ToR neighbor IPs, BFD/ECMP, optional MD5, timers,
  advertised/received routes, and the per-AZ stretched peerings. (#65)

## v0.8.6 — 2026-07-03
- Added blank, downloadable **prereq planning templates** (`web/public/templates/`):
  `ip-dns-plan.csv` (per-appliance FQDN/IP/PTR), `vlan-subnet-plan.csv`,
  `ntp-ad-ca-plan.csv`, and `bgp-peering-plan.csv`. Pre-populated with the standard
  component / traffic-type rows and an **Intake ID** column that maps to
  `workbook-cell-mapping.md`, so a filled sheet transfers straight into the P&P
  workbook or Coscia's planner. Linked from `prerequisites.md` (with a customer-
  data-hygiene note) and `01-network-dns-plan.md`; added to the README/CLAUDE file
  layouts. (#65)

## v0.8.5 — 2026-07-03
- Supplemental-docs freshness sweep after the deployment-plan overhaul:
  - **CLAUDE.md** file layout — added the missing `docs/06-deployment-plan.md`
    row, refreshed the `05-day2` and `web/` rows (deployment-plan tool, GitLab Pages).
  - **README.md** — added `web/src/lib/deployment-plan.ts`; fixed the
    VCFHostPreparation host-prep reference (E5 / E7 / **E9**, was E8); refreshed the
    `05-day2` / `06` descriptions (VCF Operations is a bring-up component).
  - **`05-day2-deployments.md`** decision gate D1/D2 — corrected to state VCF
    Operations is deployed at bring-up (the `useExistingDeployment` path is for
    connecting an additional VCF instance to the fleet's existing Ops).
  - Site nav blurb for the Deployment Plan refreshed (scope + export).

## v0.8.4 — 2026-07-03
- Added an explicit **E5 5.4 — Deploy VCF Management Services, License Server &
  Cloud Proxy**, and removed them from the E5.3 bring-up parenthetical. These are
  **not** part of the automatic bring-up: bring-up deploys the appliances
  (vCenter, SDDC Manager, NSX, vSAN, VCF Operations), then VCF Management Services
  (services runtime, fleet/SDDC lifecycle, software depot, telemetry) + the
  License Server + the Cloud Proxy are deployed **via VCF Operations** (UI or SDDC
  Manager API). License Server needs a unique FQDN outside the services-runtime
  range (IPv4 only); Cloud Proxy stays on the VM-Management network. Doc + lib. (#64)

## v0.8.3 — 2026-07-03
- Clarified the **vSAN witness rule** for stretched clusters. Verified against
  Broadcom: *"A single witness host can support only one vSAN stretched cluster"*
  and *"two-node vSAN clusters can share a single witness host."* So a dedicated
  witness per stretched cluster is **required** (not just recommended) — the
  **shared-witness** feature is **2-node-cluster only**, not stretched. Strengthened
  the wording in E7 7.3, E9 9.4, and the E9 intro. Doc + lib. (#63)

## v0.8.2 — 2026-07-03
- **VCF Operations is a bring-up component in 9.1, not Day-2.** Moved it out of the
  Day-2 epic into E5 bring-up (5.3 now builds vCenter/SDDC Manager/NSX/vSAN **+ VCF
  Operations**, with the cluster-address / external-LB decision); per Broadcom's
  fleet bring-up wizard, only VCF Automation can be deferred to Day-N. E8
  renumbered (8.1 network placement, 8.2 VCF Automation, 8.3 Log Management /
  Operations for Networks / Identity Broker, 8.4 full-fleet finalization); cross-
  refs 6.2/6.4 → E8 8.4; scope-table Day-2 description updated. (#61)
- Renamed **"Ops for Logs" → "Log Management"** (VCF 9.1 / workbook name). (#62)

## v0.8.1 — 2026-07-03
- Elaborated the **stretch stories (E7 7.4, E9 9.5)**: SDDC Manager does the
  stretch from a **JSON spec via its API** — it builds the fault domains
  (AZ1 preferred / AZ2 secondary / witness), balances hosts across AZs, and flips
  the datastore policy to **site mirroring**; you supply the AZ2 network pool,
  commissioned AZ2 hosts (equal per AZ), and witness. Added the **management-
  domain-stretched-first** dependency for a stretched WLD, the limitations
  (shared vSAN storage policy / DPU hosts / L3-split subnets within an AZ), and a
  reference to Broadcom's *Stretching vSAN Clusters* (9.1). Doc + lib. (#60)

## v0.8.0 — 2026-07-03
- Moved the **E10 — Validation & handover** section in `06-deployment-plan.md` to
  its own "Final epic (always last)" section **after** the variant epics, so the
  doc's top-to-bottom order matches the execution order (variants are added per
  scope before handover). The tool/export already emitted E10 last; this is a
  doc-layout fix only. (#59)

## v0.7.9 — 2026-07-03
- Documented the **VCF Installer host port-group VLAN gotcha**: a fresh ESXi
  host's default `VM Network` port group is untagged (VLAN 0), so if VM Management
  is a tagged VLAN you must set the VLAN ID on the port group you deploy the
  Installer to (on that host) — otherwise the appliance has no management
  connectivity. Added to deployment-plan story 5.2 (+ mirrored lib) and the VCF
  Installer callout in `01-network-dns-plan.md`. (#58)

## v0.7.8 — 2026-07-03
- Corrected **BGP MD5/password to optional** (it was labelled "Required by NSX").
  Per Broadcom's *Configure BGP* (VCF 9.x), the only required BGP-neighbor
  settings are the neighbor IP + remote AS; MD5 authentication (and its password)
  is optional. Fixed the `01-network-dns-plan.md` row, the deployment-plan BGP
  story (E1 1.2) + mirrored `deployment-plan.ts`, and marked intake `B14` optional. (#57)

## v0.7.7 — 2026-07-03
- **Moved Prerequisites & readiness gate to just before bring-up.** It's the
  go/no-go verify against the plan's outputs, so the planning epics now lead and
  the gate is E4: **E1 = Network/DNS plan, E2 = Intake & sizing, E3 = Workbook/JSON,
  E4 = Prerequisites & readiness gate, E5 = bring-up**. Story ids and cross-refs
  updated (hardware → sizing E2, physical network → plan E1); story 4.4 renamed
  "Access & final readiness". Doc + `web/src/lib/deployment-plan.ts`. (#56)

## v0.7.6 — 2026-07-03
- **Specificity pass over every deployment-plan acceptance criterion** (doc +
  `web/src/lib/deployment-plan.ts`). Replaced vague/cryptic wording with concrete,
  checkable outcomes and named specifics instead of "gate" / "resolves" /
  "compliant":
  - **1.4** names the access (jump/bastion + out-of-band iDRAC/iLO/BMC) and the
    "gate" (the full `prerequisites.md` checklist). (#54)
  - **1.3** names which DNS must resolve (shipped in v0.7.5). Plus 1.1 (host
    count/AZ split), 1.2, 2.1–2.4 (BGP params, A+PTR), 3.x, 4.x (schema-valid),
    5.2 (added), 5.3 (vCenter/NSX), 6.1 (added; routing moved here), 6.4, 7.1/7.3
    (added), 7.4 (storage-policy compliant + AZ-isolation test), 8.1–8.3 (added),
    8.4, all E9 WLD stories, and 10.1/10.2 (added). Stretch/WLD acceptances now use
    the same "healthy + storage-policy compliant; isolating one AZ keeps VMs
    running" wording. No acceptance asserts Day-2-deferred certs/identity/licensing. (#55)

## v0.7.5 — 2026-07-03
- Deployment-plan E1 story **1.3 acceptance** now specifies which DNS must
  resolve: forward (A) + reverse (PTR), both ways, for every management/fleet
  FQDN — ESXi hosts, vCenter, SDDC Manager, NSX Manager VIP + 3 nodes, NSX Edge
  nodes (and any Day-2 fleet appliances). Doc + `web/src/lib/deployment-plan.ts`. (#53)

## v0.7.4 — 2026-07-03
- **Renumbered the deployment-plan variant epics to follow execution order:**
  **E7 = Stretch the management domain, E8 = Day-2 fleet, E9 = Workload
  domain(s)** (was E7=WLD / E8=stretch / E9=Day-2, which read out of order since
  WLDs execute last). Story ids and all cross-references (6.2 / 6.4 → E8 8.5)
  updated. Also **harmonized the stretch sequence** so the management stretch and
  a stretched WLD follow the same order — *fabric/networks → commission second-AZ
  hosts → witness → stretch* (the mgmt stretch previously put the witness first). (#51)
- **Spelled out owner roles** (Architect, Network, Platform, Security, Storage,
  Customer, AD/DNS/NTP) and **dropped the abbreviation legend** — doc, tool data,
  and Markdown export. (#52)

## v0.7.3 — 2026-07-03
- Deployment-plan E6 6.4 refinements (`docs/06-deployment-plan.md` + mirrored
  `web/src/lib/deployment-plan.ts`):
  - **Licensing moved to Day-2.** Dropped "apply licensing" from 6.4; folded it
    into the E9 9.5 full-fleet finalization (now *Certificates, identity &
    licensing*), applied via VCF Operations. (#49)
  - **Depot clarified.** 6.4's depot step is the **fleet-lifecycle** (fleet-wide
    LCM) depot — SDDC Manager already has its own depot from bring-up (E5), so
    this is not a re-do. (#50)

## v0.7.2 — 2026-07-02
- Deployment-plan E4 story **4.1 (fill the P&P workbook)** now points to
  [Coscia's VCF Planner](https://vcfplanning.lcoscia.fr/) as an easier fillable
  alternative (live VLAN/IP/CIDR validation) that also doubles as an **as-built**
  record with JSON/Markdown/CSV export. Doc + `web/src/lib/deployment-plan.ts`. (#48)

## v0.7.1 — 2026-07-02
- **Deployment-plan stretch is now modelled per-domain.** The export tool and doc
  drop the single global "stretched" variant for: a **Stretch the management
  domain** toggle (E8, renamed) **+** a **per-workload-domain repeater** where each
  WLD is independently **non-stretched or stretched**. A stretched WLD gets its own
  second-AZ host prep + commission, its **own** dedicated vSAN witness (one per
  stretched cluster), and the stretch stories. Execution order: core → mgmt stretch
  → Day-2 → workload domains → handover. Tool page gains an add/remove WLD list;
  `web/src/lib/deployment-plan.ts` generates one E7 epic per WLD. (#46)
- **Referenced [VCFHostPreparation](https://github.com/pauldiee/VCFHostPreparation)**
  (public) for imaging + commissioning ESXi hosts, in every host-prep story
  (E5.1 / E7 / E8.3) and in Related tools (README + site landing page). (#47)

## v0.7.0 — 2026-07-02
- More deployment-plan sequencing fixes (`docs/06-deployment-plan.md` + mirrored
  `web/src/lib/deployment-plan.ts`): certificates and identity are really
  *once-everything-exists* activities.
  - **E6 6.2 (certificates)** reworked as **optional / partial**: cert only the
    components deployed so far at bring-up; the full CA-signed pass waits until
    all components exist.
  - **E6 combined acceptance (6.4)** no longer asserts trusted certs / AD SSO
    (those are deferred to Day-2); it now covers routing, backups, depot, licensing.
  - **New E9 9.5 — Certificates & identity (full fleet):** after the Day-2 fleet
    is up, do the full CA-signed certificate replacement in one pass and complete
    fleet SSO via the VCF Identity Broker (the identity path deferred from 6.3). (#45)

## v0.6.9 — 2026-07-02
Deployment-plan sequencing / dependency fixes (`docs/06-deployment-plan.md` +
the mirrored structured data in `web/src/lib/deployment-plan.ts`):
- **E5 (management domain bring-up) story order** was backward. ESXi host
  install/config now comes first: **5.1 Install & configure the management
  hosts** (image with the ESXi ISO; set mgmt VMkernel IP/VLAN, DNS, NTP, root;
  match the BOM build), then **5.2 Stage the VCF Installer**, then **5.3 Deploy
  the management domain** (Installer validates the prepared hosts, then builds
  vCenter/SDDC Manager/NSX/vSAN). Replaces the vague "Commission hosts" step. (#42)
- **E6 story 6.3 (identity)** assumed the **VCF Identity Broker**, which is a
  Day-2 component not yet installed at bring-up. Reworked as **optional and not
  recommended** at this stage: the recommended path is fleet-wide SSO via the
  Identity Broker Day-2 (E9); bind vCenter SSO to AD directly here only if AD
  admin access is needed before the fleet is up. (#43)
- **E8 (stretched / multi-AZ)** was missing host prep. Added **8.3 Install,
  configure & commission the second-AZ hosts** (ESXi ISO, per-AZ management
  network, commission into SDDC Manager) before **8.4 Stretch the cluster**. (#44)

## v0.6.8 — 2026-07-02
- Added an **interactive Deployment Plan export tool**
  (`web/src/pages/tools/deployment-plan.astro`, `web/src/lib/deployment-plan.ts`).
  Pick the deployment type — core epics always on, with toggles for Workload
  domain (E7), Stretched/multi-AZ (E8), and Day-2 fleet (E9) — see a live filtered
  preview, then **Copy/Download Markdown** or **Download/Copy CSV** for backlog
  import (Jira / Azure DevOps / GitLab; columns Issue Type / Summary / Parent /
  Owner / Acceptance / Reference). Mirrors `docs/06-deployment-plan.md`, which
  stays the source of truth and now links to the tool. (#41)

## v0.6.7 — 2026-07-02
- Documented that the **VCF Operations load balancer is external and never served
  by VCF**. The analytics cluster uses a **floating IP** by default; a
  load-balancer **VIP** is optional and, when used, must be a **customer-provided
  external LB** (F5, standalone Avi/NSX ALB) — VCF does not deploy or lifecycle it
  for Operations (unlike the *integrated* LB in Operations *for Logs*, or the
  platform Avi/NSX ALB used for tenant workloads). Added `05-day2-deployments.md`
  §B.1 (with the floating-IP-vs-VIP switch + cert-SAN requirement, TechDocs
  cited), plus notes on intake `E9`, prerequisites (Network), and deployment-plan
  Story 9.2.

## v0.6.6 — 2026-07-02
- Corrected the VCF Installer IP guidance. It does **not** use a throwaway
  temporary IP: when deployed on a management-domain ESX host (the usual
  greenfield case) you give it the **IP + FQDN you plan for SDDC Manager**, and
  it switches into SDDC Manager after bring-up (per Broadcom TechDocs). Fixed the
  `01-network-dns-plan.md` subnet-table note + added a cited callout, updated
  intake `E7`, and the deployment-plan Story 5.1. (A temporary IP applies only if
  the Installer is deployed *outside* the management infrastructure.)

## v0.6.5 — 2026-07-02
- New **Deployment Plan** page (`docs/06-deployment-plan.md`): a generic **agile
  work breakdown** (epics → stories → tasks, no dates) for the common VCF 9
  deployment types (management-only, + workload domains, stretched/multi-AZ, +
  Day-2 fleet) so customers can drop it into a scrum/agile backlog. A "deployment
  types" table maps each type to the epics that apply; every epic links to the
  detailed page that fills it in, with owners and acceptance criteria. Added a
  sidebar **Delivery** step + README row.

## v0.6.4 — 2026-07-02
- Sizer: fixed the **Import** toolbar control looking greyed-out. It's a
  `<label>`, so the global `.sizer label` rule (muted colour, `display: block`)
  out-specified the toolbar-button styling. Raised the selector specificity
  (`.sizer__toolbar .sizer__filebtn`) so Import matches the other toolbar
  buttons (royal-blue, inline). Import already worked; it just looked disabled.

## v0.6.3 — 2026-07-02
- `workbook-cell-mapping.md`: added the **workload-domain** intake→named-range
  table (section H, issue #36). The `input_wld_*` set is a single WLD (fill per
  WLD) mirroring the mgmt layout, so H1–H12 map to `input_wld_*` families —
  vCenter/NSX/Supervisor/storage, per-cluster networks, vDS, host overlay,
  stretched (az2 twins + witness), and passwords — verified against a full
  defined-names export. Optional-solution prefixes (SRM/DR, CCM, CBR, k8s) noted
  as out of scope unless used.

## v0.6.2 — 2026-07-02
- `04-sizing.md`: added a **"Validation against Broadcom TechDocs"** section
  (issue #16). vCenter (vCPU/RAM), NSX Manager, and NSX Edge match the docs
  exactly; the vSAN math (OSA ×2, 30% reserve, stretched ×2) checks out, with a
  note that ESA ×1.5 reflects adaptive RAID-5 not a RAID-1 mirror. **AVI is the
  outlier** — the workbook's controller disk sizes are high, it lacks a Medium
  tier, and its "X-Large" isn't a real NSX ALB Controller size (real ladder:
  Small 6/32/128, Medium 10/32/256, Large 16/48/512). Documented, with sources.

## v0.6.1 — 2026-07-02
- GitLab Pages base fix. The instance serves project Pages at a **unique-domain
  path** (`/<project>-<hash>`, e.g. `…/vcf9-deploymentplanning-9b6f07`), but the
  job had hardcoded the base to `/<project>` — so assets/links 404'd. The job now
  **derives `SITE_BASE`/`SITE_URL` from `CI_PAGES_URL`** at build time, so the
  base always matches where GitLab actually serves the site. Verified locally.

## v0.6.0 — 2026-07-02
- Fixed the GitLab Pages job for the ITQ runner. The runner is a **shell
  executor** (no container), so `image: node:20` was ignored and the host has no
  Node — the job failed on `node: command not found`. The `pages` job now fetches
  a local Node build itself (cached between runs) when Node isn't on `PATH`, then
  builds as before. Also corrected the docs: Pages settings live under **Deploy →
  Pages** in current GitLab, not Settings → Pages.

## v0.5.9 — 2026-07-02
- **GitLab Pages** publishing for internal visibility. Added `.gitlab-ci.yml`
  (`pages` job: build `web/` → `public/`) mirroring the GitHub Actions deploy, and
  made the Astro `site`/`base` env-configurable (`SITE_URL`/`SITE_BASE`) so one
  codebase serves both — GitHub uses the defaults, GitLab sets the base to the
  project path. Verified an override build emits GitLab paths with zero
  GitHub-base leftovers. README documents enabling Pages + the base caveat.

## v0.5.8 — 2026-07-02
- Landing page: dropped the numeric badge (01–07) from the workflow cards — it
  clashed with the step labels (card "04" was labelled "Step 3"). Cards now show
  the icon + step label (Gate, Step 1…Reference) only. Removed the now-unused
  `.planning-card__num` style.

## v0.5.7 — 2026-07-02
- Sizer: removed all **visible em-dashes** from the tool (title, lede, hints,
  guardrail text, toolbar toasts, per-host/headroom placeholders → `n/a`, and the
  component names like "VCF services runtime (control nodes)") to match the ITQ
  no-em-dash web-chrome convention. Code comments unchanged; engine output and
  the workbook baseline unchanged.

## v0.5.6 — 2026-07-02
- Up-to-date sweep fixes: README contents row for `05-day2` still said "NSX VPC
  placement" → "network placement"; refreshed `CLAUDE.md`'s file-layout table
  (added `03`/`04`/`05` docs, `web/`, `reference/`; `samples/` no longer
  "(future)"; "doc-only" → docs + Astro site); and removed two stray em-dashes
  from web chrome (Step-3 nav blurb, VCF.JSONGenerator card) to match the ITQ
  no-em-dash convention. Cross-refs, doc links, workbook revision, and the build
  otherwise check out.

## v0.5.5 — 2026-07-02
- Landing page / nav refresh: the workflow heading said "Five documents" (there
  are now seven items incl. an interactive tool) → "The planning flow, in order".
  Updated the **Step 3 (Sizing & Fit Check)** blurb to reflect it's now an
  interactive calculator with export/share, and fixed the **Day-2** blurb which
  still referenced the (since-corrected) "NSX VPC" placement — now Shared /
  Dedicated / NSX Overlay / VLAN Segment.

## v0.5.4 — 2026-07-02
- `workbook-cell-mapping.md`: validated the open items in the mgmt-domain
  intake→named-range map. Resolved `C8` (`input_parent_dns_zone`) and `D1`–`D4`
  (the `input_ca_*` / `input_certificate_authority_*` block). Confirmed absent
  (no named range): `C3` DC FQDNs (only the Identity Broker Day-N `input_flt_vidb_*`),
  `D5`/`D6` (cert SAN/validity), `F5` mgmt NSX Manager passwords (only Edge), and
  `B16`/`B17`/`B22`. Documented where the Day-2 `B21`/`E15` fields live.

## v0.5.3 — 2026-07-02
- Related tools: **VCF9 Readiness Assessment** and **VCF Health Check** are **ITQ
  Consulting Services** (internal, not public repos) — removed their public
  `github.com/pauldiee/…` links from the README and the site landing page and
  relabelled them as ITQ Consulting Services offerings. Added **VCF.JSONGenerator**
  to the site's Related-tools grid (it was only in the README). Noted the
  distinction in `CLAUDE.md`.

## v0.5.2 — 2026-07-02
- `workbook-cell-mapping.md`: added a first-cut **intake → named range**
  table for the **management domain** — each intake ID (A/B/C/D/E/F) mapped to the
  `input_*` / `*_chosen` named range(s) VCF.JSONGenerator reads, so a future
  writer (issue #1) can target them directly. Built from a full defined-names
  export + a background cross-reference pass; per-AZ families use `az1`/brace
  notation. Open items (C3/C8/D2–D6/F5, Day-2 B21/E15) are flagged for
  validation.

## v0.5.1 — 2026-07-02
- `03-multi-az-prep.md`: added a **witness-traffic routing** note. Since witness
  traffic rides the ESX Management VMkernel (default TCP/IP stack → management
  default gateway), it follows routed paths and needs **no per-host static
  routes** (unlike a dedicated-witness-VMK design). Requirement: **bidirectional
  L3 routing** between each AZ's ESX-Management subnet and the witness appliance's
  network, both AZs ↔ witness, within the RTT budget; unicast, ports permitted
  end-to-end.

## v0.5.0 — 2026-07-02
- `workbook-cell-mapping.md`: documented **how VCF.JSONGenerator reads the
  workbook** — via **named ranges**, not cells/labels. It collects every
  `input*`-prefixed value field (~2,338 in the pinned 9.1 workbook) and every
  `*chosen`-suffixed dropdown (~465), structured by area (`input_mgmt_*`,
  `input_wld_*`, `input_cluster_*`, `input_flt_*`, …). Named ranges survive
  Broadcom's row shifts, so a future intake→workbook writer (issue #1) should
  target them. (Inspected the module source on GitHub.)

## v0.4.9 — 2026-07-02
- README: extended the **workflow** to show the full pipeline — Fill the workbook
  (raw `.xlsx` or **Coscia's tool**) → **Generate JSON** (VCF.JSONGenerator) →
  VCF Installer — with a note that the filled P&P workbook is the machine-readable
  handoff. Corrected the VCF.JSONGenerator entry: it **reads a populated P&P
  workbook** (the same one this repo targets) to produce the JSON payloads;
  linked its GitHub + PS Gallery. Confirms the tool chain: this repo plans and
  fills the workbook, VCF.JSONGenerator turns it into deployment JSON.

## v0.4.8 — 2026-07-02
- README: added **VCF.JSONGenerator** (Ken Gould's PowerShell module) to *Related
  tools* — it generates the VCF deployment/bring-up JSON for the VCF Installer /
  SDDC Manager, i.e. the "last mile" after this repo's plan → workbook flow.

## v0.4.7 — 2026-07-02
- Sizer: guard the **Log Management replica** field itself. The engine already
  clamped for the calculation, but a typed out-of-range value (e.g. 1 replica on
  a Medium profile, min 3) stuck in the input. Now the field clamps to the
  per-size min..19 on commit (blur / enter / spinner).

## v0.4.6 — 2026-07-02
- `03-multi-az-prep.md`: corrected the **witness traffic separation** networking
  to match the Broadcom VCF design (verified against *vSAN Design for VCF* +
  *Deploying a Witness Appliance*). Prior text implied a dedicated witness
  VLAN/subnet; VCF actually puts witness traffic on the **management network** at
  both ends — data hosts tag their **ESX Management** VMkernel (WTS), and the
  witness appliance uses **one** VMkernel for management + witness. So no
  dedicated witness VLAN is needed: route the witness appliance's management
  subnet to the ESX-management networks in both AZs. Updated section B (+ a
  cited note) and the section D witness row.

## v0.4.5 — 2026-07-02
- Sizer: **Log Management is now first-instance only** (workbook O25: "Log
  management can only be installed on the first instance"). On an Additional
  Instance the size dropdown locks to Exclude with a note, and the engine drops
  the component.
- Sizer: added **Copy summary** — copies a readable **Markdown** report of the
  sizing (profile, cluster, fit verdict + table, fleet requirement, component
  list) to the clipboard for pasting into an email, doc, or ticket.

## v0.4.4 — 2026-07-02
- Sizer: corrected the Log Management size rule from "≤ deployment size" to
  **must match the deployment profile size**. The workbook's warning cell (O24)
  states *"The Log Management size should be the same size as the selected VCF
  Profile size"* — so a Medium profile now offers only Exclude/Medium (Small is
  no longer selectable, which is what triggered the red warning in Excel). The
  size dropdown clamps to the profile size; replica minimums (1/3/6) unchanged.

## v0.4.3 — 2026-07-02
- Sizer: added **export / import / share**. A toolbar offers **Copy share link**
  (encodes the full input state into the URL hash — open the link to restore it),
  **Export** (downloads `mgmt-domain-sizing.json`), **Import** (loads a saved
  JSON), and **Reset**. Imports are sanitised against the known fields/options.
  All client-side; nothing leaves the browser.

## v0.4.2 — 2026-07-02
- `01-network-dns-plan.md`: fixed the VCF Installer placement note. It read as if
  the Installer sits **on** the ESX Management network; corrected to reflect that
  the Installer **lives on VM Management** (temporary IP during bring-up) and only
  needs to **reach / route to** the ESX Management network to commission the hosts.

## v0.4.1 — 2026-07-02
- Site chrome: the footer is now a **compact, always-visible** bar (`position:
  sticky; bottom: 0`, smaller padding + logo) so it stays in view while scrolling,
  and added a **Blog** button to the header (outlined orange, linking
  hollebollevsan.nl) alongside the GitHub CTA.

## v0.4.0 — 2026-07-02
- Renumbered the changelog to honour **max 10 patches per minor** (the entries had
  run to `0.1.29`). Remapped the single long `0.1.x` line into three tidy minors —
  `0.1.0`–`0.1.9`, `0.2.0`–`0.2.9`, `0.3.0`–`0.3.9` — and updated in-body version
  cross-references to match. Safe: no git tags or external references pointed at
  the old numbers. Reinforced the rule in `CLAUDE.md`'s pre-commit checklist.

## v0.3.9 — 2026-07-02
- Sizer: redesigned the **workload-domain repeater** for readability. Each WLD is
  now a labeled **card** (a "WLD N" badge + name + remove control in a header row,
  then its fields — vCenter size/storage, NSX model, NSX Manager size, Global
  Manager — as a responsive auto-fit grid with visible labels) instead of six
  unlabeled dropdowns crammed into one narrow row.

## v0.3.8 — 2026-07-02
- Sizer: added a soft **2:1 oversubscription guardrail**. When CPU or RAM
  oversubscription exceeds 2:1, a non-blocking caution appears noting Broadcom's
  guidance caps the management domain at 2:1 (latency-sensitive control plane).
  The input still accepts higher ratios — it just no longer looks blessed.

## v0.3.7 — 2026-07-02
- Sizer: constrained **Log Management** to the deployment profile, matching the
  workbook (cells E25/E26). The size dropdown now caps at the deployment size
  (Simple/Small → Small; HA+Medium → Small/Medium; HA+Large → all), and the
  replica count enforces the per-size minimum (Small 1 / Medium 3 / Large 6, max
  19) from the `sizing_log_replicas_*` ranges — clamping on change. Added engine
  helpers `logsSizeOptions` / `logsReplicaMin` + defensive clamp in `compute()`.
  Workbook baseline unchanged. Closes #25.

## v0.3.6 — 2026-07-02
- Actually-actually fixed the `Duplicate id` build warning. The v0.3.3 prebuild
  targeted `.astro/data-store.json`, which **does not exist** in this Astro
  version — the content store is `.astro/collections/` — so it was a no-op and
  the warning kept recurring. Pointed `prebuild` at `.astro/collections`;
  verified clean across 12 consecutive `npm run build` cycles alternating the
  three docs that had been failing.

## v0.3.5 — 2026-07-02
- `03-multi-az-prep.md` section D: added a note that **public peering is normally
  a workload-domain concern, not management** — the mgmt domain's Edge uplinks
  peer with the internal ToR fabric, while public / upstream / DMZ peering lives
  on the WLD edges (unless a published service is deliberately routed through the
  mgmt edges). Spelled out the multi-AZ requirement (stretched under Centralized /
  per-AZ under Distributed; surviving AZ advertises public prefixes, failed AZ
  withdraws) and cross-linked intake `B22`.

## v0.3.4 — 2026-07-02
- `01-network-dns-plan.md`: also surface **public / upstream peering** in the main
  VLAN/subnet table (row 12, optional `/29`–`/30` point-to-point uplink), mirroring
  how the Edge uplinks appear in both the subnet table and §B. The BGP-session
  detail stays in §B; this gives the peering a visible subnet slot. Cross-linked
  to intake `B22`.

## v0.3.3 — 2026-07-02
- Actually fixed the `Duplicate id` build warning. The absolute content `base`
  in v0.2.9 helped but did **not** reliably stop it — the warning recurred on
  incremental builds after editing docs, because the persisted content cache
  (`.astro/data-store.json`) can re-add an edited file when `dev`/`build`
  interleave. Added a `prebuild` script that clears that store so every build
  starts from a clean cache; verified clean across 11 consecutive edit+build
  cycles (including the previously-failing case). CI was already unaffected
  (fresh checkout, no cache).

## v0.3.2 — 2026-07-02
- Added intake question `B22` (Network) for optional **public / upstream peering**
  — peer AS/IP/MD5, advertised/received prefixes, and its own uplink subnet if it
  doesn't share the Edge uplinks — cross-linked to `01-network-dns-plan.md` §B.
  Mapped it in `workbook-cell-mapping.md`: no dedicated workbook cell (it's an
  additional Tier-0 BGP neighbor configured in NSX post-bringup; plan it in `01`).
  Extends #24.

## v0.3.1 — 2026-07-02
- `01-network-dns-plan.md` section B (BGP): added an optional **Public / upstream
  peering** row (a separate BGP session for public / north-south routes — internet
  edge, DMZ, or upstream provider — distinct from the internal ToR fabric peering;
  most fleets don't need it) and a **multi-AZ** note that the Edge uplinks /
  peering are stretched under NSX **Centralized** connectivity and per-AZ under
  **Distributed** (intake `A10`). Keeps `01` consistent with the `03-multi-az-prep.md`
  section D clarification. Extends #24.

## v0.3.0 — 2026-07-02
- `03-multi-az-prep.md` section D clarifications: (1) the per-AZ networking table
  applies to **any stretched cluster**, not just the management domain — a
  workload-domain cluster can also be stretched; added a note on the WLD case
  (repeat per-AZ rows per WLD; VM Management stretched is mgmt-specific). (2)
  Fixed an inconsistency with `prerequisites.md`: Edge Overlay + Uplinks are
  stretched **only with NSX Centralized connectivity** (intake `A10`) — per-AZ
  under Distributed; the rows now carry that caveat. (3) Clarified that the NSX
  Edge Uplink BGP sessions **are** the north-south / public peering (captured in
  the `01` BGP plan + intake `B10`–`B16`), not a separate item.

## v0.2.9 — 2026-07-02
- `05-day2-deployments.md`: read all the Broadcom option pages and expanded
  section C with accurate per-placement detail — Shared VLAN (no isolation, not
  DR-suited), Dedicated VLAN (dedicated port group; Cloud Proxy stays on VM-mgmt),
  NSX Overlay (Ops/Automation/Ops-for-Networks/License Server on the overlay via
  Edge cluster + Tier-0 BGP + Tier-1; Cloud Proxy on VLAN), NSX VLAN Segment, and
  the stretched-overlay DR model (NSX Federation + Global Manager primary/
  secondary for IP mobility). Added common prerequisites (unique FQDN→IP,
  dual-stack A/AAAA, binaries to VCF Installer).
- Fixed the spurious `Duplicate id` build warning: the docs/samples content
  collections used a relative `base` outside the project root, which the `dev`
  and `build` content syncs tracked under two normalized paths. Anchored both to
  an absolute URL (`new URL('../../docs', import.meta.url)`) so every file has one
  canonical id. Verified clean under a live dev-cache + build collision.

## v0.2.8 — 2026-07-02
- Corrected the Day-2 network-placement options in `05-day2-deployments.md`. The
  first cut wrongly framed the choice as "Shared Management Network vs. NSX VPC"
  — the *Deploy Fleet Management Day-N* sheet (verified from the raw data-
  validation lists) actually offers four placements: **Shared Management
  Network / Dedicated Management Network / NSX Overlay Segment / NSX VLAN
  Segment**, and there is no VPC option. Reconciled with the Broadcom design
  library (*Fleet-Level Components Networking Detailed Design* — four models incl.
  the DR-oriented stretched-overlay) and the custom-networking deployment
  guidance: the NSX Overlay path is a **hybrid** (Ops + Automation on the overlay
  segment, Cloud Proxy / collectors stay on the VLAN), needs an NSX Edge cluster
  with a centralized transit gateway + Tier-1 (Active/Standby), and the VCF
  Automation internal **cluster CIDR** defaults to `198.18.0.0/15`. Updated the
  deploy-method options (Exclude / Deploy VCF Operations and Automation / Deploy
  VCF Automation) and fixed intake `B21`/`E15` and the Day-N mapping to match.

## v0.2.7 — 2026-07-02
- New **Day-2 / Day-N fleet deployment** prep: `docs/05-day2-deployments.md`,
  sourced from the workbook's *Deploy Fleet Management Day-N* sheet + TechDocs.
  Enumerates the components deployed after bring-up (VCF Operations, Cloud
  Proxy, License Server, VCF Automation, Identity Broker, Operations for Logs /
  Networks) and captures the key decisions: bring-up vs Day-2, the two VCF
  Automation deployment methods (SDDC Manager API vs via VCF Operations), and
  the **network placement** — Shared Management Network vs a dedicated network
  that can be an **NSX VPC** (ties to `A10`/`B20`). Added intake questions
  `A17` / `B21` / `E15` (with `[DAYN]` sheet legend), mapped them plus the
  Log/Networks appliances to the *Deploy Fleet Management Day-N* sheet, and
  added a sidebar **Day-2** step + README row. Closes #23.

## v0.2.6 — 2026-07-02
- New **interactive Management Domain sizing tool** on the site
  (`web/src/pages/tools/mgmt-sizing.astro` + engine `web/src/lib/mgmt-sizing.ts`).
  Reproduces the workbook's *Management Domain Sizing* sheet (pinned rev
  `v1.9.1.001`) — appliance footprints from the `table_*` ranges, host-count and
  vSAN raw-capacity formulas from the summary cells — and **adds a cluster fit
  check the spreadsheet lacks**: enter your proposed host count + per-host spec
  and it reports fits / doesn't-fit at N-1, per-dimension headroom, and the
  binding constraint. Includes a workload-domain repeater (each WLD's vCenter +
  dedicated NSX Managers add to the mgmt footprint). Engine verified against the
  sheet's own values at defaults (122 vCPU / 316 GB / 7872 GB / 4 hosts /
  41 CPU + 106 GB + 5855 GB per host at N-1 / 17564 GB vSAN raw). Added
  `docs/04-sizing.md` (Step 3) linking the tool, a sidebar **Tools** entry, and
  README rows. Closes #15.

## v0.2.5 — 2026-07-02
- `03-multi-az-prep.md` table D: added a sourcing note confirming the
  stretched-vs-per-AZ traffic split against the Broadcom VCF 9 design library
  (*vSphere Stretched Cluster Model*). ESX Management, vMotion, vSAN, and Host
  TEP are "unique per availability zone" (per-AZ); only VM Management is
  "shared across availability zones" (stretched) — there is no option to
  stretch ESX Management. Also pins the AZ1↔AZ2 figure at the vSAN
  stretched-cluster limit (<5 ms RTT, ≥10 Gbps), not the looser 10 ms
  generic-AZ number. Closes #14.

## v0.2.4 — 2026-07-01
- Site proofread: verified every doc cross-link resolves to a real route, the
  ITQ-authored chrome is free of em-dashes and emoji, and there are no
  doubled-word or leftover-marker issues. Fixed one stray "MR" shorthand in
  `prerequisites.md` (now "multi-AZ", consistent with the rest). Closes #13.

## v0.2.3 — 2026-07-01
- Added the first `samples/` worked example: `01-network-dns-plan-rainpole.md`,
  a filled Step 1 plan using the classic Rainpole reference values (VLANs,
  subnets, IP carve-out, BGP AS/uplinks, DNS records, NTP, AD/CA) drawn from the
  pinned workbook. Surfaced it on the site via a `samples` content collection +
  route and a sidebar "Worked example" link. README `samples/` row updated.
  Closes #12.

## v0.2.2 — 2026-07-01
- Built out the Workload Domain / Cluster intake, previously a single stub line
  (`E13`). New **section H** (sourced from the workbook Deploy Workload Domain +
  Deploy Cluster sheets): per-WLD name/vCenter/NSX/connectivity/Supervisor/
  storage and per-cluster hosts/networks/vDS/overlay/stretched/passwords, with
  `E13` now pointing to it. Surfaced the 9.1 sizing gotcha that each WLD's
  vCenter (1) + NSX cluster (4) consume **5 IPs on the management VM Mgmt
  subnet** — noted in section H and the Step 1 carve-out. Mapped `H1`–`H12` in
  `workbook-cell-mapping.md` (replacing the "same as mgmt domain" placeholder).
  Closes #11.

## v0.2.1 — 2026-07-01
- `02-customer-intake.md` Platform (E) section 9.1 accuracy pass: VCF Operations
  and VCF Automation were captured as single "VIP FQDN + IP" entries, but in 9.1
  they are multi-node clusters. Corrected `E9` (3 analytics nodes + optional
  load-balancer VIP) and `E10` (appliance/cluster FQDN + services-runtime FQDN;
  nodes from the `/29`), and added `E14` for the fleet/services FQDNs new in 9.x
  (Cloud Proxy, License Server, Identity Broker, VCF services runtime). Updated
  `workbook-cell-mapping.md` to match (E9/E10 relabelled, E14 added). Verified
  the Architect (A), Security (F) and Depot (G) sections against the workbook —
  no changes needed. Closes #10.

## v0.2.0 — 2026-07-01
- Verified the `03-multi-az-prep.md` stretched-vSAN figures against Broadcom
  vSAN 9.x docs and corrected two:
  - Witness RTT is **tiered by host count**, not a flat ≤200 ms: ≤200 ms up to
    10 hosts/site, **≤100 ms** for 11–15 hosts/site, ≤500 ms for a single
    host/site. Updated M4 and the witness table.
  - Site-to-site bandwidth has **no fixed figure** — it's driven by the write
    bandwidth being mirrored. Replaced the "10 GbE+ typical" wording and pointed
    at VMware's bandwidth-sizing guidance.
  - Added the requirement for a **highly-available Layer 3 gateway** between AZs
    alongside the stretched L2 segments.
  - Confirmed the witness-bandwidth rule (~2 Mbps / 1000 vSAN components) and the
    <5 ms inter-site RTT are correct as written. Closes #9.

## v0.1.9 — 2026-07-01
- VCF 9.1 accuracy pass on `prerequisites.md` (cross-checked vs. the pinned
  workbook Prerequisite Checklist + Management Domain Sizing sheets and Broadcom
  9.1 TechDocs). The hardware minimums were already sound; added:
  - CPU: vSphere 9 **16-core/CPU** licensing minimum, size on physical cores,
    vCPU:pCPU ≤ 2:1.
  - A note that the **9.1 management footprint is larger** (~12 appliances /
    ~120 vCPU baseline incl. the VCF services runtime 3 control + 3 worker
    nodes) — don't reuse a 4.x/5.x host spec.
  - vSAN-OSA disk-group detail (600 GB cache/group, 6.25 TB capacity/group;
    32 GB host RAM for max disk groups).
  - A **vDS teaming** network requirement, overlay MTU ≥ 1600, and a sharper
    stretched-networks caveat (uplinks/edge overlay stretched only under NSX
    Centralized connectivity) cross-linked to `03-multi-az-prep.md`. Closes #8.

## v0.1.8 — 2026-07-01
- VCF 9.1 accuracy pass on the Step 1 Section A VLAN table and the Step 2 intake
  Network questions (follow-on from #6, cross-checked vs. the pinned workbook and
  Broadcom 9.1 TechDocs):
  - Added the **VPC Gateway / Distributed Transit Gateway external network**
    (VLAN row 11, intake `B20`, mapping row) — only for the Distributed
    connectivity model (`A10`).
  - Noted Host Overlay MTU is inherited from the vDS; overlay needs MTU ≥ 1600.
  - Clarified `B4` (VCF Management Services range = `/28`–`/27`, inside VM Mgmt)
    and `B5` (VCF Automation = 5 IPs / `/29`); reworded the Automation split,
    which the workbook and TechDocs describe differently. Closes #7.

## v0.1.7 — 2026-07-01
- `01-network-dns-plan.md`: reworked the Step 1 Section A IP range carve-out.
  The old single VM Mgmt row under-counted a VCF 9.1 management domain (~15 IPs)
  and was internally inconsistent. Split into host-facing subnets plus a proper
  VM Management appliance breakdown (~30–48 IPs): per-component counts for
  vCenter, NSX (3 + VIP), SDDC Manager, VCF Operations (3 analytics + cloud proxy
  + license server, optional VIP), the VCF Automation `/29`, and the VCF
  management-services runtime `/28`–`/27` (where the "12–30" actually belongs).
  Added a note on the separate internal `198.18.0.0/15` services CIDR. Counts
  cross-checked against the pinned workbook and Broadcom 9.1 TechDocs. Closes #6.

## v0.1.6 — 2026-07-01
- Web: improved readability of the wide fill-in tables (e.g. Step 1 Section A).
  Tables now use the full content width, empty cells show a faint placeholder,
  columns have dividers, and each table sits in a bordered scroll container for
  narrow screens. Running text keeps a comfortable reading measure. Bumped the
  Pages CI build to Node 22. Closes #5.

## v0.1.5 — 2026-07-01
- Added `web/` — an ITQ-branded Astro site published to GitHub Pages
  (<https://pauldiee.github.io/VCF9-DeploymentPlanning/>). Renders the existing
  `docs/*.md` in place via a glob content collection (markdown stays the single
  source of truth), themed entirely on the ITQ design tokens (Titillium, Royal
  Blue + Orange, square bullets). Landing page presents the Prereqs → Network →
  Intake → Multi-AZ → Mapping flow; sidebar nav + prev/next pager; `.md`
  cross-links rewritten to site routes. Deploys via
  `.github/workflows/deploy.yml` on pushes touching `web/` or `docs/`. Closes #4.

## v0.1.4 — 2026-07-01
- Added `docs/03-multi-az-prep.md` — standalone extra-prep checklist for
  stretched / multi-AZ (`A13`=Yes) builds: witness/third site, AZ1↔AZ2 fabric
  (≤5 ms / ≤200 ms latency budgets), stretched-vs-per-AZ networking, site+local
  storage-policy capacity, DNS/NTP additions, ownership matrix. README contents
  table updated; intake `A13` now cross-links the checklist. Closes #3.

## v0.1.3 — 2026-06-16
- README: added a "Related tools" section linking to Leonardo Coscia's
  browser-based VCF 9.1 planner (<https://vcfplanning.lcoscia.fr/>) alongside
  the two sister projects (VCF9ReadinessAssessment, VCFHealthCheck). Closes #2.

## v0.1.2 — 2026-05-15
- Pinned reference copy of the Broadcom workbook at
  `reference/vcf-9.1-planning-and-preparation-workbook.xlsx` (v1.9.1.001).
  Repo no longer relies on collaborators downloading the workbook themselves.
- Updated `.gitignore` and `CLAUDE.md` to reflect the new policy.

## v0.1.1 — 2026-05-15
- Added `CLAUDE.md` with project conventions, customer-data hygiene rules, and
  workbook-handling guidance for any collaborator's Claude Code instance.

## v0.1.0 — 2026-05-15
- Initial repo skeleton.
- Added customer-facing prerequisites checklist (`docs/prerequisites.md`).
- Added Step 1 one-page network / DNS / NTP / AD plan template
  (`docs/01-network-dns-plan.md`).
- Added Step 2 role-based customer intake questionnaire
  (`docs/02-customer-intake.md`).
- Added workbook cell mapping reference (`docs/workbook-cell-mapping.md`).
