# HCX Migration from a Legacy Environment to VCF 9.1 — Build Guide

This guide sets up **VCF Operations HCX** to move workloads from an existing
("legacy") vSphere or VCF environment into a **VCF 9.1** instance. It covers
the version rules, deploying HCX on both sides, connecting the two sites
(site pair and service mesh), stretching legacy networks into NSX, picking a
migration type per workload, and taking HCX down when the move is finished.

HCX in VCF 9 is a VCF component (*VCF Operations HCX*, the **9.x** branch).
The destination side is deployed and managed from VCF Operations, like Avi Load
Balancer ([`14-avi-load-balancer.md`](14-avi-load-balancer.md)). The legacy side
is still a manual OVA install.

> **Evidence level:** sourced from Broadcom TechDocs (the *VCF Operations HCX*
> user guide for VCF 9.1, pages last updated 2026-10-29, and the VCF 9.1
> release notes), Broadcom KB articles and Broadcom's own *Workload Mobility
> with VCF Operations HCX 9.1* blog series, read on 2026-11-04. §3.1 (IP
> addresses per site) was re-read against the HCX 9.1 pages and KB 446376 on
> 2026-12-07, and again against Network Profile Considerations and Concepts
> (Last Updated 2026-12-17) on 2026-12-21. §5 and §7 (the setup) were rewritten
> from the TechDocs wizard pages and blog parts 1 and 2 on 2026-12-23. **Not lab- or
> field-verified in this repo,** except where a line says *Field-seen* or
> *Field-verified*. Where a step comes from the blog series rather
> than TechDocs, it says so. HCX changes quickly between releases, so re-check
> the [Interoperability Matrix][interop] and the release notes before you start.

---

## The setup in short

