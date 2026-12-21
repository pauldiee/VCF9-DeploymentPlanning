# iSCSI-Boot Hosts — Build Guide

Some hosts have no local boot disk: blades and diskless servers often boot ESX
from a LUN on an iSCSI array. That still works on ESX 9.1, but it changes how
such a host can enter VCF: through **bring-up** (the VCF Installer builds a new
management domain), through **commissioning** (a host goes into a workload
domain or a new cluster), or through **converge / import** (an existing vSphere
environment is taken over as is).

This page covers which iSCSI boot methods exist, which of those three routes
each method fits, how to prepare the host, and what to check before you hand it
over. It is about the **boot device**. iSCSI as the storage for a cluster's
datastores is a separate question:
[`40-host-commissioning.md` §1.3](40-host-commissioning.md#13-pick-the-storage-type-per-host)
covers that (iSCSI as principal storage is converge/import only).

> **Evidence level:** TechDocs 9.1 (*Booting from iSCSI SAN with ESX*,
> *General Recommendations for Boot from iSCSI SAN*, *Install ESX on a Software
> iSCSI Disk*, *Preparing ESX Hosts for VCF or vSphere Foundation*, *Commission
> ESX Hosts*, *Supported and Not Supported Configurations to Converge to VCF*;
> all last updated 2026-12-03), read verbatim on 2026-12-07. KB 380716 and
> KB 314320 were read verbatim earlier (see §5); KB 324895, 415469, 439437 and
> 439878 on 2026-12-07 (see §6). The converge steps in §3.4 add the converge
> rules (*Converging Your Existing vSphere Infrastructure*, *Supported and Not
> Supported Configurations to Converge to VCF*), KB 429205 and William Lam's
> converge/import post, as recorded in the VCF Upgrade Guide's *Converge and
> Import* page; §3.4 puts them in order for iBFT. The workload domain vCenter
> placement before step 1, the reboot note in step 6 and the follow-up in
> step 7 come from the 9.1 *Import an Existing vCenter to Create a Workload
> Domain*, *Use Existing vSphere Infrastructure to Create a New VCF Fleet or a
> New VCF Instance*, *vCenter Model* and *Workload Domain Model* pages (last
> updated 2026-12-17) and KB 388859, all read verbatim on 2026-12-21.
> **Broadcom has no page that describes VCF bring-up, commissioning or converge
> for iSCSI-boot hosts.** The route table in §2 is this repo's reading of the
> host criteria on those pages, not a stated Broadcom rule. Nothing on this
> page is **lab- or field-verified** yet, except one point: a converge on
> 9.1.x creates no NSX TEPs (field-verified 2026-12-21, §3.4 step 6).

---

## In short: what to do and what not to do

**Step 1: find out how the host boots.** Run
`esxcli storage core adapter list` and `esxcli iscsi ibftboot get` (§4). There
are three answers, and everything else depends on which one you get:

| The host boots via | What it means |
| ------------------ | ------------- |
| **An independent hardware iSCSI HBA** | Treat it like a host with a local boot disk. Every route into VCF is open. |
| **Software iSCSI with iBFT** (the NIC's firmware logs in, ESX takes over with a VMkernel adapter) | Only **converge / import** of an existing cluster fits. No bring-up, no commissioning. |
| **Dependent hardware iSCSI** (a NIC with iSCSI offload) | Not a supported boot method (KB 324895). Don't build on it. |

**Step 2: pick your situation.**

| Situation | Do | Don't |
| --------- | -- | ----- |
| **New build** (bring-up of a new management domain) | Boot from an independent hardware iSCSI HBA, a local boot device, or FC. | Don't build on software iSCSI with iBFT. The Installer only allows one NIC on one standard switch, and the iBFT boot path needs a second one (§2, KB 415469 / 439878). |
| **Adding hosts to an existing VCF domain** (commissioning) | Same as a new build: HBA, local or FC boot. | Don't commission an iBFT host. Don't remove or move its iBFT NIC or VMkernel adapter just to pass validation: Broadcom documents no supported way, and a mistake only shows on the next reboot (§3.3). |
| **An existing vSphere cluster on iBFT boot moves to VCF** | Use **converge** (management domain) or **import** (workload domain), in the order of §3.4. First move the boot VMkernel adapter to its own distributed port group with a static IP, the iBFT NICs as its only active uplinks (§3.3). Reboot **one host at a time** and check it comes back (§4). Try it in a lab first: this layout is not tested here (§6). | Don't start the converge before every host has survived a reboot with the new layout. Don't use DHCP on the boot VMkernel adapter. Don't let other traffic or NSX use the iBFT NICs. |
| **Adding a host to such a converged or imported cluster later** | Build the host with the same layout and add it in the vSphere Client (§2). | Don't use the commissioning workflow for it. |
| **The server only offers dependent hardware iSCSI** | Boot locally or choose another method; ask the hardware vendor. | Don't design the boot on it. |

**For every host that boots from a SAN LUN:**

- **Do** give each host its own boot LUN, visible only to that host, and use
  static IP addresses (§1, §3.1).
- **Do** give the boot LUN two paths. ESX 9 stops the host with a purple
  screen when its boot device stays unreachable for 160 seconds (§5,
  KB 380716).
- **Do** send coredumps to a network Dump Collector (§5).
- **Don't** put VMFS datastores on the boot LUN (§1).
- **Don't** plan a diagnostic partition on the SAN LUN for an iBFT host (§5).

The sections below give the sources and the details behind each line.

---

## The sequence, end to end

```
which boot method?  →  which route?           →  prepare the host  →  check before handover
(§1)                   (bring-up / commission     (§3)                (§4: config + a reboot)
                        / converge, §2)
```

1. [The iSCSI boot methods ESX 9.1 supports](#1-the-iscsi-boot-methods-esx-91-supports)
2. [Which route into VCF fits which method](#2-which-route-into-vcf-fits-which-method)
3. [Prepare the host](#3-prepare-the-host)
4. [Check before you hand the host over](#4-check-before-you-hand-the-host-over)
5. [Running on a SAN boot device: ESX 9 behaviour](#5-running-on-a-san-boot-device-esx-9-behaviour)
6. [Open points](#6-open-points)

---

## 1. The iSCSI boot methods ESX 9.1 supports

[Booting from iSCSI SAN with ESX](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-storage/using-esxi-with-iscsi-san/booting-from-iscsi-san-with-esxi.html)
(vSphere 9.1) lists **two** methods:

| Method | TechDocs 9.1 |
| ------ | ------------ |
| **Independent hardware iSCSI** | *"Configure the iSCSI HBA to boot from the SAN."* |
| **Software iSCSI with iBFT** | *"Use the software iSCSI adapter and a network adapter that supports the iSCSI Boot Firmware Table (iBFT) format."* |

What the difference means for VCF:

- **Independent hardware iSCSI HBA.** The HBA logs in to the target in its own
  firmware and ESX sees the boot LUN as a disk behind a storage adapter. The
  boot path doesn't use an ESX network adapter (vmnic) or a VMkernel adapter,
  so VCF's network changes don't touch it.
- **Software iSCSI with iBFT.** The NIC's option ROM logs in at power-on and
  passes the target details to ESX in the iBFT. ESX then keeps the session
  running with the **software iSCSI adapter** over its own network stack: a
  vmnic, a VMkernel adapter and a switch. That network path is what bring-up,
  commissioning and converge all want to rearrange.
- **Dependent hardware iSCSI** (a converged NIC with iSCSI offload, bound to a
  VMkernel adapter) is **not** in that list. Don't plan a boot design on it;
  check with the hardware vendor if the server only offers that.

Two general rules from
[General Recommendations for Boot from iSCSI SAN](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-storage/using-esxi-with-iscsi-san/booting-from-iscsi-san-with-esxi/general-boot-from-iscsi-san-recommendations.html)
apply to both methods:

- *"The boot LUN must be visible only to the host that uses the LUN. No other
  host on the SAN is permitted to see that boot LUN."*
- *"Use static IP addresses to reduce the chances of DHCP conflicts."* and
  *"Use different LUNs for VMFS datastores and boot partitions."*

---

## 2. Which route into VCF fits which method

The three routes check the host's networking differently. The relevant
criteria, quoted from TechDocs 9.1:

| Route | What the host must look like |
| ----- | ---------------------------- |
| **Commissioning** ([Commission ESX Hosts](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/commission-hosts.html)) | *"For hosts with multiple physical NICs, only one can be connected to a standard switch, and the NIC must support all management traffic."* *"Management IP address is configured on a VMkernel interface connected to the Management Network on the standard switch."* |
| **Bring-up** (VCF Installer) | The hosts are prepared per [Preparing ESX Hosts for VCF or vSphere Foundation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/preparing-esx-hosts-for-vmware-cloud-foundation-or-vmware-vsphere-foundation.html), the same preparation the commissioning page points to: one management NIC on the standard switch, the other NICs free for the Installer's distributed switches (see [`29-single-pnic-build.md` §3](29-single-pnic-build.md#3-prepare-the-hosts-and-the-fabric)). The page also says *"VMware Cloud Foundation does not support stateless ESX hosts."*; an iSCSI-booted host is stateful (it is installed on its boot LUN), so that line doesn't rule it out |
| **Converge / import** ([Supported and Not Supported Configurations to Converge to VCF](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/supported-and-not-supported-configurations.html)) | Supported: *"ESX hosts with a combination of standard switches and VDS when the VMkernel interfaces are on the VDS"*, *"Statically assigned VMkernel IP addresses"*, and *"Management VMkernel ports must reside on a vSphere Distributed Switch."* Not supported: *"Dynamically allocated VMkernel IP addresses"* |

Read against those criteria:

| Boot method | Bring-up | Commissioning | Converge / import |
| ----------- | -------- | ------------- | ----------------- |
| **Independent hardware iSCSI HBA** | **Fits.** No vmnic, VMkernel adapter or switch for the boot path, so the host can look exactly like a local-boot host. | **Fits**, same reason. | **Fits.** |
| **Software iSCSI with iBFT** | **Doesn't fit the documented criteria.** The boot path needs its own VMkernel adapter on a switch with the iBFT NIC as uplink, next to the management NIC. That is a second NIC on a standard switch (or a second standard switch), where the criteria allow one. Broadcom documents no exception and no workaround; the validation errors for both cases are in §6 (KB 415469, KB 439878). | **Doesn't fit**, for the same reason: *"only one can be connected to a standard switch"*. | **The only route the documented criteria leave open**, and only if the iSCSI boot VMkernel adapter runs on the vDS with a static IP. A standard switch may stay, but only without VMkernel interfaces on it. Whether an iBFT boot VMkernel adapter on a vDS survives a reboot on ESX 9.1 is **not documented and not tested here** (§6). |

What that means in practice:

- **New hardware, or a choice still open:** use an **independent hardware iSCSI
  HBA**, a local boot device, or FC boot. Software iSCSI with iBFT is the one
  method that doesn't match any greenfield route.
- **Existing vSphere cluster on iBFT boot that moves to VCF:** plan it as a
  **converge** (management domain) or **import** (workload domain), move the
  iSCSI boot VMkernel adapter to the vDS first, and prove it with a reboot of
  every host before the converge (§4). The converge entry rules (vDS, vLCM
  images, fully automated DRS, no ELM, all clusters taken) are in the
  [converge page above](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/supported-and-not-supported-configurations.html).
- **Expanding a converged or imported cluster later:** commissioning isn't the
  route for these hosts either. The converge page: *"Some functionalities are
  not available for converged clusters: Adding hosts to converged clusters
  without the use of the vSphere Client."* Build the new host to match and add
  it in the vSphere Client.

---

## 3. Prepare the host

### 3.1 Both methods

1. **Array side:** one boot LUN per host, presented only to that host's
   initiator (IQN); separate LUNs for VMFS datastores.
2. **Static addresses** for the initiator in the HBA or NIC firmware.
3. **Firmware and drivers** of the HBA or NIC on the
   [Broadcom Compatibility Guide](https://compatibilityguide.broadcom.com/) for
   the ESX build of the target VCF release, as for any host
   ([`40-host-commissioning.md` §1.2](40-host-commissioning.md#12-prepare-each-host)).
4. **Multipathing:** two paths to the boot LUN (two HBA ports or two iBFT
   NICs, two array controllers). This matters more on ESX 9 than before: see §5.
5. **Coredump** goes to the network, not to the boot LUN (§5).
6. Then the usual host preparation: DNS, hostname = FQDN, NTP, regenerated
   certificate ([`40-host-commissioning.md` §1.2](40-host-commissioning.md#12-prepare-each-host)).

### 3.2 Software iSCSI with iBFT: installing ESX

From [Install ESX on a Software iSCSI Disk](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/esx-installation-and-setup/installing-esxi/installing-esxi-interactively/install-esxi-on-a-software-iscsi-disk.html)
(vSphere 9.1):

1. *"Verify that the target IQN is configured in the iBFT BIOS target parameter
   setting."*
2. *"Deactivate the iBFT adapter option to boot to the iSCSI target. This action
   is necessary to make sure that the ESX installer boots, rather than the iSCSI
   target."*
3. Boot the installer; on *Select a Disk*, *"select the iSCSI target you
   specified in the iBFT BIOS target parameter setting."* If it isn't listed:
   *"make sure that the TCP/IP and initiator iSCSI IQN settings are correct.
   Check the network Access Control List (ACL) and confirm that the adapter has
   adequate permissions to access the target."*
4. After the installation, *"reenable the option to boot to the iSCSI target,
   so the system will boot from the LUN you installed ESX on."*

### 3.3 Software iSCSI with iBFT: the network before a converge

Write down, per host, which vmnic(s) carry the iBFT entry and which VMkernel
adapter the boot session uses. Then move that VMkernel adapter, with its
vmnic(s), to the vDS:

- a **dedicated distributed port group** for the iSCSI boot network, with the
  iBFT vmnic(s) as the **only active uplinks** of that port group (explicit
  failover order, no load balancing across other uplinks);
- a **static IP** on the VMkernel adapter (the converge page rejects
  *"Dynamically allocated VMkernel IP addresses"*);
- no other traffic on those vmnics, and leave them out of any uplink set that
  VCF later claims for NSX.

After the move, **reboot one host** and check it comes back from its boot LUN
before you do the next one (§4). A running host keeps its iSCSI session in
memory, so a wrong network change only shows on the next boot.

### 3.4 Software iSCSI with iBFT: the converge, step by step

The order for an existing vSphere cluster on iBFT boot that becomes a VCF
management domain (converge) or workload domain (import). Steps 1, 2, 5 and 7
apply to every converge; steps 3, 4 and 6 are where iBFT boot changes things.
The general converge and import background (versions per target build, the
import wizard) is in the
[VCF Upgrade Guide, *Converge and Import*](https://docs.hollebollevsan.nl/docs/22-converge-and-import-existing-infrastructure/).

**Import only, before step 1: where the workload domain vCenter goes.** If
you build the vCenter for the iBFT cluster yourself before the import, decide
where its VM runs. The import page supports both a cluster that the vCenter
manages itself and *"the default cluster in the management domain"*
([Import an Existing vCenter to Create a Workload Domain](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/import-an-existing-vcenter-to-create-a-workload-domain.html)).
The 9.1 design library makes the second one a requirement
([vCenter Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/vsphere-detailed-design/vcenter-design.html)):

| ID | What it says |
| -- | ------------ |
| `VCF-VCS-REQD-NET-001` | *"Place all workload domain vCenter appliances on the VM management network in the management domain."* |
| `VCF-VCS-REQD-SSO-001` | Every vCenter in the VCF Instance gets its own vCenter Single Sign-On domain; sharing one is not supported. So: a new SSO domain name, no Enhanced Linked Mode with the management vCenter. |
| `VCF-VCS-RCMD-CFG-003` / `-004` | Protect the vCenter with vSphere HA only (vCenter HA and vSphere FT are not supported in VCF), restart priority high. |

The [Workload Domain Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/workload-domain-deployment-models/workload-domain-deployment-model.html)
says the same about SSO (*Dedicated*). Size the management domain's default
cluster, and its HA capacity, for every workload domain vCenter it will hold.
The import page lists *"vCenter instance connected to a custom distributed
port group"* as not supported without defining "custom"; put the VM on the
management domain's existing VM management port group.

1. **Bring vCenter and ESX to the target release first.** The VCF Installer
   doesn't upgrade them for you, and the oldest component sets the version
   you end up with: *"the component with the earliest version defines the
   effective VCF version for the entire instance."*
   ([Converging Your Existing vSphere Infrastructure](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-.html)).
   And afterwards: *"After the convergence, you can only upgrade your VCF
   environment to a version that is released after the release date of the
   earliest version of the existing VCF components, that you selected for
   convergence."*
   ([Supported and Not Supported Configurations to Converge to VCF](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/supported-and-not-supported-configurations.html)).
   Use the ESX build of the target VCF release, with the iBFT NIC's firmware
   and driver on the Broadcom Compatibility Guide for that build (§3.1).
2. **Meet the converge entry rules** from the same page: vDS (no Cisco
   virtual switches), vLCM images rather than baselines, fully automated
   DRS, no vCenter HA, no dynamically allocated VMkernel IPs, no Enhanced
   Linked Mode, and every cluster in the vCenter is taken (no subset).
   Moving to a vDS and to vLCM images can both touch the hosts' networking
   and boot images, so finish them **before** step 3 and its reboots.
3. **Move the iSCSI boot VMkernel adapter to the vDS** as in §3.3: its own
   distributed port group, the iBFT vmnic(s) as the only active uplinks,
   static IP, no other traffic on those vmnics.
4. **Reboot every host, one at a time**, and run the §4 checks after each.
   This is the gate: the converge does not start until every host has come
   back from its boot LUN with the final layout. Whether an iBFT boot
   VMkernel adapter on a vDS survives a reboot on ESX 9.1 is not documented
   (§6), so prove it on one host (or in a lab) before you change the rest.
5. **Decide the NSX version before the converge.** Without an existing NSX
   registration, VCF deploys *"the latest NSX version that is compatible with
   the source vCenter Server version"*
   ([William Lam, VCF 9.1 converge and import without NSX](https://williamlam.com/2026/08/vcf-9-1-understanding-vcf-converge-import-scenarios-for-vcenter-server-without-nsx.html)),
   which can be too old for the next VCF upgrade. Deploy NSX yourself first
   and register the vCenter, or set the version per
   [KB 429205](https://knowledge.broadcom.com/external/article/429205).
6. **Run the converge** (VCF Installer for a management domain; VCF
   Operations *Import a vCenter* for a workload domain). Keep the iBFT
   vmnics out of the uplinks that NSX uses for the host's overlay traffic.
   Which vDS uplinks the converge workflow hands to NSX is **not documented**
   on the pages read for this page (§6): check the converge's NSX step and
   the uplink profile before you confirm, and after the converge run the §4
   checks once more and reboot one host again. On 9.1 the converge and import
   create **no TEP VMkernel adapters** (VLAN or VLAN-backed VPC by design;
   field-verified after a converge on 9.1.x, 2026-12-21). If you add overlay
   later, you pick the TEP uplinks yourself: keep the iBFT vmnics out, as in
   [`45-overlay-after-converge-and-import.md`](45-overlay-after-converge-and-import.md).
   The import page also warns: *"Installing the VIBs might require a reboot
   of the ESX hosts."* For an iBFT host every reboot tests the boot path
   again, so when vCenter's compliance check asks for one, do it in a
   maintenance window, one host at a time, with the §4 checks after each.
7. **After the converge or import.** The converge deployment page
   ([Use Existing vSphere Infrastructure to Create a New VCF Fleet or a New VCF Instance](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/use-existing-vsphere-infrastructure-to-create-a-new-vcf-fleet-or-a-new-vcf-instance-using-the-deployment-wizard.html)),
   the converge rules page and the import page list these follow-ups:
   - **ESX root credentials.** Both the converge and the import page list
     *"Password Management of imported ESX hosts via the Password Management
     Console of VCF Operations"* as not available, and point to
     [KB 388859](https://knowledge.broadcom.com/external/article/388859): *"The
     VCF Import Tool does not capture the ESXi root credentials during import
     or convert operations."* The KB (VCF 5.x, 9.0.x and 9.1.x) has you take a
     snapshot of the SDDC Manager VM, log in over SSH as `vcf`, `su` to root,
     copy its attached `addEsxiRoot.py` to `/home/vcf/` and run
     `python addEsxiRoot.py`. If the root passwords are lost, the KB resets them
     with a Host Profile first. This guide advises against that route: Host
     Profiles are deprecated in VCF 9, where vSphere Configuration Profiles
     replace them. Which reset Broadcom supports on 9.1 instead is open (§6);
     make sure the root passwords are known before you start the converge.
   - **Passwords of the converge itself** (converge only): click *Review
     Passwords* in the VCF Installer and store them. The JSON specification you
     can download *"does not include passwords"*.
   - **Licence** the environment (register VCF Operations and the License
     Server with the VCF Business Services Console).
   - **File-based backup** for SDDC Manager and the other management
     components.
   - **Leave the management VMs where they are.** Moving the VCF management
     services or VCF Automation VMs to another resource pool or folder makes
     later patching, deployment and scale-out fail.
   - **NSX Edge cluster sync** (converge with an NSX older than 9.0): it can't
     be activated during the converge. After upgrading NSX to 9.1 or later, use
     *Enable Edge cluster sync and import NSX Edge node VMs* in VCF Operations.
     The import page says the Edge node passwords are reset when they are taken
     in; retrieve the new ones from SDDC Manager.
   - **NSX on DVPGs** (import on 9.1.0.x only): the import turns on NSX, and
     with it the Distributed Firewall with allow-all default rules, on every
     DVPG of the imported cluster. From 9.1.1 it no longer does. Turn it off
     afterwards if you don't want it.
   - **New hosts:** don't commission them into this cluster. Build them with
     the same boot layout and add them in the vSphere Client (§2; *"Adding
     hosts to converged clusters without the use of the vSphere Client"* is
     listed as not available). For a cluster that also uses software iSCSI for
     its datastores,
     [`25-cluster-expansion.md` §5.6](25-cluster-expansion.md#56-walk-through-adding-a-software-iscsi-host-start-to-finish)
     is the step-by-step for that.

---

## 4. Check before you hand the host over

Run on each host (ESX Shell or SSH). The commands are standard `esxcli`
namespaces; their output was **not checked on a 9.1 host for this page**.

| Check | Command | Expect |
| ----- | ------- | ------ |
| Which adapter holds the boot LUN | `esxcli storage core adapter list` | The independent HBA, or the software iSCSI adapter (`iscsi_vmk`) for iBFT |
| iBFT values the firmware passed | `esxcli iscsi ibftboot get` | Initiator IQN, target, the NIC's MAC and IP (iBFT only) |
| Which VMkernel adapter carries the session | `esxcli iscsi networkportal list` | The iSCSI boot VMkernel adapter on the intended vmnic (iBFT only) |
| Where that VMkernel adapter lives | `esxcli network ip interface list` | On the vDS port group from §3.3 (converge), static IP |
| Paths to the boot LUN | `esxcli storage core path list -d <naa-of-boot-lun>` | Two or more paths, all `active` |
| Coredump target | `esxcli system coredump network get` | Enabled, pointing at the Dump Collector |

And the one check that actually proves it: **a controlled reboot** of every
host after its last network change, with a console session (iDRAC / iLO /
XClarity) open. Only a host that comes back from its boot LUN is ready for
bring-up, commissioning or converge.

---

## 5. Running on a SAN boot device: ESX 9 behaviour

**ESX 9 halts on loss of the boot device.**
[KB 380716](https://knowledge.broadcom.com/external/article/380716) (Remote
Boot Device Failure Monitoring in vSphere 9.0): on an all-paths-down or
permanent-device-loss of the remote boot device that doesn't recover, *"the ESX
host will be halted with a purple diagnostic screen"*, *"so as to avoid running
it in an failed state and avoid corruption"*; the event message reads *"Host
will be halted if the boot device fails to recover in 160 seconds."* The KB's
resolution is to fix the storage path; the monitoring can be switched off with
the kernel option `haltOnBootDeviceLoss=FALSE`. Plan path redundancy for the
boot LUN as a requirement, not a nice-to-have.

**Coredump can't go to the boot LUN with iBFT.** General Recommendations for
Boot from iSCSI SAN (9.1): *"If you boot from SAN using iBFT, you cannot set up
a diagnostic partition on a SAN LUN. To collect your host's diagnostic
information, use the vSphere ESX Dump Collector on a remote server."* And
KB 314320: *"Software iSCSI and Software FCoE are not supported for coredump
locations."* For an independent hardware HBA, TechDocs allows the diagnostic
partition on the boot LUN (*"With the independent hardware iSCSI only, you can
place the diagnostic partition on the boot LUN."*), but a network Dump
Collector is still the simpler design. Set it up with
[`11-esx-coredump.md`](11-esx-coredump.md).

---

## 6. Open points

These are not settled by any source read for this page. Check them before you
rely on the route table in §2.

- **iBFT boot VMkernel adapter on a vDS in ESX 9.1.** Not documented on the
  9.1 pages read. Test it in a lab (§3.3 + a reboot) before a converge.
- **Which uplinks NSX takes during the converge.** None of the converge pages
  read says which vDS uplinks the workflow assigns to NSX, so whether it can
  pick the iBFT vmnics is open. Check it in the converge wizard (§3.4 step 6).
  Smaller than it looked: on 9.1 the converge creates no TEPs at all
  (field-verified 2026-12-21, KB 444225), so TEP traffic can't land on the
  iBFT vmnics until you add overlay yourself
  ([`45-overlay-after-converge-and-import.md`](45-overlay-after-converge-and-import.md)).
- **Lost ESX root passwords on 9.1.** KB 388859 resets them with a Host
  Profile before its script runs; Host Profiles are deprecated in VCF 9 in
  favour of vSphere Configuration Profiles, and this guide advises against
  the Host Profile route. No source read for this page says which reset
  Broadcom supports on 9.1 instead (§3.4 step 7).
- **What the validation says about an iBFT host.** Three KBs (read verbatim on
  2026-12-07, signed in) show how the Installer and commissioning react to
  extra standard-switch configuration. None of them mentions iSCSI boot, so
  how an iBFT host fails exactly is still **not tested here**, but they match
  the "doesn't fit" reading in §2:
  - [KB 439878](https://knowledge.broadcom.com/external/article/439878/adding-an-esxi-host-fails-because-of-the.html)
    (VCF 9.0.2, commissioning): the error is *"Host MUST have only one
    Standard Switch. Host has 2 Standard Switches."* and *"VCF expects only one
    VSS before the VSS to distributed switch (vDS) migration occurs."* An iBFT
    boot path on its own standard switch hits this.
  - [KB 415469](https://knowledge.broadcom.com/external/article/415469/vcf-90-installer-validation-fails-at-esx.html)
    (VCF 9.x, Installer and commissioning): *"has 2 Physical NICs connected to
    vSphere Standard Switch vSwitch0 (Expecting 1)"*. The fix is to remove the
    extra uplink, and *"Verify that the removed physical NIC is left in an
    unclaimed state. It must not be left in an unused state."* An iBFT NIC added
    to vSwitch0 hits this.
  - [KB 439437](https://knowledge.broadcom.com/external/article/439437/host-validation-fails-with-error-host-fo.html)
    (environment VCF 5.2.3): *"Found [VMkernel] portgroups on vSphere standard
    switch. Allowed portgroups must be [Management Network]"*, citing
    *"SDDC Manager's strict prerequisite that only the default "Management
    Network" port group can exist on the standard switch prior to
    commissioning."* Written for 5.2.3; not confirmed for 9.1.
- **Dependent hardware iSCSI boot.**
  [KB 324895](https://knowledge.broadcom.com/external/article/324895/dependent-hardware-iscsi-adapter-does-no.html)
  (read verbatim 2026-12-07): *"Dependent hardware iSCSI adapter does not
  support boot from an iSCSI SAN."* Its resolution: *"use software iSCSI
  adapters and network adapters for iSCSI boot from SAN work."* The KB lists
  ESXi 6.7, 7.0.0 and 8.0.x only; the vSphere 9.1 page in §1 agrees by leaving
  the method out.
- **iSCSI at commissioning in 9.0.** Search results pointed to KB 413045
  (*Unable to add hosts to VCF*); on 2026-12-07 Broadcom answered *"The
  article is no longer available or you are not authorised to view it."*
  Not used.

---

## References

- [Booting from iSCSI SAN with ESX](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-storage/using-esxi-with-iscsi-san/booting-from-iscsi-san-with-esxi.html) — vSphere 9.1, the two supported methods
- [General Recommendations for Boot from iSCSI SAN](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/vsphere-storage/using-esxi-with-iscsi-san/booting-from-iscsi-san-with-esxi/general-boot-from-iscsi-san-recommendations.html) — vSphere 9.1, LUN visibility, static IPs, diagnostic partition
- [Install ESX on a Software iSCSI Disk](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/9-1/esx-installation-and-setup/installing-esxi/installing-esxi-interactively/install-esxi-on-a-software-iscsi-disk.html) — vSphere 9.1, the iBFT install steps
- [Preparing ESX Hosts for VCF or vSphere Foundation](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/preparing-esx-hosts-for-vmware-cloud-foundation-or-vmware-vsphere-foundation.html) — VCF 9.1
- [Commission ESX Hosts](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/host-management/commission-hosts.html) — VCF 9.1, host NIC criteria
- [Supported and Not Supported Configurations to Converge to VCF](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/supported-and-not-supported-configurations.html) — VCF 9.1, network rules and entry rules for converge, upgrade rule after converge
- [Converging Your Existing vSphere Infrastructure to a VCF or VVF Platform](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-.html) — VCF 9.1, earliest component sets the version
- [Use Existing vSphere Infrastructure to Create a New VCF Fleet or a New VCF Instance](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/converging-your-existing-vsphere-infrastructure-to-a-vcf-or-vvf-platform-/use-existing-vsphere-infrastructure-to-create-a-new-vcf-fleet-or-a-new-vcf-instance-using-the-deployment-wizard.html) — VCF 9.1, the converge wizard and what to do after it
- [Import an Existing vCenter to Create a Workload Domain](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/working-with-workload-domains/import-an-existing-vcenter-to-create-a-workload-domain.html) — VCF 9.1, supported vCenter placement, VIB reboots, functions not available on imported clusters
- [vCenter Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/vsphere-detailed-design/vcenter-design.html) — VCF 9.1 design library, `VCF-VCS-REQD-NET-001` / `-SSO-001`
- [Workload Domain Model](https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/workload-domain-deployment-models/workload-domain-deployment-model.html) — VCF 9.1 design library, dedicated SSO domain
- [KB 388859 — Add missing ESXi root credentials into SDDC Manager](https://knowledge.broadcom.com/external/article/388859)
- [KB 429205 — Overriding version of NSX Manager while converging or importing an existing vCenter instance with new NSX Manager deployment](https://knowledge.broadcom.com/external/article/429205)
- [William Lam — VCF 9.1: Understanding VCF Converge & Import Scenarios for vCenter Server Without NSX](https://williamlam.com/2026/08/vcf-9-1-understanding-vcf-converge-import-scenarios-for-vcenter-server-without-nsx.html)
- [VCF Upgrade Guide — Converge and Import](https://docs.hollebollevsan.nl/docs/22-converge-and-import-existing-infrastructure/) — versions per target build, the import wizard, the NSX trap
- [KB 380716 — Remote Boot Device Failure Monitoring in vSphere 9.0](https://knowledge.broadcom.com/external/article/380716)
- [KB 314320 — Configuring ESXi coredump to file instead of partition](https://knowledge.broadcom.com/external/article/314320/configuring-esxi-coredump-to-file-instea.html)
- [KB 324895 — Dependent hardware iSCSI adapter does not support boot from an iSCSI SAN](https://knowledge.broadcom.com/external/article/324895/dependent-hardware-iscsi-adapter-does-no.html)
- [KB 415469 — VCF 9.0 Installer validation fails at ESX Host Configuration (2 physical NICs on vSwitch0)](https://knowledge.broadcom.com/external/article/415469/vcf-90-installer-validation-fails-at-esx.html)
- [KB 439437 — Host validation fails: VMkernel port groups on the standard switch](https://knowledge.broadcom.com/external/article/439437/host-validation-fails-with-error-host-fo.html)
- [KB 439878 — Adding an ESXi host fails because of an additional standard switch](https://knowledge.broadcom.com/external/article/439878/adding-an-esxi-host-fails-because-of-the.html)
- Related pages: [`40-host-commissioning.md`](40-host-commissioning.md), [`11-esx-coredump.md`](11-esx-coredump.md), [`29-single-pnic-build.md`](29-single-pnic-build.md), [`35-bringup-json.md`](35-bringup-json.md)
