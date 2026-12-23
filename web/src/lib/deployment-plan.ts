// Structured mirror of docs/06-deployment-plan.md, used by the interactive
// export tool (src/pages/tools/deployment-plan.astro). The markdown doc stays
// the human-readable source of truth; keep this in sync when it changes.
//
// Planning epics run E1 (network/DNS plan) → E2 (intake & sizing) → E3
// (workbook/JSON) → E4 (prerequisites & readiness gate, the go/no-go verify) →
// E5 (bring-up). Core epics E1–E6 and E10 always apply. On top, the selection adds:
//   - E7  when the management domain is stretched
//   - E8  when the Day-2 fleet is deployed
//   - one E9 epic per workload domain (each independently non-stretched or
//     stretched — a stretched WLD gets its own hosts and its own vSAN witness)
// Epic ids follow execution order: E1–E6 → E7? → E8? → each WLD (E9) → E10.

// Public helper repo for imaging + commissioning ESXi hosts, referenced from
// every host-prep story.
export const HOST_PREP_REPO = 'https://github.com/pauldiee/VCFHostPreparation';

/** A link to one of this site's own install / configuration guides (#380). */
export interface GuideLink {
  title: string;
  url: string;
}

export interface Story {
  id: string; // e.g. "1.1"
  title: string;
  tasks: string[];
  acceptance?: string;
  /** This site's guides for doing the story; attached by attachGuides(). */
  guides?: GuideLink[];
}

export interface Epic {
  id: string; // e.g. "E1"
  title: string;
  owner: string;
  /** This site's guides for the epic as a whole; attached by attachGuides(). */
  guides?: GuideLink[];
  stories: Story[];
}

export interface Wld {
  name: string;
  stretched: boolean;
  /** NSX connectivity for THIS domain (intake H4) — independent of the management domain's. */
  connectivity: NsxConnectivity;
  supervisor: boolean;
  supervisorLb: SupervisorLb;
  /**
   * NVIDIA GPU hosts in this domain (intake H13, #407): none, GPUs for VMs
   * (plain vGPU / passthrough), or a Private AI Foundation implementation, which
   * adds its own licence, vCenter Linking and SSO steps and a 3-host minimum.
   */
  gpu: GpuUse;
  /** Private AI Foundation or Private AI Services: connected, or disconnected (dark site) with local artifact staging (#408). */
  paifConnectivity: PaifConnectivity;
  /**
   * Private AI Services on this domain's Supervisor (#424), independent of the GPU
   * choice: with GPU hosts (with or without the Private AI Foundation Quickstart)
   * or CPU-only on a domain without GPUs (llama.cpp). It always needs a Supervisor.
   */
  pais: boolean;
  /**
   * Workloads migrated into this domain from a legacy vSphere / VCF environment
   * with VCF Operations HCX (intake H15, #443). HCX is installed per domain.
   */
  hcx: boolean;
  /**
   * Workloads in this domain protected to a second VCF 9.1 site with
   * Protection and Recovery (intake H16, #444).
   */
  dr: boolean;
}

export type AutomationPlacement = 'shared' | 'dedicated' | 'overlay' | 'vlan' | 'vpc';
/**
 * VCF Automation appliance size. Size IS the deployment-model selector, not an
 * independent choice: TechDocs describes the Simple model as "Single node.
 * Applies to small appliance size" and High Availability as "Three node
 * cluster. Applies to medium or large node sizes", with a resize from small to
 * medium/large automatically scaling out to 3 nodes. The Fleet LCM payload
 * carries only `size` for exactly this reason. (#193)
 */
export type AutomationModel = 'small' | 'medium' | 'large';
/**
 * NSX north-south model per domain. 'none' (#421): no Edge cluster / Tier-0 and
 * no Transit Gateway / VNA is built — NSX Manager is still deployed with the
 * domain, but its networks stay VLAN-backed and routed by the physical fabric.
 */
export type NsxConnectivity = 'centralized' | 'distributed' | 'none';
export type SupervisorSize = 'Small' | 'Medium' | 'Large';
export type SupervisorLb = 'builtin' | 'flb' | 'avi';
export type GpuUse = 'none' | 'vms' | 'paif';
export type PaifConnectivity = 'connected' | 'disconnected';
export type StorageType = 'vsan-esa' | 'vsan-osa' | 'nfs' | 'fc';
/**
 * How the Avi controllers are licensed (#374): through an on-prem License Hub,
 * or Cloud Licensing straight to the Avi Cloud Console. TechDocs: "Avi
 * Controllers that cannot run a License Hub can connect and register directly
 * to the Avi Cloud Console"; disconnected (air-gapped) sites use the hub.
 */
export type AviLicensing = 'hub' | 'cloud';

export interface AutomationChoice {
  deploy: boolean;
  model: AutomationModel;
  placement: AutomationPlacement;
  aviLb: boolean;
}

/** Optional Day-2 fleet components (each individually in or out of scope). */
export interface Day2Components {
  logs: boolean;
  networks: boolean;
  identityBroker: boolean;
}

export interface Selection {
  /** Management-domain NSX connectivity (E6 6.1 + the Day-2 fleet's overlay placement). Each WLD carries its own. */
  connectivity: NsxConnectivity;
  storage: StorageType;
  supervisorSize: SupervisorSize;
  mgmtStretched: boolean;
  day2: boolean;
  automation: AutomationChoice;
  day2Components: Day2Components;
  /**
   * vDefend in scope. Deliberately NOT part of Day2Components: those are fleet
   * components from the "Deploy Fleet Management Day-N" sheet, and vDefend/SSP
   * comes from outside VCF fleet management entirely (05-day2-deployments.md
   * B.3). It also must not be gated on `day2`, because a fleet can need License
   * Hub for a Supervisor Avi LB with no Day-2 fleet work at all. (#213)
   */
  vdefend: boolean;
  /** Avi licensing route; only matters when Avi is in scope. (#374) */
  aviLicensing: AviLicensing;
  wlds: Wld[];
}

/**
 * Avi is in scope if anything asks for it: in front of VCF Automation, or as a
 * Supervisor load balancer in any workload domain. (#213)
 */
export function aviInScope(sel: Selection): boolean {
  return (
    (sel.day2 && sel.automation.deploy && sel.automation.aviLb) ||
    sel.wlds.some((w) => w.supervisor && w.supervisorLb === 'avi')
  );
}

/** Avi is in scope AND licensed through License Hub (not Cloud Licensing). (#374) */
export function aviOnHub(sel: Selection): boolean {
  return aviInScope(sel) && sel.aviLicensing === 'hub';
}

/** Avi is in scope AND uses Cloud Licensing straight to the Avi Cloud Console. (#374) */
export function aviOnCloudLicensing(sel: Selection): boolean {
  return aviInScope(sel) && sel.aviLicensing === 'cloud';
}

/**
 * License Hub is required for vDefend, and for Avi only when the controllers
 * are licensed on-prem through the hub — Avi can instead use Cloud Licensing
 * directly with the Avi Cloud Console (prerequisites.md, License Hub; #374).
 * The sizer leaves License Hub as an explicit choice with the same rule; this
 * keeps the plan from costing a component it never tells anyone to build. (#213)
 */
export function licenseHubNeeded(sel: Selection): boolean {
  return sel.vdefend || aviOnHub(sel);
}

/** True when the principal storage is vSAN (ESA or OSA). */
export function isVsanStorage(storage: StorageType): boolean {
  return storage === 'vsan-esa' || storage === 'vsan-osa';
}

/**
 * Cross-choice constraints — certain choices exclude others:
 *  - The stretch epics model VCF's automated vSAN stretch (SDDC Manager's
 *    "Stretching vSAN Clusters" workflow), so NFS / VMFS-on-FC principal
 *    storage excludes a stretched management domain and stretched WLDs here.
 *    (FC/NFS can be stretched as a vendor-built vSphere Metro Storage Cluster,
 *    KB 417356, which VCF treats as a normal cluster; this tool doesn't model
 *    it. See #361.)
 *  - A stretched WLD requires the management domain stretched first (E7), so
 *    any stretched WLD pulls the management stretch in.
 * The tool UI enforces these interactively; this keeps programmatic selections
 * (and any hand-built Selection) consistent before epics are generated.
 */
export function normalizeSelection(sel: Selection): Selection {
  // vDefend always brings an on-prem License Hub, so Avi is licensed through it
  // too; Cloud Licensing is only a choice without vDefend (#422).
  if (sel.vdefend && sel.aviLicensing !== 'hub') sel = { ...sel, aviLicensing: 'hub' };
  // Private AI Foundation runs on a Supervisor (its workload-domain workflow
  // makes it mandatory; VM classes, namespaces and Private AI Services live on
  // it), so a PAIF domain pulls Supervisor in (#408).
  // Private AI Services is a Supervisor Service, so it pulls Supervisor in too (#424).
  if (sel.wlds.some((w) => (w.gpu === 'paif' || w.pais) && !w.supervisor)) {
    sel = { ...sel, wlds: sel.wlds.map((w) => (w.gpu === 'paif' || w.pais ? { ...w, supervisor: true } : w)) };
  }
  // A domain without NSX north-south (#421): Private AI Foundation's VCF
  // Automation org runs on VPC networking, so a PAIF domain falls back to
  // Centralized; a Supervisor there runs on VDS networking, where the built-in
  // NSX/VPC load balancer doesn't exist, so it falls back to the Foundation LB.
  if (sel.wlds.some((w) => w.connectivity === 'none' && (w.gpu === 'paif' || (w.supervisor && w.supervisorLb === 'builtin')))) {
    sel = {
      ...sel,
      wlds: sel.wlds.map((w): Wld =>
        w.connectivity !== 'none'
          ? w
          : w.gpu === 'paif'
            ? { ...w, connectivity: 'centralized' }
            : w.supervisor && w.supervisorLb === 'builtin'
              ? { ...w, supervisorLb: 'flb' }
              : w,
      ),
    };
  }
  if (!isVsanStorage(sel.storage)) {
    if (sel.mgmtStretched || sel.wlds.some((w) => w.stretched)) {
      return { ...sel, mgmtStretched: false, wlds: sel.wlds.map((w) => ({ ...w, stretched: false })) };
    }
    return sel;
  }
  if (!sel.mgmtStretched && sel.wlds.some((w) => w.stretched)) {
    return { ...sel, mgmtStretched: true };
  }
  return sel;
}

export function defaultSelection(): Selection {
  // Common build: Centralized connectivity, single non-stretched WLD + Day-2 fleet
  // (VCF Automation on the shared management network, no Avi), management not stretched.
  return {
    connectivity: 'centralized',
    storage: 'vsan-esa',
    supervisorSize: 'Small',
    mgmtStretched: false,
    day2: true,
    automation: { deploy: true, model: 'small', placement: 'shared', aviLb: false },
    day2Components: { logs: true, networks: true, identityBroker: true },
    vdefend: false,
    aviLicensing: 'hub',
    wlds: [{ name: 'wld01', stretched: false, connectivity: 'centralized', supervisor: false, supervisorLb: 'builtin', gpu: 'none', paifConnectivity: 'connected', pais: false, hcx: false, dr: false }],
  };
}

/** NSX connectivity models (mirrors the workbook's Transit Gateway type). */
export const NSX_CONNECTIVITY: { value: NsxConnectivity; label: string }[] = [
  { value: 'centralized', label: 'Centralized (Edge cluster + BGP)' },
  { value: 'distributed', label: 'Distributed (VNA cluster)' },
  { value: 'none', label: 'None (no NSX north-south, VLAN-backed only)' },
];

/** Short name of a connectivity model, for story and epic titles. */
export function connectivityName(c: NsxConnectivity): string {
  return c === 'distributed' ? 'Distributed' : c === 'none' ? 'no NSX north-south' : 'Centralized';
}

/** vSphere Supervisor control-plane sizes. */
export const SUPERVISOR_SIZES: SupervisorSize[] = ['Small', 'Medium', 'Large'];

/**
 * Supervisor load-balancer options. The NSX / VPC networking paths bring a
 * built-in LB; the Foundation Load Balancer (platform-packaged L4 pair) covers
 * VDS networking; Avi is the premium option on every networking stack and, per
 * the Avi-for-VCF 9.1 requirements, must be fully deployed before Supervisor
 * activation — so choosing it generates its own story.
 */
export const AVI_LICENSING: { value: AviLicensing; label: string }[] = [
  { value: 'hub', label: 'On-prem License Hub (required when disconnected / air-gapped)' },
  { value: 'cloud', label: 'Cloud Licensing (controllers register directly with the Avi Cloud Console)' },
];

export const SUPERVISOR_LBS: { value: SupervisorLb; label: string }[] = [
  { value: 'builtin', label: 'Built-in NSX/VPC LB' },
  { value: 'flb', label: 'Foundation Load Balancer' },
  { value: 'avi', label: 'Avi Load Balancer' },
];

/** GPU use per workload domain (#407). */
export const GPU_USES: { value: GpuUse; label: string }[] = [
  { value: 'none', label: 'No GPUs' },
  { value: 'vms', label: 'GPU for VMs (vGPU / passthrough)' },
  { value: 'paif', label: 'Private AI Foundation' },
];

/** Private AI Foundation connectivity per workload domain (#408). */
export const PAIF_CONNECTIVITY: { value: PaifConnectivity; label: string }[] = [
  { value: 'connected', label: 'Private AI: connected' },
  { value: 'disconnected', label: 'Private AI: disconnected (dark site)' },
];

/** Principal storage types (mirrors the workbook's Storage Type). */
export const STORAGE_TYPES: { value: StorageType; label: string; prereq: string; bringup: string }[] = [
  { value: 'vsan-esa', label: 'vSAN ESA', prereq: 'all-flash NVMe (TLC) capacity, single storage pool; 25 GbE NICs recommended', bringup: 'vSAN ESA datastore' },
  { value: 'vsan-osa', label: 'vSAN OSA', prereq: 'all-flash cache + capacity disk groups (OSA); 10/25 GbE', bringup: 'vSAN OSA datastore' },
  { value: 'nfs', label: 'NFS (external)', prereq: 'external NFSv3 storage + the NFS network/VLAN; no local vSAN disks required', bringup: 'external NFS datastore (principal storage)' },
  { value: 'fc', label: 'VMFS on Fibre Channel', prereq: 'FC HBAs, SAN zoning, and LUNs presented to the hosts; no local vSAN disks required', bringup: 'external VMFS-on-FC datastore (principal storage)' },
];

/** VCF Automation network placements (mirrors docs/05-day2-deployments.md §C). */
export const AUTOMATION_PLACEMENTS: { value: AutomationPlacement; label: string; text: string }[] = [
  { value: 'shared', label: 'Shared Management Network', text: 'nodes come from the management /29 (intake B5); simplest, no new network to build' },
  { value: 'dedicated', label: 'Dedicated Management Network', text: 'build the dedicated vDS port group / VLAN first; Cloud Proxy stays on the VM-Management network' },
  { value: 'overlay', label: 'NSX Overlay Segment', text: 'needs an NSX Edge cluster + Tier-0 (BGP) + Tier-1 and the overlay segment first; Cloud Proxy stays on VM-Management' },
  { value: 'vlan', label: 'NSX VLAN Segment', text: 'deploy on an NSX VLAN-backed segment (no overlay / Edge routing)' },
  { value: 'vpc', label: 'NSX VPC subnet (API only)', text: 'create the VPC and its subnet first; NOT offered by the wizard or the Day-N sheet — deploy via the Fleet LCM API (see 05-day2-deployments.md section C "NSX VPC — the fifth placement" and section D)' },
];

/**
 * VCF Automation sizes. The size determines the deployment model and node count
 * — they are not independent choices (#193). HA is a three-node cluster behind
 * the built-in cluster VIP.
 */
export const AUTOMATION_MODELS: { value: AutomationModel; label: string; nodes: number; model: string }[] = [
  { value: 'small', label: 'Small — 1 node (Simple model)', nodes: 1, model: 'Simple' },
  { value: 'medium', label: 'Medium — 3 nodes (High Availability)', nodes: 3, model: 'High Availability' },
  { value: 'large', label: 'Large — 3 nodes (High Availability)', nodes: 3, model: 'High Availability' },
];

/** Saved-plan values from before #193, mapped so existing files still load. */
const LEGACY_AUTOMATION_MODELS: Record<string, AutomationModel> = { single: 'small', ha: 'medium' };

const AVI_LB_URL =
  'https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/avi-load-balancer/avi-load-balancer-vmware-cloud-foundation/9-1/build-and-deploy-avi-91/deploy-avi-load-balancer-from-vcf-operations.html';

