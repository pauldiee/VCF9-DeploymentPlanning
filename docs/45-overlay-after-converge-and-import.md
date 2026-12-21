# NSX Overlay After a Converge or Import — Build Guide

A converge (the VCF Installer takes over an existing vCenter as the management
domain) or an import (VCF Operations takes over an existing vCenter as a
workload domain) installs NSX on the hosts, but **without overlay**: the hosts
get no TEP VMkernel adapters. That is by design. This page covers why, when you
need overlay anyway, and how to add dedicated TEPs afterwards by hand in
NSX Manager.

> **Evidence level:** the missing TEPs after a converge on 9.1.x are
> **Field-verified** (2026-12-21). The sources were read verbatim on
> 2026-12-21: the 9.1 *Import an Existing vCenter to Create a Workload Domain*
> page (last updated 2026-12-17), KB 444225 and KB 436531 (both written for
> VCF 9.0, read signed in), and the SDDC Manager and VCF Installer OpenAPI
> specifications 9.0.0.0, 9.1.0.0, 9.1.1.0 and 9.1.2.0. **The manual steps in
> §4 are KB 436531's, written for 9.0.** They have not been run on 9.1 for
> this page (lab or field); the open points are in §7.

---

## 1. What you see, and why

After the converge or import, NSX Manager shows the hosts as prepared, but
only in a VLAN transport zone, and `esxcli network ip interface list` shows no
TEP VMkernel adapters.

- **KB 444225** (VCF/NSX 9.0, a converge with the VCF Installer): after the
  deployment *"the hosts only belong to the VLAN Transport Zone"*. Cause:
  *"This is the expected behavior by design."* Resolution: edit the Transport
  Node Profile in NSX Manager if you want overlay.
- **The 9.1 import page** has a table of the NSX configuration VCF assigns
  per version combination when it deploys a new NSX instance. In short:

  | vCenter / NSX / ESX | What the cluster gets | Dedicated TEPs later |
  | ------------------- | --------------------- | -------------------- |
  | All earlier than 9.0 | VLAN | Yes |
  | All 9.0.x | VLAN, or overlay over the ESX management VMkernel when `isOverlayOverManagementNetwork` is `true` | Yes |
  | vCenter/NSX 9.1 or later, ESX earlier than 9.0 | VLAN, or VLAN-backed VPC from 9.1.1 | Yes |
  | vCenter/NSX 9.1 or later, ESX 9.0.x | Cluster skipped (version mismatch) | Not applicable |
  | All 9.1 or later | VLAN-backed VPC | Yes |

  From 9.1.1 the wizard no longer offers the overlay option: *"by default, the
  import workflow attempts to configure the cluster for VLAN-backed VPC."*

So on 9.1 no converge or import gives you dedicated TEPs by itself.

## 2. Do you need overlay at all?

Only if you will use NSX overlay networking on these clusters (overlay
segments, overlay-backed VPCs). If the VLAN-backed configuration is enough,
leave it. Decide this with the NSX design before you add TEPs: it means a TEP
VLAN, an IP range and a larger MTU on the physical network.

## 3. Prepare

| What | Detail |
| ---- | ------ |
| **TEP VLAN** | A VLAN for host TEP traffic, trunked on the physical switch ports of the vDS uplinks that will carry it. Example: VLAN `1644`, `10.11.44.0/24`. |
| **MTU** | The import page: *"If you are importing a vCenter without NSX and do not have TEP traffic configured for the ESX hosts, you do not need to change the default MTU size of 1500."* With TEPs you do: set the overlay MTU from the network plan ([`01-network-dns-plan.md`](01-network-dns-plan.md)) end to end, vDS and physical switches. |
| **IP addresses** | An NSX IP address pool for the TEPs (KB 436531 uses a pool). One address per TEP, and a host gets one TEP per active uplink in the TEP teaming; size the range for the hosts you will add later too. |
| **Uplinks** | Which vmnics carry TEP traffic. On hosts that **boot over software iSCSI with iBFT**, the iBFT vmnics must stay out of the TEP teaming: see [`44-iscsi-boot-hosts.md`](44-iscsi-boot-hosts.md) §3.3. |
| **Snapshot / backup** | A current SDDC Manager backup or snapshot and an NSX Manager backup before you change the Transport Node Profile. |

## 4. Add dedicated TEPs by hand (NSX Manager)