Plan first ([§3](#3-plan-ips-dns-networks-sizing-firewall)): addresses, DNS and
firewall for both sides. Then build in this order:

[![Setting up HCX in five steps: 1, deploy the HCX Managers, the legacy one from the OVA and the VCF 9.1 one from VCF Operations; 2, network profiles on both sides; 3, compute profiles on both sides; 4, the site pair from the legacy side over TCP 443; 5, the service mesh from the legacy side, which deploys the IX and NE appliances on both sides with tunnels over UDP 4500](../web/public/diagrams/hcx-setup-order.png)](../web/public/diagrams/hcx-setup-order.svg)

1. **HCX Managers:** the VCF 9.1 side from VCF Operations
   ([§4](#4-deploy-hcx-on-the-vcf-91-side)), the legacy side from the OVA
   ([§5](#5-deploy-hcx-on-the-legacy-side)).
2. **Network profiles** on both sides ([§7.1](#71-network-profiles-on-both-sides)).
3. **Compute profiles** on both sides ([§7.2](#72-compute-profiles-on-both-sides)).
4. **Site pair,** from the legacy side ([§7.3](#73-site-pair-from-the-legacy-side)).
5. **Service mesh,** from the legacy side
   ([§7.4](#74-service-mesh-from-the-legacy-side)), and the
   [checks](#75-check-before-you-extend-or-migrate).

After that you can extend networks and migrate.

### The minimum: the VLANs exist on both sides

If every VM network is a VLAN that is available on **both** platforms, you
don't need Network Extension. The VMs keep their IP address, their gateway
stays on the physical network, and there is nothing to extend, unextend or cut
over: skip [§8](#8-extend-networks). What is left, **per site**:

| Part | Minimum per site |
| --- | --- |
| **VMs** | **2:** HCX Manager and one IX (4 in total) |
| **Resources** | 12 vCPU, 18 GB memory, 66.5 GB disk ([§3.3](#33-sizing)) |
| **Network profiles** | **2:** Management + Uplink + vSphere Replication on one network, and vMotion |
| **IP addresses** | **4:** one for the HCX Manager, three for the IX (two on the shared network, one for vMotion). With spare: 7. TechDocs counts one less for the IX, see [the IX takes two](#the-ix-takes-two-management-addresses) |
| **Compute profile** | **1,** with Hybrid Interconnect, Cross-cloud vMotion, Bulk and RAV. Network Extension stays off, so the Intrasite Control and Network Containers steps don't apply |
| **Service mesh** | **1** for both sites together, created on the legacy side |
| **NSX on the legacy HCX Manager** | Not registered |

It fits when:

- the management networks of the two sites reach each other **without NAT**,
  because the tunnel (UDP 4500) runs over them;
- the hosts have **no dedicated replication VMkernel**; if they do, add a
  replication profile;
- all clusters share the same vMotion and management networks; otherwise you
  need more compute profiles, each with its own service mesh and IX
  ([§7.2](#72-compute-profiles-on-both-sides)).

Check before the first wave:

- [ ] Every VM VLAN has a **port group on the VCF 9.1 side**, and the VLAN is on
      the trunks of **all** target hosts. You pick the target port group per VM
      network in the migration wizard.
- [ ] **One test VM per VLAN** on the target cluster pings its gateway. A
      forgotten trunk otherwise shows up only after the switchover.
- [ ] The **firewall flows between the IX and the ESX hosts** are open, also in a
      flat network. Closed 902 to the target hosts isn't noticed by the HCX
      diagnostics ([§3.4](#34-firewall-flows)).
- [ ] If both sites use the **same subnet** for a profile, each site has its own
      IP range in it, without overlap.

## The sequence, end to end

1. [Check the fit and the versions](#1-check-the-fit-and-the-versions): HCX 9.x on **both** sides
2. [Understand the pieces](#2-understand-the-pieces): managers and service mesh appliances
3. [Plan: IPs, DNS, networks, sizing, firewall](#3-plan-ips-dns-networks-sizing-firewall)
4. [Deploy HCX on the VCF 9.1 side (from VCF Operations)](#4-deploy-hcx-on-the-vcf-91-side)
5. [Deploy HCX on the legacy side (OVA)](#5-deploy-hcx-on-the-legacy-side)
6. [Licensing: the legacy side inherits](#6-licensing-the-legacy-side-inherits)
7. [Profiles, site pair and service mesh](#7-profiles-site-pair-and-service-mesh)
8. [Extend networks](#8-extend-networks)
9. [Choose a migration type per workload](#9-choose-a-migration-type-per-workload)
10. [Run the migration waves](#10-run-the-migration-waves)
11. [Decommission HCX](#11-decommission-hcx)
12. [Known issues and field notes](#12-known-issues-and-field-notes)

Steps 1–3 are planning, and belong in the same meeting as the
[network / DNS plan](01-network-dns-plan.md): HCX needs its own IPs on both
sides and firewall flows between the sites.

---

## 1. Check the fit and the versions

### 1.1 Both sides run HCX 9.x

VCF 9.1 is built for the HCX **9.x** branch. Two Broadcom KBs set the rules:

- **HCX 4.x and vCenter 9.1 don't mix.** vCenter 9.1 has a new Envoy-based
  gateway with strict certificate checks. HCX 4.x appliances (including
  4.11.x) present certificates it rejects, and the `vmware-envoy-hgw` service
  crashes. Upgrade HCX Manager and every service mesh appliance to 9.1 or later
  **before** upgrading vCenter to 9.1
  ([KB 450437](https://knowledge.broadcom.com/external/article/450437/vmware-hcx-compatibility-and-upgrade-req.html)).
- **HCX 4.10.x / 4.11.x can't pair with HCX 9.x.** Verbatim: *"HCX may allow
  Site Pairs to be created between HCX 4.10.x/4.11.x versions and HCX 9.x
  versions, but it is not supported. There is no guardrail in the software to
  prohibit this configuration."*
  ([KB 427904](https://knowledge.broadcom.com/external/article/427904)).
  **The UI won't stop you**, so check the version on both managers before you
  pair.

In practice: the legacy side gets an HCX **9.x** Connector too, even when its
vCenter is old. If the legacy side already runs HCX 4.x (for an earlier
migration, or a VMware Cloud on AWS pairing), upgrade it first or replace it.

### 1.2 Upgrading an existing HCX 4.x

Upgrade paths from the [Interoperability Matrix][interop] (HCX, captured
2026-10-01):

| Current version | Direct to 9.1.1? |
| --- | --- |
| 4.10.x | No. Go to 4.11.x first |
| 4.11.0 – 4.11.2 | No. Hop through 4.11.3+ or 9.0.x / 9.1.0.x |
| 4.11.3 – 4.11.5 | Yes |
| 9.0.x | Yes |

After one side is on 9.1.x, every paired appliance must be on HCX 9.0 or
later. Plan the hops for **both** sites, then confirm the path for your exact
build in the matrix on the day.

### 1.3 Source and destination requirements

From [VCF Operations HCX Installations][installs] and
[Software Version Requirements][swreq]:

| | Legacy side (source) | VCF 9.1 side (destination) |
| --- | --- | --- |
| vSphere | *"vSphere versions within Technical Guidance or newer"* | Generally available and the latest version |
| NSX | Not required, except to extend NSX networks | Required (part of VCF) |
| Licence | None needed locally (see [§6](#6-licensing-the-legacy-side-inherits)) | *"must be licensed for VMware Cloud Foundation 9.0 and later"* |
| Starts the tunnels | **Yes**: the source IX and NE are always the tunnel initiators | No |

There is no fixed oldest version: anything still in Broadcom's *Technical
Guidance* support phase can be a source. Look up your legacy vCenter on the
[Product Lifecycle][lifecycle] page and confirm the pair in the
[Interoperability Matrix][interop] (product **VCF Operations HCX**). The
TechDocs pages link KB 82702 for evacuating older versions, but that link
returned 404 on 2026-11-04.

### 1.4 Out of scope: VMware Cloud on AWS

VMware Cloud on AWS doesn't support HCX 9.x. If the environment also pairs with
VMware Cloud on AWS, that pairing stays on HCX 4.x, and KB 450437 says not to
upgrade the on-premises vCenter to 9.1 until Broadcom ships a supported
combination. Settle this before the VCF 9.1 migration is planned.

---

## 2. Understand the pieces

| Piece | Where | What it does |
| --- | --- | --- |
| **HCX Manager (destination)**, often called *HCX Cloud Manager* | VCF 9.1 domain, deployed from VCF Operations | Target of the site pair; registered with that domain's vCenter and NSX |
| **HCX Manager (source)**, often called *HCX Connector* | Legacy vCenter, deployed from the OVA | Starts the site pair, network extensions and migrations |
| **HCX-IX** (Interconnect) | Both sides, deployed by the service mesh | Migration and replication traffic, tunnelled between the sites |
| **HCX-NET-EXT** (Network Extension) | Both sides, deployed by the service mesh | Layer 2 extension of legacy networks into NSX |
| **WAN-OPT** | Optional, both sides; in 9.1 part of the IX, not a separate VM ([§3.3](#33-sizing)) | WAN optimisation for the IX traffic |
| **HCX-SGW** (Sentinel Gateway) | Source, only for OS Assisted Migration | Receives the data from the Sentinel software in each KVM or Hyper-V guest |
| **HCX-SDR** (Sentinel Data Receiver) | Destination, only for OS Assisted Migration | Receives that data from the SGW |
| **HCX-SRG** (Sentinel Replication Gateway) | Destination, only for *single-site* OS Assisted Migration | Takes the place of SGW and SDR when there is no source HCX |

Both managers come from the **same OVA**; the role depends on where and how it
is installed.

### 2.1 9.1 changes the appliance architecture

The VCF 9.1 release notes, verbatim: *"Support for self-managed PhotonOS
appliances in VCF Operations HCX is deprecated as of version 9.1.0."* The IX
and NE appliances move to an NSX Edge-based stack, and *"an automated
migration workflow is introduced in HCX 9.1 to move PhotonOS appliances to the
NSX Edge architecture."* Full removal is targeted for VCF 10.0.0
([What's new: VCF Operations 9.1][whatsnew]).

What this means for you:

- A **new** service mesh built on 9.1 gets the new architecture. You only need
  the migration workflow if you carry an older mesh across.
- The *Migrate Service Mesh* workflow fails when the source appliances run
  9.0.x and the targets run 9.1.0 (*"only service meshes with photon backing
  appliances are applicable for transition"*). Broadcom will fix it in a later
  9.1 release; the workaround is a service mesh re-sync
  ([KB 449280](https://knowledge.broadcom.com/external/article/449280/hcx-migrate-service-mesh-fails-when-sour.html)).

---

## 3. Plan: IPs, DNS, networks, sizing, firewall

### 3.1 Names and addresses

HCX needs addresses of two kinds, on **each** site: one for the **HCX
Manager**, and a **pool per network profile** for the service mesh appliances
(IX, NE and, for OS Assisted Migration, the sentinel appliances). The source
(legacy) and the destination (VCF 9.1) each have their own manager, their own
network profiles and their own pools. Broadcom's blog: *"Reserving IP addresses
is necessary for both the source and target VCF 9.1 environments"* ([part
2][blog2]).

Checklist per site:

- [ ] One **HCX Manager** FQDN and IP, with forward and reverse DNS records
      created **before** the deploy. The VCF Operations wizard checks the
      record exists.
- [ ] Per network profile: a **port group or NSX network**, its **gateway,
      prefix, MTU and DNS**, and an **IP pool** that is free on that network
      (see the counts below).
- [ ] NTP and DNS reachable from both managers and from the appliance
      management networks.

#### The HCX Manager

| | Source (legacy) | Destination (VCF 9.1) |
| --- | --- | --- |
| **How it's deployed** | OVA on the legacy vCenter (§5) | From VCF Operations (§4) |
| **What you enter** | FQDN, static IP, prefix, gateway, DNS, NTP in the OVF template | Only the FQDN (and passwords); the DNS record must exist |
| **Network** | A port group that reaches the legacy vCenter, its SSO, the legacy NSX Manager if you register it, DNS and NTP | Placed by VCF Operations. The pages read for this guide don't say which network it lands on or where the IP comes from (only that the FQDN's DNS record must exist); check it in the deploy's validation step and reserve the address in IPAM |
| **Must reach** | The destination HCX Manager on TCP 443 (the site pair starts here) | Its domain's vCenter and NSX (registered automatically) |

The manager itself uses **one** interface: *"The HCX appliance only uses a
management interface, it does not use other network profile networks."*
([Network Profile Considerations and Concepts][npc]).

#### The service mesh appliances: one IP per network profile

Broadcom compares the traffic types to a router's ports: *"The uplink is used
to connect the IX or NE appliance to its remote peer. The downlink traffic
types (Management, vMotion, Replication) connect the IX or NE appliance to the
local environment."* ([Network Profile Considerations and Concepts][npc]).
For the HCX Interconnect (IX), that gives this picture:

[![The HCX-IX with its uplink to the peer IX and its three downlinks to the local site, one IP per network profile; below it configuration 1, the minimum with two IPs](../web/public/diagrams/hcx-ix-network-profiles.png)](../web/public/diagrams/hcx-ix-network-profiles.svg)

What a network profile is, from the same page: *"One underlying vSphere Port
Group (VSS or VDS) or NSX-based network"*, *"IP address information: gateway
IP, the network prefix and MTU, and DNS"*, and *"A pool of IP addresses
reserved for the HCX appliance to use during service mesh deployments."*

How addresses are consumed:

- *"When a network profile network is used in a service mesh, each HCX
  appliance consumes a single IP address out of the configured IP pool."*
- *"if the same network profile is assigned for management and Uplink, one IP
  address is used, not two."* One shared network means one vNIC and one IP;
  a dedicated network per traffic type means one vNIC and one IP in each.
- *"When service mesh is deployed, every network profile that is included in
  the compute profile configuration is used."*

##### The IX takes two management addresses

**Field-verified on HCX 9.1.2.0 (2026-12-23):** in a new service mesh the IX on
**both** sites had **two** addresses in the **same subnet**, where the rules
above give one. There was only **one network profile,** used for every traffic
type, so both came from the same pool. The Appliances tab showed them as:

| Address | Tags |
| --- | --- |
| First | vSphere Replication, **Management Control**, Uplink, vMotion |
| Second | **Management** |

SGW and SDR had one address each. The TechDocs pages read for this guide don't
mention the second address or the name *Management Control*. A second mesh, built
without WAN Optimization and OS Assisted Migration, gave two addresses again, so
it doesn't come from those services. The Mobility Agent host that HCX adds to
vCenter uses the **Management Control** address. There was no NE, so whether an
NE does the same is not known.

**Our advice:** reserve **one extra address per IX** in the management pool, on
both sites, and open the management flows of the IX
([§3.4](#34-firewall-flows)) for both addresses. The tables below use the
TechDocs count, without this extra address.

What each traffic type is for:

| Traffic type | Connects the appliance to | What runs over it |
| --- | --- | --- |
| **Uplink** | Its peer appliance at the other site: *"Used by service mesh components to reach their peer appliances"* | The tunnels, UDP 4500 (§3.4). Over the internet the destination uplink carries **public** IPs; *"Destination NAT configurations are not supported"*, the source can use SNAT |
| **Management** | *"HCX appliance, vCenter, NTP, DNS"* | Control traffic, and vSphere Replication NFC (902): *"The HCX appliance always uses its Management interface for vSphere Replication NFC traffic."* |
| **HCX vMotion** | *"the ESX cluster for vMotion-based services"* | vMotion, and the switchover of RAV, TCP 8000 both ways (§3.4) |
| **Replication** | *"the ESX cluster for Replication-based services"* | Bulk and RAV replication data, 31031 / 32032 (§3.4). Only *"when the cluster hosts use a dedicated Replication VMkernel network"*; otherwise it runs over Management |
| **Guest Network** | OS Assisted Migration only: *"the sentinel agent opens a connection to the SGW appliance over the guest network"* (9.1.1 and later) | OSAM replication from the guest |

Which appliance uses which traffic type:

| Appliance | Traffic types (one IP in each distinct network profile) |
| --- | --- |
| **HCX-IX** (migrations) | Uplink, Management, vMotion, Replication |
| **HCX-NET-EXT** (network extension) | Uplink, Management |
| **HCX-SGW** (source, OSAM) | Management, Guest Network |
| **HCX-SDR** (destination, OSAM) | Management |
| **HCX-SRG** (destination, single-site OSAM) | Management, Guest Network |

WAN-OPT is part of the IX in 9.1 ([§3.3](#33-sizing)), so the page lists no traffic
types for it.

#### How many addresses per site

Count per site, and per service mesh:

1. **List the appliances:** one IX per service mesh; one NE per extension
   appliance, **HA standbys included** (*"You must configure the network
   extension appliance count in the service mesh to include all planned
   standalone, HA Active, and HA Standby appliances"*, [System
   Requirements][sysreq]); OSAM appliances if you use OSAM.
2. **Per pool:** one IP for every appliance that uses that network profile.
   Traffic types that share a profile share the IP. Add **one per IX** in the
   management pool ([why](#the-ix-takes-two-management-addresses)).
3. **Add spare.** During an upgrade or redeploy *"a second appliance is
   created for operation"* ([System Requirements][sysreq]). The page says
   that about storage and doesn't say whether the second appliance takes pool
   addresses. **Our advice:** keep one spare IP per appliance in each pool.
4. **Add the HCX Manager:** one IP and FQDN on the management network,
   **outside** the pools.

The two sites usually get the same count. They differ when the sites are
connected over the internet, because then the destination uplink needs public
addresses and the source doesn't.

**Configuration 1, the minimum** (Broadcom's *"Shared Management, Replication
and Uplink with Dedicated vMotion"*, the lower half of the picture). One
network carries management, uplink and replication; vMotion has its own:

| Service mesh | Shared pool (Mgmt + Uplink + Repl.) | vMotion pool | In use | With spare | Plus |
| --- | --- | --- | --- | --- | --- |
| IX only, no network extension | 1 | 1 | **2** | 4 | HCX Manager |
| IX + one NE | 2 | 1 | **3** | 6 | HCX Manager |
| IX + an NE HA pair | 3 | 1 | **4** | 8 | HCX Manager |

This only works when the destination appliances' management IPs are *"fully
reachable from the source HCX appliances without NAT translation"*, so it fits
sites that share one private network.

**A dedicated network per traffic type** (the upper half of the picture), one
IX and an NE HA pair. This is the worked example the address table below
follows:

| Network profile | IX | NE (2) | In use | With spare |
| --- | --- | --- | --- | --- |
| Management | 1 | 2 | 3 | 6 |
| Uplink | 1 | 2 | 3 | 6 |
| vMotion | 1 | – | 1 | 2 |
| Replication | 1 | – | 1 | 2 |
| **Total** | 4 | 4 | **8** | **16** |

Plus the HCX Manager. Broadcom's configurations 2 and 3 sit between these two:
a dedicated replication network (2) or a dedicated uplink network (3) on top of
configuration 1.

What adds addresses:

- **Each extra service mesh** is a full extra set.
- **More networks to extend** means more NE appliances, each with an IP in
  management and uplink. On an NSX destination, *"Additional network extension
  appliances are required when extending more than 8 networks"* (7 with the
  enhanced appliances, which can also carry up to 128 extensions per vNIC;
  [Requirements for Network Extension][nereq]).
- **NE HA:** every standby counts like an active appliance.
- **OSAM:** SGW and SRG take an IP in management and in the guest network, SDR
  one in management.

**Our advice:** a /28 per pool is enough for one or two service meshes with
spare. It is not a Broadcom requirement.
#### Rules for the pools and networks

- **No overlap between profiles.** In HCX 9.1, overlapping ranges or subnets
  between network profiles make the service mesh fail with *"LR port creation
  failed"* on the IX's `management-dp_uplink` interface. The fix: *"ensure
  there are no overlapping IP ranges or subnets between different profiles at
  either the source or destination sites"*, then redeploy the service mesh
  ([KB 446376](https://knowledge.broadcom.com/external/article/446376/error-lr-port-creation-failed-during-ser.html)).
- **The addresses must really be free.** *"Ensure these IPs are free and
  available on the network"* ([blog part 2][blog2]). Exclude them from DHCP
  scopes and IPAM.
- **Uplink reachability between the sites.** The IX and NE build their tunnels
  from uplink to uplink. In a shared configuration (*configuration 1*),
  *"the management IP addresses assigned to HCX appliances at the destination"*
  must be *"fully reachable from the source HCX appliances without NAT
  translation"* ([Network Profile Considerations and Concepts][npc]).
- **Over the internet:** the destination uplink profile carries **public**
  IPs (*"Destination NAT configurations are not supported"*); the source
  appliances don't need public IPs and *"can be configured using traditional
  SNAT"* ([Network Profile Considerations and Concepts][npc]).
- **Replication profile only with a replication VMkernel.** A dedicated
  replication profile *"is only possible when the cluster hosts use a dedicated
  Replication VMkernel network"*, and NFC never uses it: *"The HCX appliance
  always uses its Management interface for vSphere Replication NFC traffic."*
  Without one, replication falls back to the management profile.
- **vMotion profile on the vMotion network.** It must reach the hosts'
  vMotion VMkernel ports; if it sits on another (routed) subnet, Broadcom's
  blog says to define a static route in the profile ([part 2][blog2]).
- **MTU per profile** matches the VMkernel ports on that network: a 9000 MTU
  network gets a 9000 profile, not the default 1500 ([part 2][blog2]).

Example values, Rainpole-style, for the worked example above:

| Site | Profile | Network | Range | Gateway / prefix |
| --- | --- | --- | --- | --- |
| VCF 9.1 (`sfo`) | HCX Manager | Management | `hcx01.sfo.rainpole.io` = `10.11.10.59` | `10.11.10.1/24` |
| VCF 9.1 (`sfo`) | Management | Management VLAN | `10.11.10.60-10.11.10.65` | `10.11.10.1/24` |
| VCF 9.1 (`sfo`) | Uplink | HCX uplink VLAN | `10.11.40.10-10.11.40.15` | `10.11.40.1/24` |
| VCF 9.1 (`sfo`) | vMotion | vMotion VLAN | `10.11.11.60-10.11.11.61` | `10.11.11.1/24` |
| VCF 9.1 (`sfo`) | Replication | Replication VLAN | `10.11.14.60-10.11.14.61` | `10.11.14.1/24` |
| Legacy (`lax`) | HCX Manager | Management | `hcx01.lax.rainpole.io` = `10.12.10.59` | `10.12.10.1/24` |
| Legacy (`lax`) | Management | Management VLAN | `10.12.10.60-10.12.10.65` | `10.12.10.1/24` |
| Legacy (`lax`) | Uplink | HCX uplink VLAN | `10.12.40.10-10.12.40.15` | `10.12.40.1/24` |
| Legacy (`lax`) | vMotion | vMotion VLAN | `10.12.11.60-10.12.11.61` | `10.12.11.1/24` |
| Legacy (`lax`) | Replication | Replication VLAN | `10.12.14.60-10.12.14.61` | `10.12.14.1/24` |

The two uplink networks must route to each other; the firewall flows between
them are in §3.4.

### 3.2 Network profiles

Each site defines network profiles that the service mesh appliances plug into:

| Profile | Carries | Notes |
| --- | --- | --- |
| **Management** | Appliance management, and by default everything else not split out | Must reach the HCX Manager, vCenter and ESX management |
| **Uplink** | The tunnels between the sites | Must reach the other site's uplink addresses; can reuse management on a flat network |
| **vMotion** | vMotion to and from the local hosts | Must reach the ESX vMotion VMkernel ports |
| **vSphere Replication** | Bulk and RAV replication traffic | Optional; falls back to management when not set |
| **Guest Network** | OS Assisted Migration only | Must reach the guests being migrated |

Set the MTU on each profile to match the network it sits on. The uplink path
between the sites usually has the smallest MTU (a WAN or VPN), so check it end
to end.

### 3.3 Sizing

Per appliance, from [System Requirements][sysreq]:

| Appliance | vCPU | Memory | Disk |
| --- | --- | --- | --- |
| HCX Manager | 4 | 12 GB | 60 GB |
| HCX-IX | 8 | 6 GB | 6.5 GB |
| HCX-NET-EXT | 8 | 3 GB | 6.5 GB |
| HCX-WAN-OPT | 16 | 32 GB | 172 GB |
| HCX-SGW (source) / HCX-SDR (destination) / HCX-SRG (single-site) | 8 | 8 GB | 17.5 GB |

**How many VMs you get, per site,** with one service mesh and one vDS or
transport zone. The other site gets the same, so double it for the total:

| Services | VMs per site | Which | vCPU | Memory |
| --- | --- | --- | --- | --- |
| **Minimum:** migrate only | **2** | HCX Manager, IX | 12 | 18 GB |
| Migrate and extend networks | **3** | + NE | 20 | 21 GB |
| The same with NE HA | **4** | + second NE | 28 | 24 GB |
| **Everything on,** without NE HA | **4** | HCX Manager, IX with WAN-OPT, NE, SGW or SDR | up to 44 | up to 61 GB |
| **Everything on,** with NE HA | **5** | + second NE | up to 52 | up to 64 GB |

**WAN-OPT is not an extra VM in 9.1.** It is *"optionally deployed as part of
the enhanced HCX-IX virtual appliance"* ([System Services][hcxsvc]). The
requirements page still gives it its own row, and doesn't say whether those
16 vCPU and 32 GB replace the IX's own or come on top. The table counts them on
top, so *up to* is the safe side. During an upgrade or redeploy a second
appliance runs next to the old one, so keep room for that.

Count the appliances on **both** sides:

- One IX covers all the clusters in a service mesh by default. Scale out by
  adding service meshes.
- NE scales per vSphere Distributed Switch or NSX transport zone. **NE HA**
  needs at least two NE appliances per switch or zone (one active, one
  standby), and the standby counts toward capacity.
- Destination datastores must be VMFS5, VMFS6, NFS 3, NFS 4.1, or vSAN (OSA or
  ESA). vVols aren't supported for Replication Assisted vMotion.

### 3.4 Firewall flows

The authoritative list is the [Ports and Protocols portal][ports] (product
**VCF Operations HCX**; 9.1.0 has 71 rows and 9.1.1 has 50, so pick your
version). The picture shows the flows below per site; the table is the
reference.

[![HCX firewall flows between the legacy side and the VCF 9.1 side: source HCX Manager to destination HCX Manager on 443 for the site pair, optionally source HCX Manager to the destination vCenter on 443 as its Entitlement Server, IX and NE uplink tunnels on UDP 4500 started by the source, optional UDP 4500 to 4628 for Application Path Resiliency, and per site HCX Manager to vCenter, NSX and ESX, HCX Manager to IX on 8123 for bulk migration control, IX and ESX vMotion on 8000 both ways, IX to ESX on 80, 443 and 902, ESX to IX on 31031, 32032 and 902, with the replication flows on the VMkernel tagged for vSphere Replication (source) or vSphere Replication NFC (target) where one exists (IX to ESX from the IX management interface: 902 to the NFC VMkernel, 80 and 443 to that VMkernel and management), and on the VCF 9.1 side HCX Manager to the VCF Identity Broker and License Server](../web/public/diagrams/hcx-firewall-flows.png)](../web/public/diagrams/hcx-firewall-flows.svg)

The flows that most often need a change request, grouped like the diagram:

**Between the sites** (orange in the diagram: the tunnels)

<!-- flow-group: tunnel -->

| Source | Destination | Port(s) | Proto | Purpose |
| --- | --- | --- | --- | --- |
| Source HCX Manager | Destination HCX Manager | 443 | TCP | Site pairing |
| Source IX / NE (uplink) | Destination IX / NE (uplink) | 4500 | UDP | Tunnels (IKEv2) |
| Source IX / NE | Destination IX / NE | 4500–4628 → 4500 | UDP | Application Path Resiliency (optional) |
| Source HCX Manager | Destination vCenter | 443 | TCP | Entitlement Server for licensing (optional, see [§6](#6-licensing-the-legacy-side-inherits)) |

**Management, within each site**

<!-- flow-group: site -->

| Source | Destination | Port(s) | Proto | Purpose |
| --- | --- | --- | --- | --- |
| HCX Manager | vCenter, NSX Manager, ESX | 443 | TCP | Integration, service mesh deployment |
| HCX Manager | ESX | 80, 902 | TCP | Service mesh deployment |
| HCX Manager | HCX-IX | 8123 | TCP | Bulk migration control |
| HCX Manager (VCF 9.1 side) | VCF Identity Broker, License Server | 443 | TCP | VCF SSO, licensing |
| Management workstations | HCX Manager | 443, 9443, 22 | TCP | UI, appliance management, SSH |

**Migration data between the IX and the ESX hosts, within each site.** Which
interface each end uses decides the IPs in the rule (see
[below](#replication-and-nfc-vmkernels-the-flow-goes-there-not-to-vmk0)):

<!-- flow-group: site -->

| Source | Source interface | Destination | Destination interface | Port(s) | Proto | Purpose |
| --- | --- | --- | --- | --- | --- | --- |
| HCX-IX | per the compute profile | ESX | vMotion VMkernel | 8000 | TCP | vMotion, both ways |
| HCX-IX | **management IP** | ESX | management IP, **and** the NFC VMkernel where one exists | 80, 443 | TCP | ESX authentication |
| HCX-IX | **management IP** | ESX | **NFC VMkernel** where one exists, else management | 902 | TCP | Bulk migration data path |
| ESX | **vSphere Replication VMkernel** where one exists, else management | HCX-IX | Replication network profile IP where one is set | 31031, 32032 | TCP | Bulk replication, unencrypted / encrypted |
| ESX | management | HCX-IX | per the compute profile | 902 | TCP | Cold migration |

These tables cover vSphere sources: Bulk, RAV, vMotion, cold migration and
Network Extension. OS Assisted Migration (Hyper-V/KVM sources only) needs its
own flows, starting with 443 from every guest to the HCX-SGW
([KB 390273](https://knowledge.broadcom.com/external/article/390273/osam-guest-os-is-not-visible-in-the-hcx.html));
filter the [Ports portal](https://ports.broadcom.com/) on Purpose *OSAM*.

The IX-to-ESX rows are the ones that show up later as migration errors rather
than at deployment: with 443 from the IX to the target ESX hosts closed, a Bulk
or RAV migration stalls with *"Storage not accessible error observed"*
([KB 447075](https://knowledge.broadcom.com/external/article/447075)); with 902
closed, a reverse migration fails with the same message
([KB 393791](https://knowledge.broadcom.com/external/article/393791)); with
31031 (*"or 44046 for RAV"*) closed from the ESX hosts to the IX, the base sync
stays at 0% ([KB 319757](https://knowledge.broadcom.com/external/article/319757)).
That 44046 comes from the KB only: the portal's 9.1.0 and 9.1.1 listings
don't name it and give 31031 and 32032 for the ESX-to-IX replication flow
(read 2026-11-16), so open those for 9.1. The HCX Manager-to-IX 8123 row
(*"HCX Bulk Migration Control"*) is in both listings.
The IX-to-ESX 902 row is in the portal's 9.1.0 listing, not in its 9.1.1
listing (captured 2026-09-23); KB 393791 needs it either way. So does the
forward direction: a Bulk or RAV migration that hangs in *"Initial Sync in
Progress"* with *"Storage not accessible error observed"* *"is typically
caused when port 902 is not open on the target side"* (IX to ESX), while
*"Running the HCX Diagnostics from the Service Mesh reveals no port
blocks/errors"*
([KB 432334](https://knowledge.broadcom.com/external/article/432334), HCX
9.0). Open 902 from the IX to the hosts on **both** sides, and don't take a
clean diagnostics run as proof that it's open.

Because the source starts the tunnels, the inbound rule sits on the **VCF 9.1
side's** perimeter. Add these flows to your copy of
[`07-firewall-ports.md`](07-firewall-ports.md) §G.

#### Replication and NFC VMkernels: the flow goes there, not to vmk0

The portal names *"ESX Management IP addresses"* for the replication flows.
That is only right when the hosts carry replication on vmk0. Bulk migration and
RAV use vSphere Replication, with the HCX-IX as the replication server, and
ESX sends and receives replication traffic on the VMkernel that is tagged for
it:

- **Source hosts, outgoing:** *"vSphere Replication traffic: Handles the
  outgoing replication data that the source ESX host transfers to the vSphere
  Replication server"*. On a host with a VMkernel tagged **vSphere
  Replication**, the 31031 / 32032 flow to the source IX leaves from that
  VMkernel's IP, not from vmk0.
- **Target hosts, incoming:** *"vSphere Replication NFC traffic: Handles the
  incoming replication data on the target replication site"*
  ([vSphere 9.1, The VMkernel Networking Layer](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-networking/setting-up-vmkernel-networking/the-vmkernel-networking-layer.html)).
  On a host with a VMkernel tagged **vSphere Replication NFC**, *"The vSphere
  Replication hbrsrv service routes the replication data to the adapter"*
  ([Set Up a VMkernel Adapter for vSphere Replication Traffic on a Target Host](https://techdocs.broadcom.com/us/en/vmware-cis/live-recovery/vsphere-replication/9-0-4/using-vsphere-replication/isolating-the-vr-traffic-from-the-data-center-network/set-up-a-vmkernel-adapter-for-vr-traffic-on-target.html)).
  So the target IX's flows to the host (902, and 443 per KB 447075) go to that
  VMkernel's IP, not to vmk0. KB 447075 describes exactly this case: the test
  *"might fail on a specific VMkernel interface with the replication service
  enabled (e.g., vmk1), while succeeding on others (e.g., vmk0)"*.
- **The IX side** is different: *"The HCX appliance always uses its Management
  interface for vSphere Replication NFC traffic"*, also when the IX has a
  dedicated Replication network profile, which *"cannot be used for vSphere
  Replication NFC VMkernel traffic"*
  ([Network Profile Considerations and Concepts](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/getting-started-with-vmware-hcx-vcf-9-0/hcx-deployment-considerations/network-profile-considerations-and-concepts.html)).
  The source of the IX-to-ESX rule is the IX's **management** IP.
  The other direction, ESX to the IX on 31031 / 32032, lands on the IX's
  Replication network profile IP when the compute profile has one: *"the HCX
  Interconnect uses a Network Profile configuration dedicated to the vSphere
  Replication traffic"* (same page, read 2026-11-17). The page doesn't say
  which IX interface takes that traffic without a Replication profile, so read
  the IX's IPs from the service mesh before you write that rule.

In practice: per host, list which VMkernel carries *vSphere Replication* and
which carries *vSphere Replication NFC*, and write those IPs (not vmk0's) into
the rules above. Keep the management IPs for 80 and 443 as well. Only one
VMkernel per host should be tagged for vSphere Replication (KB 319757).

---

## 4. Deploy HCX on the VCF 9.1 side

The 9.1 release notes add lifecycle management of VCF Operations HCX to VCF
Operations, with two TechDocs procedures: *Deploy VCF Operations HCX* and
*Import Existing VCF Operations HCX to a VCF Domain*
([What's new: VCF Operations 9.1][whatsnew]). The click-path below follows
Broadcom's blog walkthrough ([part 1][blog1], built on 9.1.0); check it against
the TechDocs procedure for your build.

**Download the binary:**

1. In VCF Operations, go to **Build → Lifecycle → VCF Instances** and open the
   instance.
2. **Binary Management** tab → **INSTALL BINARIES** → select the latest
   **VMware Cloud Foundation Operations HCX** → **DOWNLOAD**.

**Deploy the manager:**

1. Select the **domain** HCX should serve. HCX is installed per domain, next to
   that domain's vCenter and NSX.
2. **Software Versions** tab → **MANAGE COMPONENTS** → **VCF Operations HCX**
   tile → **INSTALL**.
3. **General:** pick the downloaded version.
4. **Deployment Settings:** the HCX Manager FQDN (the DNS record must exist)
   and the admin and root passwords. That's all you enter: the management
   domain components handle placement and the vCenter / NSX registration.
5. **Validation** must pass, then **Summary** → **FINISH**.

HCX is an **optional component**: it's on the Manage Components page next to
Avi, and is included in the VCF entitlement (see
[`14-avi-load-balancer.md`](14-avi-load-balancer.md) for how that page separates
optional components from paid add-ons).

**Certificates:** 9.1 manages HCX certificates from VCF Operations too, so
replace them there, not in the HCX appliance UI. If you **import** an existing
HCX Manager instead, its certificate needs a SAN: one without fails the import
with a CN/SAN mismatch
([KB 445282](https://knowledge.broadcom.com/external/article/445282/vcf-operations-hcx-9100-import-fails-wit.html)).

**SSO:** VCF SSO for HCX goes through the VCF Identity Broker; see
[`12-sso-configuration.md`](12-sso-configuration.md) Step 5.

---

## 5. Deploy HCX on the legacy side

The legacy vCenter isn't part of the VCF instance, so this side is a manual
OVA deploy ([blog part 1][blog1], [installs][installs]):

**Deploy the OVA:**

1. Download the **VCF Operations HCX** OVA (the same file and version as the
   destination) from the Broadcom Support Portal.
2. In the legacy vCenter: right-click the cluster → **Deploy OVF Template** →
   the OVA, a VM name, the cluster with **Automatically power on deployed VM**
   ticked, the datastore, and the **management** port group.
3. **Customize template:** the admin and root passwords, hostname (the FQDN
   that is in DNS), static IP, prefix length, gateway, DNS and NTP.
4. **Finish**, and give the services about five minutes after the VM starts.

**First setup, on port 9443** ([Configuring VCF Operations HCX][hcxconf]):

1. Log in to `https://<fqdn>:9443` as `admin`.
2. Behind a proxy? Set it first, with its exclusions (see below).
3. Enter the location (nearest city) and a **system name**: this is the name
   you see in the site pair. **Continue**.
4. Instance type: **vSphere** ([screen][fig-type]).
5. **vCenter:** the legacy vCenter's FQDN and an administrator account
   (`administrator@vsphere.local` or equivalent). Fill in **NSX** only if you
   will extend NSX networks from this side; it must be a Local Manager, not a
   Global Manager. Compare the thumbprint, then **Import Certificate**.
6. **SSO:** the URL of the legacy vCenter, or of its external PSC if it still
   has one.
7. **VCF SSO:** **Configure Later**; the legacy side isn't in the VCF fleet.
8. **Public Access URL,** if asked: `https://<fqdn>` of this manager.
9. **Restart,** and wait a few minutes.
10. **Role mapping:** needed to log in to HCX. `administrator@vsphere.local`
    works by default; add your own admin group if you use one.

**Check.** The dashboard on 9443 shows vCenter and SSO connected, you can log in
to `https://<fqdn>` (443), and the version equals the destination's
([§1.1](#11-both-sides-run-hcx-9x)). Evaluation Mode is normal at this point
([§6](#6-licensing-the-legacy-side-inherits)).

**Proxy, on either side:** if the HCX Manager reaches the internet through a
proxy (appliance management interface → **Administration** → **Proxy**), fill
in **Proxy Exclusions** with the local networks, hosts and domains. Without
them, *"Thumbprint exchange with HBR server on appliance … failed"* shows up,
and a proxy *"without these local exclusions generally leads to migration
failures"*. After changing it, restart the HCX Manager services
([KB 402723](https://knowledge.broadcom.com/external/article/402723)).

---

## 6. Licensing: the legacy side inherits

The legacy side needs **no local licence key**. It inherits the VCF
destination's entitlement through the service mesh. Until the site pair and
service mesh are up, the legacy manager shows **Evaluation Mode**, which is
expected
([KB 440126](https://knowledge.broadcom.com/external/article/440126/hcx-licensing-requirements-for-migrating.html)).

- The evaluation end date doesn't stop migrations: *"even after the evaluation
  period ends, the site will remain operational as long as it is site-paired
  with the VCF-enabled cloud infrastructure"*
  ([KB 418818](https://knowledge.broadcom.com/external/article/418818)).
- **HCX 9.1.2** ([VCF Operations 9.1.2.0 release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/vmware-cloud-foundation-9-1-2-0-release-notes/vcf-operations-9-1-2-0-release-notes.html),
  read 2026-11-24): evaluation mode is no longer limited, *"HCX Manager is
  fully operational during the 90-day evaluation mode"*. And a manager that
  isn't registered with a VCF 9 vCenter can get its licence from VCF
  Operations: *"users can connect HCX Manager with VCF Operations 9 to retrieve
  a VCF license. Use cases include migrations to vCenter 8 or to VMware vSphere
  Foundation. Note that HCX Manager and VCF Operations require a VCF
  license."* Known issue after an upgrade from 4.11.6 with a backup
  passphrase: delete and re-add the SFTP backup configuration, or a restore of
  a 9.1.2 backup fails.
  Field-seen 2026-11-17: a legacy HCX Manager on 9.1.1 stayed in Evaluation
  Mode while Bulk migration ran.
- **Optional:** register the legacy manager against the **destination vCenter
  as its Entitlement Server** (appliance management on 9443 → Configuration →
  Licensing → vCenter Entitlement Server), so it picks up the VCF subscription
  directly and the evaluation banner may clear (KB 418818). It gives
  *"license entitlement only"*: the destination vCenter's inventory doesn't
  show in HCX
  ([Add an Entitlement Server](https://techdocs.broadcom.com/us/en/vmware-cis/hcx/vmware-hcx/9-0/vmware-hcx-user-guide-vcf-9-0/preparing-for-hcx-installations/hcx-activation-and-licensing/add-an-entitlement-server.html),
  HCX 9.0 page, last updated 2025-02-25; no 9.1 page). This needs a flow the
  pairing alone doesn't: **legacy HCX Manager → destination vCenter, TCP 443,
  across the sites** (the optional row in [§3.4](#34-firewall-flows)).
  Neither the KB nor the page gives the URL format or the account; use the
  vCenter's `https://<fqdn>` and an SSO account in the vCenter Administrators
  group, which [KB 445017](https://knowledge.broadcom.com/external/article/445017/hcx-9x-fails-to-discover-vcf-licenses-wi.html)
  requires for license discovery on the vCenter registration (not confirmed
  for this option).
- Keep outbound HTTPS open: if the legacy side loses the destination for more
  than 10 minutes, it can drop back to evaluation status until the next poll.

Licensing problems seen on HCX 9.x:

| Symptom | KB |
| --- | --- |
| HCX doesn't detect a licence assigned through SDDC Manager | [KB 422680](https://knowledge.broadcom.com/external/article/422680) |
| *"Failed to get vCenter license expiry details"* | [KB 445017](https://knowledge.broadcom.com/external/article/445017/hcx-9x-fails-to-discover-vcf-licenses-wi.html) |
| VCF 9 licence can't be activated: the wrong appliance type was deployed; redeploy the VCF-integrated HCX | [KB 437122](https://knowledge.broadcom.com/external/article/437122) |
| Evaluation Mode on the initiator | [KB 418818](https://knowledge.broadcom.com/external/article/418818) |

The hidden *Cross Cloud Mobility* sheet in the P&P workbook still asks for an
*HCX License key*. That field comes from the older VMware Cloud on AWS design
and doesn't apply to HCX 9.x.

---

## 7. Profiles, site pair and service mesh

Both HCX Managers are up ([§4](#4-deploy-hcx-on-the-vcf-91-side),
[§5](#5-deploy-hcx-on-the-legacy-side)). Now build upwards: network profiles
and compute profiles on **both** sides, then the site pair, then the service
mesh.

| Step | Where you do it | Needs |
| --- | --- | --- |
| [7.1 Network profiles](#71-network-profiles-on-both-sides) | Legacy **and** VCF 9.1 HCX Manager | The IP plan ([§3.1](#31-names-and-addresses)) |
| [7.2 Compute profiles](#72-compute-profiles-on-both-sides) | Legacy **and** VCF 9.1 HCX Manager | The network profiles of that site |
| [7.3 Site pair](#73-site-pair-from-the-legacy-side) | Legacy HCX Manager only | TCP 443 to the VCF 9.1 HCX Manager, and its certificate trusted |
| [7.4 Service mesh](#74-service-mesh-from-the-legacy-side) | Legacy HCX Manager only | A connected site pair and a compute profile on each side |
| [7.5 Check](#75-check-before-you-extend-or-migrate) | Legacy HCX Manager | – |

**Sources and order.** The steps combine TechDocs ([network profile][npcreate],
[compute profile][cpcreate], [site pair][spcreate], [service mesh][smcreate])
with Broadcom's [blog part 2][blog2], all read 2026-12-23. This guide follows
the blog's order: profiles first, then the site pair. [TechDocs][smabout]
lists the site pair before the profiles. Either works, because only the service
mesh needs all of them. The *Screen* links open Broadcom's own screenshots from
that blog.

Log in to each HCX Manager at `https://<hcx-manager-fqdn>` (443, not 9443) as
`administrator@vsphere.local` or an equivalent account.

### 7.1 Network profiles, on both sides

A network profile is one port group or NSX network plus the IP pool the
appliances take their addresses from. Create one for every row of your address
table in [§3.1](#31-names-and-addresses), first on the legacy side, then the
same on the VCF 9.1 side with that site's values.

**Interconnect → Network Profiles → Create Network Profile**

| Field | What to enter |
| --- | --- |
| **vCenter and network** | The port group of this traffic type. Filter on Distributed Port Groups, Standard Port Groups or NSX Networks |
| **Name** | Say what it carries, for example `HCX Mgmt and Replication` |
| **IP Ranges** | The reserved pool, for example `10.12.10.60-10.12.10.65`. Separate ranges with a comma |
| **Prefix Length, Gateway** | Of that network |
| **Primary DNS, DNS Suffix** | Of the site |
| **MTU** | The same as the VMkernel ports on that network. The form shows 1500: change it for a jumbo network |
| **HCX Traffic Type** | Tick what the network carries (table below). It only pre-selects the profile in the compute profile wizard, it doesn't restrict the network |
| **The underlay is secure** | Uplink only. Leave it off unless the path between the sites is already encrypted or trusted: without it the service mesh always encrypts, and you can't turn that off later without editing this profile |

*Screen:* [the filled-in form][fig-np], [the three finished profiles][fig-np3].

Which profiles to create:

| Profile | Tick | When |
| --- | --- | --- |
| Management | **Management**; also **vSphere Replication** when the hosts have no dedicated replication VMkernel | Always |
| Uplink | **HCX Uplink** | A separate profile when the tunnels use their own network. In the minimum configuration ([§3.1](#31-names-and-addresses)) tick it on the management profile instead |
| vMotion | **vMotion** | Always for vMotion and RAV |
| Replication | **vSphere Replication** | Only with a dedicated replication VMkernel |
| Guest network | **Sentinel Guest Network** | Only for OS Assisted Migration |
| Intrasite Control | **HCX Intrasite Control** | Only in the cases named in 7.2, step 8 |

**The gateway trap:** the appliance uses only the default gateway of the
**Management** profile. If the ESX vMotion or replication VMkernels are in
another subnet than the pool, the appliance needs a static route, which you set
in the compute profile (7.2, step 7).

**Check.** Every row of the address table exists as a profile on its own site,
with the right MTU, and *IP Usage* shows 0 used.

### 7.2 Compute profiles, on both sides

The compute profile tells HCX which clusters it may migrate from or to, where
to put its appliances, and which network profile each traffic type uses.
Creating one deploys nothing: *"Creating a compute profile does not deploy the
HCX appliances."* ([Compute Profile Considerations and Concepts][cpc]). Create
one on the legacy side and one on the VCF 9.1 side.

**Decide first: one compute profile or more?** One is enough when all clusters
share the same vMotion and management networks and the same vDS. Clusters with
**different** vMotion or management networks need their own compute profile, and
each compute profile then gets its own service mesh, with its own appliances
and IP addresses.

**Interconnect → Compute Profiles → Create Compute Profile**

1. **Name**, for example `CP-legacy` and `CP-vcf91`.
2. **Services.** Tick the same set on both sides:

   | Service | What it does | Deploys | Tick it when |
   | --- | --- | --- | --- |
   | **Hybrid Interconnect** | The secured connection between the sites that management, migration and replication traffic runs through | IX | Always |
   | **Cross-cloud vMotion Migration** | Moves one VM at a time, live, with the vMotion protocol. Cold migration of powered-off VMs uses the same mechanism | Nothing extra: the *Mobility Agent* in the IX | Always |
   | **Bulk Migration** | Copies the disks of many VMs in parallel with vSphere Replication while they run, then switches over: the VM is powered off at the source and started at the target | Nothing extra | Always; for most VMs |
   | **Replication Assisted vMotion Migration** (RAV) | Copies many VMs in parallel like Bulk, then switches over live with vMotion | Nothing extra | VMs that can't restart |
   | **Network Extension** | Stretches a VM network to the target site, so VMs keep their IP address ([§8](#8-extend-networks)) | NE, at least one per vDS or transport zone, on both sides | VMs keep their IP and move in waves. Not possible when one of the sites is federated |
   | **WAN Optimization** | Deduplicates and compresses the IX traffic | Part of the IX, which gets much bigger ([§3.3](#33-sizing)) | Only on a slow link. Needs HCX 9.1.0 or later on both sides |
   | **OS Assisted Migration** (OSAM) | Moves Windows and Linux guests from **KVM or Hyper-V**, with *Sentinel* software in every guest | SGW at the source, SDR at the destination | Only for non-vSphere sources |
   | **HCX Assisted vMotion (Direct) Migration** | HCX orchestrates vSphere's own cross-vCenter vMotion. The data goes straight from ESX host to ESX host, not through the IX | The IX, for control traffic only | The source and target ESX hosts can reach each other directly for vMotion |

   Sources: [System Services][hcxsvc], [System Components][hcxcomp],
   [HCX Assisted vMotion (Direct)][havd] and the [blog][blog2], read
   2026-12-23.

   **Our advice** for a vSphere source: tick Hybrid Interconnect, Cross-cloud
   vMotion, Bulk and RAV, plus Network Extension if VMs keep their IP address.
   The blog turns on the first four together for the main migration types
   (Bulk, RAV, vMotion and Cold); they share one IX, so leaving one out saves
   nothing. A service that is missing on one side can't be turned on in the
   service mesh. *Screen:* [Select Services][fig-cpsvc].

   **HCX Assisted vMotion (Direct)** has its own conditions, among them: vSphere
   7.0 or later on both sites, the **same vDS version** on both sites, and a
   source VM that isn't on an NSX-backed segment. A legacy vDS is often older
   than the one on VCF 9.1, so check that first. HCX diagnostics aren't
   available for it, and it runs at most 50 relocations at a time per HCX
   Manager.
3. **Service Resources:** the clusters whose VMs you migrate (legacy side) or
   that receive them (VCF 9.1 side). VMs in a cluster that isn't selected
   can't be migrated: *"migrations will fail"* ([concepts][cpc]).
4. **Deployment Resources:** the cluster or resource pool and the datastore for
   the IX and NE appliances, optionally a folder. With several selected, HCX
   fills the first one before it uses the next. This can be a cluster that
   isn't in step 3, as long as it reaches the VMkernel networks of the clusters
   that are.
5. **CPU and memory reservation:** TechDocs' best practice is **100 percent**.
   Check that the cluster has that capacity free.
6. **Management, Uplink, vMotion and vSphere Replication network:** select the
   profile for each. Ticked traffic types are pre-selected; check them. For
   replication, continue without a profile when it runs over management.
7. **Static route,** only if the vMotion or replication VMkernels are in
   another subnet than the pool: under **Advanced Configurations** of that
   network ([network profile page][npcreate]).
8. **HCX Intrasite Control** (only with Network Extension, optional). Left
   empty, HCX makes its own isolated network on an NSX overlay transport zone.
   Give it a dedicated network profile when that can't work:
   - NSX is there but has **no overlay transport zone**: without a profile the
     service mesh deployment fails ([compute profile page][cpcreate]).
   - On 9.1.2, extending DVPG to DVPG with destination hosts that aren't NSX
     Transport Nodes ([§8.2](#82-what-can-be-extended-and-what-to-keep-out)).
9. **Guest network** (legacy side only, only with OS Assisted Migration).
10. **Network Containers:** the vDS or NSX transport zone with the networks you
    want to extend. It must span **all** hosts of the deployment cluster. Under
    **Advanced Configurations** set the limit for NE appliances: **Unlimited**
    unless you want to cap it. A limit lower than the count in the service mesh
    blocks the deployment.
11. **Pre-Deployment Validation:** fix the errors. **Review Connection Rules**
    lists the firewall rules this profile needs, with your own addresses, and
    **COPY ALL** exports them as JSON. Compare them with the firewall request
    from [§3.4](#34-firewall-flows).
12. **Finish.**

*Screen:* [a finished compute profile][fig-cp].

**Check.** Each side has a compute profile with the same services, the right
clusters, and a network profile behind every traffic type.

**Changing it later:** a change to a compute profile reaches the appliances
only after a **Resync** of the service mesh.

### 7.3 Site pair, from the legacy side

The site pair is the control connection between the two managers, over TCP 443.
Create it on the **source**: the legacy HCX Manager.

1. **Versions:** both managers run HCX 9.x. HCX pairs 4.x with 9.x without a
   warning, but it isn't supported ([§1.1](#11-both-sides-run-hcx-9x)).
2. **Trust the certificate.** The destination needs a CA-signed certificate
   that the legacy manager trusts, or its certificate must be trusted by hand.
   On the legacy manager: `https://<fqdn>:9443` → **Administration** →
   **Certificates** → **Trusted CA Certificates** → **Import** → **URL**, enter
   the FQDN of the VCF 9.1 HCX Manager → **Apply**
   ([import steps][certimport]).
3. In the legacy HCX Manager (443): **Infrastructure → Sites → Paired Sites →
   New Site Pair**.
4. **Site Type:** VMware. **Authentication:** vCenter, or VCF SSO.
5. Enter the **remote HCX URL** (`https://<vcf-9.1-hcx-fqdn>`) and an account
   of the **destination**, not of the legacy vCenter. It must be in the HCX role
   mapping there; `administrator@vsphere.local` is by default. VCF SSO asks for
   a client ID and secret instead.
6. **Create.**

**Check.** The pair shows **Connected**, with the versions of the remote HCX,
vCenter and NSX. *Screen:* [a connected site pair][fig-sp].

One pair from the legacy side is enough for this migration. A second pair the
other way round is only for starting migrations from the VCF 9.1 side too.

### 7.4 Service mesh, from the legacy side

The service mesh joins the two compute profiles and **deploys the appliances**
on both sites. Create it on the source: *"A service mesh is always created on
the source site."* ([service mesh page][smcreate]).

**Before you start:** the site pair is Connected, the firewall is open
([§3.4](#34-firewall-flows)), and the network profiles and the vDS or transport
zone span every host in the deployment clusters.

**Interconnect → Service Mesh → Create Service Mesh**

1. **Sites:** the legacy site; the paired site fills in by itself.
2. **Compute profiles:** the source one (`CP-legacy`) and the remote one
   (`CP-vcf91`).
3. **Services:** only what both compute profiles have, and what is licensed,
   can be selected.
4. **Uplink network profiles:** leave the override empty to use the ones from
   the compute profiles. A mesh built on 9.1 (*enhanced*) takes one uplink per
   site.
5. **Uplink path MTU:** the smallest MTU on the path between the sites. Leave
   the default only if you checked it end to end.
6. **Network Extension Appliance Scale Out,** per vDS or transport zone:
   - **Appliance count:** the default is **1**. HA needs at least **2** per
     site ([§8.5](#85-high-availability-for-the-ne-appliances)); count one more
     for every extra appliance from [§8.2](#82-what-can-be-extended-and-what-to-keep-out).
     The limit in **both** compute profiles must be at least this number.
   - **Extension mode:** one extension per vNIC, or several (enhanced
     appliances). Overlay to overlay doesn't offer the single mode.
   - **DHCP profile:** only if DHCP must cross the extension; not used for vDS
     to vDS.
7. **Traffic Engineering:**

   | Option | Advice |
   | --- | --- |
   | **Application Path Resiliency** | Off, unless the firewall allows UDP 4500–4628 → 4500 between the sites |
   | **TCP MSS Clamping** | Leave on (the default for a new 9.1 mesh) |
   | **Encryption** for Network Extension and Migration | Leave on. It's greyed out as long as the uplink profile isn't marked secure (7.1) |

   *Screen:* [Traffic Engineering][fig-smte].
8. **Topology Preview:** check the sites, clusters and networks on both sides.
9. **Name** (50 characters at most) and **Finish**. The name becomes the prefix
   of the appliance VMs in both vCenters (the blog shows `<name>-IXE-I1`), so keep it short.

Follow the deployment under **Tasks**. If it fails, look at the pool first: an
address in use, or overlapping ranges between profiles (*"LR port creation
failed"*, [§3.1](#31-names-and-addresses)).

### 7.5 Check before you extend or migrate

- [ ] **Interconnect → Service Mesh:** every service has a green mark
      ([screen][fig-sm]).
- [ ] **View Appliances:** IX and NE exist on both sides and their **tunnels
      are up**. Down: UDP 4500 from the legacy uplink addresses to the VCF 9.1
      uplink addresses.
- [ ] **More → Run Diagnostics** is clean. It runs from the source site only,
      takes a few minutes and blocks service mesh operations meanwhile. Don't
      run Transport Analytics at the same time
      ([Run Data Plane Diagnostics][diag]). A clean run doesn't prove
      everything: closed 902 to the target hosts isn't noticed
      ([§3.4](#34-firewall-flows)).
- [ ] **Transport Analytics** afterwards, per uplink: is the bandwidth between
      the sites what the wave planning assumes?
- [ ] The addresses in use match the plan (*IP Usage* per network profile) and
      there is spare left.
- [ ] A **test VM** went there and back before the first wave
      ([§10](#10-run-the-migration-waves)).

---

## 8. Extend networks

Network Extension stretches a legacy layer 2 network into NSX on the VCF 9.1
side, so a VM keeps its IP and gateway when it moves. Everything below is from
the VCF 9.1 HCX user guide, section *Extending Networks with VMware HCX*
(pages last updated 16 November 2026), unless a KB or blog is named.

### 8.1 How an extension works

*"Network extension is a layer-two bridging function that is initiated at the
source site"* ([Extending Networks][neext]). A Network Extension (NE)
appliance on each side bridges the network over the service mesh tunnel; a VM
that moves keeps its addresses: *"Retain the IP and the MAC addresses of the
VM, and honor existing network policies"* ([About Network Extension][neabout]).

The gateway does not move with the network: *"With network extension, the
default gateway for the extended network is only connected at the source
site"* (same page). Routed traffic of a migrated VM therefore goes back
through the extension to the legacy gateway, unless you turn on MON
([§8.4](#84-mobility-optimized-networking-mon)).

### 8.2 What can be extended, and what to keep out

**Source and target types**, verbatim from
[Requirements for Network Extension][nereq]: *"VCF Operations HCX supports
extending networks from VMware vSphere Distributed Switches, NSX segments under
default project, and NSX Virtual Private Cloud (VPC) subnets. HCX also supports
extending networks to vSphere DVPG as the destination."*

| | Supported | Not supported |
| --- | --- | --- |
| Legacy-side source | vDS port groups; NSX overlay or VLAN segments (NSX 3.2.3+, registered with the same vCenter as HCX, hosts are transport nodes); VPC subnets (HCX and NSX 9.0+ on the source) | vSphere Standard Switch port groups; segments in a **user-created NSX project** |
| VCF 9.1-side target | NSX segment on a Tier-1, **NSX VPC subnet**, NSX VLAN segment, or a vDS port group (DVPG to DVPG: HCX and NSX 9.1 on both sites) | NSX projects other than the default |

**HCX 9.1.2: DVPG to DVPG without NSX transport nodes on the destination.**
[VCF Operations 9.1.2.0 release notes](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/vmware-cloud-foundation-9-1-2-0-release-notes/vcf-operations-9-1-2-0-release-notes.html),
VCF Operations HCX section (read 2026-11-24): *"For DVPG to DVPG network
extensions, HCX does not require that hosts in the destination vSphere cluster
are NSX Transport Nodes. However, in order to extend networks without Transport
Nodes, you have to create a DVPG-backed Network Profile and assign it to the HCX
Intrasite Control network during the compute profile creation on the destination
site."* So on 9.1.2, plan that extra network profile in [§3.2](#32-network-profiles)
and the compute profile in [§7](#7-profiles-site-pair-and-service-mesh). The
release notes don't say whether the "NSX 9.1 on both sites" condition in the
table above changes as well; check [Requirements for Network Extension][nereq]
for your build. TechDocs only, not tested.

The **default project only** limit is easy to miss on a VCF 9 destination
designed around NSX projects. It was reported on 4.x and 9.0.x
([KB 378638](https://knowledge.broadcom.com/external/article/378638/hcx-unable-to-select-the-destination-fi.html)),
and the 9.1 requirements page still says *"default project"*. Plan the target
VPC or Tier-1 in the default project, or plan a re-IP instead.

**Never extend infrastructure networks:** *"Never use VCF Operations HCX to
extend the vSphere Management network or other VMkernel networks (for example:
vMotion, vSAN, replication) to the remote site"* ([requirements][nereq]).

**Rules that prevent an outage**
([Restrictions and Limitations for Network Extension][nerestr]):

- *"Virtual machine networks must only be extended with a single solution."*
  Not HCX next to another L2 stretch for the same network.
- *"Virtual machine networks with shared or overlapping VLAN configurations
  must not be extended to the same destination router."*
- A network that spans more than one vCenter *"must not be extended from more
  than one vCenter Server to the same destination router"*.
- *"Network extension does not detect or mitigate loops"*, nor IP or MAC
  conflicts. Check these yourself.
- *"Secondary subnets in a single layer-2 network"* are not supported.
- The upstream switch *"must be configured to accept (not filter out) RARP
  (reverse ARP) packets"* ([requirements][nereq]).

**Capacity:** one network goes through one appliance pair; *"multiple network
appliances cannot be used to increase throughput"* ([restrictions][nerestr]). With NSX at the
destination, *"Additional network extension appliances are required when
extending more than 8 networks"*, or more than 7 with enhanced service mesh
appliances, where *"a single vNIC of the appliance gets used for as many as
128 extensions"* ([requirements][nereq]). One appliance *"can only connect to one vSphere
Distributed Virtual Switch or NSX Transport Zone"* ([restrictions][nerestr]). Plan the NE
appliance count per switch in the service mesh ([§7](#7-profiles-site-pair-and-service-mesh)).

**Other limits worth knowing** ([restrictions][nerestr]): *"VMware NSX Traceflow does not
work with extended networks"*; an existing target segment with the same gateway
IP and prefix is reused, and HCX *"disconnects the NSX router interface from
the network"*, so anything that already used that gateway on the target loses
it; and with NSX Federation *"you cannot extend a new network or
enable/disable Mobility Optimized Networking (MON) for an already extended
network"*.

### 8.3 Extend a network, step by step

From [Extending Networks][neext], in the source HCX Manager:

1. **Network Extension**, then **Extend Networks**, and select the service
   mesh.
2. Filter on the network type and select one or more source networks; **Next**.
3. Per network, depending on the target:

   | Target | You enter |
   | --- | --- |
   | NSX overlay segment | **Destination First Hop Router** (the NSX Tier-1), the gateway IP and prefix (`192.168.10.1/24`), the NE appliance, and optionally **Mobility Optimized Networking** |
   | NSX VPC subnet | The VPC as first hop, gateway IP and prefix, and the access mode: **Public**, **Private** or **Private_TGW** |
   | NSX VLAN segment | The destination VLAN ID and the NE appliance that supports VLAN |
   | vSphere DVPG | The destination VLAN ID and the NE appliance that supports VLAN on DVPG |

4. Under **Settings - optional**, four checks that HCX applies by default and
   that you can lift per extension: **Allow Overlapping Source VLAN**,
   **Allow Overlapping IP Subnet** (by default HCX *"blocks attempts to extend
   the same subnet to the same Tier 1 gateway or the same VPC"*), **Allow
   Overlap with Network Profiles** (a gateway IP inside an HCX network profile
   range) and, for VLAN only, **Allow Overlapping Destination VLAN**. Leave
   them on unless you know why the overlap is safe.
5. **Validate** to check the input without extending, then **Submit**.
   Requests on the same appliance queue behind each other.

**Check.** The extension shows as extended, a test VM on the target side of the
network pings its gateway (at the source) and a VM that is still at the source.

### 8.4 Mobility Optimized Networking (MON)

[![HCX network extension without and with MON. Without MON, VM 1 on extended network A reaches VM 2 on extended network B through the extension to the source gateway and back, and Internet traffic also leaves at the source. With MON, HCX enables the gateway IP on the destination Tier-1 with a /32 mask and a static route per migrated VM, so VM 1 reaches VM 2 on the Tier-1; destinations that match an Allow policy route (by default the RFC 1918 ranges, when not in the SDDC) go through the extension to the source gateway; everything else, such as Internet egress, leaves through the Tier-0. Bulk-migrated VMs get MON automatically; vMotion and RAV-migrated VMs keep the source gateway until their Router Location is set to the cloud Tier-1. No MON to an NSX VLAN segment, a VPC subnet or a vSphere DVPG.](../web/public/diagrams/hcx-mon-routing.png)](../web/public/diagrams/hcx-mon-routing.svg)

**The problem it solves.** Without MON *"all routed traffic for migrated
workloads is directed back to the source-site gateway"*
([Understanding MON][monund]). Two migrated VMs on different extended networks
talk via the legacy router and back again: *"The network tromboning effect is
observed when virtual machines in the destination connected to different
extended segments communicate"* ([About MON][monabout]). Internet traffic also
leaves at the source, and the extension carries all of it.

**What MON changes** ([About MON][monabout]), per extension:

1. HCX activates the gateway IP on the destination Tier-1: *"It is enabled
   with a limited /32 network mask."*
2. Per migrated VM it adds *"a virtual machine specific static route"* on that
   Tier-1, so the VM is reachable locally. *"This VM static route is not
   advertised to the on-premises environment."*
3. Traffic to a network on the same Tier-1 is routed there, without the trip to
   the source.
4. For everything else the **MON policy routes** decide
   ([Policy Routes][monpol]): *"If the destination IP is matched and configured
   as allow in the MON policy configuration, the packet is forwarded to the
   premises gateway using the HCX network extension appliance."* and *"If the
   destination IP is not matched, or configured to deny in the MON policy, the
   packet is forwarded to the SDDC Tier-0 to be routed."*

**Default policy routes.** *"The default MON policy includes all RFC-1918
networks"*: private destinations that are not on the target go to the source
router, and the policy *"sends internet egress traffic to the SDDC tier-0
router"* ([Example Policy Route Configurations][monex]). Two variants on that
page:

- **Internet egress stays at the source** (for example because the source
  firewall must see it): remove the RFC 1918 entries and *"Add a single Allow
  entry for network 0.0.0.0/0"*.
- **Cloud services reached locally:** add their ranges as **Deny** entries.
  This page says *"Deny entries are sent to the Tier-1 router"*, the Policy
  Routes page says the Tier-0. They describe the same path:
  [KB 395509](https://knowledge.broadcom.com/external/article/395509/traffic-not-following-hcx-mobility-optim.html)
  puts it as *"Traffic stays in the cloud and uses the Tier-1/Tier-0
  gateway"*, for a Deny match and for no match alike. The VM's Tier-1 routes
  it, and anything not on that Tier-1 goes on to the Tier-0.

Read Allow and Deny the way KB 395509 warns: they *"have counterintuitive
meanings"*. Allow sends the traffic back to the source, Deny keeps it at the
target. The KB adds that the most specific prefix wins, not the order of the
list, and that policy routes *"only affect traffic when the VM gateway is
migrated to the cloud"*.

Policy routes are set per site pair: **Network Extension**, **Advanced** tab,
**Policy Routes**, **Add**, network and prefix, **Redirect to Peer** Allow or
Deny, **Submit** ([Configure Policy Routes][monpolconf]).

**Which VMs use it.** This is the part that surprises people
([About MON][monabout], [Configuring MON][monconf]):

| VM | Gateway after migration |
| --- | --- |
| Bulk-migrated | *"automatically MON-enabled"*: Router Location is the cloud Tier-1 |
| HCX vMotion or RAV-migrated | *"use the on-premises gateway until they are specifically configured to use the cloud gateway"* |
| On the network before MON was turned on | Same: the source gateway until you set it |

So after a vMotion or RAV wave, set the **Target Router Location** per VM:
**Network Extension**, expand the extension, select the VMs, pick the
destination router, **Submit**. To take a VM off MON, set it back to the
on-premises router. [KB 321599](https://knowledge.broadcom.com/external/article/321599)
describes the same split for a MON-enabled network.

**Requirements** ([Requirements and Limitations for MON][monlim]):

- *"VMware Tools must be installed"* in the VM.
- *"An NSX Tier-1 router connected to a Tier-0 router must exist in the
  destination site prior to enabling this feature."*
- *"The default gateway IP and the DHCP Server IP cannot be the same."*
- **Not** for an extension to an NSX VPC subnet, an NSX VLAN segment or a
  vSphere DVPG ([restrictions][nerestr]).

**Limitations** ([MON requirements][monlim]):

- *"MON does not provide traffic optimization from MON-enabled virtual
  machines to virtual machines on other extended networks without MON."* Turn
  it on for all extensions of an application, or for none.
- *"MON provides optimization in the Cloud."* *"MON does not provide
  optimization in the source."* VMs that are still at the source keep using
  the source gateway.
- A VM with several NICs on MON networks: a Router Location change *"applies
  to all the interfaces"*.
- After a Network Extension HA failover, *"policy-routed Mobility Optimized
  Networking (MON) traffic takes longer to recover than non-policy routed
  traffic"* ([HA][neha]).

**When to turn it on.** MON makes the target route traffic that the source
used to route, so a source-side firewall or router no longer sees the
traffic between migrated VMs, and Internet egress moves to the Tier-0 unless
you change the policy. Agree with the network and security team before you
enable it: which flows may leave locally (policy routes), and which rules must
exist on the target's gateway firewall or DFW first. Without that agreement,
leave MON off: the extension then works as plain L2, slower but with one
routing point.

### 8.5 High availability for the NE appliances

*"Network extension High Availability protects extended networks from a
network extension failure at either the source or remote site"*
([Understanding Network Extension High Availability][neha]):

- It *"requires four network extension appliances, with two appliances at the
  source site and two at the remote site"*, forming an HA group. Standby
  appliances take IP addresses from the network profile pool, so size the pool
  for them ([§3.2](#32-network-profiles)).
- Active/Standby, a heartbeat between the pairs, and *"without pre-emption,
  with no automatic failback"*. HCX places Active and Standby on separate
  hosts with DRS anti-affinity.
- It *"provides only appliance level resilience"*: uplink resilience comes
  from Application Path Resiliency or several uplinks. *"More than one
  appliance failure in the same HA setup at the same time disrupts the network
  extension service."*

### 8.6 Unextend at the cutover

Unextending is the network cutover: the moment the gateway of a network moves
from the legacy router to NSX. Quotes are from
[Removing a Network Extension][neremove] (last updated 16 November 2026).

**What it removes, and what it leaves.** Removing an extension *"prevents
further cross-site communications between virtual machines residing on that
network"*, which is *"typical when the source side network is vacated"*. It
takes away the bridge and nothing else: *"Unextending a network removes the L2
bridged path without removing the NSX segment or Port group, or NSX
interface."* The migrated VMs stay on the NSX segment with their IP addresses.
The question is who serves their gateway afterwards, and that depends on one
option.

[![Unextending an HCX network, three states for example network 10.10.20.0/24. 1, extended: the source gateway holds 10.10.20.1 and advertises the subnet, the NE appliances bridge the network, and the Tier-1 interface of the NSX segment is disconnected (with MON only a /32 and per-VM routes). 2, unextend with the default setting: the L2 path is gone, the Tier-1 interface stays disconnected, so the migrated VMs have no gateway until someone connects it in NSX; the source still advertises the subnet. 3, unextend with Connect cloud network to cloud edge gateway: the source gateway was shut first, the segment is connected to the Tier-1, which holds 10.10.20.1/24 and, with dynamic routing, advertises the subnet.](../web/public/diagrams/hcx-unextend.png)](../web/public/diagrams/hcx-unextend.svg)

**The three states**, as in the diagram:

| State | Gateway 10.10.20.1 | Subnet advertised by | Migrated VMs |
| --- | --- | --- | --- |
| 1. Extended | Source router only (with MON also a /32 on the Tier-1, [§8.4](#84-mobility-optimized-networking-mon)) | Source | Reach the gateway over the extension |
| 2. Unextended, default | Source router; the Tier-1 interface stays disconnected | Source | **No gateway**: cut off from other subnets until the interface is connected in NSX |
| 3. Unextended with **Connect cloud network to cloud edge gateway after unextending** | Tier-1 | Tier-1, through the Tier-0 when dynamic routing is on | Routed by NSX |

Why the default is state 2: *"By default, the cloud segment/VPC subnet is left
disconnected from the edge gateway/VPC respectively after removing the network
extension"*, to avoid a routing conflict with the on-premises network. With
the option set, HCX *"connects the segment to the Tier 1 gateway"*, and *"If
dynamic routing is activated, the network is advertised from the Tier 1
gateway."* Without it, the NSX router interface stays disconnected.

State 2 has a use: a network whose source side must keep its gateway (VMs that
stay behind, routing not ready). Then you connect the Tier-1 interface later in
NSX, in its own window. For a normal cutover, aim for state 3 and never let
both routers hold and advertise the same gateway.

**The options on the unextend dialog** (expand the network entry before you
click **Unextend**):

| Option | What it does | When |
| --- | --- | --- |
| **Connect cloud network to cloud edge gateway after unextending** | Connects the segment (or VPC subnet) to its Tier-1 (or VPC) after the L2 path is removed | The cutover, once the source gateway is shut |
| **Block reuse of subnet CIDR after subnet** (VPC; the label as TechDocs writes it) | Blocks reuse of the subnet CIDR, to avoid inconsistent routing from the destination to the source while the source VPC subnet is still in use | Source is an NSX VPC subnet that stays in use |

**Unextend or Force Unextend.** **Actions**, **Unextend Networks** is the
normal path. **Force Unextend** is for when that fails: the NE appliance is in
a bad state, the source components no longer exist, or the source site is
powered off. In the last case unextend from the target side, so the
destination router stays connected to the segments that hold migrated VMs.

**The cutover, in order.** TechDocs gives the dialog, not the sequence; this is
the order that keeps one gateway at a time:

1. **The network is empty at the source.** No VM, appliance or physical host
   uses the source port group any more; a device left behind loses its route
   to everything on the target.
2. **Services checked.** Migrated VMs that use a DHCP server at the source, or
   static DNS or NTP there, *"can lose those services after unextending a
   network"*. Move them or give them a route first.
3. **Firewall ready.** From now on NSX routes this subnet, so the gateway
   firewall and DFW on the target must hold the rules the source router or
   firewall enforced (VCFUpgradeGuide docs/31).
4. **Window agreed** with the network team. Shut the source gateway interface
   (or remove the subnet from the source routing) and wait until the route is
   gone upstream.
5. **Unextend** with **Connect cloud network to cloud edge gateway after
   unextending** set.
6. **Check:** the route to the subnet points at the VCF side upstream, a
   migrated VM pings its gateway and a host on another network, the
   application test passes.

**Rollback** before step 5 is turning the source gateway back on. After step 5
the L2 path is gone, so the source gateway no longer reaches the migrated VMs:
rolling back means disconnecting the Tier-1 interface and extending the network
again. Agree beforehand whether that is the plan or whether you fix forward.

**With MON.** The Tier-1 already holds the gateway as a /32 plus a route per
VM. The 9.1 TechDocs don't say what unextend does with those.
[KB 321599](https://knowledge.broadcom.com/external/article/321599/mobility-optimized-networking-mon-troubl.html)
only says to tick the option for a MON network: *"Make sure to check "Connect
Cloud Network" option, if the interface on the cloud T1 gateway must be
connected upon removal to allow for L3 connectivity."* The older VMware HCX
technical paper
[*Mobility Optimized Networking with HCX and VMC*](https://hybridityguru.files.wordpress.com/2021/03/mon-vmc_v1.1-rough-cut.pdf)
(26 March 2021, written for VMware Cloud on AWS, where the option was called
**Enable Cloud Gateway**) describes it:

| Unextend of a MON network | Per-VM static routes | Gateway on the Tier-1 |
| --- | --- | --- |
| Option checked | *"The virtual machine static routes are removed."* | Enabled: *"The segment behaves like an SDDC native routed network."* |
| Option unchecked | Removed | *"The Compute Gateway assignments remain, in a disabled state."* The segment is disconnected |

The same paper on **turning MON off** on an extension that stays: the Tier-1
interface *"is set to disconnected, and it is changed from the /32 assignment
to the original subnet"*, the VM routes are removed, and routed traffic goes
back to the source gateway. That's the 2021 VMC behaviour; it fits the 9.1
text, but check once in the proof of concept that the Tier-1 shows the full
prefix (`/24` in the example) after the unextend.

---

## 9. Choose a migration type per workload

| Type | Downtime | Use for | Watch out for |
| --- | --- | --- | --- |
| **Bulk** | Reboot at switchover | Most VMs: many in parallel, scheduled switchover window | Replication runs ahead; the VM restarts on the VCF side |
| **HCX vMotion** | None | Single VMs that can't go down | One at a time; needs VM hardware version 9 or later |
| **Replication Assisted vMotion (RAV)** | None | Many VMs without downtime | Replication plus a vMotion switchover; vVols destinations aren't supported |
| **Cold** | VM is off | Powered-off VMs and templates | Nothing runs during the move |
| **OS Assisted (OSAM)** | Reboot | Non-vSphere sources | Needs SGW (source) and SDR (destination) and the Guest Network profile; for single-site use the OSAM service must be at the destination |

The vMotion hardware version rule is quoted from [installs][installs]; the
others are summarised from the user guide, so check the per-type restrictions in
*About Administering VMware Cloud Foundation Operations HCX* for your build.

Check every VM against the destination hosts before it's in a wave
([System Requirements][sysreq]):

- The destination hosts must support the VM's **hardware version** and **VMware
  Tools** version.
- Check the **EVC / CPU** baseline for the vMotion-based types.
- **RDMs**, independent disks, snapshots and attached ISOs block or slow some
  migration types. Clean them up before the wave.

---

## 10. Run the migration waves

1. **Proof of concept first.** TechDocs suggests success criteria like: extend
   two test networks, live-migrate a VM, test L2 connectivity over the
   extension, reverse-migrate a VM, bulk-migrate a VM ([installs][installs]).
2. **Group VMs into waves** by application, network and downtime tolerance.
   Move an application's VMs together so its traffic doesn't cross the
   extension longer than needed.
3. **Schedule switchover windows** for Bulk and RAV; replication can start days
   earlier.
4. **Watch** the migration dashboard and the service mesh health during each
   wave.
5. **Rollback:** a VM can be migrated back the same way (reverse migration).
   Keep the legacy capacity until the wave is signed off.

---

## 11. Decommission HCX

When everything has moved:

1. **Unextend** every extended network (the cutover in [§8.6](#86-unextend-at-the-cutover)).
2. **Delete the service mesh**, which removes the IX and NE appliances
   on both sides.
3. **Remove the site pair.**
4. **Retire the legacy HCX Manager** and the legacy environment.
5. Decide whether to keep the VCF 9.1-side HCX Manager for later migrations, or
   remove it from **Manage Components** in VCF Operations. Close the HCX
   firewall rules either way.

---

## 12. Known issues and field notes

| Issue | Source |
| --- | --- |
| HCX 4.x crashes vCenter 9.1's `vmware-envoy-hgw`: upgrade HCX first | [KB 450437](https://knowledge.broadcom.com/external/article/450437/vmware-hcx-compatibility-and-upgrade-req.html) |
| A 4.x/9.x site pair is created without warning but isn't supported | [KB 427904](https://knowledge.broadcom.com/external/article/427904) |
| *Migrate Service Mesh* fails from 9.0.x to 9.1.0; re-sync the mesh | [KB 449280](https://knowledge.broadcom.com/external/article/449280/hcx-migrate-service-mesh-fails-when-sour.html) |
| Import into VCF Operations fails on a certificate without a SAN | [KB 445282](https://knowledge.broadcom.com/external/article/445282/vcf-operations-hcx-9100-import-fails-wit.html) |
| Tier-1s in user-created NSX projects aren't selectable for NE | [KB 378638](https://knowledge.broadcom.com/external/article/378638/hcx-unable-to-select-the-destination-fi.html) |
| *"Storage not accessible error observed"* during initial sync, diagnostics clean: 902 closed from the IX to the target hosts | [KB 432334](https://knowledge.broadcom.com/external/article/432334), [§3.4](#34-firewall-flows) |
| *"Thumbprint exchange with HBR server … failed"*: proxy without local exclusions | [KB 402723](https://knowledge.broadcom.com/external/article/402723), [§5](#5-deploy-hcx-on-the-legacy-side) |
| Service mesh stays on *"Configuring mobility agent host"* or *"Persisting the mobility agent config to appliance"* without an error, while the Mobility Agent host is Connected in vCenter. In `/common/logs/admin/app.log` on the HCX Manager: `Error connecting to HBR server <IX>:8123 ... SocketTimeoutException on method [addEsxIdentity]`. Test TCP 8123 from the HCX Manager to its own IX, **on both sites**. If it times out, restart the `hbrsrv` service on that IX and test again. The mesh finished once 8123 answered on both sites; deleting and rebuilding the mesh had not helped. Why `hbrsrv` stopped answering is not known | Field-verified on 9.1.2.0 with several hundred ESX hosts, 2026-12-24 |
| Licensing symptoms on 9.x | [§6](#6-licensing-the-legacy-side-inherits) |

HCX is FIPS 140-3 certified as of 9.1 ([What's new: VCF Operations 9.1][whatsnew]).

### The workbook

The 9.1 P&P workbook (v1.9.1.001) has a **hidden** *Cross Cloud Mobility*
sheet: HCX service account and role, VM folder and resource pool, an inbound
firewall rule, the HCX Connector name / IP / passwords, the remote HCX URL, and
the management and vMotion IP ranges. It was written for the older *Cross
Cloud Mobility for VMware Cloud Foundation* (VMware Cloud on AWS) design: its
example remote URL is a VMware Cloud on AWS SDDC, and it asks for a licence key
HCX 9.x doesn't use. It's a useful checklist of what to collect, which
[`02-intake.md`](02-intake.md) `H15` covers, but don't transfer answers into it.
The 9.1.1 workbook no longer has the sheet.

---

## References

- [VCF Operations HCX Installations][installs] (TechDocs, VCF 9.1)
- [Software Version Requirements][swreq] (TechDocs, VCF 9.1)
- [System Requirements][sysreq] (TechDocs, VCF 9.1)
- [Requirements for Network Extension][nereq] (TechDocs, VCF 9.1)
- [Network Profile Considerations and Concepts][npc] (TechDocs, VCF 9.1; read
  2026-12-07, last updated 2026-12-03)
- [KB 446376](https://knowledge.broadcom.com/external/article/446376/error-lr-port-creation-failed-during-ser.html)
  (overlapping network profile ranges, HCX 9.1)
- [What's new: VCF Operations 9.1][whatsnew] (VCF 9.1.0 release notes)
- Broadcom blog series, *The Complete Guide to Workload Mobility with VMware
  Cloud Foundation Operations HCX 9.1*: [part 1, deployment][blog1];
  [part 2, profiles, site pair and service mesh][blog2];
  [part 3, network extension and migration][blog3]
- [Broadcom Interoperability Matrix][interop], [Ports and Protocols][ports],
  [Product Lifecycle][lifecycle]

[installs]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/getting-started-with-vmware-hcx-vcf-9-0/introduction-to-hcx-site-manager-deployments/hcx-connector-and-hcx-cloud-sites.html
[swreq]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/preparing-for-hcx-installations/software-version-requirements.html
[sysreq]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/preparing-for-hcx-installations/system-requirements-for-hcx.html
[nereq]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/about-vmware-hcx-network-extension/requirements-for-network-extension.html
[npc]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/getting-started-with-vmware-hcx-vcf-9-0/hcx-deployment-considerations/network-profile-considerations-and-concepts.html
[neabout]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/about-vmware-hcx-network-extension.html
[nerestr]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/about-vmware-hcx-network-extension/restrictions-and-limitations-for-network-extension.html
[neext]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/extending-networks-using-vmware-hcx.html
[neha]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/understand-network-extension-high-availability.html
[neremove]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/removing-a-network-extension.html
[monund]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking.html
[monabout]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/about-hcx-mobility-optimized-networking.html
[monpol]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/mobility-optimized-networking-policy-routes.html
[monex]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/mobility-optimized-networking-policy-routes/example-policy-route-configurations.html
[monlim]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/limitations-for-mobility-optimized-networking.html
[monconf]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/configuring-hcx-mobility-optimized-networking.html
[monpolconf]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/extending-networks-with-vmware-hcx/hcx-network-extension-with-mobility-optimized-networking/configuring-policy-routes-for-mobility-optimized-networking.html
[npcreate]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/configuring-and-managing-the-hcx-interconnect/about-the-hcx-service-mesh/configuring-the-hcx-service-mesh/create-a-network-profile.html
[cpcreate]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/configuring-and-managing-the-hcx-interconnect/about-the-hcx-service-mesh/configuring-the-hcx-service-mesh/create-a-compute-profile.html
[smcreate]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/configuring-and-managing-the-hcx-interconnect/about-the-hcx-service-mesh/configuring-the-hcx-service-mesh/create-a-service-mesh-for-vsphere-based-site-pairs.html
[diag]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/configuring-and-managing-the-hcx-interconnect/about-the-hcx-service-mesh/configuring-the-hcx-service-mesh/understanding-data-plane-diagnostics/run-data-plane-diagnostics.html
[smabout]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/configuring-and-managing-the-hcx-interconnect/about-the-hcx-service-mesh.html
[spcreate]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/creating-and-managing-site-pairs/add-a-site-pair.html
[certimport]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/managing-ca-and-self-signed-certificates/importing-trusted-certificates-from-a-remote-site.html
[hcxsvc]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/vmware-hcx-services.html
[hcxcomp]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/vmware-hcx-components.html
[havd]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/migrating-virtual-machines-with-vmware-hcx/understanding-hcx-assisted-vmotion-direct.html
[hcxconf]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/vmware-hcx-user-guide-vcf-9-0/installing-the-hcx-manager-appliance/activate-and-configure-hcx-cloud-manager.html
[cpc]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/workload-mobility/getting-started-with-vmware-hcx-vcf-9-0/hcx-deployment-considerations/compute-profile-considerations-and-concepts.html
[fig-type]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/06/legacy-instance-type.png
[fig-np]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-network-profile-mgmt.png
[fig-np3]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-all-network-profiles.png
[fig-cpsvc]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-compute-profile-services.png
[fig-cp]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-compute-profile-summary.png
[fig-sp]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-site-pair-established.png
[fig-smte]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-service-mesh-traffic-engineering.png
[fig-sm]: https://blogs.vmware.com/cloud-foundation/wp-content/uploads/sites/75/2026/07/hcx-service-mesh-status-green.png
[whatsnew]: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/release-notes/vmware-cloud-foundation-9-1-0-0-release-notes/what-s-new/whats-new-vcf-ops.html
[blog1]: https://blogs.vmware.com/cloud-foundation/2026/06/26/vcf-9-operations-hcx-deployment-part-1/
[blog2]: https://blogs.vmware.com/cloud-foundation/2026/07/13/vcf-9-operations-hcx-service-mesh-part-2/
[blog3]: https://blogs.vmware.com/cloud-foundation/2026/09/25/vcf-9-operations-hcx-network-extension-migration-part-3/
[interop]: https://interopmatrix.broadcom.com/
[ports]: https://ports.broadcom.com/
[lifecycle]: https://support.broadcom.com/group/ecx/productlifecycle