// Authoritative Broadcom TechDocs pages referenced from the generated stories
// (all liveness-verified — issue #76; keep in sync with docs/06-deployment-plan.md).
const TECHDOCS = {
  vlcmImport:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/lifecycle-management/lifecycle-management-of-vcf-components/managing-vsphere-lifecycle-manager-images-for-vmware-cloud-foundation/import-a-vsphere-lifecycle-manager-image-to-a-vcf-instance.html',
  paifPdf:
    'https://techdocs.broadcom.com/content/dam/broadcom/techdocs/us/en/pdf/vmware/private-ai/private-ai-nvidia/vmware-private-ai-foundation-with-nvidia-9-1.pdf',
  paifWld:
    'https://techdocs.broadcom.com/us/en/vmware-cis/private-ai/foundation-with-nvidia/9-0/private-ai-foundation-9-x/deploying-private-ai-foundation-with-nvidia/deploy-a-vi-workload-domain-in-vmware-cloud-foundation.html',
  gpuHosts:
    'https://techdocs.broadcom.com/us/en/vmware-cis/private-ai/foundation-with-nvidia/9-0/private-ai-foundation-9-x/deploying-private-ai-foundation-with-nvidia/configure-nvidia-vgpu-or-gpu-passthrough-on-the-esx-hosts.html',
  hostPrep:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/preparing-esx-hosts-for-vmware-cloud-foundation-or-vmware-vsphere-foundation.html',
  installer:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/preparing-your-environment/deploy-the-vmware-cloud-foundation-installer-appliance.html',
  bringupWizard:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/deploy-a-new-vcf-fleet-or-a-new-vcf-instance.html',
  centralized:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/setting-up-network-connectivity/setting-up-centralized-connectivity-with-edge-clusters.html',
  distributed:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/advanced-network-management/administration-guide/setting-up-network-connectivity/set-up-distributed-network-connectivity.html',
  backups:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/fleet-management/backup-and-restore-of-cloud-foundation/file-based-backups-for-sddc-manager-and-vcenter-server.html',
  fleetNetDesign:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/design/design-library/fleet-level-components-networking-detailed-design.html',
  customNetworking:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/deployment/deploying-a-new-vmware-cloud-foundation-or-vmware-vsphere-foundation-private-cloud-/deploying-vcf-operations-and-vcf-automation-on-custom-networking.html',
  configureCa:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/fleet-management/certificate-management-9-0/configure-a-certificate-authority_9-0.html',
  identityProvider:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/fleet-management/managing-identity-and-access-using-vcf-single-sign-on/what-is/setting-up-sso/cofigure-vmware-cloud-foundation-identity-provider.html',
  witness:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-0/vsan-deployment-administration-and-monitoring/vsan-planning-and-deployment/working-with-virtual-san-stretched-cluster/deploying-a-witness-appliance.html',
  supervisor:
    'https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/vsphere-supervisor-installation-and-configuration.html',
};

// ---- Core epics (always) ---------------------------------------------------
// Selection-driven: E6 story 6.1 adapts to the NSX connectivity model.

function coreEpics(sel: Selection): Epic[] {
  const distributed = sel.connectivity === 'distributed';
  const noNs = sel.connectivity === 'none';
  const storage = STORAGE_TYPES.find((s) => s.value === sel.storage) ?? STORAGE_TYPES[0];
  return [
  {
    id: 'E1',
    title: 'Network, DNS & routing plan',
    owner: 'Network + AD/DNS/NTP',
    stories: [
      { id: '1.1', title: 'VLAN / subnet plan', tasks: ['Lock every management VLAN, subnet, MTU, gateway, and the IP carve-out.'], acceptance: 'One-page plan signed by the network owner; every VLAN/subnet/gateway/MTU recorded and no overlapping subnets.' },
      noNs
        ? { id: '1.2', title: 'North-south plan (none: no NSX north-south)', tasks: ['No NSX north-south is built for the management domain: no Edge cluster, Tier-0 or BGP, and no Distributed Transit Gateway or VNA cluster. NSX Manager is still deployed at bring-up (it is part of every VCF instance), but every management network stays a VLAN-backed port group routed by the physical fabric.', 'Record what that rules out until north-south is added later: the NSX Overlay Segment and NSX VPC placements for the Day-2 fleet, and overlay networking for anything else in the management domain.'], acceptance: 'The no-north-south decision for the management domain is recorded and agreed by the architect and the network owner; every management network is VLAN-backed and routed by the physical fabric.' }
        : distributed
        ? { id: '1.2', title: 'Distributed Transit Gateway plan', tasks: ['No BGP and no Edge uplinks. Plan the external VLAN — every ESX host in the domain must attach to it — and its gateway CIDR, routed by the physical fabric.', 'Plan the routable external IP block for north-south (NAT/SNAT addresses and load-balancer VIPs), advertised upstream by the fabric.', 'Plan the private transit-gateway block. In 9.1 this must be a /16 — a /24 worked in 9.0 and never completes in 9.1.', 'Plan the VNA appliance FQDNs + static IPs (2 minimum for HA, on the ESX Management subnet) and whether default outbound NAT is enabled. A VNA cluster gives the Distributed Transit Gateway its stateful services (NAT/SNAT) — it is not a small Edge cluster, and no Tier-0 or Tier-1 runs on it.'], acceptance: 'External VLAN + gateway CIDR, external IP block, private transit block (/16), and the VNA FQDNs/IPs agreed with the fabric team — with written confirmation that the physical network routes the external VLAN and advertises the external IP block. Because there is no Tier-0, the fabric does the routing NSX would otherwise do: this is the same hard gate BGP gets under Centralized connectivity.' }
        : { id: '1.2', title: 'BGP plan', tasks: ['Edge AS, ToR AS, peer IPs, BFD, advertised/received routes — plus an optional MD5 password only if you enable BGP authentication.'], acceptance: 'Edge AS, ToR AS, peer IPs, BFD, and advertised/received routes agreed and documented with the fabric team. (BGP MD5 is optional — capture a password only if authentication is enabled; VCF/NSX requires just the neighbor IP + remote AS.)' },
      { id: '1.3', title: 'DNS & NTP records', tasks: ['All A + PTR records created; NTP sources confirmed.'], acceptance: 'Forward (A) + reverse (PTR) records created for every planned appliance FQDN and resolving both ways; NTP sources reachable and serving.' },
      { id: '1.4', title: 'Certificates', tasks: ['Fleet CA type (VMCA default, Microsoft CA or OpenSSL; any other CA is CSR-based only — VCF will not import an externally-created cert+key, and those certificates do not auto-renew), template, and signing approach decided.'], acceptance: 'CA reachable; signing method and certificate template chosen, with a test issuance succeeding.' },
    ],
  },
  {
    id: 'E2',
    title: 'Intake & sizing',
    owner: 'Architect + all role teams',
    stories: [
      { id: '2.1', title: 'Role-based intake complete', tasks: ['Sections A–F answered by their owners.'], acceptance: 'Every intake question answered or explicitly marked N/A by its owner.' },
      { id: '2.2', title: 'Sizing & host fit', tasks: ['Run the sizing calculator; confirm the fleet fits the proposed hosts at N-1.'], acceptance: 'Sizing fit-check passes at N-1 (or hosts adjusted); sizing signed off by the architect.' },
    ],
  },
  {
    id: 'E3',
    title: 'Workbook & deployment-JSON prep',
    owner: 'Architect + Platform',
    stories: [
      { id: '3.1', title: 'Fill the P&P workbook', tasks: ["Transfer intake answers into the official workbook — or use Coscia's VCF Planner (https://vcfplanning.lcoscia.fr/) for an easier fillable form with live validation that also doubles as an as-built record (JSON/Markdown/CSV export)."], acceptance: "Workbook complete with no red validation warnings (or the equivalent complete in Coscia's Planner)." },
      { id: '3.2', title: 'Generate the deployment JSON', tasks: ['Produce the bring-up JSON: from the filled workbook with VCF.JSONGenerator (its version must match the workbook revision), from the VCF Installer wizard (download the JSON template or the spec from the review page; the download has no passwords), or by hand from the Installer API schema. The JSON route needs VCF Installer 9.1.1 or later.', 'Validate it before bring-up: upload it with Deploy Using JSON Spec and clear every error (acknowledge or fix each warning), or dry-run it with POST /v1/sddcs/validations. Then review it against the plan: FQDNs and IPs against the network plan, sizes against the sizing result, components new vs existing, passwords present.', 'Treat the file as a secret: it holds every bring-up password. Store it encrypted and access-controlled, never in a public repository or a ticket.'], acceptance: 'Deployment JSON generated, accepted by the Installer validation with no open errors, reviewed against the plan, and stored as a secret.' },
    ],
  },
  {
    id: 'E4',
    title: 'Prerequisites & readiness gate',
    owner: 'Architect + infrastructure teams',
    stories: [
      {
        id: '4.1',
        title: 'Hardware ready',
        tasks: [`Hosts on the VCG, matched spec, BOM confirmed. TechDocs: ${TECHDOCS.hostPrep}`, 'Confirm CPU/RAM/storage per host against the sizing output (E2).', `Storage — ${storage.label}: ${storage.prereq}.`],
        acceptance: 'All hosts on the Broadcom compatibility guide, identical spec; host count meets the cluster minimum (with an even per-AZ split if the cluster will be stretched).',
      },
      {
        id: '4.2',
        title: 'Physical network ready',
        tasks: [
          'Trunk the required VLANs to host uplinks; set MTU 9000 on jumbo networks.',
          noNs
            ? 'No NSX north-south fabric work: no BGP peering for Edge nodes and no external VLAN for a Transit Gateway. Configure the gateway SVIs for the VLAN-backed management networks on the ToRs.'
            : distributed
            ? 'Trunk the external VLAN to EVERY ESX host in the domain (not just to an edge pair — there are no Edge VMs), configure its gateway SVI on the ToRs, and advertise the external IP block upstream. Because there is no Tier-0, the physical fabric performs the routing NSX would otherwise do — so this is a hard gate, not a follow-up.'
            : 'Configure the ToR BGP fabric (AS numbers, peer IPs) for the NSX edges.',
        ],
        acceptance: noNs
          ? 'Required VLANs trunked with MTU 9000 on the jumbo networks and routed by the ToRs; all verified against the network plan (E1).'
          : distributed
          ? 'Required VLANs trunked with MTU 9000 on the jumbo networks; the external VLAN reaches every host in the domain, its gateway answers, and the external IP block is reachable from upstream; all verified against the network plan (E1).'
          : 'Required VLANs trunked with MTU 9000 on the jumbo networks; ToR BGP fabric up; all verified against the network plan (E1).',
      },
      {
        id: '4.3',
        title: 'Core services ready',
        tasks: ['AD, DNS, NTP, CA, depot reachable (open the firewall flows — see 07-firewall-ports.md).'],
        acceptance: `Forward (A) and reverse (PTR) DNS resolves both ways for every management/fleet FQDN — ESXi hosts, vCenter, SDDC Manager, NSX Manager VIP + the 3 nodes, ${noNs ? 'no Edge nodes or VNA appliances (no NSX north-south in the management domain)' : distributed ? 'the VNA appliances (2+, on the ESX Management subnet — Distributed connectivity has no Edge nodes)' : 'NSX Edge nodes'}, VCF Operations nodes (+ optional external LB VIP), Cloud Proxy, License Server, and the VCF Management Services FQDNs (fleet components, instance components, identity broker, services runtime — all deployed at bring-up), and any Day-2 fleet appliances (Automation, Log Management; plus the Avi controller nodes + VIP if the Avi LB is in scope); NTP in sync; CA reachable; depot/binaries staged.`,
      },
      {
        id: '4.4',
        title: 'Access & final readiness',
        tasks: ['A jump/bastion host reaches the management network, and out-of-band (iDRAC / iLO / BMC) access to the hosts is available.'],
        acceptance: 'The build team can reach the management network and host consoles; and the full prerequisites checklist (prerequisites.md — hardware, network, AD, DNS, NTP, CA, depot) is green before bring-up starts.',
      },
    ],
  },
  {
    id: 'E5',
    title: 'Management domain bring-up',
    owner: 'Platform',
    stories: [
      {
        id: '5.1',
        title: 'Install & configure the management hosts',
        tasks: [
          `Image each host with the supported ESXi ISO (see the VCFHostPreparation repo — ${HOST_PREP_REPO} — to prep + commission hosts quickly); set the management VMkernel (IP / gateway / VLAN), DNS, NTP, and root password; confirm the ESXi build matches the BOM. TechDocs: ${TECHDOCS.hostPrep}`,
        ],
        acceptance: 'Every host reachable on the management network with the matched ESXi build; DNS + NTP correct.',
      },
      {
        id: '5.2',
        title: 'Stage the VCF Installer',
        tasks: [
          `Deploy the Installer on a management-domain host using the IP + FQDN planned for SDDC Manager (it switches into SDDC Manager at bring-up, not a throwaway IP); verify it reaches the ESXi management network. TechDocs: ${TECHDOCS.installer}`,
          'Running the Installer OUTSIDE the management domain is also supported — the wizard then deploys a separate, new SDDC Manager appliance and asks for its FQDN. Plan the extra FQDN + IP if you take that route; on the host-resident route the SDDC Manager FQDN is not asked again.',
          'On that host, put the Installer on a port group carrying the VM Management VLAN. A fresh ESXi host\'s default "VM Network" port group is untagged (VLAN 0), so if VM Management is a tagged VLAN, set the VLAN ID on it (or use a tagged port group) first — otherwise the appliance has no management connectivity.',
        ],
        acceptance: 'VCF Installer deployed on the VM-Management VLAN, resolves in DNS on the planned SDDC Manager FQDN, and reaches the ESXi management network.',
      },
      {
        id: '5.3',
        title: 'Deploy the management domain',
        tasks: [
          `Run bring-up: the Installer validates the prepared hosts, then works through its milestones — deploy vCenter, deploy SDDC Manager, configure the vSphere cluster (${storage.bringup}), deploy and configure NSX, VCF Management Platform (VCF Operations), operations appliance, VCF Management Services. Plan ~4-6 hours for the run. On the Review page, download the JSON spec — it can be edited and re-uploaded from the Installer homepage for repeatable/automated runs. TechDocs: ${TECHDOCS.bringupWizard}`,
          'VCF Operations is deployed AT bring-up in VCF 9.1 (not Day-2). Only VCF Automation can be deferred indefinitely (Existing Component screen: "I have an existing VCF Automation instance, or I will deploy later"). VCF Operations can be deferred only short-term for custom network placement: the "Management Components Custom Networking" toggle (Network Options > Customize) defers VCF Operations + Automation — along with their cloud proxy and license server — until you run the wizard\'s third deployment path, "Deploy deferred components", onto the prepared vDS / NSX segment.',
          'Decide up front whether an external load-balancer VIP fronts the cluster (optional — without one you reach the cluster via the node FQDNs; there is no built-in cluster/floating IP) — VCF never provides the LB for Operations, so provision an external LB and add its FQDN to the cert SAN first if you want a VIP.',
          'The Installer warns (soft-stop) when the hosts leave less than 20% resource headroom over the deployment\'s requirement, and it auto-generates all component passwords — capture them via "Review Passwords" during/after the deploy.',
        ],
        acceptance: `Bring-up completes; vCenter, SDDC Manager, NSX, and VCF Operations healthy; ${storage.label} datastore online; auto-generated component passwords captured in the password vault.`,
      },
      {
        id: '5.4',
        title: 'Verify VCF Management Services, License Server & Cloud Proxy',
        tasks: [
          'These ARE part of the automatic bring-up in VCF 9.1 — the Installer deploys VCF Management Services (VCF services runtime, identity broker, fleet and SDDC lifecycle, software depot, telemetry) with the instance, a unified Cloud Proxy is "configured by default by the VCF Installer", and a License Server is "automatically deployed as part of the installation". Plan their FQDNs/IPs BEFORE bring-up, and after bring-up verify them in VCF Operations. (The manual "deploy VCF Management Services and License Server" TechDocs procedure applies to the 9.0 -> 9.1 upgrade path only; on 9.1.1 its Components Installation dialog adds a Deployment network picker, where 9.1.0 needed the SDDC Manager API for a non-management network.)',
          'The License Server needs a unique FQDN resolving to an IP outside the VCF services-runtime range (IPv4 only). The Cloud Proxy stays on the VM-Management network and needs ports 443 / 4505 / 4506 to VCF Operations (see 07-firewall-ports.md). Licenses are applied fleet-wide later (E8 8.5) — within the 90-day evaluation period that starts at bring-up.',
        ],
        acceptance: 'VCF Management Services + License Server up and healthy after bring-up; the License Server FQDN resolves to an IP outside the services-runtime range; the Cloud Proxy is collecting.',
      },
    ],
  },
  {
    id: 'E6',
    title: 'Management domain configuration',
    owner: 'Platform + Network + Security',
    stories: [
      noNs
        ? { id: '6.1', title: 'NSX north-south (none: not configured)', tasks: [
            'No north-south is built for the management domain in this scope: skip the Edge cluster + Tier-0 (Centralized) and the Distributed Transit Gateway + VNA cluster (Distributed). NSX Manager from bring-up stays in place; it is part of every VCF instance.',
            `If a later need appears (an NSX Overlay Segment or NSX VPC placement for the Day-2 fleet, or overlay networking in the management domain), add Centralized or Distributed connectivity then. TechDocs: ${TECHDOCS.centralized} ; ${TECHDOCS.distributed}`,
          ], acceptance: 'Management networking confirmed VLAN-backed and routed by the physical fabric; no Edge cluster, Tier-0, Transit Gateway or VNA cluster expected in the as-built.' }
        : distributed
        ? { id: '6.1', title: 'NSX north-south (Distributed connectivity)', tasks: [
            'The Distributed Transit Gateway (DTGW) distributes routing to the hypervisors — no centralized Edge cluster, no Tier-0, no BGP.',
            'Attach the DTGW to the external VLAN planned in story 1.2 — the VLAN every ESX host in the domain reaches — with its gateway CIDR routed by the physical fabric and the routable external IP block advertised upstream.',
            'Configure the private transit-gateway block (in 9.1 it must be a /16).',
            `Deploy the Virtual Network Appliance (VNA) cluster — 2 appliances minimum for HA, each with an FQDN + static IP on the ESX Management subnet — which gives the DTGW its stateful services (NAT/SNAT); enable default outbound NAT against it if planned. A VNA cluster is not a small Edge cluster: no Tier-0 or Tier-1 runs on it. TechDocs: ${TECHDOCS.distributed}`,
          ], acceptance: 'DTGW up on the external VLAN; the fabric routes its gateway CIDR and advertises the external IP block; the VNA cluster is healthy on 2+ nodes; north-south including stateful services (NAT/SNAT) reachable end to end.' }
        : { id: '6.1', title: 'NSX north-south (Centralized connectivity)', tasks: [`Deploy the NSX Edge cluster + Tier-0 gateway; establish BGP peering to the ToRs; verify north-south routes. (A stretched Edge is only possible under Centralized connectivity — see 03-multi-az-prep.md section D.) TechDocs: ${TECHDOCS.centralized}`], acceptance: 'Edge cluster + Tier-0 deployed; BGP peering to the ToRs established; north-south routes advertised and reachable.' },
      {
        id: '6.2',
        title: 'Certificates (optional / partial here)',
        tasks: [
          'Optional here: you can replace certificates for the components deployed so far, but the full CA-signed replacement is usually done once all components exist — after the Day-2 fleet — so the whole fleet is certified in one pass (see E8 story 8.5).',
        ],
      },
      sel.day2 && sel.day2Components.identityBroker
        ? {
            id: '6.3',
            title: 'Identity & roles (optional, not recommended here)',
            tasks: [
              'Optional and not recommended at this stage: you can bind vCenter SSO directly to AD/LDAP for early management access, but the recommended approach is fleet-wide SSO via the VCF Identity Broker — already deployed at bring-up with the management services, configured Day-2 (see E8 8.5 / 05-day2-deployments.md). Prefer deferring identity to Day-2; only bind vCenter SSO here if you genuinely need AD admin access before the fleet is up, then map admin/operator/viewer groups.',
            ],
          }
        : {
            id: '6.3',
            title: 'Identity & roles (vCenter SSO)',
            tasks: [
              `Bind vCenter SSO to AD/LDAP and map the admin/operator/viewer groups. (The Identity Broker itself is deployed at bring-up regardless, but broker-based fleet SSO is not in this scope — tick it under the Day-2 fleet if you want federated fleet SSO configured instead. TechDocs: ${TECHDOCS.identityProvider})`,
            ],
            acceptance: 'vCenter SSO bound to AD/LDAP; admin/operator/viewer groups mapped and tested with an AD login.',
          },
      {
        id: '6.4',
        title: 'Backup & lifecycle',
        tasks: [`Configure SFTP backups — including each vCenter's file-based backup, set manually in that vCenter's management interface (VAMI); VCF does not configure it for you. Connect the depot for fleet lifecycle (SDDC Manager already has its own depot from bring-up — this is the fleet-wide LCM depot, not a re-do). TechDocs: ${TECHDOCS.backups}`],
        acceptance: 'A test SFTP backup completes — for SDDC Manager AND for every vCenter (VAMI schedule set); fleet-lifecycle depot connected. (North-south routing is verified in 6.1; certificates, identity & licensing are finalized Day-2 — see E8 8.5.)',
      },
    ],
  },
  ];
}

