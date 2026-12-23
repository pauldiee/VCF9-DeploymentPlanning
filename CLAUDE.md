# VCF 9 Deployment Planning and Operations — Claude Code Context

> Auto-loaded by Claude Code. Conventions for any collaborator's Claude instance working in this repo.

---

## Project overview

A public field guide to the **VMware Cloud Foundation 9.1 Planning and Preparation Workbook** (`vcf-9.1-planning-and-preparation-workbook.xlsx`, Broadcom). The workbook has ~9 deeply-technical visible sheets and hundreds of fields; opened cold it tends to produce gaps and weeks of back-and-forth. All public-facing prose (docs, samples, site) is written as generic guidance addressed directly to the reader — no consultant-for-customer framing (#89); the consulting-engagement conventions below are repo-internal only.

This repo flips the order:
1. **Lock the network / DNS / NTP / AD plan first** (`docs/01-network-dns-plan.md`) — one page, one meeting. 80% of workbook errors trace back to this layer.
2. **Run a role-based intake** (`docs/02-intake.md`) — questions grouped by who owns the answer (Architect, Network, AD/DNS/NTP, PKI, Platform, Security, Depot).
3. **Transfer answers into the official workbook last** via `docs/workbook-cell-mapping.md` (mapping uses sheet name + field label, **not** P-coordinates — Broadcom shifts rows between revisions).

Generic / reusable — no customer names pre-filled. Real engagements live outside the repo (see "Customer data hygiene" below).

Sister projects (**ITQ Consulting Services — internal / private, not public tools**; do **not** present them as public `github.com/pauldiee/…` links on public-facing pages like `README.md` or the site):
- pauldiee/VCFHealthCheck — post-cutover health checks of live VCF 9 environments.
- pauldiee/VCF9ReadinessAssessment — pre-cutover readiness scoring from RVTools / HST exports.

GitHub: `https://github.com/pauldiee/VCF9-DeploymentPlanning` (public)

---

## File layout

| Path                             | Purpose                                                       |
| -------------------------------- | ------------------------------------------------------------- |
| `README.md`                      | Project overview + workflow                                   |
| `CHANGELOG.md`                   | Per-release notes; **newest entry at TOP**                    |
| `CLAUDE.md`                      | This file                                                     |
| `.gitignore`                     | Excludes customer artifacts, the Broadcom workbook, dumps     |
| `docs/prerequisites.md`          | Environment prereq gate (HW, network, AD, DNS, NTP, CA, …)    |
| `docs/01-network-dns-plan.md`    | Step 1 — one-page network / DNS / NTP / AD / BGP / CA plan    |
| `docs/02-intake.md`              | Step 2 — role-based intake questionnaire                      |
| `docs/03-multi-az-prep.md`       | Multi-AZ (stretched) extra prep — witness, latency, capacity |
| `docs/04-sizing.md`              | Step 3 — mgmt-domain sizing; links the interactive sizing tool|
| `docs/05-day2-deployments.md`    | Day-N fleet added after bring-up (VCF Automation, Log Management, network placement) |
| `docs/06-deployment-plan.md`     | Agile work breakdown (epics/stories/tasks); feeds the interactive export tool |
| `docs/07-firewall-ports.md`      | Curated firewall flows by zone + links to the authoritative Ports & Protocols tools |
| `docs/08-backup-target.md`       | Build guide — SFTP backup target (build, verify, field-notes gotchas) |
| `docs/09-binary-depot.md`        | Build guide — offline depot / VCF Download Tool (feed the depot, connect VCF, fleet proxy) |
| `docs/10-supervisor-enablement.md` | Build guide — enable a vSphere Supervisor on a WLD (CTGW + Avi, vDS + Foundation LB in §9.3, content library, validation, field notes) |
| `docs/11-esx-coredump.md`        | Build guide — ESXi network Dump Collector (enable on vCenter, point hosts at it, verify) + §6 local default (`BlueScreenTimeout`, dump file on ESX-OSData, finding the zdump after reboot) (#459) |
| `docs/12-sso-configuration.md`   | Build guide — fleet SSO via the VCF Identity Broker (IdP, per-product federation, role mapping) |
| `docs/13-shutdown-startup.md`    | Ordered fleet shutdown / startup runbook (11-step mgmt sequence, fleet-level VCF Ops rule, shared NSX, infra VMs last) |
| `docs/14-avi-load-balancer.md`   | Build guide — deploy Avi Load Balancer from VCF Operations (wizard, controller first-login setup, licensing chain) |
| `docs/15-license-hub.md`         | Build guide — deploy License Hub for vDefend/Avi (2.0 standalone OVA and 5.1.2 SSP Installer flows, post-deploy registration chain) |
| `docs/16-remove-components.md` | Build guide — cleanly remove/reinstall optional Day-N fleet components (Log Management, Real-time Metrics, VON, Depot Service, Identity Broker, VCF Automation) via `cleanup_component.py` |
| `docs/17-vcfa-tenant-config.md` | Build guide — first-time VCF Automation tenant/org config (Login Provider Manual setup: region, external IP block, external connections, organization + Avi integration) |
| `docs/18-vdefend-ssp.md`        | Build guide — deploy + first-time config of the vDefend Security Services Platform (SSP Installer wizard, form factors, onboard NSX Manager, activate Security Intelligence / NDR / Malware Prevention) |
| `docs/19-securing-vcf-automation.md` | Build guide — hardening for an external-facing (Pattern 3) VCF Automation instance: TGW gateway firewall, DFW exclusion-list sequence, IP-based portal locking, Avi WAF policy, Avi management-plane Tier-1 firewall (walkthroughs for Broadcom's *Securing VCF Automation Deployment* design page) |
| `docs/20-supervisor-image-registry.md` | Build guide — Supervisor/VKS **runtime container image** connectivity: direct, the proxy walkthrough (Supervisor + `TkgServiceConfiguration` + no-proxy list), the air-gapped walkthrough (VCF Software Depot OCI registry, `imgpkg`/`oci_image_depot_migrator.py`, the depot image proxy). Split out of `docs/10` §5 |
| `docs/21-config-artifacts.md`    | Reverse of the workbook flow — capture re-submittable spec JSON from a **built** instance (bring-up spec, Fleet LCM component specs, domain/cluster specs, NSX policy hierarchy, Supervisor, vCenter config profiles), sanitise / tokenise / validate into templates. Backed by `tools/Get-VCFDeploymentArtifacts.ps1` (#295) |
| `docs/22-stretch-execution.md`   | Stretch execution runbook — manual steps (AZ2 hosts, witness, AZ2 network pool) vs the single stretch API call, for management domain and workload domain. Companion to `03-multi-az-prep.md` and `06-deployment-plan.md` E7/E9 (#311) |
| `docs/23-workload-domain-creation.md` | Workload domain creation runbook — manual prep (network pool, commissioned hosts, DNS) vs the creation wizard/API. Companion to `06-deployment-plan.md` E9 and `workbook-cell-mapping.md`'s Deploy Workload Domain sheet (#312) |
| `docs/24-cluster-creation.md`    | Cluster creation runbook — adding a cluster to an existing workload domain: network pool + commissioned hosts, then the vSphere Client Create SDDC Cluster wizard (or the `POST /v1/clusters` API), incl. 9.1.1+ vDS-reuse rules. Companion to `23-workload-domain-creation.md` and `25-cluster-expansion.md` (#313) |
| `docs/25-cluster-expansion.md`   | Cluster expansion runbook — adding hosts to an existing (non-stretched) cluster via the vSphere Client Add Unassigned Hosts wizard, and what it does/doesn't automate per storage type. Companion to `24-cluster-creation.md` and `22-stretch-execution.md` (#314) |
| `docs/26-vcf-operations-vvf-vcenter.md` | Build guide — VCF Operations in VVF/standalone: no Fleet LCM to auto-register vCenter, so this covers creating the vCenter role + service account by hand, assigning the permission, and adding the vCenter adapter instance in VCF Operations. Companion to `05-day2-deployments.md` §B.5 and `09-binary-depot.md` §5.1 (#319) |
| `docs/27-vcf-operations-ha-cloud-proxy-vvf.md` | Build guide — deploying VCF Operations itself in VVF/standalone: node OVA deploy, setup wizard, enabling HA, deploying/registering a Cloud Proxy and a License Server. Precedes `26-vcf-operations-vvf-vcenter.md` (#346, #348) |
| `docs/28-memory-tiering.md`      | Build guide — Memory Tiering over NVMe (9.1): fit assessment, NVMe device class + sizing (1:1, 4 TB cap), keeping the device out of vSAN auto-claim (9.1 bring-up behaviour unverified), Configuration Profiles / `esxcli memtier`, software mirroring, encryption, excluded VMs, monitoring, NVMe failure behaviour. Prereq gate in `prerequisites.md` (#385) |
| `docs/29-single-pnic-build.md`   | Build guide — single-pNIC builds (API-only per the workbook), three worked layouts: A management-only single-uplink vDS + dual vDS (vSAN), B management-only + separate NFS vDS, C whole host on one pNIC. Dated source-conflict table (Commission Hosts vs KB 441799 / withdrawn KB 441194), host + fabric prep, per-layout `dvsSpecs` + `networkSpecs` teaming, snags (KB 441799, KB 437248, NFS), HA warning only where HA's network is single-uplink (KB 313261), fabric failover test, SDDC Manager API fragments for later hosts. TechDocs-sourced, not yet verified (#387) |
| `docs/30-ops-logs-sizing.md`     | Reference — VCF Operations / Cloud Proxy / Log Management / Real-Time Metrics sizing (size + node/replica count from objects, hosts, events/sec, retention); backs the Ops & Logs Planning Sizer (`web/src/pages/tools/ops-logs-sizing.astro` + `web/src/lib/ops-logs-sizing.ts`), a companion to Broadcom's official estimator (#401); engine matched to the estimator and verified on build against its captured results (`web/scripts/ops-logs-estimator-fixtures.json`, `verify-ops-logs-sizer.mjs`) (#394, #400) |
| `docs/31-log-management.md`      | Build guide — getting logs into Log Management on VCF **and** VVF 9.1: platform availability (VVF needs VCF Management Services, added via VCF Installer 9.1.1+), deploy from VCF Operations, per-source collection (auto vs manual; SDDC Manager → `05` §B.6), agent install + secrets/enforcement, Cloud Proxy Log Forwarder, firewall flows from the Ports & Protocols portal, forwarding out to a SIEM/syslog (§7, #417). vCenter/ESX section is a placeholder until #228 settles (#399) |
| `docs/32-gpu-hosts.md`           | Build guide — NVIDIA GPU hosts (9.1): mode choice (DirectPath / vGPU time-slicing / MIG), licence layers (VCF + Private AI Foundation add-on + NVAIE), two-sided compatibility check (Broadcom Compatibility Guide by PCI IDs **and** NVIDIA vGPU matrix — they disagree on older cards), vGPU release choice (VCF 9.1 package since 19.4), downloads, SR-IOV, NVIDIA host driver as a vLCM image component imported via VCF Operations, Shared Direct / DirectPath / MIG, `vgpu.hotmigrate.enabled`, NVIDIA License System. Prereq gate in `prerequisites.md`, intake `H13`, optional per-WLD GPU story in the export tool. TechDocs-sourced, not yet verified (#407) |
| `docs/33-private-ai-foundation.md` | Setup guide — Private AI Foundation (9.1 / 9.1.1) above the GPU hosts, connected **and** disconnected: scope (DLVM / VKS / Private AI Services 2.1 vs 3.0), NVIDIA licensing (cloud vs **DLS**), VM classes + reservations, bastion/admin hosts, dark-site artifact table, Ubuntu mirror (≥800 GB) + driver web server, VKr/DLVM content libraries, VCFA org (All Apps, VPC, region quota), platform Harbor, Quickstart (9.1.1 blueprint swap, GPU Operator KB 439984), Private AI Services (DSM, OIDC not VCF SSO, AMT). Prereq gate, intake `H14`, connected/disconnected PAIF stories in the export tool. TechDocs-sourced (#408) |
| `docs/36-paif-dark-site-walkthrough.md` | Step-by-step companion to 33 for a **disconnected** build: bastion/admin hosts, KB 388470 mirroring script (`config.env`, `bom.json`, pull/push), Harbor project + robot account, Ubuntu mirror + `custom-repo.list` (`oras push`), driver web server + index file, Ubuntu VKr library, Private AI Services 3.0 artifact mirroring tool (`vcf pais amt pull/push`), verify checklist (#441) |
| `docs/37-paif-connected-runbook.md` | Step-by-step companion to 33 for a **connected** build, with a flow picture by role/console: tokens/keys, licence service, VM classes (+ MMIO sizing), VCFA region/quota rules, content library, namespace class (`vcf`/`kubectl` + YAML), Quickstart (every page, 9.1.1 image swap), installing and activating Private AI Services (shared with the dark site), troubleshooting (#441) |
| `docs/38-hcx-migration.md` | Build guide — VCF Operations HCX 9.x to migrate a legacy vSphere / VCF environment into VCF 9.1: HCX 9.x on both sides (4.x breaks vCenter 9.1 and can't pair with 9.x), destination deploy from VCF Operations vs legacy OVA, licence inheritance, network profiles + sizing + firewall, site pair + service mesh, network extension in depth (vDS / default-project NSX / VPC, outage rules, extend options, Mobility Optimized Networking with policy routes and Router Location, NE HA, unextend as the network cutover with its three end states, options, order and rollback; diagrams `web/public/diagrams/hcx-mon-routing.svg` (#484), `hcx-unextend.svg` (#485) and `hcx-ix-network-profiles.svg` (IX traffic types and IP pool sizing, #512)), migration types, waves, decommission, KB gotchas. TechDocs-sourced (#443) |
| `docs/39-protection-and-recovery.md` | Build guide — VCF Protection and Recovery 9.1 for DR between two VCF 9.1 sites: licence decision (replication included; Site Recovery Manager included with a VCF/VVF subscription since 2 Nov 2026, KB 461219; Advanced Cyber Compliance for RPO under 5 min), old vs new names, topology + extension IDs, replication type (vSphere Replication / vSAN replication needs vSAN ESA target / array SRA), appliance sizing + DNS + firewall (ESX-to-ESX 32032), OVA deploy on both sites, site + cluster pairing, mappings, recovery plans, test / planned migration / DR / reprotect, monitoring, Fleet DR boundary, 9.0.x convergence, configmax + caveats. TechDocs-sourced (#444) |
| `docs/40-host-commissioning.md`  | Build guide — commissioning ESX hosts: network pool first (networks per storage type), host prep criteria, storage type per host (UI vs JSON values, OSA vs ESA not auto-detected, converge-only types can't be commissioned), external-CA rule, access (`SDDCAdmins` / ADMIN role table, moved from 25 §1), configmax 50 hosts / 10 concurrent, vSphere Client click path (fingerprints, Validate All, skip failed hosts), API (`POST /v1/hosts/validations` → `POST /v1/hosts`, `HostCommissionSpec`, `GET /v1/hosts?status=UNASSIGNED_USEABLE`), VCFHostPreparation, decommission + recommission (`-WipeDisk`), failure table with KBs. 23 §2 / 24 §1 / 25 §1 point here. TechDocs/KB-sourced (#454) |
| `docs/41-certificates.md` | Build guide — certificates in VCF 9.1, consolidated: categories and covered components, NDC limits, CA choice (VMCA / MSCA / OpenSSL / external) + Broadcom design defaults (ESX VMCA, vCenter enterprise CA), MSCA prep (roles same-server conflict 9.1 vs 9.1.1, template, service account), Configure CA for Fleet (UPN), the batched pass (SAN rules, placeholders, one batch at a time, n/total), renewal (60 days, opt-in), expired → `vcf-cert-tool` KB 445742, trust pointers. Diagram `web/public/diagrams/certificate-pass.svg`. `prerequisites.md` CA section is the short gate (#463) |
| `docs/42-jump-host-powershell.md` | Build guide — PowerShell 7 + VCF PowerCLI on the jump host, online and offline (MSI, offline zip / `Save-Module`, unblock before extracting, PowerShell 7 module path), completeness/blocked/import checks, Linux, mixed-version pitfalls (field 2026-11-13, lab 2026-11-16), cleaning up old PowerCLI (§7, lab 2026-11-17, #475). `prerequisites.md` *Jump host* and `33` §4.1 point here (#464) |
| `docs/43-post-deploy-checks.md` | Lean post-deploy settings check (E10 story 10.1): 17 checks with scope (Always / vSAN / Log Management / Real-Time Metrics / Avi / License Hub-vDefend SSP / AD-LDAP / Entra ID / External CA / Disconnected licensing), why + PowerCLI check + pass + source per check, checklist table. Every *why* quotes TechDocs/KB (directly or via a repo doc); PowerCLI lines lab-verified on vCenter 9.1.1. Settings only; functional tests stay in the Test Plan tool (#492). **Source of truth for the Post-Deploy Checklist tool** (`web/src/lib/post-deploy-checks.ts`): change a check, its scope or its heading in both; `web/scripts/check-postdeploy-sync.mjs` fails the build on drift (#493) |
| `docs/44-iscsi-boot-hosts.md` | Build guide — ESX hosts booting from iSCSI: the two methods in vSphere 9.1 (independent HW HBA, software iSCSI + iBFT; dependent HW not listed), route table bring-up / commissioning / converge read against the 9.1 host criteria (iBFT fits none of the greenfield routes, converge only with the boot vmk on the vDS), install steps, network prep, converge of an iBFT cluster step by step (§3.4, #499) incl. WLD vCenter placement (`VCF-VCS-REQD-NET-001`/`-SSO-001`) and post-converge/import follow-up (KB 388859 root credentials, Review Passwords, backup, Edge sync, VIB reboots; #509), esxcli checks + controlled reboot, KB 380716 halt on boot-device loss, coredump (iBFT: no SAN diagnostic partition). Open points: iBFT vmk on vDS untested, validation KBs unread (sign-in). TechDocs-sourced (#495) |
| `docs/45-overlay-after-converge-and-import.md` | Build guide — adding NSX overlay (dedicated TEPs) after a converge/import: 9.1 gives VLAN / VLAN-backed VPC without TEPs by design (import page table, KB 444225; field-verified 9.1.x 2026-12-21), manual route per KB 436531 (9.0: default cluster via psql, TEP IP pool, Transport VLAN in the uplink profile, cluster out of the custom VLAN-backed VPC span first (error 640419), overlay transport zone to the TEP vDS in two saves (error 9560), TNP overlay host switch Use IP Pool, SDDC Manager sync `POST /v1/domains/{id}/synchronizations`, not needed for the TEPs themselves), iBFT vmnics out of the TEP teaming, `brownfieldOverlaySpec` only in the 9.1.2 spec, `PATCH /v1/domains/{id}/overlay` deprecated since 9.1.0. Field-verified on 9.1.2 (2026-12-23) on an empty imported cluster. Open: vSphere Client route, clusters with workloads/VPCs, sync after the conversion (#510) |
| `docs/34-internal-cidrs.md`      | Reference — every internal, non-routed CIDR (services runtime + VCFA — may share one block, License Hub 2.0, vDefend SSP pods, Cloud Proxy Docker subnet, Supervisor / VKS, NSX transit ranges): default, alternatives, where it's set (9.1.0 API vs 9.1.1+ UI), changeability, overlap traps. TechDocs/KB/API sourced (#426) |
| `docs/35-bringup-json.md`        | Build guide — the VCF Installer JSON spec before bring-up (plan story 3.2): wizard download vs VCF.JSONGenerator vs hand-built from the `SddcSpec` schema, scenario → blocks table, Installer validation + API dry run (`POST /v1/sddcs/validations`, untested), review checklist, file handled as a secret. TechDocs / 9.1.0.0 OpenAPI sourced (#381) |
| `docs/nl/`                       | Dutch translation **pilot** (#290): `docs/nl/<slug>.md` mirrors `docs/<slug>.md`, served at `/nl/docs/<slug>/`. English stays canonical. Each file's frontmatter records the hash of its English source; `docs/nl/README.md` holds the sync procedure and the do-not-translate glossary |
| `docs/workbook-cell-mapping.md`  | Intake-ID → workbook sheet + field label (+ named-range map)  |
| `samples/`                       | Rainpole-style worked examples (e.g. a filled Step 1 plan)    |
| `web/public/templates/`          | Blank fillable CSV planning templates (IP/DNS, VLAN, NTP/AD/CA, BGP) — served for download; **filled copies are customer data, kept outside this repo** |
| `reference/`                     | Pinned Broadcom P&P workbooks: 9.1 (v1.9.1.001) — the cell-mapping target; 9.1.1 (v1.9.1.102) — the sizing tool's former target; 9.1.1/9.1.2 (v1.9.1.200) — the sizing tool's target (#503) |
| `web/`                           | ITQ-branded Astro site (GitHub + GitLab Pages) + interactive sizing, deployment-plan export & deployment-tracker tools |
| `tools/`                         | Helper scripts. `Get-/Set-VCFBackupConfig.ps1` (backup config via Fleet LCM API, #145); `Get-/Set-VCFProxyConfig.ps1` (services-runtime `peerProxy`); `Get-VCFCredentials.ps1`; `Set-ESXCoredump.ps1`; `Get-VCFDeploymentArtifacts.ps1` (read-only capture of re-submittable spec JSON — bring-up / Fleet LCM VSPs / domains / clusters / NSX / Supervisor / vCenter config profiles — sanitised on write, `-Tokenize`; #295) |

Docs **plus** an Astro site (`web/`, incl. the interactive sizing and deployment-plan export tools) **plus** a small `tools/` set. Scripts follow the conventions used by the sister projects: required `$scriptVersion`/`$scriptAuthor`/`$scriptBlogUrl` variables, 62-char banner, `.NOTES` field order, `.CHANGELOG` newest-first, max 10 values on every version component (`.0`–`.9`). They must also parse under **Windows PowerShell 5.1** (ASCII only — no em-dashes; 5.1 has no `-SkipCertificateCheck`), because that is what a customer will run them on.

---

## SDDC Manager UI is deprecated in VCF 9 — never document it as the primary click-path

Broadcom has deprecated SDDC Manager's own web console in VCF 9 (a future
release removes it entirely); its wizards/workflows have moved to **VCF
Operations** (`Operate → Overview → Inventory`, `Operate → Administration`,
`Build → Lifecycle`) and the **vSphere Client** (`Global Inventory Lists`,
per-object `Actions` menus). SDDC Manager UI often still *works* as an
undocumented-click-path alternative during the deprecation window, and
Broadcom's TechDocs URLs are inconsistently named (a page titled *"...Using
the SDDC Manager UI"* may actually document the VCF Operations or vSphere
Client flow, with SDDC Manager UI mentioned only as the fallback) — always
verify the actual click-path in the page body, not the URL slug or title,
before writing a runbook step.

This does **not** apply to:
- **SDDC Manager the API/backend** — `/v1/...` REST endpoints, "commissioned
  into SDDC Manager" as a statement of system-of-record fact, and SDDC
  Manager appliance references (root password, FIPS, backup target) are all
  still accurate and unaffected.
- **A menu item literally named "SDDC Manager" *inside* VCF Operations**
  (e.g. `Operate → Administration → SDDC Manager` for backup config,
  `08-backup-target.md` §1) — that's a section of VCF Operations' own UI,
  not SDDC Manager's deprecated console.

When adding or editing a runbook click-path, confirm against current
TechDocs which console actually hosts it (#332).

---

## Author

| Field | Value                          |
| ----- | ------------------------------ |
| Name  | Paul van Dieen                 |
| Blog  | https://www.hollebollevsan.nl  |

These go into every new script / doc that exposes author metadata.

---

## Pre-commit checklist

Before committing any doc change:

1. **`CHANGELOG.md`** — new entry at the **TOP** (newest first, descending order). **Max 10 values on EVERY version component** (`.0`–`.9`, never `.10`): after patch `.9` roll the minor (`0.3.9` → `0.4.0`, never `0.3.10`), and after minor `.9` roll the major (`0.9.9` → `1.0.0`, never `0.10.0`).
2. **README.md** — if a file was added/moved/removed, the contents table is in sync
3. **`docs/workbook-cell-mapping.md`** — if an intake question was renumbered or added in `02-intake.md`, the mapping is updated in the same commit. Mapping uses sheet name + field label, **never** P-coordinates.
4. **Sample / example values** — confirm no real customer data leaked in (use Rainpole-style placeholders only: `sfo.example.io`, `rainpole.io`, `10.11.x.x`)
5. **`docs/06-deployment-plan.md` ↔ the export tool** — if a story was added,
   removed or renumbered in `web/src/lib/deployment-plan.ts`, the doc changes in
   the same commit (and vice versa). `npm run build` enforces this via
   `web/scripts/check-plan-sync.mjs` (or run `npm run check:plan-sync`
   standalone), so a drifting build fails rather than shipping quietly. The
   tracker needs no sync — it imports the same generator. Note the drift runs
   **both ways**: the doc has been the correct one before now (#215).
   **Guide links:** stories link this site's own guides through the
   `GUIDE_RULES` table in `deployment-plan.ts` (absolute URLs, so they survive a
   Jira / Azure DevOps / GitLab import). A new guide that covers a story gets a
   rule there; a renamed heading that breaks one of those anchors fails the build
   via `web/scripts/check-plan-guides.mjs` (`npm run check:plan-guides`) (#380).
6. **`docs/nl/` (Dutch pilot, #290)** — if you edited a `docs/X.md` that has a
   `docs/nl/X.md`, update the Dutch file in the same commit and re-stamp it
   (`node scripts/check-nl-sync.mjs --stamp X` from `web/`). If the Dutch text
   can't be updated now, leave the hash alone: the site then shows its
   "may be out of date" banner, which is the honest state. Never re-stamp
   without bringing the translation in line. `npm run build` reports stale
   files as a warning (`--strict` fails instead).

7. **Diagrams (#462)** — after adding or editing an SVG in
   `web/public/diagrams`, run `npm run render:diagram-pngs` in `web/` (needs
   Edge or Chrome) and commit the PNG plus `web/scripts/diagram-pngs.json`.
   Docs embed the PNG and link to the SVG:
   `[![alt](../web/public/diagrams/x.png)](../web/public/diagrams/x.svg)`.
   `npm run build` fails on a missing or stale PNG (`check-diagram-pngs.mjs`).
   A firewall table split into the groups of its diagram can carry
   `<!-- flow-group: tunnel -->` or `<!-- flow-group: site -->` on the line
   before it: on the site that gives the table a band in the diagram's line
   colour (orange / slate, `rehypeWrapTables` + `site.css`); GitHub and GitLab
   hide the comment (#478).
8. **Nav icons (#510)** — `icon` in `web/src/nav.ts` becomes
   `fa-solid fa-<icon>`, loaded from the Font Awesome **6.5.2** CSS
   (`BaseLayout.astro`). Use a name that exists in that version; an unknown
   name renders no icon and the build does not fail (`network` did that for
   docs/45). Check against the 6.5.2 CSS (`.fa-<name>` in `all.min.css`) or
   reuse an icon already in `nav.ts`.

If/when scripts get added under `tools/`, also follow the script-side pre-commit checklist from VCFHealthCheck (`.NOTES Version` + `$scriptVersion` + README table version bumped together; max 10 values on every version component).

---

## Customer data hygiene

The workbook contains **highly sensitive** customer data: DNS names, public/private IPs, BGP AS numbers, passwords, AD service-account DNs, certificate templates. NEVER:

- Commit a filled workbook (`*-filled.xlsx`) or any customer-specific copy
- Commit a real customer's intake doc (`*-customer.md`)
- Commit screenshots of the workbook with real values visible
- Commit BGP / AS / IP planning sheets with real customer values

The official Broadcom workbook **is** kept in the repo (`reference/vcf-9.1-planning-and-preparation-workbook.xlsx`) as the pinned reference revision for this repo's mapping. Update it deliberately when Broadcom ships a new revision and re-validate `docs/workbook-cell-mapping.md` against the new sheet/field labels in the same commit.

`.gitignore` excludes these patterns. Re-check after any session that worked with real customer values.

**Customer data is never used with Claude on this repo, period, no
exceptions.** No real customer names, IPs, hostnames, credentials, or
other identifying details are ever entered into a Claude session while
working on this repo – not in chat text, not in a screenshot.

### Where customer-engagement files live

Per-engagement working files (filled intake, filled workbook, network plan with real VLANs/IPs, BGP peers, follow-up emails) live **outside the repo entirely**, in separate per-engagement storage.

That separate storage is the source of truth for everything customer-specific. The repo only ever contains generic templates and Rainpole-style examples. When asked to "draft the intake for $customer" or "fill in the workbook for $customer", default to writing to that per-engagement storage, not the repo.

### Customer-facing language

Internal working files (gap notes, planning sheets, memory) freely use consulting shorthand. Customer-facing prose (emails, intake docs sent to the customer, presentations) must not — translate before delivery:

- **"artifacts"** → "materials", "supporting materials", or be specific (e.g. "the RVTools export", "the filled workbook")
- **"in flight"** → "has requested", "is being prepared", or describe the state plainly
- Avoid VMware-internal jargon when the customer audience is mixed (network/AD/security teams who don't know VCF deeply) — expand `vDS`, `VMK`, `TEP`, `BOM`, `BGP MD5` on first use

---

## Workbook handling

- **Workbook revision tracking:** record the revision (e.g. `v1.9.1.001`, cell `VCF & VVF Planning!P5`) at the top of any cell-mapping change. Broadcom ships new minor revs that shift rows without renaming fields — that's why the mapping uses field labels.
- **Don't pin to P-coordinates.** If a P-style coordinate appears in commit messages or docs (e.g. "Deploy Management Domain P12"), reject the change and rewrite using sheet name + field label.
- **Working dump location:** when extracting workbook content for analysis, write to `_workbook_dump/` (gitignored). **`ImportExcel` is NOT installed** (verified 2026-07-22 — absent from both pwsh 7.x and Windows PowerShell 5.1), so `Get-ExcelSheetInfo` / `Import-Excel` will fail. Read the workbook by treating the `.xlsx` as a zip and parsing the XML parts directly — no module needed: `xl/workbook.xml` + `xl/_rels/workbook.xml.rels` map sheet **names** to `worksheets/sheetN.xml`, `xl/sharedStrings.xml` resolves `t="s"` cell values by index, and `<f>` elements carry the **formulas** — which matter, because a cached `<v>` can be `0` simply because the sheet ships with that option set to *Exclude*, and a formula can reference a cell that **does not exist** (see #200: the Real-time Metrics row multiplies by a missing `J29`, silently yielding 0). Always read the formula before trusting a value.
- **Hidden tabs / unhide recipe:** the 9.1 workbook ships with **13 hidden sheets** (incl. *Active Directory Inputs* — hidden and stale, see issue #107) behind **password-protected structure protection** (SHA-512 hash in `xl/workbook.xml`), so Excel's Unhide UI is a dead end. The protection is UI-advisory only — strip it on a **copy** (never the pinned reference; ImportExcel/EPPlus cannot re-save this workbook, and Excel COM is flaky in-session, so edit the XML directly):

```powershell
$src = "reference\vcf-9.1-planning-and-preparation-workbook.xlsx"
$out = "$env:TEMP\vcf-workbook-all-visible.xlsx"
Copy-Item $src $out -Force
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($out, 'Update')
$entry = $zip.GetEntry("xl/workbook.xml")
$reader = New-Object System.IO.StreamReader($entry.Open()); $xml = $reader.ReadToEnd(); $reader.Close()
$xml = $xml -replace '<workbookProtection[^>]*/>', '' -replace 'state="(very)?[Hh]idden"', 'state="visible"'
$writer = New-Object System.IO.StreamWriter($entry.Open()); $writer.BaseStream.SetLength(0); $writer.Write($xml); $writer.Close()
$zip.Dispose()
```

Verify with `Get-ExcelSheetInfo $out` → all 27 sheets `Visible` (validated 2026-07-05).

---

## GitHub issues discipline

- Every bug, fix, idea, or doc edit gets a GitHub issue — even if fixed in the same session, even if it feels too small.
- Open the issue **before** starting the work — not during, not after. Back-filling at session end matches the ledger but loses the audit trail's timing direction; it is a process miss.
- **Before creating a new issue, always check both open AND closed issues** (`gh issue list --state all`) to avoid duplicates.
- **Always ask "who requested this?"** before running `gh issue create` — apply the matching `requested-by:` label. Don't guess from context even when it's obviously Paul.
- Close issues only when the user confirms testing / use passed — looking done is not enough.

Current `requested-by:` labels are tracked at issue creation time. Add new labels with:
```bash
gh label create "requested-by: Full Name" --color "8250df" --description "Issue requested by Full Name"
```

---

## Git remotes

| Remote   | URL                                                                            | Status                                        |
| -------- | ------------------------------------------------------------------------------ | --------------------------------------------- |
| `origin` | `https://github.com/pauldiee/VCF9-DeploymentPlanning`                          | Public, primary                               |
| `gitlab` | `https://gitlab.msp.itq.eu/sddc/vcf/vcf9-deploymentplanning.git`               | Internal ITQ mirror (configured 2026-05-15; project moved to `sddc/vcf`) |

`main` tracks `origin/main`. To push commits to both remotes use the `pushall` alias (configured locally on this repo):

```bash
git pushall   # equivalent to: git push origin && git push gitlab
```

Regular `git push` only goes to `origin` (GitHub). Use `git pushall` for any commit you want mirrored to the ITQ GitLab too.

Issues and releases are mirrored separately by `..\PRIVATE\Sync-VCFReposToGitLab.ps1` (the multi-repo GitHub → GitLab sync script). **Paul runs it manually, when he chooses. Claude never runs it**, not after a `pushall`, not after closing issues, and doesn't offer to. At most, mention that GitLab issues update on his next sync.

## CI / Pages deploys

The GitHub Pages workflow's **deploy** step randomly fails with *"Deployment
failed, try again later"* while the build job is green — a known transient on
GitHub's side. Recovery: `gh run rerun <run-id> --failed`. **Retry at most 3
times total, then stop and inform Paul** — don't keep hammering it; the site
simply keeps serving the previous deploy until a later push or manual rerun
succeeds.
