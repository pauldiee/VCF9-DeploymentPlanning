// Ordered navigation manifest for the planning docs. The docs themselves carry
// no frontmatter (they double as GitHub-rendered .md), so labels, icons and the
// workflow order live here. `slug` matches the glob collection id (filename
// without extension).
//
// Two kinds of entry:
//   - Planning-flow items have a `step` ('Gate', 'Step 1', ...) and no `band`.
//     They render as the ordered "Planning flow" list.
//   - Reference build guides have a `band` (see REFERENCE_BANDS) and their `step`
//     mirrors the band name (used as the per-page eyebrow). They render grouped
//     by band under "Reference".
// Array order is the in-band display order, so keep related guides adjacent.
export interface NavItem {
  slug: string;
  step: string;
  label: string;
  icon: string; // Font Awesome Classic Solid name
  blurb: string;
  band?: string; // reference sub-group; absent for planning-flow items
}

// Render order for the reference bands.
export const REFERENCE_BANDS = [
  'Foundation services',
  'Build & expand',
  'Network & security services',
  'Supervisor & VKS',
  'VCF Automation',
  'Day-2 operations',
  'VVF / Standalone',
  'Reference data',
] as const;

export const NAV: NavItem[] = [
  {
    slug: 'prerequisites',
    step: 'Gate',
    label: 'Prerequisites',
    icon: 'clipboard-check',
    blurb: 'Environment gate: hardware, network, AD, DNS, NTP, CA. Fix reds before anything else.',
  },
  {
    slug: '01-network-dns-plan',
    step: 'Step 1',
    label: 'Network / DNS Plan',
    icon: 'diagram-project',
    blurb: 'One page, one meeting: VLANs, subnets, BGP, DNS, NTP, AD, certificates.',
  },
  {
    slug: '02-intake',
    step: 'Step 2',
    label: 'Intake',
    icon: 'list-check',
    blurb: 'Role-based questionnaire, grouped by who owns each answer.',
  },
  {
    slug: '04-sizing',
    step: 'Step 3',
    label: 'Sizing & Fit Check',
    icon: 'server',
    blurb: 'Interactive calculator: size the management fleet, check whether your hosts fit at N-1, and export or share the result.',
  },
  {
    slug: '03-multi-az-prep',
    step: 'If stretched',
    label: 'Multi-AZ Prep',
    icon: 'left-right',
    blurb: 'Extra prep for stretched vSAN: witness, latency budgets, capacity.',
  },
  {
    slug: '05-day2-deployments',
    step: 'Day-2',
    label: 'Day-2 Deployments',
    icon: 'layer-group',
    blurb: 'Fleet components deployed after bring-up: VCF Automation, Ops, and their network placement (Shared / Dedicated / NSX Overlay / VLAN Segment).',
  },
  {
    slug: '06-deployment-plan',
    step: 'Delivery',
    label: 'Deployment Plan',
    icon: 'sitemap',
    blurb: 'An agile work breakdown (epics, stories, tasks); build your deployment scope and export it to Markdown or a backlog CSV.',
  },

  // --- Reference: Foundation services -----------------------------------------
  {
    slug: '08-backup-target',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'Backup Target',
    icon: 'hard-drive',
    blurb: 'Build guide for the SFTP backup target every management component backs up to — building it, verifying it, and the field-notes gotchas.',
  },
  {
    slug: '09-binary-depot',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'Binary Depot',
    icon: 'box-archive',
    blurb: 'The offline depot and VCF Download Tool — build, feed, and connect the depot the platform installs and patches from.',
  },
  {
    slug: '42-jump-host-powershell',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'Jump Host PowerShell',
    icon: 'terminal',
    blurb: 'PowerShell 7 and VCF PowerCLI on the jump host, with and without internet access: what to install, the offline zip, checking the result, and why mixed PowerCLI versions break the import.',
  },
  {
    slug: '35-bringup-json',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'Bring-up JSON',
    icon: 'file-code',
    blurb: 'Generate, validate and review the VCF Installer JSON specification before bring-up: the wizard download, VCF.JSONGenerator, the API schema, the validation dry run, and handling the file as a secret.',
  },
  {
    slug: '11-esx-coredump',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'ESX Coredump',
    icon: 'bug',
    blurb: 'Build guide for the ESXi network Dump Collector: enable the service on vCenter, point every host at it, verify.',
  },
  {
    slug: '12-sso-configuration',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'SSO Configuration',
    icon: 'key',
    blurb: 'Configure fleet SSO via the VCF Identity Broker: the identity provider, per-product federation, role mapping, and verification.',
  },

  {
    slug: '41-certificates',
    step: 'Foundation services',
    band: 'Foundation services',
    label: 'Certificates',
    icon: 'certificate',
    blurb: 'Certificates in VCF 9.1: what VCF Operations manages, choosing the CA, preparing a Microsoft CA, Configure CA for Fleet, the batched certificate pass, renewal and expiry, and trust elsewhere.',
  },

  // --- Reference: Build & expand ----------------------------------------------
  {
    slug: '40-host-commissioning',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Host Commissioning',
    icon: 'server',
    blurb: 'Commissioning ESX hosts into a VCF instance: network pool and host prep, the storage type per host, the vSphere Client wizard, the SDDC Manager API, VCFHostPreparation, decommission/recommission and common failures.',
  },
  {
    slug: '44-iscsi-boot-hosts',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'iSCSI-Boot Hosts',
    icon: 'hard-drive',
    blurb: 'ESX hosts that boot from an iSCSI LUN: the two boot methods ESX 9.1 supports, which route into VCF fits each (bring-up, commissioning, converge), host preparation, the reboot test, and ESX 9 halting on boot-device loss.',
  },
  {
    slug: '45-overlay-after-converge-and-import',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Overlay After Converge/Import',
    icon: 'circle-nodes',
    blurb: 'A converge or import on 9.1 leaves the hosts without NSX TEPs by design: why, whether you need overlay, and adding dedicated TEPs by hand in NSX Manager (TEP pool, Transport Node Profile, SDDC Manager sync), plus the 9.1.2 converge-time spec.',
  },
  {
    slug: '23-workload-domain-creation',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Workload Domain Creation',
    icon: 'cubes',
    blurb: 'Manual prep (network pool, commissioned hosts, DNS) vs the creation wizard/API: page-by-page walkthrough, plus the DomainCreationSpec JSON path for LACP or no-cluster domains.',
  },
  {
    slug: '24-cluster-creation',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Cluster Creation',
    icon: 'object-group',
    blurb: 'Adding a cluster to an existing workload domain: network pool + commissioned hosts, then the vSphere Client Create SDDC Cluster wizard (or the API), including the 9.1.1+ vDS-reuse rules.',
  },
  {
    slug: '25-cluster-expansion',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Cluster Expansion',
    icon: 'square-plus',
    blurb: 'Adding hosts to an existing cluster via the vSphere Client Add Unassigned Hosts wizard, and what it does (and does not) automate per storage type.',
  },
  {
    slug: '22-stretch-execution',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Stretch Execution',
    icon: 'route',
    blurb: 'Manual steps vs the one-call stretch API: AZ2 hosts, witness, network pool, then the PATCH that does the rest — for management and workload domains.',
  },
  {
    slug: '28-memory-tiering',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Memory Tiering',
    icon: 'memory',
    blurb: 'Use a local NVMe device as a second memory tier: is it a fit, picking and sizing the drive, keeping it out of vSAN, enabling it per cluster or host, mirroring, encryption, monitoring and failure behaviour.',
  },
  {
    slug: '32-gpu-hosts',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'GPU Hosts',
    icon: 'microchip',
    blurb: "NVIDIA GPUs for vGPU or passthrough: picking the mode, the licences it pulls in, checking the card on both Broadcom's and NVIDIA's lists, the host driver in the vLCM image, and per-host GPU configuration.",
  },
  {
    slug: '33-private-ai-foundation',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Private AI Foundation',
    icon: 'brain',
    blurb: 'Private AI Foundation above the GPU hosts, connected or on a dark site: NVIDIA licensing (DLS), VM classes, content libraries, the VCF Automation org, Harbor, the artifacts to stage, the Quickstart and Private AI Services.',
  },
  {
    slug: '36-paif-dark-site-walkthrough',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'PAIF dark-site build',
    icon: 'brain',
    blurb: 'Step-by-step for a disconnected Private AI Foundation build: bastion and admin hosts, the KB 388470 mirroring script, Ubuntu mirror and index file, driver server, VKr library and the Private AI Services artifact mirroring tool.',
  },
  {
    slug: '37-paif-connected-runbook',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'PAIF connected runbook',
    icon: 'brain',
    blurb: 'Checklist runbook for a connected Private AI Foundation build: tokens, licence service, VM classes, the VCF Automation organization, the Quickstart and installing Private AI Services.',
  },
  {
    slug: '29-single-pnic-build',
    step: 'Build & expand',
    band: 'Build & expand',
    label: 'Single-pNIC Builds',
    icon: 'ethernet',
    blurb: 'Management (or the whole host) on one fabric-redundant pNIC: three worked layouts with their API-only bring-up specs, validation snags, the HA warning, a fabric failover test, and matching later hosts.',
  },

  // --- Reference: Network & security services ---------------------------------
  {
    slug: '15-license-hub',
    step: 'Network & security services',
    band: 'Network & security services',
    label: 'License Hub',
    icon: 'certificate',
    blurb: 'Deploy License Hub for vDefend and Avi subscription licensing — both the 2.0 standalone OVA and 5.1.2 SSP Installer flows — and the post-deploy registration chain.',
  },
  {
    slug: '14-avi-load-balancer',
    step: 'Network & security services',
    band: 'Network & security services',
    label: 'Avi Load Balancer',
    icon: 'scale-balanced',
    blurb: 'Deploy Avi Load Balancer from VCF Operations: the wizard, first-login controller setup, and the licensing chain.',
  },
  {
    slug: '18-vdefend-ssp',
    step: 'Network & security services',
    band: 'Network & security services',
    label: 'vDefend SSP',
    icon: 'shield-virus',
    blurb: 'Deploy the vDefend Security Services Platform from the SSP Installer and configure it first time: form factors and footprint, the deploy wizard, onboarding NSX Manager, and activating Security Intelligence / NDR / Malware Prevention.',
  },

  // --- Reference: Supervisor & VKS --------------------------------------------
  {
    slug: '10-supervisor-enablement',
    step: 'Supervisor & VKS',
    band: 'Supervisor & VKS',
    label: 'Supervisor',
    icon: 'dharmachakra',
    blurb: 'Enable a vSphere Supervisor on a workload domain: the pre-flight gate, the Centralized Transit Gateway, Avi, the content library, and the wizard screen by screen.',
  },
  {
    slug: '20-supervisor-image-registry',
    step: 'Supervisor & VKS',
    band: 'Supervisor & VKS',
    label: 'Supervisor Image Registry',
    icon: 'boxes-stacked',
    blurb: 'The runtime container-image supply chain for Supervisor / VKS: direct, proxy (Supervisor + TkgServiceConfiguration + the no-proxy list), and the fully air-gapped path (the VCF Software Depot OCI registry, imgpkg relocation, the depot image proxy).',
  },

  // --- Reference: VCF Automation ----------------------------------------------
  {
    slug: '17-vcfa-tenant-config',
    step: 'VCF Automation',
    band: 'VCF Automation',
    label: 'VCFA Tenant Config',
    icon: 'building',
    blurb: 'First-time VCF Automation tenant/org config from the Login Provider Manual setup: create a region, an external IP block, an external connection, and an organization with its Avi integration.',
  },
  {
    slug: '19-securing-vcf-automation',
    step: 'VCF Automation',
    band: 'VCF Automation',
    label: 'Securing VCFA',
    icon: 'user-shield',
    blurb: 'Hardening for an external-facing (Pattern 3) VCF Automation instance: the Transit Gateway firewall, the DFW exclusion-list sequence, IP-based portal locking, the Avi WAF policy, and the Avi management-plane Tier-1 firewall.',
  },

  // --- Reference: Day-2 operations --------------------------------------------
  {
    slug: '13-shutdown-startup',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Shutdown / Startup',
    icon: 'power-off',
    blurb: 'The ordered fleet shutdown and startup runbook: the 11-step management sequence, the fleet-level VCF Operations rule, shared NSX, and the infrastructure VMs that go last.',
  },
  {
    slug: '43-post-deploy-checks',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Post-Deploy Checks',
    icon: 'clipboard-check',
    blurb: 'The settings a fresh VCF 9.1 fleet can be green without: vCenter and NSX backups, restore-critical secrets, evaluation licence, certificate renewal, identity expiry dates, NTP, coredump, alerting, depot. Filtered by what you deployed, with PowerCLI checks.',
  },
  {
    slug: '21-config-artifacts',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Config Artifacts',
    icon: 'file-export',
    blurb: 'Pull re-submittable spec JSON out of a built VCF 9.1 instance (bring-up spec, Fleet LCM components, Supervisor export, the NSX policy hierarchy), then sanitise, parameterise and validate it into reusable templates.',
  },
  {
    slug: '16-remove-components',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Remove Components',
    icon: 'trash-can',
    blurb: 'Cleanly remove and reinstall optional Day-N fleet components — Log Management, Real-time Metrics, VON, Depot Service, Identity Broker, VCF Automation — via cleanup_component.py.',
  },
  {
    slug: '31-log-management',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Log Management Sources',
    icon: 'file-lines',
    blurb: 'Getting logs into Log Management on VCF and VVF 9.1: whether your platform can run it, the deploy, which sources send on their own and which need an agent, agent secrets, and the firewall flows.',
  },
  {
    slug: '38-hcx-migration',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'HCX Migration',
    icon: 'truck-moving',
    blurb: 'Moving workloads from a legacy vSphere or VCF environment into VCF 9.1 with VCF Operations HCX: versions on both sides, the deploy, licensing, service mesh, network extension and migration types.',
  },
  {
    slug: '39-protection-and-recovery',
    step: 'Day-2 operations',
    band: 'Day-2 operations',
    label: 'Protection and Recovery',
    icon: 'shield-halved',
    blurb: 'Disaster recovery between two VCF 9.1 sites: the licence decision, replication types, deploying and pairing the appliances, mappings, recovery plans, and testing, failover and failback.',
  },

  // --- Reference: VVF / Standalone --------------------------------------------
  {
    slug: '27-vcf-operations-ha-cloud-proxy-vvf',
    step: 'VVF / Standalone',
    band: 'VVF / Standalone',
    label: 'VCF Ops VVF Deployment',
    icon: 'clone',
    blurb: 'No Fleet LCM in VVF/standalone to deploy VCF Operations for you: OVA-deploy each node by hand, run the setup wizard, enable HA, and deploy/register a Cloud Proxy and a License Server.',
  },
  {
    slug: '26-vcf-operations-vvf-vcenter',
    step: 'VVF / Standalone',
    band: 'VVF / Standalone',
    label: 'VCF Ops VVF Post-Deploy Config',
    icon: 'id-badge',
    blurb: 'No Fleet LCM in VVF/standalone: the vCenter adapter (role, service account, permission), renaming a node hostname, service-account password expiry, and AD/LDAP authentication sources.',
  },

  // --- Reference: Reference data ----------------------------------------------
  {
    slug: '30-ops-logs-sizing',
    step: 'Reference data',
    band: 'Reference data',
    label: 'Ops & Logs Planning',
    icon: 'chart-line',
    blurb: 'Companion to the official VCF Operations Sizing Estimator: what Log Management and Real-Time Metrics add to the services runtime (workers, IPs, VIPs), Cloud Proxies per site, a quick VCF Operations estimate, and where the estimator and TechDocs disagree.',
  },
  {
    slug: '07-firewall-ports',
    step: 'Reference data',
    band: 'Reference data',
    label: 'Firewall & Ports',
    icon: 'shield-halved',
    blurb: 'Deployment-critical firewall flows by zone, the 9.1 port gotchas, and links to the authoritative Ports & Protocols tools.',
  },
  {
    slug: '34-internal-cidrs',
    step: 'Reference data',
    band: 'Reference data',
    label: 'Internal CIDRs',
    icon: 'network-wired',
    blurb: 'Every internal, non-routed address block in one table: default, alternatives, where it is set and whether it can change later. Services runtime, VCF Automation, License Hub, SSP, Cloud Proxy, Supervisor, VKS and NSX transit.',
  },
  {
    slug: 'workbook-cell-mapping',
    step: 'Reference data',
    band: 'Reference data',
    label: 'Workbook Mapping',
    icon: 'table-cells',
    blurb: 'Intake answers mapped to workbook sheet and field label.',
  },
];

export function navBySlug(slug: string): NavItem | undefined {
  return NAV.find((n) => n.slug === slug);
}

/** Planning-flow items, in order (everything without a reference `band`). */
export function navFlowItems(): NavItem[] {
  return NAV.filter((n) => !n.band);
}

/** Reference build guides grouped by band, in REFERENCE_BANDS order. */
export function navReferenceBands(): { band: string; items: NavItem[] }[] {
  return REFERENCE_BANDS.map((band) => ({
    band,
    items: NAV.filter((n) => n.band === band),
  })).filter((group) => group.items.length > 0);
}