// ---- Management-domain stretch (E7) ----------------------------------------
// Stretch sequence is kept consistent with a stretched WLD (E9):
// fabric/networks → commission second-AZ hosts → witness → stretch.

const E7_MGMT_STRETCH: Epic = {
  id: 'E7',
  title: 'Stretch the management domain',
  owner: 'Network + Architect + Storage',
  stories: [
    {
      id: '7.1',
      title: 'Inter-AZ fabric',
      tasks: ['Verify <5 ms RTT, ≥10 Gbps, MTU 9000, HA L3 gateway between AZs.'],
      acceptance: 'Inter-AZ link measured under 5 ms RTT, at least 10 Gbps, MTU 9000 end-to-end; HA L3 gateway between AZs verified.',
    },
    {
      id: '7.2',
      title: 'Build the AZ2 network pool, then install, configure & commission the second-AZ hosts',
      tasks: [
        'Broadcom lists these as two separate, ordered prerequisites: create the network pool for AZ2 (vMotion + vSAN VMkernel networks) before commissioning, since the commission call binds each host to a pool by ID.',
        `Image the AZ2 management hosts with the supported ESXi ISO (see the VCFHostPreparation repo — ${HOST_PREP_REPO} — to prep + commission hosts quickly); configure the per-AZ management network (IP / VLAN / gateway), DNS, NTP, and root; then commission them into SDDC Manager, into the AZ2 network pool, ready for the stretch.`,
      ],
      acceptance: 'AZ2 network pool created; AZ2 hosts reachable on their per-AZ management network with the matched ESXi build; commissioned into that pool and available in SDDC Manager.',
    },
    {
      id: '7.3',
      title: 'Witness site (management)',
      tasks: [`Deploy the vSAN witness appliance for the management cluster at the third site (its own — a vSAN witness serves only one stretched cluster); route it to both AZ ESX-management networks. TechDocs: ${TECHDOCS.witness}`],
      acceptance: 'Management witness appliance deployed at the third site and reachable from both AZ ESX-management networks.',
    },
    {
      id: '7.4',
      title: 'Stretch the cluster',
      tasks: [
        'SDDC Manager does the stretch for you: submit a stretch JSON spec via the SDDC Manager API (API-only — no UI workflow) and VCF builds the fault domains (AZ1 preferred / AZ2 secondary / witness), balances hosts across the AZs, and flips the datastore storage policy to site mirroring (stretched, ~2× capacity). You just supply the inputs from 7.1–7.3: an AZ2 network pool, the commissioned AZ2 hosts (equal count per AZ), and the witness. It will not stretch if the cluster shares a vSAN storage policy with another cluster, has DPU-backed hosts, has L3-different subnets within an AZ, or has vSphere Supervisor enabled (enable Supervisor only after the stretch). Ref: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/stretching-clusters.html and 03-multi-az-prep.md.',
        'Edge cluster before or after the stretch — both are supported, so the order is a design choice (this plan defaults to edges first, story 6.1, to verify north-south while still single-AZ). If the cluster already hosts an NSX Edge cluster, set isEdgeClusterConfiguredForMultiAZ: true in the stretch spec (set wrong, the edge-specific AZ configuration is skipped). Deploying an Edge cluster onto an already-stretched cluster is equally supported — new edge nodes are placed on AZ1 hosts. Either way the stretched Edge Overlay + Uplink networks must exist (03-multi-az-prep.md section D; Centralized connectivity only).',
      ],
      acceptance: 'SDDC Manager reports the cluster stretched; vSAN healthy and storage-policy compliant (site mirroring); isolating one AZ keeps VMs running on the surviving site.',
    },
  ],
};

// ---- Day-2 fleet (E8) ------------------------------------------------------

// Day-2 fleet epic — the VCF Automation story (8.2) is generated from the
// selection's automation choices (deploy? / network placement), and the Avi LB
// choice adds its own story (8.3). Both the single-node and HA models ship a
// built-in (native) L4 load balancer that serves the cluster VIP — an external
// LB in front is an optional post-deployment addition, never a requirement
// (TechDocs design library: VCF Automation Load Balancing Design).
function day2Epic(sel: Selection): Epic {
  // License Hub can pull this epic into scope on its own: a fleet may need it
  // for a Supervisor Avi LB with no Day-2 fleet work selected at all. In that
  // case emit ONLY the licensing stories - the user did not ask for Day-2. (#213)
  if (!sel.day2) {
    return {
      id: 'E8',
      title: 'Licensing prerequisites (vDefend / Avi)',
      owner: 'Platform',
      stories: [licenseHubDeployStory('8.1', sel)],
    };
  }
  const a = sel.automation;
  let automationStory: Story;
  let aviStory: Story | null = null;
  if (!a.deploy) {
    automationStory = {
      id: '8.2',
      title: 'VCF Automation (deferred — not deployed)',
      tasks: ['VCF Automation is deferred at this Day-N pass (it is the one fleet component you can skip from bring-up to Day-N). Deploy it later when needed.'],
    };
  } else {
    const p = AUTOMATION_PLACEMENTS.find((x) => x.value === a.placement) ?? AUTOMATION_PLACEMENTS[0];
    const sizeInfo = AUTOMATION_MODELS.find((m) => m.value === a.model) ?? AUTOMATION_MODELS[0];
    const ha = sizeInfo.nodes > 1;
    const modelText = ha
      ? `${a.model} size — ${sizeInfo.nodes}-node ${sizeInfo.model} cluster behind the cluster VIP of VCF Automation's built-in load balancer (no external load balancer required). Size is what selects this: medium/large deploy 3 nodes, small deploys 1`
      : `${a.model} size — single node (${sizeInfo.model} model, no load balancer needed). Resizing to medium or large later automatically scales out to 3 nodes`;
    const vpc = a.placement === 'vpc';
    // Non-shared placements at Day-N: on 9.1.0 the Add VCF Automation wizard
    // has no network picker, so they are API-only; 9.1.1 adds a port-group
    // picker and individual IPs to the wizard (#425). (The VCF Installer's
    // "deploy deferred components" path can place on a prepared vDS/NSX segment
    // from a UI, but that happens at bring-up.)
    const nonMgmt = a.placement !== 'shared';
    const tasks = nonMgmt ? [
      vpc
        ? `Create the NSX VPC and its subnet FIRST, and confirm it has realised in vCenter as a distributed portgroup — it has no MoRef until it appears there. Note the subnet's gateway address with prefix.`
        : `Build the ${p.label} FIRST — ${p.text} — and confirm it is visible in vCenter as a portgroup; it has no MoRef until it appears there. Note its gateway address with prefix.`,
      `Deploy as a ${modelText}. The route depends on the version. VCF 9.1.1 and later: in the Day-N Add VCF Automation wizard (VCF Operations), Parameters → "Port group for VCF management traffic" → SELECT NETWORK and pick the target port group; the "VCF services runtime nodes IP pool" takes a CIDR or 5 individual IPs (per William Lam's 9.1.1 screenshots — https://williamlam.com/2026/10/vcf-9-1-1-new-ui-support-for-deploying-vcf-management-services-vcfms-vcf-automation-vcfa-on-non-management-networks.html — not yet verified in this repo). VCF 9.1.0: the wizard has NO network picker and always uses the management network, so go through the FLEET LCM API (also the fallback on 9.1.1+): POST /fleet-lcm/v1/components/validations, then POST /fleet-lcm/v1/components. See 05-day2-deployments.md section D.`,
      `If this placement was known before bring-up, the VCF Installer's "deploy deferred components" path could have placed it from the UI instead (Management Components Custom Networking toggle) — worth checking which route applies before scripting anything.`,
      `API route only: capture networkMoId (Get-VDPortgroup one-liner), gatewayCidrIpv4 (gateway address WITH prefix), and exactly 5 IP addresses for ipv4Pool.addresses — no CIDR.`,
      `Create A + PTR for BOTH Automation FQDNs (appliance + its own services runtime) on the target network and OUTSIDE the 5-address pool — pre-validation resolves them, so they must exist before you start.`,
      `Confirm the return path from the target network to SDDC Manager, vCenter, VCF Operations, the identity broker, DNS and NTP. Pre-validation does NOT test this.`,
      `Confirm the Fleet Depot Service has synced the VCFA binaries INCLUDING the VCD Migration Engine component, or the deployment fails on missing binaries.`,
      `API route: watch the task under SDDC lifecycle (Build > Tasks > VCF Instances > <instance>), NOT Fleet lifecycle where wizard-driven tasks appear.`,
    ] : [
      `Deploy via SDDC Manager API or via VCF Operations as a ${modelText}. Network placement: ${p.label} — ${p.text} (see 05-day2-deployments.md section C). Set the services-runtime cluster CIDR.`,
      'Have BOTH VCF Automation FQDNs resolving before you start: the Automation appliance FQDN AND Automation\'s own "VCF services runtime" FQDN (lowercase, A + PTR). This is a second, separate FQDN from the fleet VCF Management Services runtime created at bring-up — TechDocs and the workbook use the identical label for both.',
      'Both of those FQDNs must resolve to discrete VM Management IPs that fall OUTSIDE the /29 you enter as the "VCF services runtime nodes CIDR" — the wizard enforces this. Budget the /29 (3 node IPs + 2 buffer, IP-only, no DNS records) PLUS 2 separate IPs for the FQDNs.',
    ];
    if (a.placement === 'overlay' && sel.connectivity === 'distributed') {
      tasks.push('This fleet uses Distributed connectivity (no centralized Edge cluster), but the NSX Overlay Segment placement needs an NSX Edge cluster + Tier-0 + Tier-1 for the fleet segment — deploy that Edge cluster first, or pick the Dedicated Management / NSX VLAN Segment placement instead (see 05-day2-deployments.md section C).');
    }
    if ((a.placement === 'overlay' || a.placement === 'vpc') && sel.connectivity === 'none') {
      tasks.push(`The management domain has no NSX north-south in this scope, but the ${p.label} placement needs it to route to the management components — add Centralized or Distributed connectivity first (E6 6.1), or pick the Shared / Dedicated Management or NSX VLAN Segment placement instead (see 05-day2-deployments.md section C).`);
    }
    automationStory = {
      id: '8.2',
      title: `VCF Automation (${p.label}, ${a.model}${ha ? ' — HA, 3 nodes' : ' — 1 node'})`,
      tasks,
      acceptance: nonMgmt
        ? `VCF Automation deployed and healthy (${ha ? 'HA cluster reachable on its cluster VIP' : 'single-node'}) on the ${p.label}: node VMs on the target portgroup, the Provider Management UI answering at https://<appliance-fqdn>/provider, and login working with the local admin account set in the deployment spec. Allow generous time after the task reports success — 404 then 500 before the UI answers is the normal progression, not a fault.`
        : `VCF Automation deployed and healthy (${ha ? 'HA cluster reachable on its cluster VIP' : 'single-node'}) on the ${p.label}; services-runtime cluster CIDR set and non-overlapping.`,
    };
    if (a.aviLb) {
      aviStory = {
        id: '8.3',
        title: 'Avi Load Balancer in front of VCF Automation',
        tasks: [
          `Deploy the Avi controller cluster in the management domain via VCF Operations (lifecycle-managed) — its IPs/FQDNs/passwords are captured up front in prerequisites.md (Avi Load Balancer) and intake E16/F11. See Broadcom Deploy Avi Load Balancer from VCF Operations: ${AVI_LB_URL}`,
          'Configure the virtual service in front of VCF Automation: an external LB is an optional post-deployment addition — its pool points at the cluster VIP of Automation\'s built-in load balancer, which stays the ingress. The built-in LB is L4-only, so Avi in front is what adds SSL termination and keeps user/tenant access off the management network.',
        ],
        acceptance: 'Avi controller cluster healthy; the virtual service fronts VCF Automation and its published FQDN resolves to the Avi VIP.',
      };
    }
  }
  const c = sel.day2Components;
  const compNames = [
    c.logs ? 'Log Management' : null,
    c.networks ? 'VCF Operations for Networks' : null,
  ].filter(Boolean) as string[];
  const compList =
    compNames.length > 1 ? `${compNames.slice(0, -1).join(', ')} & ${compNames[compNames.length - 1]}` : compNames[0];

  const stories: Story[] = [
    { id: '8.1', title: 'Network placement', tasks: [`Decide Shared / Dedicated / NSX Overlay / NSX VLAN Segment / NSX VPC subnet for the Day-2 components; build the network if non-shared. Note that at Day-N on VCF 9.1.0 every non-shared placement is API-only (the Add VCF Automation wizard has no network picker); 9.1.1 adds a port-group picker to the wizard (see 05-day2-deployments.md section C). TechDocs: design models — ${TECHDOCS.fleetNetDesign} ; deployment guidance — ${TECHDOCS.customNetworking}`], acceptance: 'Chosen placement built (or the shared network confirmed); the segment/VLAN/VPC subnet is visible in vCenter, reachable, and the fleet FQDNs resolve.' },
    automationStory,
  ];
  // Ordering (#213): the hub must exist and hold licences BEFORE any Avi
  // controller is built, and the controller can only be onboarded after it
  // exists - so the two licensing stories bracket the Avi deploy. Suffixed IDs
  // keep every existing 8.x key stable for saved tracker progress.
  if (licenseHubNeeded(sel)) stories.push(licenseHubDeployStory('8.2a', sel));
  if (aviStory) {
    stories.push(aviStory);
    stories.push(
      sel.aviLicensing === 'cloud'
        ? aviCloudLicensingStory('8.3b', 'the Avi controller for VCF Automation')
        : licenseHubEndpointStory('8.3a', 'the Avi controller for VCF Automation'),
    );
  }
  if (compNames.length) {
    stories.push({
      id: '8.4',
      title: `Optional fleet components: ${compList}`,
      tasks: [
        `Deploy the selected optional fleet components: ${compList}. Each needs its FQDN + reserved IP with forward/reverse DNS in place (see 05-day2-deployments.md section B).`,
        ...(c.logs
          ? [
              'Forward SDDC Manager\'s own logs to Log Management: this is not automated in VCF 9.0/9.1.0 (from 9.1.1 it is configured in VCF Operations, see 05-day2-deployments.md section B.6). Open TCP 9543 from SDDC Manager to Log Management, then run the deploy_vcf_ops_logs_agent.sh script from Broadcom KB 396643 as root on SDDC Manager, checking the certificate it asks you to trust (see 05-day2-deployments.md section B.6). Re-run it after Story 8.5 replaces the Log Management certificate. KB: https://knowledge.broadcom.com/external/article/396643/deploy-and-configure-vcf-operations-for.html',
            ]
          : []),
      ],
      acceptance: `Each selected Day-2 component healthy; the fleet-management health (synthetic) check passes.${c.logs ? ' SDDC Manager logs arrive in Log Management (vcf_component tags such as lcm and domainmanager).' : ''}`,
    });
  }
  stories.push({
    id: '8.5',
    title: 'Certificates, identity & licensing (full fleet)',
    tasks: [
      c.identityBroker
        ? `Now that all components exist, do the full CA-signed certificate replacement across the whole fleet. Select components in bulk and work through Generate CSRs -> sign -> Replace With Configured CA Certificate, but run it in staggered batches: each rotation triggers automated retrust across dependent components, and the UI makes you acknowledge that one batch must finish before the next starts — budget settling time between batches. The replace step reuses the LAST generated CSRs, so regenerate if a SAN or FQDN changed. Then complete fleet SSO via the VCF Identity Broker (configuration, not deployment — the broker has been running since bring-up; this is the recommended identity path, deferred from E6 6.3 — prep the AD/LDAP identity source and its gotchas first: see prerequisites.md, Identity source for the VCF Identity Broker), and apply licensing across the fleet (via VCF Operations). TechDocs: configure a CA — ${TECHDOCS.configureCa} ; configure an identity provider — ${TECHDOCS.identityProvider}`
        : `Now that all components exist, do the full CA-signed certificate replacement across the whole fleet. Select components in bulk and work through Generate CSRs -> sign -> Replace With Configured CA Certificate, but run it in staggered batches: each rotation triggers automated retrust across dependent components, and the UI makes you acknowledge that one batch must finish before the next starts — budget settling time between batches. The replace step reuses the LAST generated CSRs, so regenerate if a SAN or FQDN changed. Apply licensing across the fleet (via VCF Operations). Identity stays on the direct vCenter SSO AD/LDAP binding from E6 6.3 (broker-based fleet SSO is not in this scope — the bring-up Identity Broker stays unconfigured). TechDocs: configure a CA — ${TECHDOCS.configureCa}`,
    ],
    acceptance: c.identityBroker
      ? 'Every fleet endpoint presents a CA-signed cert with no trust warnings, with each rotation batch completed and settled before the next was started; AD/LDAP SSO via the Identity Broker works; licensing applied.'
      : 'Every fleet endpoint presents a CA-signed cert with no trust warnings, with each rotation batch completed and settled before the next was started; licensing applied.',
  });

  return {
    id: 'E8',
    title: 'Day-2 fleet deployment',
    owner: 'Platform',
    stories,
  };
}