These are the four parts of **KB 436531** (VCF 9.0: *"Missing TEP VMkernel
ports on ESXi hosts after importing vCenter environment to VCF 9 and
configuring NSX"*). Its cause explains the order: *"The imported clusters
require the default cluster to be configured with dedicated TEPs to act as a
template for subsequent clusters."* After a converge the default cluster is
the management cluster.

**Part 1: find the default cluster.** On SDDC Manager, SSH as `vcf`, `su` to
root, and run per cluster:

```bash
/usr/bin/psql -h localhost -U postgres -d platform -x -c "select * from cluster where name='<vCenter_Cluster_Name>';"
```

The cluster with `is_default` = `t` is the default cluster.

**Part 2: create the TEP IP pool.** NSX Manager → *Networking* → *IP Address
Pools* → add a pool with the TEP range from §3.

**Part 3: edit the Transport Node Profile of the default cluster.**

1. *System* → *Fabric* → *Hosts* → *Clusters*: note the profile in the
   *Applied Profile* column of the default cluster.
2. On the *Transport Node Profile* tab, edit that profile and open the host
   switch (the number under *Host Switch*).
3. Edit the host switch that belongs to an **Overlay** transport zone. Check
   in *System* → *Fabric* → *Transport Zones* that this overlay transport zone
   carries the tags *"VCF"* with scope *"vcf-orchestration"* and *"VCF"* with
   scope *"Created by"*.
4. If *IPv4 Assignment* is *Use VMkernel Adapter*, change it to **Use IP
   Pool** and select the pool from Part 2.
5. Before you save, set the TEP VLAN. NSX takes it from the **uplink
   profile** of this host switch, not from the Transport Node Profile itself:
   *System* → *Fabric* → *Profiles* → *Uplink Profiles*, edit the profile the
   host switch already uses and fill in **Transport VLAN** with the TEP VLAN
   from §3. Check its teaming too: the uplinks from §3, never the iBFT
   vmnics. The VLAN applies to every transport node that uses this profile,
   so check first that no NSX Edge uses it (*System* → *Fabric* → *Nodes* →
   *Edge Transport Nodes*). (This step is this guide's addition; KB 436531
   doesn't mention the uplink profile.)
6. *Add* → *Apply* → *Save*. The KB: this *"creates the TEP VMkernel ports on
   each ESXi host in the default cluster."*

**Part 4: synchronise SDDC Manager.** The KB: *"Perform an Inventory Sync on
the SDDC Manager."* After the sync SDDC Manager offers to configure NSX
overlay networking for the other clusters. Through the API that sync is
`POST /v1/domains/{domainId}/synchronizations` (present in the 9.1.2
specification). Its description also says that during a sync *"Every vSphere
cluster in the domain that is not yet NSX-configured is automatically prepared
for NSX"*, so check first that no cluster in the domain is unprepared by
accident.

## 5. Check

| Check | Where | Expect |
| ----- | ----- | ------ |
| Host preparation | NSX Manager → *System* → *Fabric* → *Hosts* | Every host of the cluster *Success*, in the overlay and the VLAN transport zone |
| TEP VMkernel adapters | `esxcli network ip interface list` on a host | New TEP adapters with addresses from the pool |
| TEP-to-TEP with the full MTU | `vmkping ++netstack=vxlan -d -s <MTU minus 28> <TEP of another host>` | Replies without fragmentation |
| iBFT boot path untouched (iBFT hosts) | `esxcli iscsi networkportal list` ([`44-iscsi-boot-hosts.md`](44-iscsi-boot-hosts.md) §4) | Boot VMkernel adapter still on its own port group and vmnics |

The `esxcli` and `vmkping` lines are standard commands; their output was
**not checked on a 9.1 host for this page**.

## 6. The other routes, and why this page doesn't use them

- **Dedicated TEPs during the converge or import (9.1.2).** The 9.1.2
  specifications add `brownfieldOverlaySpec` to `SddcNsxtSpec` (in the VCF
  Installer's converge spec and in SDDC Manager): *"Dedicated OVERLAY TEP
  Configuration to be used during Brownfield Convert or Import."* Per
  cluster (`BrownfieldOverlayClusterSpec`): `clusterName`, `vdsName` and
  `transportVlan` (required), `ipAddressPoolSpec`, and `subClusterSpecs` for
  host groups with their own VLAN or pool. It only applies when you start the
  converge or import, not afterwards. The 9.1 import page mentions the spec
  for 9.1.1 and later, but the 9.1.0.0 and 9.1.1.0 specifications don't
  contain it; only 9.1.2.0 does.
- **`PATCH /v1/domains/{id}/overlay`** (*"Enable Overlay over Management
  Network for NSX VLAN Backed Domain"*) puts overlay on the management
  VMkernel adapter, not on dedicated TEPs, and from the 9.1.0.0 specification
  on it reads: *"This is deprecated. Use vCenter or NSX to enable Overlay."*

## 7. Open points

- **The 9.1 click-path.** KB 436531 and KB 444225 are written for 9.0. The
  NSX 9.1 UI labels in §4 were not checked against a 9.1 NSX Manager, and the
  9.1 version of the NSX *Adding a Transport Node Profile* page was not found.
- **The vSphere Client route.** The deprecation note says *"Use vCenter or
  NSX"*; which vSphere Client 9.1 workflow adds TEPs to a VLAN-backed cluster
  was not read for this page.
- **Clusters after the default cluster.** Where SDDC Manager or VCF
  Operations 9.1 offers the overlay configuration for the other clusters after
  the sync (Part 4) is not documented on the pages read.
- **Not tested.** Nothing in §4 and §5 has been run on 9.1 for this page.
  Try it in a lab first.

---

## References

- [Import an Existing vCenter to Create a Workload Domain](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/import-an-existing-vcenter-to-create-a-workload-domain.html) — VCF 9.1, NSX configuration per version combination, MTU note, `BrownfieldOverlaySpec`
- [KB 444225 — TEPs are not assigned to the ESXi host during a brownfield deployment](https://knowledge.broadcom.com/external/article/444225)
- [KB 436531 — Missing TEP VMkernel ports on ESXi hosts after importing vCenter environment to VCF 9 and configuring NSX](https://knowledge.broadcom.com/external/article/436531)
- [VCF API specification](https://developer.broadcom.com/sdks/vcf-api-specification/latest) — SDDC Manager and VCF Installer OpenAPI 9.0.0.0 to 9.1.2.0: `BrownfieldOverlaySpec`, `PATCH /v1/domains/{id}/overlay`, `POST /v1/domains/{domainId}/synchronizations`
- Related pages: [`44-iscsi-boot-hosts.md`](44-iscsi-boot-hosts.md), [`01-network-dns-plan.md`](01-network-dns-plan.md)