// ---- Validation & handover (E10, always last) ------------------------------

/**
 * License Hub stories (#213). Two halves, deliberately separated because they
 * bracket the Avi deploy: the hub must EXIST and hold licences before a
 * controller is built, and the controller can only be ONBOARDED once it exists.
 * Deploying the hub is only step 2 of six — stopping there leaves a healthy,
 * fully-deployed, unlicensed fleet (prerequisites.md, License Hub).
 */
function licenseHubDeployStory(id: string, sel: Selection): Story {
  const hubAvi = aviOnHub(sel);
  const why = sel.vdefend
    ? hubAvi
      ? 'vDefend is in scope (vDefend is always licensed through the on-prem License Hub), and Avi is licensed through the same hub'
      : 'vDefend is in scope, and vDefend is always licensed through the on-prem License Hub (there is no cloud-licensing route for vDefend)'
    : 'Avi is licensed on-prem through the hub (not Cloud Licensing)';
  return {
    id,
    title: hubAvi ? 'License Hub — deploy and load licences (BEFORE any Avi controller)' : 'License Hub — deploy and load licences',
    tasks: [
      `Required because ${why}: License Hub licenses vDefend AND Avi, and it is its own appliance — outside VCF fleet management entirely (05-day2-deployments.md B.3). These steps are for License Hub 2.0, the current standalone OVA. A site still on 5.1.2 follows the SSP Installer flow in 15-license-hub.md instead; there is no upgrade path from 5.1.2 to 2.0.`,
      'BROWNFIELD GATE — do this first if the site already runs Avi on an older version: Avi 32.1.1 deprecates 25-character and YAML licences and gives them a strict 90-day grace period from initial boot / upgrade completion, and that limit OVERRIDES existing validity dates (licences valid until 2029 still stop). Upgrade the entitlement on the Broadcom Support Portal BEFORE upgrading Avi — it is one-way, an upgraded licence cannot be downgraded. Intake E16a.',
      'Obtain the software yourself: ONE file, the License Hub 2.0 OVA (~11 GB), from the Broadcom Support Portal — listed under VMware Avi Load Balancer -> Primary Downloads, not under vDefend. NOT depot-fed, unlike Avi. Keep the portal checksum; air-gapped sites carry the file in.',
      'Plan the addresses BEFORE requesting DNS: three IPs and two FQDNs — the appliance FQDN on its management IP, and a Kafka FQDN that must resolve to the SECOND address of a two-address contiguous IP pool. Add a non-routable internal cluster CIDR of at least 512 addresses (/23 or larger; the default 10.10.0.0/16 is fine unless the datacenter already uses it). The FQDNs and IP addresses cannot be changed after deployment.',
      'Create the DNS records BEFORE powering the appliance on. The Kafka FQDN is validated at first boot: a mismatch fails vsx-license-hub-deploy.service and no License Hub instance is created, while the appliance UI still looks healthy (15-license-hub.md has the journal check and the restart).',
      'Deploy the OVA: 6 vCPU / 12 GB / 256 GB on a DRS-enabled cluster with shared storage. The sysadmin, admin and audit passwords are 15-128 characters with lowercase, uppercase, number and special character; at most 3 DNS servers.',
      'Confirm the deployment in the appliance UI (https://<fqdn>:5480 -> Infrastructure -> License Hub Configuration), then open the License Hub service itself at https://<fqdn> — FQDN only, the IP address does not work there.',
      'Raise the NSX DFW EXCLUSION for the License Hub VM with the vDefend policy owner — a policy carve-out, not a firewall rule, and not the perimeter firewall team (07-firewall-ports.md section E).',
      'Register the hub with the Avi Cloud Console (portal.pulse.broadcom.com, outbound 443 — NOT on Broadcom\'s Public URLs list, so it is missing from an allowlist built from that page; License Hub has its own proxy setting). Choose connected or disconnected: disconnected is a file exchange plus a recurring usage-report / licence-refresh loop. Both modes need a Broadcom customer account — name who holds it.',
      'REGISTERED IS NOT LICENSED: download the licence file from the Avi Cloud Console and add it under Licenses. Registration brings no entitlement with it.',
      'Configure backup in the License Hub service (Backup and Restore): the SFTP target, its SSH public host key and an encryption passphrase, then RUN one backup. It holds endpoints, licence assignments, usage reports and platform configuration — NOT the licences or the Avi Cloud Console registration. A restore goes to a NEW appliance of the same version, deployed with the same FQDN, Kafka FQDN, management IP and IP pool, so record those four values and the passphrase.',
    ],
    acceptance:
      'License Hub appliance deployed and its instance shown as deployed under License Hub Configuration; the hub is registered with the Avi Cloud Console AND shows licences loaded under Licenses (not an empty list); backup is configured and proven by a run that shows Completed in Backup History, not by saving the configuration; the backup passphrase and the four deploy values a restore needs are recorded.',
  };
}

function licenseHubEndpointStory(id: string, what: string): Story {
  return {
    id,
    title: `License Hub — onboard ${what} and assign licences`,
    tasks: [
      `Onboard the ${what} as an endpoint in License Hub (Endpoint Management -> Onboard an Endpoint): Type = Avi Controller, endpoint name, connection type, the cluster IP/VIP/FQDN, plus that endpoint's ADMIN CREDENTIAL and its CERTIFICATE — the hub logs in to it, so have both to hand.`,
      'Assign licences to the endpoint from the hub.',
      'Switch the controller itself to On-prem License Hub (Administration -> Licensing). The controller does NOT discover the hub — deploying the hub is only half the job, and until this is done it reports 0 Used / 0 Available.',
      'Verify LICENSE USAGE, not the connectivity status: "Connected" with a fresh refresh timestamp still shows 0 Used / 0 Available if no licence file was loaded. A green indicator is not evidence of a licensed fleet.',
    ],
    acceptance: `${what} listed as an endpoint in License Hub with licences assigned; the controller shows On-prem License Hub connected AND a non-zero licence count under LICENSE USAGE.`,
  };
}

const AVI_LICENSING_URL = 'https://techdocs.broadcom.com/us/en/vmware-security-load-balancing/avi-load-balancer/avi-load-balancer-vmware-cloud-foundation/9-1/build-and-deploy-avi-91/license-management-for-avi-load-balancer.html';

/**
 * Avi on Cloud Licensing (#374): no License Hub, the controller registers
 * directly with the Avi Cloud Console. Same false-pass as the hub route: a
 * registered controller is not a licensed one until LICENSE USAGE shows it.
 */
function aviCloudLicensingStory(id: string, what: string): Story {
  return {
    id,
    title: `Avi Cloud Licensing — register ${what} with the Avi Cloud Console`,
    tasks: [
      `No License Hub on this route: ${what} registers directly with the Avi Cloud Console (portal.pulse.broadcom.com, outbound 443 from the controller, directly or through the controller's proxy setting — NOT on Broadcom's Public URLs list, so check the allowlist). A site that cannot reach it (disconnected / air-gapped) needs License Hub instead. TechDocs: ${AVI_LICENSING_URL}`,
      'BROWNFIELD GATE — if the site already runs Avi on an older version: Avi 32.1.1 gives 25-character and YAML licences a strict 90-day grace period that overrides existing validity dates. Upgrade the entitlement on the Broadcom Support Portal BEFORE upgrading Avi (one-way). Intake E16a.',
      'On the controller: Administration -> Licensing -> Cloud Licensing, and register it with the Avi Cloud Console using the Broadcom customer account — name who holds it.',
      'Usage is reported to the Avi Cloud Console automatically while connected; licence files come in 180-day increments unlocked by that usage data, so the outbound path must stay open, not just work on day one.',
      'Verify LICENSE USAGE on the controller, not the registration status: a non-zero used and available count is the test.',
    ],
    acceptance: `${what} registered with the Avi Cloud Console on Cloud Licensing, with a NON-ZERO used and available count under LICENSE USAGE; the outbound path to portal.pulse.broadcom.com is in the firewall/proxy allowlist.`,
  };
}

const E10_HANDOVER: Epic = {
  id: 'E10',
  title: 'Validation & handover',
  owner: 'Architect + all teams',
  stories: [
    { id: '10.1', title: 'Health check', tasks: ['Run a post-deploy health check of the live environment.'], acceptance: 'Post-deploy health check run; no critical findings (or all triaged).' },
    { id: '10.2', title: 'As-built', tasks: ['Capture the as-built (FQDNs, IPs, VLANs, passwords in the secret store).'], acceptance: 'As-built captured — FQDNs, IPs, VLANs recorded; passwords stored in the secret store.' },
    { id: '10.3', title: 'Handover', tasks: ['Walk the operations team through the platform and hand over.'], acceptance: 'Health check clean; as-built delivered; operations sign-off received.' },
  ],
};

// ---- Per-WLD epic (E9), non-stretched or stretched -------------------------

function wldEpicId(index: number): string {
  return index === 0 ? 'E9' : `E9-${index + 1}`;
}

function wldEpic(w: Wld, index: number, supervisorSize: SupervisorSize, aviLicensing: AviLicensing): Epic {
  const name = (w.name || `wld${index + 1}`).trim();
  const id = wldEpicId(index);
  const connectivity = w.connectivity;
  const distributed = connectivity === 'distributed';
  const noNs = connectivity === 'none';
  const hostPrep = `see the VCFHostPreparation repo — ${HOST_PREP_REPO} — to prep + commission hosts quickly`;
  // GPU hosts (#407): the NVIDIA host driver has to be in a vLCM image that is
  // already imported into the VCF Instance when the domain is created, so that
  // part rides on the host story; the per-host GPU configuration gets its own
  // story once the domain exists.
  const gpu = w.gpu !== 'none';
  const paif = w.gpu === 'paif';
  const pais = w.pais;
  const dark = (paif || pais) && w.paifConnectivity === 'disconnected';
  const gpuPrep = gpu
    ? [
        `GPU hosts (32-gpu-hosts.md): confirm each GPU on BOTH the Broadcom Compatibility Guide (ESXi 9.1, in the chosen mode) and NVIDIA's vGPU support matrix (a release with a VCF 9.1 package); enable SR-IOV in the BIOS for vGPU; build a vSphere Lifecycle Manager image with the NVIDIA host driver as a component in vCenter and import it into the VCF Instance (VCF Operations → Build → Lifecycle → Image Management → Import Image) BEFORE the domain is deployed, then select it there. TechDocs: ${TECHDOCS.vlcmImport}`,
        ...(paif
          ? ['Private AI Foundation: at least 3 GPU-enabled hosts in the initial cluster of the workload domain; for vGPU, select hosts whose NVIDIA vGPU state is Ready when you deploy.']
          : []),
      ]
    : [];
  const gpuPrepAccept = gpu ? ` GPU image (NVIDIA host driver component) imported into the VCF Instance${paif ? '; at least 3 GPU hosts commissioned' : ''}.` : '';
  // North-south connectivity is this domain's own choice (intake H4) and — when
  // Supervisor is enabled — a hard prerequisite for activation, so the story
  // spells out the concrete build rather than naming the model.
  const connStory = (sid: string): Story => noNs ? {
    id: sid,
    title: 'WLD connectivity (none: no NSX north-south)',
    tasks: [
      'No NSX north-south for this domain: no Edge cluster, Tier-0 or BGP, and no Distributed Transit Gateway or VNA cluster. Its NSX Manager (shared or dedicated) is still deployed with the domain, but workload networks are VLAN-backed port groups routed by the physical fabric: trunk those VLANs and configure their gateways on the ToRs.',
      ...(w.supervisor
        ? ['This story is a prerequisite for vSphere Supervisor, which here runs on vSphere Distributed Switch (VDS) networking: plan the Supervisor management network and the workload networks as routed VLAN port groups, and use the Foundation Load Balancer or Avi (the built-in NSX/VPC load balancer needs NSX networking). See prerequisites.md, vSphere Supervisor.']
        : []),
    ],
    acceptance: `WLD healthy in SDDC Manager; workload VLANs trunked and routed by the fabric; workloads can be placed on VLAN-backed port groups${w.supervisor ? ' — and the VDS networking prerequisites for the Supervisor from this story are met' : ''}.`,
  } : {
    id: sid,
    title: `WLD connectivity (${distributed ? 'Distributed' : 'Centralized'})`,
    tasks: [
      ...(distributed
        ? [
            "Distributed connectivity — build the Distributed Transit Gateway (DTGW) on THIS domain's external VLAN: every ESX host in this domain must attach to it, with its gateway CIDR routed by the physical fabric and a routable external IP block advertised upstream. No Edge cluster, no Tier-0, no BGP.",
            'Configure this domain\'s private transit-gateway block (in 9.1 it must be a /16).',
            `Deploy this domain's VNA cluster — 2 appliances minimum for HA, each with an FQDN + static IP on the ESX Management subnet — for stateful services (NAT/SNAT). TechDocs: ${TECHDOCS.distributed}`,
            'These inputs are per-domain: a second Distributed workload domain needs its own external VLAN, external IP block and VNA cluster — not a share of the management domain\'s.',
          ]
        : [
            `Centralized connectivity — deploy this domain's NSX Edge cluster + Tier-0 gateway, peer BGP to the ToRs (Edge AS, ToR AS, peer IPs, BFD), and verify north-south routes. TechDocs: ${TECHDOCS.centralized}`,
          ]),
      ...(w.supervisor
        ? [
            'This story is a prerequisite for vSphere Supervisor: activation requires the north-south connectivity above to be up first (see prerequisites.md, vSphere Supervisor).' +
              (distributed
                ? ' Under VPC networking, also reserve the external IP block (routable, advertised upstream by the fabric — there is no BGP under Distributed connectivity) and the private transit-gateway block — in 9.1 that block must be a /16.'
                : ' Under NSX segment networking, also reserve the Supervisor ingress and egress CIDRs.'),
          ]
        : []),
    ],
    acceptance: `WLD healthy in SDDC Manager; north-south reachable — ${distributed ? 'DTGW up on the external VLAN, fabric routing confirmed, VNA cluster healthy on 2+ nodes, NAT/SNAT working' : 'Tier-0 + BGP routes advertised and reachable'}; workloads can be placed${w.supervisor ? ' — and the Supervisor prerequisites from this story are met' : ''}.`,
  };

  const stories: Story[] = w.stretched
    ? [
        { id: '9.1', title: 'WLD network prep (per-AZ)', tasks: ['Provision the per-WLD VLANs/subnets across both AZs (per-AZ networks) and the 5 IPs the WLD consumes on the mgmt VM-mgmt subnet.'], acceptance: 'Per-WLD VLANs/subnets provisioned across both AZs; the 5 mgmt-subnet IPs reserved; DNS in place.' },
        {
          id: '9.2',
          title: 'Build the AZ2 network pool, then prepare & commission the WLD hosts (both AZs)',
          tasks: [
            'Create the AZ2 network pool (vMotion + vSAN VMkernel networks) before commissioning — the commission call binds each host to a pool by ID.',
            `Image the WLD hosts in both AZs with the supported ESXi ISO (${hostPrep}); configure the per-AZ management networks, DNS, NTP; then commission them into SDDC Manager, into the AZ2 network pool.`,
            ...gpuPrep,
          ],
          acceptance: `AZ2 network pool created; WLD hosts in both AZs reachable, matched ESXi build, commissioned into that pool in SDDC Manager.${gpuPrepAccept}`,
        },
        { id: '9.3', title: 'Deploy the WLD', tasks: ['vCenter + NSX (shared or dedicated) + first cluster.'], acceptance: 'WLD deployed; its vCenter + NSX healthy; first cluster online in SDDC Manager.' },
        {
          id: '9.4',
          title: 'WLD witness',
          tasks: [`Deploy a dedicated vSAN witness appliance for THIS WLD at the third site. A witness serves only ONE stretched cluster, so each stretched WLD needs its own, separate from the management witness (the shared-witness feature is 2-node-cluster only, not stretched). Route it to both AZ ESX-management networks. TechDocs: ${TECHDOCS.witness}`],
          acceptance: 'Dedicated WLD witness deployed at the third site and reachable from both AZ ESX-management networks.',
        },
        {
          id: '9.5',
          title: 'Stretch the WLD cluster',
          tasks: [
            "SDDC Manager stretches it for you, same as the management stretch — a JSON spec via the SDDC Manager API builds the fault domains, balances the per-AZ hosts, and sets the site-mirroring storage policy. Supply the AZ2 network pool, the commissioned WLD hosts (equal per AZ), and this WLD's witness. The management domain must already be stretched (E7) before any workload-domain cluster can be stretched, and the WLD cluster must not have vSphere Supervisor enabled yet — stretch first, enable Supervisor after. Edge stretched only under NSX Centralized connectivity. Ref: https://techdocs.broadcom.com/us/en/vmware-cis/vcf/vcf-9-0-and-later/9-1/building-your-private-cloud-infrastructure/stretching-clusters.html",
          ],
          acceptance: 'SDDC Manager reports the WLD stretched; vSAN healthy and storage-policy compliant (site mirroring); isolating one AZ keeps VMs running on the surviving site.',
        },
        connStory('9.6'),
      ]
    : [
        { id: '9.1', title: 'WLD network prep', tasks: ['Provision the per-WLD VLANs/subnets (Step 1) and the 5 IPs the WLD consumes on the mgmt VM-mgmt subnet.'], acceptance: 'Per-WLD VLANs/subnets provisioned; the 5 mgmt-subnet IPs reserved; DNS in place.' },
        {
          id: '9.2',
          title: 'Prepare & commission the WLD hosts',
          tasks: [`Image the WLD hosts with the supported ESXi ISO (${hostPrep}); configure the management network, DNS, NTP; then commission them into SDDC Manager.`, ...gpuPrep],
          acceptance: `WLD hosts reachable, matched ESXi build, commissioned in SDDC Manager.${gpuPrepAccept}`,
        },
        { id: '9.3', title: 'Deploy the WLD', tasks: ['vCenter + NSX (shared or dedicated) + first cluster.'], acceptance: 'WLD deployed; its vCenter + NSX healthy; first cluster online in SDDC Manager.' },
        connStory('9.4'),
      ];

  // The connectivity story is the last one built above — name it now, before
  // the optional GPU / Supervisor stories are appended, so the Supervisor
  // stories point at the exact prerequisite in this epic.
  const connStoryId = `9.${stories.length}`;

  if (gpu) {
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'GPU hosts: configure vGPU / passthrough',
      tasks: [
        `Per GPU host, in the vSphere Client of this domain's vCenter (maintenance mode + restart per host): vGPU → Configure → Hardware → Graphics → set each GPU to Shared Direct; passthrough → Configure → Hardware → DirectPath → Fixed/Dynamic DirectPath. Enable MIG per host if the plan uses it (MIG can't serve NVIDIA NIMs). TechDocs: ${TECHDOCS.gpuHosts}`,
        "vGPU: set vgpu.hotmigrate.enabled on this domain's vCenter (Configure → Advanced Settings) so vGPU VMs can vMotion.",
        'vGPU: stand up the NVIDIA License System instance and get the client configuration token into the guest templates — an unlicensed vGPU is degraded after 20 minutes. Guest drivers come from the SAME vGPU release as the host driver; passthrough guests use the public NVIDIA data center driver.',
        ...(paif
          ? []
          : ['VMs: add the vGPU profile (or the DirectPath device) to the VM templates the workloads are built from; install the matching guest driver in them.']),
      ],
      acceptance: 'Every GPU host compliant with the GPU image; nvidia-smi lists all GPUs; the devices are in the planned mode (Shared Direct / DirectPath, MIG as planned); a test vGPU VM powers on, gets an NVIDIA licence, and vMotions between two GPU hosts.',
    });
  }

  if (w.supervisor) {
    const connPrereq = noNs
      ? `no NSX north-south here, so VDS networking — the routed VLAN port groups for the Supervisor management and workload networks from story ${connStoryId}`
      : distributed
      ? `Distributed — the Distributed Transit Gateway + VNA cluster from story ${connStoryId}, plus the VPC external IP block and the /16 private transit-gateway block`
      : `Centralized — the Edge cluster + Tier-0 gateway from story ${connStoryId}, plus the Supervisor ingress/egress CIDRs`;
    // Supervisor activation requires a load balancer; which one is a per-WLD
    // choice. Avi must be fully deployed BEFORE activation (Avi-for-VCF 9.1
    // requirements), so it gets its own story ahead of the enablement story.
    if (w.supervisorLb === 'avi') {
      const cloudText = noNs
        ? 'create a vCenter cloud (the Supervisor uses VDS networking; this domain has no NSX north-south) — Service Engine management on a dedicated VLAN port group (DHCP or a static IP pool in the controller); VIP/data network on a routed VLAN + IPAM profile'
        : distributed
        ? 'create the NSX Cloud connector with VPC mode enabled — Service Engine management on an overlay segment behind a Tier-1 with DHCP; VIPs come from the VPC external IP blocks'
        : 'create the cloud connector (NSX Cloud; a vCenter cloud if the Supervisor uses VDS networking) — Service Engine management on a dedicated VLAN or overlay segment (DHCP or a static IP pool in the controller); VIP/data network + IPAM profile';
      stories.push({
        id: `9.${stories.length + 1}`,
        title: 'Avi Load Balancer for Supervisor',
        tasks: [
          `Deploy the Avi controller cluster IN THE MANAGEMENT DOMAIN via VCF Operations, launched from THIS workload domain's Manage Components page (Build → Lifecycle → VCF Instances → domain) so it is associated with this WLD's NSX instance (lifecycle-managed; Avi 32.1.1+ binaries must be available from the depot). Controllers are SHARED by every workload domain on the same NSX Manager — a WLD with its own NSX instance needs its own set. Controller IPs/FQDN/passwords are captured up front in prerequisites.md (Avi Load Balancer) and intake E16/F11; create a local content library in the WLD vCenter for the Service Engine images. TechDocs: ${AVI_LB_URL}`,
          `Integrate Avi with the WLD networking: ${cloudText}. Service Engines are the part that runs in the workload domain — per cluster, minimum 2 for HA. All of this must be in place before Supervisor activation.`,
        ],
        acceptance: "Avi controller cluster healthy in the management domain and associated with this WLD's NSX instance; cloud connector connected; Service Engine management + VIP networks ready, so Supervisor activation can select Avi.",
      });
      // The controller exists now, so it can be onboarded and licensed. The hub
      // itself was deployed earlier in E8 (#213).
      stories.push(
        aviLicensing === 'cloud'
          ? aviCloudLicensingStory(`9.${stories.length + 1}`, "this workload domain's Avi controller")
          : licenseHubEndpointStory(`9.${stories.length + 1}`, "this workload domain's Avi controller"),
      );
    }
    const lbPrereq =
      w.supervisorLb === 'avi'
        ? 'the Avi Load Balancer from the previous story is deployed and its cloud connector + Service Engine/VIP networks are ready'
        : w.supervisorLb === 'flb'
          ? 'deploy the Foundation Load Balancer first — the platform-packaged lightweight L4 load balancer (one or two VMs in an active/passive pair) that covers Supervisors on VDS networking without an external appliance'
          : "the NSX / VPC networking path's built-in load balancer serves the Supervisor — no extra load-balancer appliance to deploy";
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Enable vSphere Supervisor',
      tasks: [
        `Prerequisites first: this WLD's ${noNs ? 'networks' : 'north-south connectivity'} must already be in place (${connPrereq}) and a load balancer is available — Supervisor activation requires both. Load balancer chosen here: ${lbPrereq}. Full prerequisite checklist (5 consecutive control-plane IPs, API FQDN + DNS, per-networking-path IP blocks — in 9.1 the VPC transit-gateway block must be a /16 — DRS/HA, storage policies, Kubernetes content): see prerequisites.md, vSphere Supervisor.`,
        `Create the vSphere Zones in vCenter (vCenter → vSphere Zones → Add New vSphere Zone), one cluster per zone: three zones for a multi-zone Supervisor, one compatible cluster for single-zone. Do this before activation — the wizard selects zones, it does not create them, and the single- vs multi-zone choice cannot be reversed afterwards. All clusters in a zone must be on the same vDS.`,
        `Enable vSphere Supervisor with a ${supervisorSize} control plane; provide the Supervisor management network, API-server FQDN(s), and the workload / service CIDRs. TechDocs: ${TECHDOCS.supervisor}`,
      ],
      acceptance: 'Supervisor enabled and Ready; the control plane is reachable on its VIP; namespaces can be created.',
    });
  }

  if (paif) {
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Private AI Foundation: licence, SSO and vCenter Linking',
      tasks: [
        `Connect this domain's vCenter and NSX Manager to the VCF Identity Broker of the VCF Instance (VCF Operations → Manage → Identity & Access → the instance → Component Configuration → Configure component). TechDocs: ${TECHDOCS.paifWld}`,
        "Add this domain's vCenter to the management vCenter's group in vCenter Linking (VCF Operations → Operate → Administration → Configurations → vCenter Linking) — the Private AI Foundation licence capacity is only allocated once they are linked.",
        "Assign the VMware Private AI Foundation with NVIDIA add-on licence to this domain's vCenter (VCF Operations → Manage → Licensing → Licenses & Registration → Version 9+ → Assign Add-on License). Assign it to the management domain as well only if you use the guided deployment workflow in the vSphere Client.",
      ],
      acceptance: "This domain's vCenter + NSX on fleet SSO; its vCenter linked with the management vCenter; the Private AI Foundation add-on licence assigned to the domain.",
    });
    stories.push({
      id: `9.${stories.length + 1}`,
      title: `Private AI Foundation: NVIDIA licensing and access${dark ? ' (DLS)' : ''}`,
      tasks: [
        dark
          ? 'Deploy the NVIDIA Delegated License Service (DLS) appliance (in this workload domain or the management domain), register it on the NVIDIA Licensing Portal, bind and install a licence server on it, and generate the client configuration token. Give it an IP/FQDN, an owner and a backup: every vGPU workload on the dark site depends on it.'
          : 'Configure a License Service instance on the NVIDIA Licensing Portal and generate the client configuration token (vGPU).',
        `Generate an NGC API key for pulling NVIDIA AI Enterprise containers${dark ? ' (used on the bastion host)' : ''}. TechDocs: ${TECHDOCS.paifPdf}`,
      ],
      acceptance: `${dark ? 'DLS appliance running and registered; ' : ''}client configuration token and NGC API key in hand, stored in the secret store.`,
    });
    if (dark) {
      stories.push({
        id: `9.${stories.length + 1}`,
        title: 'Private AI Foundation: dark-site staging infrastructure',
        tasks: [
          'Plan the outside staging first, because it is the hard part: every image is prepared and hosted OUTSIDE before it crosses the gap, and it is a lot of data (the Ubuntu mirror alone is at least 800 GB, plus the GPU Operator, NGC containers, deep learning VM image, VKr images and models). Size the outside storage for the full set plus a refresh, size the inside copies (Harbor, web server, content libraries) to match, and time a test transfer early.',
          'Bastion host (internet side: Docker, Helm, VCF Consumption CLI) and admin host (inside the air gap, reaching the workload domain vCenter, the Supervisor and the local registry: Docker, VCF Consumption CLI, kubectl, ORAS), same Linux image, or one combined DMZ host; agree how .tar bundles cross the gap. Reuse the hosts from the Supervisor air-gapped build if they exist (20-supervisor-image-registry.md).',
          'Web server reachable from the VKS clusters: an Ubuntu package mirror (at least 800 GB; a partial mirror is allowed for passthrough-only) with its custom-repo.list index file, and the vGPU guest drivers (.run/.zip, with an index file) / data center drivers (.run) for deep learning VMs.',
          'Bastion allowlist: pais-docker.packages.broadcom.com, packages.broadcom.com, helm.ngc.nvidia.com, nvcr.io, archive.ubuntu.com, plus the NGC catalog, the Broadcom Support Portal and the NVIDIA Licensing Portal. Name an owner and a refresh routine per artifact: nothing updates by itself on a dark site.',
        ],
        acceptance: 'Bastion and admin hosts working; web server serving the Ubuntu mirror and the guest drivers with their index files; transfer path across the gap tested.',
      });
    }
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Private AI Foundation: VM classes and GPU reservations',
      tasks: [
        'DirectPath Profile per GPU device (for classes with GPU reservation), then the VM classes with the vGPU or passthrough profile (Private AI Foundation > Set Up Environment); same non-zero reservation and limit for CPU and memory, full memory reservation; 64-bit MMIO settings for passthrough GPUs mapping more than 16 GB.',
        'Reserve VM classes per Supervisor zone. Keep one host worth of GPU capacity unreserved for failover, and group GPUs of the same type per cluster (a reserved namespace needs one GPU type on one cluster).',
      ],
      acceptance: 'VM classes for every planned GPU profile exist; reservations set per zone with failover capacity left free.',
    });
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Private AI Foundation: Harbor and content libraries',
      tasks: [
        `Platform Harbor registry: the Harbor service in VCF Automation (9.1), otherwise the Harbor Supervisor Service. Projects for the PAIF artifacts and Private AI Services, a robot account for model galleries, and on 9.1.1 a public project for deep-learning-container. Size it for ${dark ? 'the mirrored containers and GPU Operator, ~40 GB for Private AI Services, and the models' : 'the models in the Private AI Services model galleries'}.`,
        dark
          ? 'VKr content library (Ubuntu edition): subscribed to your own software depot (https://depot-fqdn/depot-service/content-gateway/PROD/COMP/VKR/lib.json), filled with the VCF Download Tool (09-binary-depot.md). Deep learning VM library: local, with the .ova from the Broadcom Support Portal.'
          : 'VKr content library with the Ubuntu edition of the Kubernetes releases. Deep learning VM library subscribed to https://dl.broadcom.com/<download_token>/PROD/COMP/DLVM/<version>/lib.json.',
      ],
      acceptance: 'Harbor up with its projects and robot account, its CA trusted by the Supervisor; Ubuntu VKr and deep learning VM images visible in their content libraries.',
    });
    if (dark) {
      stories.push({
        id: `9.${stories.length + 1}`,
        title: 'Private AI Foundation: mirror the artifacts into the dark site',
        tasks: [
          'On the bastion, run the resource mirroring utility (Broadcom KB 388470) for the NVIDIA GPU Operator and the deep learning VM workload containers; carry the .tar files across and push them into the Harbor project from the admin host.',
          'Push the Ubuntu custom-repo.list index into the Harbor project (oras push .../resources/custom-repo.list:1.0) so VCF Automation deployments find the mirror.',
        ],
        acceptance: 'GPU Operator chart and images, DL workload containers and the Ubuntu index file present in Harbor; a test pull from the admin host succeeds.',
      });
    }
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Private AI Foundation: VCF Automation organization and catalog items',
      tasks: [
        'VCF Automation org (17-vcfa-tenant-config.md for the base setup): All Apps organization on VPC networking (public, transit gateway and VPC private IP ranges); region with storage classes named the same on every vCenter; region quota on the GPU zone with finite limits, the VM classes and the reserved VM classes; a project + namespace (a namespace class holds non-reserved OR reserved GPU VM classes, not both); the deep learning VM content library.',
        'Run the Private AI Foundation Quickstart (prepare both deep learning VMs and VKS, even if only one is used): project and namespace, the NVIDIA client configuration token, optionally Data Services Manager. On 9.1.1 swap tkg-gpu-console for deep-learning-container in the AI Kubernetes Cluster blueprint; update its GPU Operator from the end-of-life v25.3.1 to v26.3.1 (Broadcom KB 439984).',
      ],
      acceptance: 'AI Workstation, Triton Inference Server, AI Kubernetes Cluster (and DSM Database) catalog items deploy successfully, each getting a GPU and an NVIDIA licence.',
    });
  }

  // Private AI Services (#424) is its own per-domain option: on GPU hosts with the
  // Private AI Foundation stories above, on GPU hosts without them (no Quickstart),
  // or CPU-only on a domain with no GPUs (llama.cpp). The Private AI Foundation
  // stories already cover licence, Harbor, VM classes and the dark-site staging;
  // without them the stories below do.
  if (pais) {
    const cpuOnly = !gpu;
    if (!paif) {
      stories.push({
        id: `9.${stories.length + 1}`,
        title: 'Private AI Services: licence and prerequisites',
        tasks: [
          "Licence: Private AI Services releases are available under a VMware Private AI Foundation with NVIDIA licence (Private AI Services release notes), so an install without the Quickstart and without GPUs still needs it. Follow the licence steps of the Private AI Foundation workload-domain workflow for this domain's vCenter (Identity Broker SSO, vCenter Linking, the add-on licence assignment: VCF Operations → Manage → Licensing → Licenses & Registration → Version 9+ → Assign Add-on License); Broadcom's Private AI Services pages do not say they can be skipped. NVIDIA licences (NVIDIA License System) are a separate layer and only apply to vGPU.",
          cpuOnly
            ? "Compute model: CPU-only, no GPU hosts in this domain. The llama.cpp image delivered with Private AI Services is CPU-only; Broadcom's CPU examples (Gemma 3 1B/4B, GPT-OSS, Nemotron Nano) run on endpoints of 16 vCPU / 128 GB RAM, so size the hosts and VM classes for that. An instance that only consumes remote models needs no GPU capacity at all (design requirement PAIF-PL-RCMD-PAIS-028)."
            : 'Compute model: GPU hosts, without the Private AI Foundation Quickstart. Use the GPU host stories of this epic for the host driver and per-host GPU configuration; the Quickstart catalog items are not needed for Private AI Services. An instance that only consumes remote models needs no GPU capacity (design requirement PAIF-PL-RCMD-PAIS-028).',
          "Consumption route: either a VCF Automation All Apps organization and project (guided enablement, VCF Automation as OIDC provider; Broadcom's setup workflow assumes VCF Automation is deployed), or a namespace created in vCenter with the service enabled by kubectl or, on 3.0, the Local Consumption Interface. For the second route the Private AI Services design page says: \"There is no VCF Automation dependency, and any Supervisor networking option can be used\", with tenancy by namespace segmentation. Decide now; it changes who owns the namespaces and which OIDC provider applies.",
        ],
        acceptance: 'Private AI Foundation add-on licence assigned to this domain; compute model (CPU-only or GPU) and consumption route (VCF Automation or vCenter namespaces) decided and written down.',
      });
      if (dark) {
        stories.push({
          id: `9.${stories.length + 1}`,
          title: 'Private AI Services: dark-site staging',
          tasks: [
            'Bastion host (internet side: Docker, Helm, VCF Consumption CLI) and admin host (inside the air gap, reaching the workload domain vCenter, the Supervisor and the local registry: Docker, VCF Consumption CLI, kubectl); agree how .tar bundles cross the gap. Reuse the hosts from the Supervisor air-gapped build if they exist (20-supervisor-image-registry.md).',
            'Bastion allowlist: pais-docker.packages.broadcom.com, packages.broadcom.com, helm.ngc.nvidia.com, nvcr.io, archive.ubuntu.com. Name an owner and a refresh routine per artifact: nothing updates by itself on a dark site.',
            "VKr content library for the Ubuntu edition of the Kubernetes releases, subscribed to your own software depot and filled with the VCF Download Tool (09-binary-depot.md): Broadcom's disconnected Private AI Services workflow lists it for every compute model, CPU-only included. Whether a Private AI Services-only site also needs the Ubuntu package mirror and driver web server of the Private AI Foundation dark-site story is not stated: confirm before skipping them.",
            'Harbor on the Supervisor as default registry (about 40 GB for Private AI Services), then use the separately distributed Private AI Services package: mirror it and the inference engines into Harbor with the artifact mirroring tool (AMT)' + (cpuOnly ? '.' : ', plus its GPU Operator package (the vGPU variant needs an NVAIE licence).'),
          ],
          acceptance: 'Bastion and admin hosts working; Harbor holds the Private AI Services package and inference engines; a test pull from the admin host succeeds.',
        });
      }
      stories.push({
        id: `9.${stories.length + 1}`,
        title: 'Private AI Services: VM classes and Harbor',
        tasks: [
          'VM classes for the model endpoints' + (cpuOnly ? ' (CPU-only: sized for the llama.cpp endpoints, for example 16 vCPU / 128 GB RAM)' : ' (vGPU or passthrough profile, as in the GPU stories of this epic)') + ', assigned to the namespace. Deploy Private AI Services in a namespace with at least 5 GHz of CPU reservation: its default components have minimal reservations and will not start without enough reserved resources (PAIF-PL-RCMD-PAIS-002).',
          'Harbor as the Supervisor default registry for the model galleries: the Harbor service in VCF Automation (9.1) or the Harbor Supervisor Service; a project and a robot account for model galleries.',
        ],
        acceptance: 'VM classes available in the namespace with the CPU reservation met; Harbor up with its project and robot account, its CA trusted by the Supervisor.',
      });
    }
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Private AI Services: install and activate',
      tasks: [
        'Choose 2.1 or 3.0. Data Services Manager in the management domain (always for 2.1; for 3.0 with knowledge bases and agents) with its Consumption Operator and an infrastructure policy; an OIDC provider (external or VCF Automation; NOT VCF SSO, which sits on a different network).',
        dark
          ? 'Dark site: use the separately distributed Private AI Services package; mirror it, the inference engines' + (cpuOnly ? '' : ' and its GPU Operator package') + ' into Harbor with the artifact mirroring tool (AMT)' + (paif ? ', passing the Ubuntu index file' : '') + '. Set Harbor as the Supervisor default registry.'
          : 'Install source: 3.0 from the VCF software depot via the regional Harbor (9.1.1), or from pais-docker.packages.broadcom.com with a Broadcom registry token added to the Supervisor (2.1 always from there).',
        "Install the Private AI Services Supervisor Service on this domain's Supervisor, then activate it per namespace (a VCF Automation organization namespace, or a vCenter namespace with kubectl or the Local Consumption Interface).",
      ],
      acceptance: 'Private AI Services installed and activated in a namespace; a model endpoint serves requests; users sign in through the OIDC provider.',
    });
  }

  // HCX migration (#443): the last stories of the domain, because the target
  // networks (Tier-1 / VPC) and capacity have to exist before workloads move in.
  if (w.hcx) {
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'HCX: deploy, pair and build the service mesh',
      tasks: [
        'Versions: VCF Operations HCX 9.x on BOTH sides. Upgrade or replace any HCX 4.x on the legacy side first: HCX 4.x crashes the vCenter 9.1 gateway (KB 450437), and 4.10.x / 4.11.x cannot pair with 9.x although the UI allows it (KB 427904). Check the legacy vSphere / NSX versions are within Technical Guidance in the Interoperability Matrix (product VCF Operations HCX). VMware Cloud on AWS pairings stay on HCX 4.x: settle them first.',
        'Plan: DNS records for both HCX Managers, IP ranges for the Management / Uplink / vMotion / Replication network profiles on both sides, the uplink MTU between the sites, capacity for the IX / NE (+ HA standby) / WAN-OPT appliances, and the firewall flows (UDP 4500 from the legacy uplinks to the VCF 9.1 uplinks; full list on ports.broadcom.com).',
        `Deploy the VCF 9.1-side HCX Manager from VCF Operations: Build → Lifecycle → VCF Instances → Binary Management (download VCF Operations HCX), then domain ${name} → Software Versions → Manage Components → VCF Operations HCX → Install.`,
        'Deploy the legacy-side HCX Manager from the same OVA and version, and connect it to the legacy vCenter (and to NSX only to extend NSX networks). No licence key: it inherits the VCF licence through the service mesh (KB 440126); Evaluation Mode until then is expected.',
        'Network profiles, then compute profiles, on BOTH HCX Managers. Then from the legacy HCX Manager: the site pair, and the service mesh (NE count per switch, NE HA if wanted). All tunnels up and diagnostics clean.',
      ],
      acceptance: 'Both HCX Managers on the same 9.x version; site pair and service mesh up with all tunnels green; the legacy side shows the inherited VCF licence.',
    });
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'HCX: extend networks and migrate the workloads',
      tasks: [
        'Network extension: legacy vDS port groups or NSX segments in the default project only, to a Tier-1 or VPC subnet in the default project of this domain (user-created NSX projects are not supported, KB 378638). MON once the gateway design allows it.',
        'Migration type per workload: Bulk (reboot at switchover), HCX vMotion (no downtime, one at a time, VM hardware version 9+), Replication Assisted vMotion (no downtime, in parallel; no vVols target), Cold, OS Assisted. Check hardware version, VMware Tools, EVC / CPU, RDMs and snapshots before each wave.',
        'Proof of concept (extend two test networks, live-migrate, test L2 over the extension, reverse-migrate, bulk-migrate), then the waves with switchover windows; keep legacy capacity until each wave is signed off.',
        'Cutover and decommission: unextend each network (the gateway moves to NSX), delete the service mesh, remove the site pair, retire the legacy HCX Manager; keep or remove the VCF-side HCX Manager and close the HCX firewall rules.',
      ],
      acceptance: 'All in-scope workloads running in this domain; extended networks unextended with their gateways on NSX; service mesh and site pair removed, or kept on purpose and documented.',
    });
  }

  // Disaster recovery (#444): after any HCX migration, because it protects the
  // workloads once they run in this domain.
  if (w.dr) {
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Protection and Recovery: deploy and pair the sites',
      tasks: [
        'Licence: replication with an RPO above 5 minutes is included with VCF; recovery plans (test, planned migration, failover, reprotect) need Site Recovery Manager, included with an active VCF or VVF subscription since 2 November 2026 (not with perpetual licences; until 9.1.3 use the term-limited key from the Support Portal, which expires 2 May 2027, KB 461219); an RPO under 5 minutes with vSAN replication needs Advanced Cyber Compliance.',
        'Design: the recovery site and its vCenter, DNS, NTP and AD run on their own; topology (1:1, or a shared site with a custom extension ID per pair); replication type per workload (vSphere Replication, vSAN replication: needs a vSAN ESA recovery cluster, or array-based through an SRA); no new vVols-based DR (9.1 is the last release that supports it); network strategy at the recovery site (re-IP or the same subnets) and an isolated test network; recovery-site capacity.',
        'Firewall: TCP 32032 from the protected site ESX hosts to the recovery site ESX hosts (enhanced replication), 443 and 5480 between the appliances, 443 to both vCenters (full list on ports.broadcom.com, products Protection and Recovery and vSphere Replication).',
        `Deploy one protection and recovery appliance per vCenter on both sites (vSphere Client: Deploy OVF Template; 8 vCPU, 24 GB RAM, about 800 GB; FQDN with forward and reverse DNS), the one on the protected site serving domain ${name}, and connect each to its own vCenter in the appliance management interface (port 5480).`,
        'Pair the sites: vSphere Client, vCenter, Configure, Protection and Recovery, Pair Sites. For vSAN replication also pair the clusters (the target must be vSAN ESA).',
      ],
      acceptance: 'Appliances on both sites connected to their vCenters; site pair up; the protection and recovery and vSAN snapshots and replication plug-ins visible in the vSphere Client; replication firewall flows tested.',
    });
    stories.push({
      id: `9.${stories.length + 1}`,
      title: 'Protection and Recovery: replicate, plan and test',
      tasks: [
        'Replication per workload: vSphere Replication (target datastore and policy, RPO, point-in-time instances; seed from existing replicas where possible), vSAN replication protection groups (schedules, retention, membership by VM tag), or array-based (SRA on both appliances, array pairs). Check each VM against the caveats: no PMem, disks under 62 TB, no 4Kn datastores, no shared VMDKs, no IO filter policies.',
        'Inventory mappings in both directions: networks (NSX segments or VPC subnets at the recovery site must exist), test network, folders, resources, storage policies, placeholder datastores.',
        'Protection groups and recovery plans: one plan per application or service plus a site-wide plan; priority groups and VM dependencies, IP customisation for re-IP, scripts and prompts for DNS and load balancer changes. Within the limits: 1,500 VMs per protection group, 2,000 VMs and 250 protection groups per plan, 250 plans, 5,000 protected VMs per appliance pair.',
        'Run a test of every recovery plan (then cleanup), and one planned migration in a maintenance window before go-live; agree the test cadence and who signs off the report.',
      ],
      acceptance: 'Every in-scope VM replicating within its RPO; every recovery plan tested with a clean report; one planned migration and reprotect completed; test cadence and owner agreed.',
    });
  }

  return {
    id,
    title: `Workload domain: ${name} — ${connectivityName(connectivity)}${w.stretched ? ', stretched' : ''}${paif ? ' + Private AI Foundation' : gpu ? ' + GPU hosts' : ''}${pais ? ' + Private AI Services' : ''}${w.supervisor ? ` + Supervisor${w.supervisorLb === 'avi' ? ' (Avi LB)' : ''}` : ''}${w.hcx ? ' + HCX migration' : ''}${w.dr ? ' + DR' : ''}`,
    owner: `Platform + Network${w.stretched ? ' + Storage' : ''}`,
    stories,
  };
}

// ---- Links to this site's own guides (#380) ---------------------------------
//
// One table instead of links scattered through the story text: each rule names
// an epic (E1..E10; every workload domain is E9) and optionally a story by title,
// and attaches absolute links to the published guides, so they still work once
// the plan is exported to Jira / Azure DevOps / GitLab. Story numbers in E9 shift
// with the selection, which is why stories are matched by title, not id.

export const DOCS_SITE = 'https://vcf-planning.hollebollevsan.nl';

function guide(title: string, slug: string, anchor = ''): GuideLink {
  return { title, url: `${DOCS_SITE}/docs/${slug}/${anchor ? `#${anchor}` : ''}` };
}

const GD = {
  netPlan: guide('Network / DNS / NTP / AD plan', '01-network-dns-plan'),
  netVlan: guide('Network plan: VLAN / subnet', '01-network-dns-plan', 'a-vlan--subnet-plan'),
  netNs: guide('Network plan: north-south connectivity', '01-network-dns-plan', 'b-north-south-connectivity-plan'),
  netDns: guide('Network plan: DNS', '01-network-dns-plan', 'c-dns'),
  netNtp: guide('Network plan: NTP', '01-network-dns-plan', 'd-ntp'),
  netCerts: guide('Network plan: certificates', '01-network-dns-plan', 'f-certificates'),
  intake: guide('Intake questionnaire', '02-intake'),
  intakeWld: guide('Intake: workload domain / cluster', '02-intake', 'h-workload-domain--cluster'),
  sizing: guide('Sizing', '04-sizing'),
  sizer: { title: 'Management domain sizer', url: `${DOCS_SITE}/tools/mgmt-sizing/` },
  workbook: guide('Workbook cell mapping', 'workbook-cell-mapping'),
  prereq: guide('Prerequisites gate', 'prerequisites'),
  prereqHw: guide('Prerequisites: hardware', 'prerequisites', 'hardware'),
  prereqStorage: guide('Prerequisites: principal storage', 'prerequisites', 'principal-storage'),
  prereqNet: guide('Prerequisites: network', 'prerequisites', 'network'),
  prereqCa: guide('Prerequisites: certificate authority', 'prerequisites', 'certificate-authority'),
  certs: guide('Certificates in VCF 9.1', '41-certificates'),
  prereqAd: guide('Prerequisites: Active Directory', 'prerequisites', 'active-directory'),
  prereqJump: guide('Prerequisites: jump host', 'prerequisites', 'jump-host'),
  jumpHostPs: guide('Jump host: PowerShell 7 and VCF PowerCLI', '42-jump-host-powershell'),
  prereqSignoff: guide('Prerequisites: sign-off', 'prerequisites', 'sign-off'),
  prereqLicence: guide('Prerequisites: VCF licensing (License Server)', 'prerequisites', 'vcf-licensing-license-server-and-registration'),
  firewall: guide('Firewall ports', '07-firewall-ports'),
  backup: guide('SFTP backup target', '08-backup-target'),
  depot: guide('Binary depot', '09-binary-depot'),
  coredump: guide('ESX coredump / Dump Collector', '11-esx-coredump'),
  sso: guide('Fleet SSO (VCF Identity Broker)', '12-sso-configuration'),
  shutdown: guide('Shutdown and startup runbook', '13-shutdown-startup'),
  multiAz: guide('Multi-AZ (stretched cluster) prep', '03-multi-az-prep'),
  multiAzWitness: guide('Multi-AZ prep: witness', '03-multi-az-prep', 'b-witness--third-site'),
  stretch: guide('Stretch execution runbook', '22-stretch-execution'),
  stretchFabric: guide('Stretch runbook: inter-AZ fabric', '22-stretch-execution', '1-manual--inter-az-fabric-before-any-of-this'),
  stretchPool: guide('Stretch runbook: AZ2 network pool + hosts', '22-stretch-execution', '2-manual--build-the-az2-network-pool-then-commission-the-hosts'),
  stretchWitness: guide('Stretch runbook: deploy the witness', '22-stretch-execution', '3-manual--deploy-the-witness'),
  stretchCall: guide('Stretch runbook: the stretch call', '22-stretch-execution', '4-api--the-stretch-call-itself'),
  stretchWld: guide('Stretch runbook: workload domain', '22-stretch-execution', 'workload-domain-same-pattern-one-precondition'),
  day2: guide('Day-2 deployments', '05-day2-deployments'),
  day2Placement: guide('Day-2: network placement', '05-day2-deployments', 'c-network-placement--the-options'),
  day2Vcfa: guide('Day-2: VCF Automation deployment method', '05-day2-deployments', 'd-vcf-automation--deployment-method'),
  day2Set: guide('Day-2: the deployable set', '05-day2-deployments', 'b-the-deployable-set'),
  logMgmt: guide('Log Management: getting logs in', '31-log-management'),
  vcfaTenant: guide('VCF Automation first-time tenant configuration', '17-vcfa-tenant-config'),
  vcfaSecure: guide('Securing external-facing VCF Automation', '19-securing-vcf-automation'),
  avi: guide('Avi Load Balancer deployment', '14-avi-load-balancer'),
  aviFirstLogin: guide('Avi: controller first-login setup', '14-avi-load-balancer', 'controller-first-login-setup'),
  aviVcfa: guide('Avi: VCF Automation external access', '14-avi-load-balancer', 'vcf-automation-externalcustomer-access'),
  aviSe: guide('Avi: Service Engine infrastructure', '14-avi-load-balancer', 'service-engine-infrastructure--cloud-content-library-and-se-group'),
  aviLicensing: guide('Avi: licensing', '14-avi-load-balancer', 'licensing'),
  hub: guide('License Hub deployment', '15-license-hub'),
  hub20: guide('License Hub 2.0 (standalone OVA)', '15-license-hub', 'license-hub-20-standalone-ova'),
  vdefend: guide('vDefend Security Services Platform', '18-vdefend-ssp'),
  hostCommission: guide('Host commissioning', '40-host-commissioning'),
  wldCreate: guide('Workload domain creation runbook', '23-workload-domain-creation'),
  wldNet: guide('WLD runbook: network prep', '23-workload-domain-creation', '1-manual--network-prep'),
  wldHosts: guide('WLD runbook: commission the hosts', '23-workload-domain-creation', '2-manual--commission-the-hosts'),
  wldDeploy: guide('WLD runbook: create the domain', '23-workload-domain-creation', '4-create-the-domain--wizard-primary-path'),
  gpu: guide('GPU hosts (NVIDIA vGPU / passthrough)', '32-gpu-hosts'),
  gpuImage: guide('GPU hosts: host driver in the cluster image', '32-gpu-hosts', '6-put-the-host-driver-into-the-cluster-image'),
  gpuDevices: guide('GPU hosts: configure the GPU devices', '32-gpu-hosts', '7-configure-the-gpu-devices-on-each-host'),
  gpuLicensing: guide('GPU hosts: NVIDIA licensing for the guests', '32-gpu-hosts', '8-nvidia-licensing-for-the-guests'),
  gpuLicences: guide('GPU hosts: licence layers', '32-gpu-hosts', '2-line-up-the-licences'),
  paif: guide('Private AI Foundation setup (connected and dark site)', '33-private-ai-foundation'),
  paifNvidia: guide('PAIF: NVIDIA licensing and access', '33-private-ai-foundation', '2-nvidia-licensing-and-access'),
  paifVmClasses: guide('PAIF: workload domain, hosts and VM classes', '33-private-ai-foundation', '3-the-workload-domain-hosts-and-vm-classes'),
  paifDarkHosts: guide('PAIF: bastion and admin hosts', '33-private-ai-foundation', '41-bastion-and-admin-hosts'),
  paifDarkArtifacts: guide('PAIF: what has to be staged, and where', '33-private-ai-foundation', '42-what-has-to-be-staged-and-where'),
  paifMirror: guide('PAIF: mirror into Harbor', '33-private-ai-foundation', '45-mirror-into-harbor'),
  paifLibraries: guide('PAIF: content libraries', '33-private-ai-foundation', '5-content-libraries'),
  paifVcfa: guide('PAIF: VCF Automation organization', '33-private-ai-foundation', '6-vcf-automation-organization'),
  paifHarbor: guide('PAIF: platform Harbor registry', '33-private-ai-foundation', '7-platform-harbor-registry'),
  paifQuickstart: guide('PAIF: catalog items (Quickstart)', '33-private-ai-foundation', '8-catalog-items-the-private-ai-foundation-quickstart'),
  paifServices: guide('PAIF: Private AI Services', '33-private-ai-foundation', '9-private-ai-services'),
  bringupJson: guide('Bring-up JSON: generate, validate, review', '35-bringup-json'),
  bringupJsonValidate: guide('Bring-up JSON: validate before bring-up', '35-bringup-json', '6-validate-before-bring-up'),
  hcx: guide('HCX migration from a legacy environment', '38-hcx-migration'),
  hcxVersions: guide('HCX: check the fit and the versions', '38-hcx-migration', '1-check-the-fit-and-the-versions'),
  hcxPlan: guide('HCX: plan IPs, DNS, networks, sizing, firewall', '38-hcx-migration', '3-plan-ips-dns-networks-sizing-firewall'),
  hcxMesh: guide('HCX: profiles, site pair and service mesh', '38-hcx-migration', '7-profiles-site-pair-and-service-mesh'),
  hcxExtend: guide('HCX: extend networks', '38-hcx-migration', '8-extend-networks'),
  hcxTypes: guide('HCX: choose a migration type', '38-hcx-migration', '9-choose-a-migration-type-per-workload'),
  hcxDecom: guide('HCX: decommission', '38-hcx-migration', '11-decommission-hcx'),
  dr: guide('Protection and Recovery: DR between two sites', '39-protection-and-recovery'),
  drLicence: guide('Protection and Recovery: decide the licence', '39-protection-and-recovery', '1-decide-the-licence'),
  drDesign: guide('Protection and Recovery: topology and replication type', '39-protection-and-recovery', '3-choose-the-topology-and-the-replication-type'),
  drPlan: guide('Protection and Recovery: plan IPs, capacity, networks, firewall', '39-protection-and-recovery', '4-plan-ips-dns-capacity-networks-firewall'),
  drPair: guide('Protection and Recovery: pair the sites', '39-protection-and-recovery', '6-pair-the-sites'),
  drReplicate: guide('Protection and Recovery: configure replication', '39-protection-and-recovery', '7-configure-replication'),
  drPlans: guide('Protection and Recovery: protection groups and recovery plans', '39-protection-and-recovery', '9-protection-groups-and-recovery-plans'),
  drTest: guide('Protection and Recovery: test, migrate, recover, reprotect', '39-protection-and-recovery', '10-test-migrate-recover-reprotect'),
  prereqDr: guide('Prerequisites: disaster recovery', 'prerequisites', 'disaster-recovery-with-protection-and-recovery-only-if-in-scope'),
  prereqHcx: guide('Prerequisites: HCX migration', 'prerequisites', 'hcx-migration-from-a-legacy-environment-only-if-in-scope'),
  paisStandalone: guide('PAIS without GPUs or the Quickstart', '33-private-ai-foundation', '91-without-gpus-or-without-the-quickstart'),
  prereqPaif: guide('Prerequisites: Private AI Foundation', 'prerequisites', 'private-ai-foundation-only-if-in-scope'),
  prereqGpu: guide('Prerequisites: GPU hosts', 'prerequisites', 'gpu-hosts-only-if-in-scope'),
  supervisor: guide('vSphere Supervisor enablement', '10-supervisor-enablement'),
  supervisorAvi: guide('Supervisor: Avi load balancer', '10-supervisor-enablement', '4-avi-load-balancer-only-if-used'),
  registry: guide('Supervisor / VKS image registry connectivity', '20-supervisor-image-registry'),
  artifacts: guide('Capturing configuration artifacts', '21-config-artifacts'),
  postDeploy: guide('Post-deploy settings check', '43-post-deploy-checks'),
  testPlan: { title: 'Test plan', url: `${DOCS_SITE}/tools/test-plan/` },
} satisfies Record<string, GuideLink>;

interface GuideRule {
  epic: string; // base epic id, e.g. 'E8' (all workload domains are 'E9')
  story?: RegExp; // story title; omitted = the epic itself
  guides: (sel: Selection) => GuideLink[];
}

const GUIDE_RULES: GuideRule[] = [
  { epic: 'E1', guides: () => [GD.netPlan] },
  { epic: 'E1', story: /^VLAN/, guides: () => [GD.netVlan] },
  { epic: 'E1', story: /^(BGP|Distributed Transit Gateway|North-south) plan/, guides: () => [GD.netNs] },
  { epic: 'E1', story: /^DNS & NTP/, guides: () => [GD.netDns, GD.netNtp] },
  { epic: 'E1', story: /^Certificates/, guides: () => [GD.netCerts, GD.prereqCa, GD.certs] },
  { epic: 'E2', guides: () => [GD.intake, GD.sizing] },
  { epic: 'E2', story: /^Role-based intake/, guides: () => [GD.intake] },
  { epic: 'E2', story: /^Sizing/, guides: () => [GD.sizer, GD.sizing] },
  { epic: 'E3', guides: () => [GD.workbook] },
  { epic: 'E3', story: /^Fill the P&P workbook/, guides: () => [GD.workbook] },
  { epic: 'E3', story: /^Generate the deployment JSON/, guides: () => [GD.bringupJson, GD.bringupJsonValidate] },
  { epic: 'E4', guides: () => [GD.prereq] },
  { epic: 'E4', story: /^Hardware ready/, guides: () => [GD.prereqHw, GD.prereqStorage, GD.sizer] },
  { epic: 'E4', story: /^Physical network/, guides: () => [GD.prereqNet, GD.netNs] },
  { epic: 'E4', story: /^Core services/, guides: () => [GD.firewall, GD.netDns, GD.prereqCa, GD.backup, GD.depot] },
  { epic: 'E4', story: /^Access & final/, guides: () => [GD.prereqJump, GD.jumpHostPs, GD.prereqSignoff] },
  { epic: 'E5', story: /^Install & configure the management hosts/, guides: () => [GD.coredump] },
  { epic: 'E5', story: /^Stage the VCF Installer/, guides: () => [GD.depot] },
  { epic: 'E5', story: /^Deploy the management domain/, guides: () => [GD.workbook] },
  { epic: 'E5', story: /^Verify VCF Management Services/, guides: () => [GD.prereqLicence, GD.firewall] },
  { epic: 'E6', story: /^NSX north-south/, guides: () => [GD.netNs] },
  { epic: 'E6', story: /^Certificates/, guides: () => [GD.prereqCa, GD.certs] },
  { epic: 'E6', story: /^Identity & roles/, guides: () => [GD.prereqAd, GD.sso] },
  { epic: 'E6', story: /^Backup & lifecycle/, guides: () => [GD.backup, GD.depot, GD.shutdown] },
  { epic: 'E7', guides: () => [GD.multiAz, GD.stretch] },
  { epic: 'E7', story: /^Inter-AZ fabric/, guides: () => [GD.stretchFabric] },
  { epic: 'E7', story: /^Build the AZ2 network pool/, guides: () => [GD.stretchPool, GD.hostCommission] },
  { epic: 'E7', story: /^Witness site/, guides: () => [GD.multiAzWitness, GD.stretchWitness] },
  { epic: 'E7', story: /^Stretch the cluster/, guides: () => [GD.stretchCall] },
  { epic: 'E8', guides: (sel) => [GD.day2, ...(sel.vdefend ? [GD.vdefend] : [])] },
  { epic: 'E8', story: /^Network placement/, guides: () => [GD.day2Placement] },
  { epic: 'E8', story: /^VCF Automation \((?!deferred)/, guides: () => [GD.day2Vcfa, GD.vcfaTenant, GD.vcfaSecure] },
  { epic: 'E8', story: /^Avi Load Balancer in front/, guides: () => [GD.avi, GD.aviFirstLogin, GD.aviVcfa] },
  { epic: 'E8', story: /^Optional fleet components/, guides: (sel) => [GD.day2Set, ...(sel.day2Components.logs ? [GD.logMgmt] : [])] },
  { epic: 'E8', story: /^Certificates, identity & licensing/, guides: () => [GD.certs, GD.sso] },
  { epic: 'E8', story: /^License Hub — deploy/, guides: (sel) => [GD.hub20, ...(sel.vdefend ? [GD.vdefend] : [])] },
  { epic: 'E9', guides: () => [GD.intakeWld, GD.wldCreate] },
  { epic: 'E9', story: /^WLD network prep/, guides: () => [GD.wldNet] },
  { epic: 'E9', story: /commission the WLD hosts/i, guides: () => [GD.wldHosts, GD.hostCommission] },
  // The GPU image itself is a task in the host story (it must exist before the
  // domain is deployed); its links live on the GPU story, since a rule sees the
  // whole selection and can't tell which WLD has GPUs.
  { epic: 'E9', story: /^GPU hosts/, guides: () => [GD.gpu, GD.prereqGpu, GD.gpuImage, GD.gpuDevices, GD.gpuLicensing] },
  { epic: 'E9', story: /^Private AI Foundation: licence, SSO/, guides: () => [GD.paif, GD.prereqPaif, GD.gpuLicences, GD.sso] },
  { epic: 'E9', story: /^Private AI Foundation: NVIDIA licensing/, guides: () => [GD.paifNvidia, GD.gpuLicensing] },
  { epic: 'E9', story: /^Private AI Foundation: dark-site staging/, guides: () => [GD.paifDarkHosts, GD.paifDarkArtifacts, GD.registry] },
  { epic: 'E9', story: /^Private AI Foundation: VM classes/, guides: () => [GD.paifVmClasses] },
  { epic: 'E9', story: /^Private AI Foundation: Harbor and content libraries/, guides: () => [GD.paifHarbor, GD.paifLibraries, GD.depot] },
  { epic: 'E9', story: /^Private AI Foundation: mirror the artifacts/, guides: () => [GD.paifMirror, GD.paifDarkArtifacts] },
  { epic: 'E9', story: /^Private AI Foundation: VCF Automation organization/, guides: () => [GD.paifVcfa, GD.paifQuickstart, GD.vcfaTenant] },
  { epic: 'E9', story: /^Private AI Services: licence and prerequisites/, guides: () => [GD.paisStandalone, GD.paifServices] },
  { epic: 'E9', story: /^Private AI Services: dark-site staging/, guides: () => [GD.paifDarkHosts, GD.paifDarkArtifacts, GD.paifMirror] },
  { epic: 'E9', story: /^Private AI Services: VM classes and Harbor/, guides: () => [GD.paifVmClasses, GD.paifHarbor] },
  { epic: 'E9', story: /^Private AI Services: install and activate/, guides: () => [GD.paifServices] },
  { epic: 'E9', story: /^HCX: deploy, pair/, guides: () => [GD.hcx, GD.prereqHcx, GD.hcxVersions, GD.hcxPlan, GD.hcxMesh] },
  { epic: 'E9', story: /^HCX: extend networks/, guides: () => [GD.hcxExtend, GD.hcxTypes, GD.hcxDecom] },
  { epic: 'E9', story: /^Protection and Recovery: deploy and pair/, guides: () => [GD.dr, GD.prereqDr, GD.drLicence, GD.drDesign, GD.drPlan, GD.drPair] },
  { epic: 'E9', story: /^Protection and Recovery: replicate, plan/, guides: () => [GD.drReplicate, GD.drPlans, GD.drTest] },
  { epic: 'E9', story: /^Build the AZ2 network pool/, guides: () => [GD.stretchPool, GD.hostCommission] },
  { epic: 'E9', story: /^Deploy the WLD/, guides: () => [GD.wldDeploy] },
  { epic: 'E9', story: /^WLD witness/, guides: () => [GD.multiAzWitness, GD.stretchWitness] },
  { epic: 'E9', story: /^Stretch the WLD/, guides: () => [GD.stretchWld] },
  { epic: 'E9', story: /^WLD connectivity/, guides: () => [GD.netNs] },
  { epic: 'E9', story: /^Avi Load Balancer for Supervisor/, guides: () => [GD.avi, GD.aviSe, GD.supervisorAvi] },
  { epic: 'E9', story: /^Enable vSphere Supervisor/, guides: () => [GD.supervisor, GD.registry] },
  // The licensing stories appear in E8 and in every Avi workload domain.
  { epic: '*', story: /^License Hub — onboard/, guides: () => [GD.hub, GD.aviLicensing] },
  { epic: '*', story: /^Avi Cloud Licensing/, guides: () => [GD.aviLicensing, GD.firewall] },
  { epic: 'E10', story: /^Health check/, guides: () => [GD.postDeploy, GD.testPlan] },
  { epic: 'E10', story: /^As-built/, guides: () => [GD.artifacts] },
  { epic: 'E10', story: /^Handover/, guides: () => [GD.shutdown] },
];

function attachGuides(e: Epic, sel: Selection): Epic {
  const base = e.id.split('-')[0];
  const pick = (story?: Story): GuideLink[] => {
    const out: GuideLink[] = [];
    for (const r of GUIDE_RULES) {
      if (r.epic !== base && r.epic !== '*') continue;
      if (story ? !(r.story && r.story.test(story.title)) : r.story) continue;
      for (const g of r.guides(sel)) if (!out.some((o) => o.url === g.url)) out.push(g);
    }
    return out;
  };
  const eg = pick();
  return {
    ...e,
    ...(eg.length ? { guides: eg } : {}),
    stories: e.stories.map((st) => {
      const sg = pick(st);
      return sg.length ? { ...st, guides: sg } : st;
    }),
  };
}

/** "Title: url · Title: url" for plain-text exports (CSV). */
export function guidesText(guides?: GuideLink[]): string {
  return (guides ?? []).map((g) => `${g.title}: ${g.url}`).join(' · ');
}

// ---- Assembly --------------------------------------------------------------

/** The epics that apply given a selection, in execution order. */
export function selectedEpics(sel: Selection): Epic[] {
  sel = normalizeSelection(sel);
  const out: Epic[] = coreEpics(sel);
  if (sel.mgmtStretched) out.push(E7_MGMT_STRETCH);
  // E8 is pulled in by Day-2 fleet work OR by License Hub being required at all
  // — otherwise a Supervisor-Avi-only fleet would have nowhere for the licensing
  // stories to live and they would silently vanish. (#213)
  if (sel.day2 || licenseHubNeeded(sel)) out.push(day2Epic(sel));
  sel.wlds.forEach((w, i) => out.push(wldEpic(w, i, sel.supervisorSize, sel.aviLicensing)));
  out.push(E10_HANDOVER);
  return out.map((e) => attachGuides(e, sel));
}

/** Human-readable scope label. */
export function typeLabel(sel: Selection): string {
  sel = normalizeSelection(sel);
  const parts: string[] = [`management${sel.mgmtStretched ? ' (stretched)' : ''}`];
  if (sel.day2) parts.push('Day-2 fleet');
  if (licenseHubNeeded(sel)) parts.push(sel.vdefend ? 'vDefend + License Hub' : 'License Hub');
  if (sel.wlds.length) {
    const n = sel.wlds.length;
    const stretched = sel.wlds.filter((w) => w.stretched).length;
    const stretchNote = stretched ? `, ${stretched} stretched` : '';
    parts.push(`${n} workload domain${n === 1 ? '' : 's'}${stretchNote}`);
  }
  return parts.join(' + ');
}

/** Comma-list of included epic ids, e.g. "E1–E6, E7, E8, E9, E10". */
export function includedEpicList(sel: Selection): string {
  return selectedEpics(sel)
    .map((e) => e.id)
    .join(', ')
    .replace('E1, E2, E3, E4, E5, E6', 'E1–E6');
}

// ---- Selection persistence ---------------------------------------------------

/**
 * localStorage key shared by the export tool (which writes the scope on every
 * change) and the tracker page (which reads it). The tracker deliberately has
 * no scope controls of its own.
 */
export const SELECTION_STORE_KEY = 'vcf9-plan-selection-v1';

/**
 * Coerce untrusted data (localStorage, a loaded progress file) into a valid
 * Selection: unknown fields are dropped, invalid values fall back to the
 * defaults, and the cross-choice constraints are re-applied. Returns null when
 * the data is not an object at all.
 */
export function coerceSelection(data: unknown): Selection | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const base = defaultSelection();
  const oneOf = <T extends string>(v: unknown, allowed: readonly string[], fb: T): T =>
    typeof v === 'string' && allowed.includes(v) ? (v as T) : fb;
  const bool = (v: unknown, fb: boolean): boolean => (typeof v === 'boolean' ? v : fb);
  const auto = (d.automation && typeof d.automation === 'object' ? d.automation : {}) as Record<string, unknown>;
  const comps = (d.day2Components && typeof d.day2Components === 'object' ? d.day2Components : {}) as Record<string, unknown>;
  const conn = oneOf<NsxConnectivity>(d.connectivity, NSX_CONNECTIVITY.map((c) => c.value), base.connectivity);
  const wlds: Wld[] = Array.isArray(d.wlds)
    ? d.wlds
        .filter((w): w is Record<string, unknown> => !!w && typeof w === 'object')
        .map((w, i) => ({
          name: typeof w.name === 'string' ? w.name : `wld${i + 1}`,
          stretched: bool(w.stretched, false),
          // Scopes saved before per-WLD connectivity carry only the top-level
          // value — fall back to it so an older plan reloads unchanged.
          connectivity: oneOf<NsxConnectivity>(w.connectivity, NSX_CONNECTIVITY.map((c) => c.value), conn),
          supervisor: bool(w.supervisor, false),
          supervisorLb: oneOf<SupervisorLb>(w.supervisorLb, SUPERVISOR_LBS.map((l) => l.value), 'builtin'),
          // Scopes saved while this was a plain checkbox carry true / false.
          gpu: w.gpu === true ? 'vms' : oneOf<GpuUse>(w.gpu, GPU_USES.map((g) => g.value), 'none'),
          paifConnectivity: oneOf<PaifConnectivity>(w.paifConnectivity, PAIF_CONNECTIVITY.map((c) => c.value), 'connected'),
          // Scopes saved before Private AI Services was its own option (#424) always
          // carried its story on a Private AI Foundation domain, so keep it there.
          pais: typeof w.pais === 'boolean' ? w.pais : w.gpu === 'paif',
          hcx: bool(w.hcx, false),
          dr: bool(w.dr, false),
        }))
    : base.wlds;
  return normalizeSelection({
    connectivity: conn,
    storage: oneOf(d.storage, STORAGE_TYPES.map((s) => s.value), base.storage),
    supervisorSize: oneOf(d.supervisorSize, SUPERVISOR_SIZES, base.supervisorSize),
    mgmtStretched: bool(d.mgmtStretched, base.mgmtStretched),
    day2: bool(d.day2, base.day2),
    automation: {
      deploy: bool(auto.deploy, base.automation.deploy),
      model: oneOf(
        LEGACY_AUTOMATION_MODELS[String(auto.model)] ?? auto.model,
        AUTOMATION_MODELS.map((m) => m.value),
        base.automation.model,
      ),
      placement: oneOf(auto.placement, AUTOMATION_PLACEMENTS.map((p) => p.value), base.automation.placement),
      aviLb: bool(auto.aviLb, base.automation.aviLb),
    },
    day2Components: {
      logs: bool(comps.logs, base.day2Components.logs),
      networks: bool(comps.networks, base.day2Components.networks),
      identityBroker: bool(comps.identityBroker, base.day2Components.identityBroker),
    },
    vdefend: bool(d.vdefend, base.vdefend),
    aviLicensing: oneOf<AviLicensing>(d.aviLicensing, AVI_LICENSING.map((l) => l.value), base.aviLicensing),
    wlds,
  });
}

// ---- Progress tracking ------------------------------------------------------

/**
 * Story-completion state: `${epicId}:${storyId}` (e.g. `E5:5.4`, `E9-2:9.3`)
 * mapped to the ISO date (YYYY-MM-DD) the story was marked done. Keys for
 * stories outside the current scope are kept (harmless) so progress survives
 * scope toggles.
 */
export type PlanProgress = Record<string, string>;

export function storyKey(epicId: string, storyId: string): string {
  return `${epicId}:${storyId}`;
}

/** Done/total story counts for the current scope, overall and per epic. */
export function progressStats(
  sel: Selection,
  progress: PlanProgress
): { done: number; total: number; perEpic: Record<string, { done: number; total: number }> } {
  const perEpic: Record<string, { done: number; total: number }> = {};
  let done = 0;
  let total = 0;
  for (const e of selectedEpics(sel)) {
    const pe = { done: 0, total: e.stories.length };
    for (const s of e.stories) if (progress[storyKey(e.id, s.id)]) pe.done += 1;
    perEpic[e.id] = pe;
    done += pe.done;
    total += pe.total;
  }
  return { done, total, perEpic };
}

// ---- Exporters -------------------------------------------------------------

export function buildMarkdown(sel: Selection, progress: PlanProgress = {}): string {
  const stats = progressStats(sel, progress);
  const L: string[] = [];
  L.push('# VCF 9.1 Deployment Plan');
  L.push('');
  L.push(`**Scope:** ${typeLabel(sel)}`);
  L.push(`**Epics included:** ${includedEpicList(sel)}`);
  if (stats.done > 0) L.push(`**Progress:** ${stats.done}/${stats.total} stories done`);
  L.push('');
  for (const e of selectedEpics(sel)) {
    const pe = stats.perEpic[e.id];
    const prog = stats.done > 0 ? `  ·  ${pe.done}/${pe.total} done` : '';
    L.push(`## ${e.id} — ${e.title}  ·  Owner: ${e.owner}${prog}`);
    if (e.guides) L.push(`Guides: ${e.guides.map((g) => `[${g.title}](${g.url})`).join(' · ')}`);
    L.push('');
    for (const s of e.stories) {
      const doneAt = progress[storyKey(e.id, s.id)];
      L.push(`- [${doneAt ? 'x' : ' '}] **Story ${s.id} — ${s.title}.**${doneAt ? ` _(done ${doneAt})_` : ''}`);
      for (const t of s.tasks) L.push(`  - ${t}`);
      if (s.acceptance) L.push(`  - _Acceptance:_ ${s.acceptance}`);
      if (s.guides) L.push(`  - _Guide:_ ${s.guides.map((g) => `[${g.title}](${g.url})`).join(' · ')}`);
    }
    L.push('');
  }
  L.push('_Generated with the ITQ VCF 9.1 deployment-plan export tool._');
  return L.join('\n');
}

function csvCell(v: string): string {
  // Neutralize formula-leading characters so a cell never executes as a
  // formula when the CSV is opened in Excel / Sheets.
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/**
 * Flat CSV for backlog import (Jira / Azure DevOps / GitLab). One row per epic,
 * story, and task; `Parent` references the parent row's Summary so importers can
 * rebuild the epic → story → task hierarchy.
 */
export function buildCsv(sel: Selection, progress: PlanProgress = {}): string {
  const header = ['Issue Type', 'Summary', 'Parent', 'Owner', 'Acceptance Criteria', 'Reference', 'Status', 'Done On'];
  const rows: string[][] = [header];
  for (const e of selectedEpics(sel)) {
    const epicSummary = `${e.id} ${e.title}`;
    rows.push(['Epic', epicSummary, '', e.owner, '', guidesText(e.guides), '', '']);
    for (const s of e.stories) {
      const storySummary = `${e.id}.${s.id.split('.').pop()} ${s.title}`;
      const doneAt = progress[storyKey(e.id, s.id)];
      rows.push(['Story', storySummary, epicSummary, e.owner, s.acceptance ?? '', guidesText(s.guides), doneAt ? 'Done' : 'Open', doneAt ?? '']);
      for (const t of s.tasks) {
        rows.push(['Task', t, storySummary, '', '', '', '', '']);
      }
    }
  }
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}
