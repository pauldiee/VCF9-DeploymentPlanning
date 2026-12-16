// VCF 9.1 Management Domain sizing engine.
//
// Reproduces the calculation in the Broadcom "Planning and Preparation
// Workbook" for VCF 9.1.1 / 9.1.2 (rev v1.9.1.200), sheet *Management Domain Sizing*,
// and adds a fit check the spreadsheet does not have: given a proposed cluster
// (host count + per-host spec), does the fleet fit at N-1 (or N/2 stretched),
// and where is the headroom.
//
// The tables below are generated from the workbook's `table_*` named ranges
// (Static Reference Tables), not retyped. The component rows and the host /
// capacity summary follow the sheet's formulas row by row (rows 8-30, R8,
// R15-R20, Static Reference Tables D388:J394 for the services-runtime workers),
// and are verified against the workbook's own Excel-computed results for 167
// input scenarios: web/scripts/verify-sizer.mjs + web/test/sizer-golden-*.json.
//
// Source of truth: reference/vcf-9.1.1-9.1.2-planning-and-preparation-workbook.xlsx.

export const WORKBOOK_REVISION = 'v1.9.1.200';

// ---------------------------------------------------------------------------
// Workbook tables (generated from the named ranges — keys and values verbatim)
// ---------------------------------------------------------------------------

const T = {
  vcenter_appliance_cpu: { "Tiny": 2, "Small": 4, "Medium": 8, "Large": 16, "XLarge": 24 },
  vcenter_appliance_ram: { "Tiny": 14, "Small": 21, "Medium": 30, "Large": 39, "XLarge": 58 },
  vcenter_disk_gb: { "TinyDefault": 619, "TinyLarge": 2059, "TinyXLarge": 4319, "Tinylstorage": 2059, "Tinyxlstorage": 4319, "SmallDefault": 734, "SmallLarge": 2084, "SmallXLarge": 4344, "Smalllstorage": 2084, "Smallxlstorage": 4344, "MediumDefault": 933, "MediumLarge": 2233, "MediumXLarge": 4493, "Mediumlstorage": 2233, "Mediumxlstorage": 4493, "LargeDefault": 1383, "LargeLarge": 2283, "Largelstorage": 2283, "Largexlstorage": 4553, "LargeXLarge": 4543, "XLargeDefault": 2308, "XLargeLarge": 2408, "XLargeXLarge": 4668, "XLargelstorage": 2408, "Xlargexlstorage": 4668 },
  nsxt_manager_cpu: { "Extra_Small": 2, "Small": 4, "Medium": 6, "Large": 12, "XLarge": 24 },
  nsxt_manager_ram: { "Extra_Small": 8, "Small": 16, "Medium": 24, "Large": 48, "XLarge": 96 },
  nsxt_manager_disk_gb: { "Extra_Small": 300, "Small": 300, "Medium": 300, "Large": 300, "XLarge": 400 },
  nsxt_edge_cpu: { "NSX Edge Small": 2, "NSX Edge Medium": 4, "NSX Edge Large": 8, "NSX Edge XLarge": 16, "VNA Small": 2, "VNA Medium": 4, "VNA Large": 8, "VNA XLarge": 16 },
  nsxt_edge_ram: { "NSX Edge Small": 4, "NSX Edge Medium": 8, "NSX Edge Large": 32, "NSX Edge XLarge": 64, "VNA Small": 4, "VNA Medium": 8, "VNA Large": 32, "VNA XLarge": 64 },
  nsxt_edge_disk_gb: { "NSX Edge Small": 200, "NSX Edge Medium": 200, "NSX Edge Large": 200, "NSX Edge XLarge": 200, "VNA Small": 200, "VNA Medium": 200, "VNA Large": 200, "VNA XLarge": 200 },
  supervisor_cpu: { "Tiny": 2, "Small": 4, "Medium": 8, "Large": 16, "Xlarge": 32 },
  supervisor_ram: { "Tiny": 8, "Small": 16, "Medium": 24, "Large": 32, "Xlarge": 64 },
  supervisor_disk: { "Tiny": 48, "Small": 48, "Medium": 48, "Large": 48, "Xlarge": 48 },
  avi_lb_cpu: { "Small": 6, "Large": 16, "X-Large": 16 },
  avi_lb_ram: { "Small": 32, "Large": 48, "X-Large": 64 },
  avi_lb_disk: { "Small": 512, "Large": 1400, "X-Large": 1750 },
  ssp_cpu: { "Medium": 64, "Large": 96, "XLarge": 160 },
  ssp_ram: { "Medium": 222, "Large": 350, "XLarge": 606 },
  ssp_disk: { "Medium": 3260, "Large": 3600, "XLarge": 6120 },
  ssp_workers: { "Medium": 2, "Large": 4, "XLarge": 8 },
  ssp_controller: { "Medium": 3, "Large": 3, "XLarge": 3 },
  ssp_sspi: { "Medium": 1, "Large": 1, "XLarge": 1 },
  ssp_sspi_cpu: { "Medium": 4, "Large": 4, "XLarge": 4 },
  ssp_sspi_ram: { "Medium": 6, "Large": 6, "XLarge": 6 },
  ssp_sspi_disk: { "Medium": 400, "Large": 400, "XLarge": 400 },
  vcfms_control_cpu: { "Small": 4, "Small HA": 4, "Medium": 4, "Large": 8 },
  vcfms_control_ram: { "Small": 10, "Small HA": 10, "Medium": 10, "Large": 14 },
  vcfms_control_disk: { "Small": 100, "Small HA": 100, "Medium": 100, "Large": 100 },
  vcfms_control_nodes: { "Simple": 1, "High Availability": 3 },
  vcfms_worker_cpu: { "First InstanceSimpleSmall": 12, "First InstanceHigh AvailabilitySmall": 10, "First InstanceHigh AvailabilityMedium": 12, "First InstanceHigh AvailabilityLarge": 16, "Additional InstanceSimpleSmall": 12, "Additional InstanceHigh AvailabilitySmall": 10, "Additional InstanceHigh AvailabilityMedium": 12, "Additional InstanceHigh AvailabilityLarge": 16 },
  vcfms_worker_ram: { "First InstanceSimpleSmall": 24, "First InstanceHigh AvailabilitySmall": 16, "First InstanceHigh AvailabilityMedium": 24, "First InstanceHigh AvailabilityLarge": 32, "Additional InstanceSimpleSmall": 24, "Additional InstanceHigh AvailabilitySmall": 16, "Additional InstanceHigh AvailabilityMedium": 24, "Additional InstanceHigh AvailabilityLarge": 32 },
  vcfms_worker_disk: { "First InstanceSimpleSmall": 2900, "First InstanceHigh AvailabilitySmall": 2800, "First InstanceHigh AvailabilityMedium": 3300, "First InstanceHigh AvailabilityLarge": 4002, "Additional InstanceSimpleSmall": 1000, "Additional InstanceHigh AvailabilitySmall": 1000, "Additional InstanceHigh AvailabilityMedium": 1202, "Additional InstanceHigh AvailabilityLarge": 1500 },
  vcfops_appliance_cpu: { "Extra Small": 2, "Small": 4, "Medium": 8, "Large": 16, "Extra Large": 24 },
  vcfops_appliance_ram: { "Extra Small": 8, "Small": 16, "Medium": 32, "Large": 48, "Extra Large": 128 },
  vcfops_appliance_disk: { "Extra Small": 274, "Small": 274, "Medium": 274, "Large": 274, "Extra Large": 274 },
  vcfo_p_cpu: { "Small": 4, "Standard": 8 },
  vcfo_p_ram: { "Small": 16, "Standard": 48 },
  vcfo_p_disk: { "Small": 264, "Standard": 264 },
  vcfa_appliance_cpu: { "Small": 24, "Medium": 24, "Large": 32 },
  vcfa_appliance_ram: { "Small": 96, "Medium": 96, "Large": 128 },
  vcfa_appliance_disk: { "Small": 600, "Medium": 900, "Large": 1200 },
  vcfopsnet_appliance_cpu: { "Small": 4, "Medium": 8, "Large": 12, "XL": 16, "XXL": 24 },
  vcfopsnet_appliance_ram: { "Small": 16, "Medium": 32, "Large": 48, "XL": 64, "XXL": 128 },
  vcfopsnet_appliance_disk: { "Small": 1024, "Medium": 1024, "Large": 2048, "XL": 2048, "XXL": 2048 },
  vcfopsnet_collector_cpu: { "Small": 2, "Medium": 4, "Large": 8, "XL": 8, "XXL": 16 },
  vcfopsnet_collector_ram: { "Small": 4, "Medium": 12, "Large": 16, "XL": 24, "XXL": 48 },
  vcfopsnet_collector_disk: { "Small": 250, "Medium": 250, "Large": 250, "XL": 250, "XXL": 300 },
  logman_worker_cpu: { "Small": 8, "Medium": 16, "Large": 32 },
  logman_worker_ram: { "Small": 16, "Medium": 32, "Large": 64 },
  vrli_appliance_disk: { "Small": 575, "Medium": 575, "Large": 575 },
  vodap_worker_cpu: { "SimpleSmall": 16, "High AvailabilitySmall": 16, "High AvailabilityMedium": 31, "High AvailabilityLarge": 47 },
  vodap_worker_ram: { "SimpleSmall": 20, "High AvailabilitySmall": 20, "High AvailabilityMedium": 41, "High AvailabilityLarge": 62 },
  software_depot_cpu: { "SimpleSmall": 0.9, "High AvailabilitySmall": 0.9, "High AvailabilityMedium": 1.8, "High AvailabilityLarge": 3 },
  software_depot_ram: { "SimpleSmall": 1.25, "High AvailabilitySmall": 1.25, "High AvailabilityMedium": 2.64, "High AvailabilityLarge": 5 },
  software_depot_disk: { "SimpleSmall": 1500, "High AvailabilitySmall": 1500, "High AvailabilityMedium": 1500, "High AvailabilityLarge": 1500 },
  idbroker_cpu: { "SimpleSmall": 1.5, "High AvailabilitySmall": 3, "High AvailabilityMedium": 5, "High AvailabilityLarge": 10 },
  idbroker_ram: { "SimpleSmall": 2, "High AvailabilitySmall": 5, "High AvailabilityMedium": 9, "High AvailabilityLarge": 24 },
  idbroker_disk: { "SimpleSmall": 20, "High AvailabilitySmall": 60, "High AvailabilityMedium": 60, "High AvailabilityLarge": 120 },
  sddc_lcm_cpu: { "SimpleSmall": 2, "High AvailabilitySmall": 2.5, "High AvailabilityMedium": 2.5, "High AvailabilityLarge": 2.5 },
  sddc_lcm_ram: { "SimpleSmall": 3, "High AvailabilitySmall": 3.5, "High AvailabilityMedium": 3.5, "High AvailabilityLarge": 3.5 },
  salt_cpu: { "SimpleSmall": 0.7, "High AvailabilitySmall": 0.7, "High AvailabilityMedium": 1.5, "High AvailabilityLarge": 2.5 },
  salt_ram: { "SimpleSmall": 1.5, "High AvailabilitySmall": 1.5, "High AvailabilityMedium": 2.5, "High AvailabilityLarge": 4.5 },
  salt_raas_cpu: { "SimpleSmall": 1.15, "High AvailabilitySmall": 1.15, "High AvailabilityMedium": 4.5, "High AvailabilityLarge": 7 },
  salt_raas_ram: { "SimpleSmall": 2.6, "High AvailabilitySmall": 2.6, "High AvailabilityMedium": 6, "High AvailabilityLarge": 9 },
  telemetry_cpu: { "SimpleSmall": 0.5, "High AvailabilitySmall": 0.5, "High AvailabilityMedium": 1, "High AvailabilityLarge": 1 },
  telemetry_ram: { "SimpleSmall": 0.5, "High AvailabilitySmall": 0.5, "High AvailabilityMedium": 1, "High AvailabilityLarge": 1 },
  fleet_cpu: { "SimpleSmall": 2, "High AvailabilitySmall": 2.5, "High AvailabilityMedium": 2.5, "High AvailabilityLarge": 2.5 },
  fleet_ram: { "SimpleSmall": 3, "High AvailabilitySmall": 3.5, "High AvailabilityMedium": 3.5, "High AvailabilityLarge": 3.5 },
  srm_cpu: { "Light": 2, "Standard": 8 },
  srm_ram: { "Light": 8, "Standard": 24 },
  srm_disk: { "Light": 20, "Standard": 800 },
  sddc_manager_cpu: 4,
  sddc_manager_ram: 16,
  sddc_manager_disk: 914,
  ssp_lic_cpu: 6,
  ssp_lic_ram: 12,
  ssp_lic_disk: 256,
};

// ---------------------------------------------------------------------------
// Option lists (for dropdowns)
// ---------------------------------------------------------------------------

export const OPTIONS = {
  platform: ['VCF', 'VVF'] as const,
  deploymentModel: ['Simple', 'High Availability'] as const,
  // Simple deploys at Small only; High Availability at Small, Medium or Large
  // (workbook lists sizing_vcf_deployment_model_small / sizing_vcf_deployment_model).
  deploymentSize: ['Small', 'Medium', 'Large'] as const,
  instanceModel: ['First Instance', 'Additional Instance'] as const,
  storageType: ['vSAN-ESA', 'vSAN-OSA', 'NFS', 'FC'] as const,
  vcenterSize: ['Tiny', 'Small', 'Medium', 'Large', 'XLarge'] as const,
  vcenterStorage: ['Default', 'Large', 'XLarge'] as const,
  nsxManagerSize: ['Small', 'Medium', 'Large', 'XLarge'] as const,
  nsxGmSize: ['Excluded', 'Small', 'Medium', 'Large', 'XLarge'] as const,
  nsxEdgeSize: ['Excluded', 'NSX Edge Small', 'NSX Edge Medium', 'NSX Edge Large', 'NSX Edge XLarge', 'VNA Small', 'VNA Medium', 'VNA Large', 'VNA XLarge'] as const,
  supervisorMode: ['Excluded', 'Single Node', 'High Availability'] as const,
  supervisorSize: ['Tiny', 'Small', 'Medium', 'Large', 'Xlarge'] as const,
  aviSize: ['Excluded', 'Small', 'Large', 'X-Large'] as const,
  ssp: ['Excluded', 'Include'] as const,
  vcfOps: ['Include', 'Existing', 'Exclude'] as const,
  opsNetSize: ['Excluded', 'Small', 'Medium', 'Large', 'XL', 'XXL'] as const,
  logsSize: ['Exclude', 'Small', 'Medium', 'Large'] as const,
  vcfAutomationSize: ['Small', 'Medium', 'Large'] as const,
  nsxModel: ['Shared', 'Dedicated - Single Node', 'Dedicated - HA Cluster'] as const,
  gm: ['Excluded', 'Active GM', 'Standby GM', 'Connect Instance'] as const,
  spr: ['Exclude', 'Management Only', 'Workload Only', 'Management & Workload'] as const,
  clusterType: ['Standard', 'Stretched (multi-AZ)', 'Stretched (vMSC)'] as const,
  // Advanced Management Domain Sizing (workbook R24-R32)
  advNsxModel: ['HA Cluster', 'Single Node'] as const,
  advNsxSize: ['Medium', 'Large', 'XLarge'] as const,
  advVcfOpsModel: ['Exclude', 'HA Cluster', 'Single Node'] as const,
  advVcfOpsSize: ['Exclude', 'Extra Small', 'Small', 'Medium', 'Large', 'Extra Large'] as const,
  advCollectorSize: ['Exclude', 'Small', 'Standard'] as const,
  advVcfaSize: ['Exclude', 'Small', 'Medium', 'Large'] as const,
  // VVF / Standalone profile (no workbook sheet — see vvfComponents)
  vvfOpsModel: ['Single Node', 'HA - 2 nodes', 'HA - 3 nodes'] as const,
  vvfOpsSize: ['Extra Small', 'Small', 'Medium', 'Large', 'Extra Large'] as const,
  vvfCollectorSize: ['Exclude', 'Small', 'Standard'] as const,
};

export function deploymentSizeOptions(model: string): string[] {
  return model === 'Simple' ? ['Small'] : ['Small', 'Medium', 'Large'];
}

// Log Management replicas (sizing_log_replicas_*): Small 1-19, Medium 3-19, Large 6-19.
export const LOGS_REPLICA_MAX = 19;
export function logsSizeOptions(): string[] {
  return ['Exclude', 'Small', 'Medium', 'Large'];
}
export function logsReplicaMin(logsSize: string): number {
  return logsSize === 'Large' ? 6 : logsSize === 'Medium' ? 3 : 1;
}

// VCF Automation's own size decides its node count: Small = 1 node, Medium /
// Large = 3 (TechDocs "VCF Automation Models"; workbook row 27 does the same
// when its size follows the profile). Kept as its own input (#193, #196).
export function vcfAutomationNodes(vcfAutomationSize: string): number {
  return vcfAutomationSize === 'Small' ? 1 : 3;
}

// A Supervisor backed by an NSX Edge cluster needs it at Large minimum
// (10-supervisor-enablement.md section 3.1). Advisory only.
export function supervisorEdgeWarning(supervisorPlanned: boolean, nsxEdgeSize: string): string | null {
  if (!supervisorPlanned) return null;
  if (nsxEdgeSize === 'NSX Edge Small' || nsxEdgeSize === 'NSX Edge Medium')
    return 'A Supervisor backed by an NSX Edge cluster (VPC + Centralized Transit Gateway, or classic NSX) needs it at the Large form factor minimum — see 10-supervisor-enablement.md §3.1. Small and Medium Edges only cover plain north-south routing.';
  return null;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface WorkloadDomain {
  name: string;
  vcenterSize: string;
  vcenterStorage: string;
  nsxModel: string;
  nsxSize: string;
  gm: string; // Excluded / Active GM / Standby GM / Connect Instance
  gmSize: string;
  aviSize: string; // Excluded or an Avi controller size (row 20)
  ssp: boolean; // Security Services Platform deployed in this WLD (row 21)
  spr: boolean; // Site Protection & DR covers this WLD (row 30, needs spr Workload / M&W)
  // Advisory only: the WLD Edge cluster runs on WLD hosts, not in the
  // management domain. Drives the Supervisor Large-minimum warning.
  supervisorPlanned: boolean;
  nsxEdgeSize: string;
}

export interface SizingState {
  // VCF = the workbook's Management Domain Sizing sheet. VVF = vSphere
  // Foundation: no SDDC Manager / NSX / workload domains, and VCF Management
  // Services optional. In VVF, deploymentModel / deploymentSize size the
  // management services only.
  platform: string;
  // deployment profile
  deploymentModel: string;
  deploymentSize: string;
  instanceModel: string;
  storageType: string;
  // host spec
  coresPerHost: number;
  ramPerHost: number;
  capacityDisksPerHost: number; // ESA: every device; OSA: capacity tier only
  capacityDiskSizeGb: number;
  externalStorageGb: number; // NFS / FC datastore capacity
  cpuOver: number;
  ramOver: number;
  reservePct: number; // vSAN rebuild + operations reserve (vSAN only)
  growthPct: number;
  // proposed cluster
  clusterType: string;
  proposedHosts: number;
  // management domain components (mgmt vCenter + NSX Local Manager sizes are
  // derived from the profile — see deriveMgmtSizes)
  nsxGmSize: string;
  nsxEdgeSize: string;
  supervisorMode: string; // Excluded / Single Node / High Availability (row 13)
  supervisorSize: string;
  aviSize: string;
  ssp: string; // Excluded / Include (row 15, sized by the mgmt NSX Manager size)
  licenseHub: boolean; // vDefend / Avi License Hub (row 17)
  // fleet components
  vcfOps: string; // Include / Existing / Exclude (Existing = proxy + License Server only)
  vcfOpsCollector: boolean; // a Cloud Proxy even without VCF Operations here
  vcfAutomation: boolean;
  vcfAutomationSize: string;
  opsNetSize: string;
  // VCF management services (Day-N, all hosted on the services-runtime workers)
  logsSize: string;
  logsReplicas: number;
  vcfRtm: boolean;
  vcfSd: boolean; // Software Depot — additional instance only
  vcfIdb: boolean; // Identity Broker — additional instance only
  // Advanced Management Domain Sizing (workbook R24-R32): when on, these
  // replace the profile-derived management vCenter / NSX sizes, and VCF
  // Operations, its Cloud Proxy and VCF Automation follow these choices.
  advanced: boolean;
  advVcenterSize: string;
  advVcenterStorage: string;
  advNsxModel: string; // HA Cluster / Single Node
  advNsxSize: string;
  advVcfOpsModel: string; // Exclude / HA Cluster / Single Node
  advVcfOpsSize: string;
  advCollectorSize: string;
  advVcfaSize: string;
  // protection blueprints (rows 82-91)
  spr: string; // Site Protection & DR scope
  rwr: boolean; // On-premises Ransomware Recovery
  workloadDomains: WorkloadDomain[];
  // VVF / Standalone profile
  vvfVcenterSize: string;
  vvfVcenterStorage: string;
  vvfOpsModel: string;
  vvfOpsSize: string;
  vvfCollectorSize: string;
  vvfMgmtServices: boolean;
  // licensing panel
  socketsPerHost: number;
}

export function defaultState(): SizingState {
  return {
    deploymentModel: 'High Availability',
    deploymentSize: 'Medium',
    instanceModel: 'First Instance',
    storageType: 'vSAN-ESA',
    coresPerHost: 128,
    ramPerHost: 1024,
    capacityDisksPerHost: 8,
    capacityDiskSizeGb: 1920,
    externalStorageGb: 40000,
    cpuOver: 1,
    ramOver: 1,
    reservePct: 30,
    growthPct: 10,
    clusterType: 'Standard',
    proposedHosts: 4,
    nsxGmSize: 'Excluded',
    nsxEdgeSize: 'Excluded',
    supervisorMode: 'Excluded',
    supervisorSize: 'Medium',
    aviSize: 'Excluded',
    ssp: 'Excluded',
    licenseHub: false,
    // A greenfield first instance normally deploys VCF Operations, which brings
    // the Cloud Proxy and License Server with it (rows 24-26).
    vcfOps: 'Include',
    vcfOpsCollector: false,
    vcfAutomation: false,
    vcfAutomationSize: 'Medium',
    opsNetSize: 'Excluded',
    logsSize: 'Exclude',
    logsReplicas: 3,
    vcfRtm: false,
    vcfSd: false,
    vcfIdb: false,
    // workbook defaults for the advanced cells
    advanced: false,
    advVcenterSize: 'Medium',
    advVcenterStorage: 'Default',
    advNsxModel: 'HA Cluster',
    advNsxSize: 'Medium',
    advVcfOpsModel: 'Exclude',
    advVcfOpsSize: 'Exclude',
    advCollectorSize: 'Exclude',
    advVcfaSize: 'Exclude',
    spr: 'Exclude',
    rwr: false,
    workloadDomains: [],
    // VVF defaults follow the VCF Installer's vSphere Foundation wizard:
    // Medium vCenter, single Medium VCF Operations, small (Simple) management services.
    platform: 'VCF',
    vvfVcenterSize: 'Medium',
    vvfVcenterStorage: 'Default',
    vvfOpsModel: 'Single Node',
    vvfOpsSize: 'Medium',
    vvfCollectorSize: 'Small',
    vvfMgmtServices: true,
    socketsPerHost: 2,
  };
}

// Applied when the platform is switched to VVF: the Installer deploys the
// management services at Simple / Small (TechDocs, see vvfComponents).
export const VVF_SERVICES_PROFILE = { deploymentModel: 'Simple', deploymentSize: 'Small' } as const;

// Brings a state saved by an older version of the tool (workbook v1.9.1.001
// field shapes) up to this one, so stored / shared / imported plans keep working.
export function migrateState(raw: Record<string, unknown>): Partial<SizingState> {
  const s: Record<string, unknown> = { ...raw };
  if (typeof s.vcfOps === 'boolean') s.vcfOps = s.vcfOps ? 'Include' : 'Exclude';
  if (typeof s.sspSize === 'string' && s.ssp === undefined) s.ssp = s.sspSize === 'Excluded' ? 'Excluded' : 'Include';
  if (typeof s.supervisorPlanned === 'boolean' && s.supervisorMode === undefined)
    s.supervisorMode = s.supervisorPlanned ? 'High Availability' : 'Excluded';
  if (s.licenseHub === undefined && (s.sspSize !== undefined || s.aviSize !== undefined))
    s.licenseHub = (typeof s.sspSize === 'string' && s.sspSize !== 'Excluded');
  if (Array.isArray(s.workloadDomains)) {
    s.workloadDomains = (s.workloadDomains as Array<Record<string, unknown>>).map((w) => ({
      aviSize: 'Excluded', ssp: false, spr: false,
      ...w,
      gm: w.gm === 'None' ? 'Excluded' : w.gm,
      gmSize: w.gmSize ?? w.nsxSize,
    }));
  }
  delete s.sspSize;
  delete s.supervisorPlanned;
  return s as Partial<SizingState>;
}

// ---------------------------------------------------------------------------
// Component derivation — one entry per workbook row (rows 8-30)
// ---------------------------------------------------------------------------

export interface Component {
  row: number; // workbook row on 'Management Domain Sizing'
  name: string;
  nodes: number;
  cpu: number;
  ram: number;
  disk: number;
}

const isVsan = (t: string) => t === 'vSAN-ESA' || t === 'vSAN-OSA';
// Excel ROUNDUP semantics: round up, but ignore binary floating-point noise
// (13060 * 1.1 is 14366.000000000002 in JS, exactly 14366 in Excel).
const ceil = (x: number) => Math.ceil(Math.round(x * 1e9) / 1e9);
const lk = (tbl: Record<string, number>, key: string): number => tbl[key] ?? 0;

export interface DerivedSizes {
  vcenterSize: string;
  vcenterStorage: string;
  nsxManagerSize: string;
  nsxHaCluster: boolean; // 3 NSX Managers (H40 "Mandatory - HA Cluster")
}
// Management vCenter + NSX Local Manager sizes come from the profile, or from
// the Advanced Management Domain Sizing overrides (workbook D40 / F40 / H40 / I40).
export function deriveMgmtSizes(s: SizingState): DerivedSizes {
  if (s.advanced) {
    return { vcenterSize: s.advVcenterSize, vcenterStorage: s.advVcenterStorage, nsxManagerSize: s.advNsxSize,
      nsxHaCluster: s.advNsxModel === 'HA Cluster' };
  }
  const ha = s.deploymentModel === 'High Availability';
  const size = s.deploymentSize;
  const vcenterSize = ha ? size : 'Small';
  const vcenterStorage = ha && size === 'Large' ? 'XLarge' : 'Large';
  const nsxManagerSize = ha && size === 'Large' ? 'Large' : 'Medium';
  return { vcenterSize, vcenterStorage, nsxManagerSize, nsxHaCluster: ha };
}

// VCF services runtime worker count and size (row 23 + Static Reference
// Tables D388:J394, workbook v1.9.1.200). Workers are sized from the Day-0
// services plus the Day-N services hosted on the runtime (Log Management,
// Real-time Metrics, and on an additional instance Software Depot / Identity
// Broker). Per-node capacity is the worker size minus a fixed overhead
// (H393 = 8 GB RAM, I393 = 4 vCPU); no headroom factor (v1.9.1.102 had
// 1.2x RAM / 1.09x CPU). The node count then follows J394's per-profile rules.
// The first-instance rows of table_vcfms_worker_cpu / _ram are formulas, not
// constants: =IF(logs="Exclude", <base>, F393/G393), and F393/G393 pick the
// Log Management worker size (Small: 16 vCPU / 32 GB, Medium/Large: 24 / 48).
// Real-time Metrics no longer changes the worker size (it did in v1.9.1.102).
const VCFMS_WORKER_OVERHEAD_RAM = 8; // H393
const VCFMS_WORKER_OVERHEAD_CPU = 4; // I393
const vcfmsLogsWorker = (logsSize: string) =>
  logsSize === 'Small' ? { cpu: 16, ram: 32 } : { cpu: 24, ram: 48 }; // F393 / G393

export interface WorkerSizing { nodes: number; cpu: number; ram: number; disk: number; perNodeCpu: number; perNodeRam: number }
export function vcfmsWorkers(s: SizingState): WorkerSizing {
  // VVF: one services runtime, sized like a first instance, without the
  // VCF-only Day-0 services (Identity Broker, Salt) and Day-N services other
  // than Log Management — see vvfComponents.
  const vvf = s.platform === 'VVF';
  const key = (vvf ? 'First Instance' : s.instanceModel) + s.deploymentModel + s.deploymentSize;
  const prof = s.deploymentModel + s.deploymentSize;
  const addl = !vvf && s.instanceModel === 'Additional Instance';
  const logs = s.logsSize !== 'Exclude';
  const rtm = !vvf && s.vcfRtm;
  const logsWorker = logs && !addl ? vcfmsLogsWorker(s.logsSize) : null;
  const wCpu = logsWorker ? logsWorker.cpu : lk(T.vcfms_worker_cpu, key); // F393
  const wRam = logsWorker ? logsWorker.ram : lk(T.vcfms_worker_ram, key); // G393
  const reps = logs ? Math.min(LOGS_REPLICA_MAX, Math.max(logsReplicaMin(s.logsSize), s.logsReplicas)) : 0;
  const sd = addl && s.vcfSd;
  const idb = addl && s.vcfIdb;
  // Day-N (rows 393-396)
  const dnCpu = (logs ? reps * lk(T.logman_worker_cpu, s.logsSize) : 0) + (rtm ? lk(T.vodap_worker_cpu, prof) : 0)
    + (sd ? lk(T.software_depot_cpu, prof) : 0) + (idb ? lk(T.idbroker_cpu, prof) : 0);
  const dnRam = (logs ? reps * lk(T.logman_worker_ram, s.logsSize) : 0) + (rtm ? lk(T.vodap_worker_ram, prof) : 0)
    + (sd ? lk(T.software_depot_ram, prof) : 0) + (idb ? lk(T.idbroker_ram, prof) : 0);
  const dnDisk = (logs ? reps * lk(T.vrli_appliance_disk, s.logsSize) : 0) + (rtm ? 205 : 0)
    + (sd ? lk(T.software_depot_disk, prof) : 0) + (idb ? lk(T.idbroker_disk, prof) : 0);
  // Day-0 (row 398). VVF: fleet lifecycle, SDDC lifecycle, software depot and
  // telemetry — the components TechDocs lists for VVF management services.
  const d0Cpu = vvf
    ? lk(T.software_depot_cpu, prof) + lk(T.sddc_lcm_cpu, prof) + lk(T.telemetry_cpu, prof) + lk(T.fleet_cpu, prof)
    : addl
    ? lk(T.sddc_lcm_cpu, prof) + lk(T.salt_cpu, prof) + lk(T.telemetry_cpu, prof)
    : lk(T.idbroker_cpu, prof) + lk(T.software_depot_cpu, prof) + lk(T.sddc_lcm_cpu, prof) + lk(T.salt_cpu, prof)
      + lk(T.salt_raas_cpu, prof) + lk(T.telemetry_cpu, prof) + lk(T.fleet_cpu, prof);
  const d0Ram = vvf
    ? lk(T.software_depot_ram, prof) + lk(T.sddc_lcm_ram, prof) + lk(T.telemetry_ram, prof) + lk(T.fleet_ram, prof)
    : addl
    ? lk(T.sddc_lcm_ram, prof) + lk(T.salt_ram, prof) + lk(T.telemetry_ram, prof)
    : lk(T.idbroker_ram, prof) + lk(T.software_depot_ram, prof) + lk(T.sddc_lcm_ram, prof) + lk(T.salt_ram, prof)
      + lk(T.salt_raas_ram, prof) + lk(T.telemetry_ram, prof) + lk(T.fleet_ram, prof);
  const up = ceil;
  const ramNeed = up(dnRam + d0Ram); // D390
  const cpuNeed = up(dnCpu + d0Cpu); // D391
  const byRam = up(ramNeed / Math.max(1, wRam - VCFMS_WORKER_OVERHEAD_RAM)); // D388
  const byCpu = up(cpuNeed / Math.max(1, wCpu - VCFMS_WORKER_OVERHEAD_CPU)); // D389
  const m = Math.max(byRam, byCpu);
  const simple = s.deploymentModel === 'Simple';
  const large = s.deploymentSize === 'Large';
  // J394 (row 23 reads it)
  const formulaNodes = addl
    ? (rtm
      ? (simple ? 3 : s.deploymentSize === 'Small' ? 4 : s.deploymentSize === 'Medium' ? 5 : m + 1)
      : (simple ? 1 : m + 1))
    : !logs && !rtm
      ? (large ? m + 1 : m)
      : (large ? m : Math.max(simple ? 4 : 5, m));
  // VVF (tool's own model, #503): v1.9.1.200's formula drops VVF Simple/Small
  // and HA-Medium to 1 worker, because VVF runs fewer Day-0 services. Never go
  // below what a VCF first instance of the same profile gets without Day-N
  // services (Simple/Small 2, HA-Small 3, HA-Medium 3, HA-Large 4).
  const vvfFloor = vvf
    ? vcfmsWorkers({ ...s, platform: 'VCF', instanceModel: 'First Instance', logsSize: 'Exclude', vcfRtm: false, vcfSd: false, vcfIdb: false }).nodes
    : 0;
  const nodes = Math.max(formulaNodes, vvfFloor);
  return { nodes, cpu: nodes * wCpu, ram: nodes * wRam, disk: lk(T.vcfms_worker_disk, key) + dnDisk, perNodeCpu: wCpu, perNodeRam: wRam };
}

const SSP_SIZE = (nsxSize: string) => (nsxSize === 'XLarge' ? 'XLarge' : nsxSize);

// VVF / Standalone management footprint. The workbook has no VVF sheet, so this
// list is built from TechDocs 9.1 (checked 2026-10-15), with appliance sizes
// from the same workbook tables:
// - "vSphere Foundation FQDNs and IP Addresses": vCenter, VCF Operations
//   primary node, Cloud Proxy (Optional), License Server, and the VCF
//   Management Services (fleet / instance components + services runtime).
// - "Start a New vSphere Foundation Deployment by Using the VCF Installer
//   Deployment Wizard": medium vCenter, medium VCF Operations, small VCF
//   management services; the Installer deploys VVF only with them.
// - "Deploying VMware vSphere Foundation 9.1 Without VCF Management Services":
//   a supported model; no Log Management, no software depot.
// - "Deploy VCF Management Services and License Server for vSphere
//   Foundation": services runtime, fleet lifecycle, SDDC lifecycle, software
//   depot, telemetry.
// No SDDC Manager, NSX, workload domains, VCF Automation, Operations for
// Networks or protection blueprints. Rows reuse the workbook row numbers of
// the matching VCF component.
function vvfComponents(s: SizingState): Component[] {
  const list: Component[] = [];
  const add = (row: number, name: string, nodes: number, cpu: number, ram: number, disk: number) => {
    if (nodes || cpu || ram || disk) list.push({ row, name, nodes, cpu, ram, disk });
  };
  add(9, 'vCenter', 1, lk(T.vcenter_appliance_cpu, s.vvfVcenterSize), lk(T.vcenter_appliance_ram, s.vvfVcenterSize),
    lk(T.vcenter_disk_gb, s.vvfVcenterSize + s.vvfVcenterStorage));
  if (s.supervisorMode !== 'Excluded') {
    const n = s.supervisorMode === 'High Availability' ? 3 : 1;
    add(13, 'vSphere Supervisor', n, lk(T.supervisor_cpu, s.supervisorSize) * n, lk(T.supervisor_ram, s.supervisorSize) * n,
      lk(T.supervisor_disk, s.supervisorSize) * n);
  }
  if (s.aviSize !== 'Excluded') {
    add(14, 'Avi Load Balancer', 3, lk(T.avi_lb_cpu, s.aviSize) * 3, lk(T.avi_lb_ram, s.aviSize) * 3, lk(T.avi_lb_disk, s.aviSize) * 3);
  }
  if (s.licenseHub) add(17, 'License Hub (Avi licensing)', 1, T.ssp_lic_cpu, T.ssp_lic_ram, T.ssp_lic_disk);
  if (s.vvfMgmtServices) {
    const n = lk(T.vcfms_control_nodes, s.deploymentModel);
    add(22, 'VCF services runtime (control nodes)', n, lk(T.vcfms_control_cpu, s.deploymentSize) * n,
      lk(T.vcfms_control_ram, s.deploymentSize) * n, lk(T.vcfms_control_disk, s.deploymentSize) * n);
    const w = vcfmsWorkers(s);
    add(23, 'VCF services runtime (worker nodes)', w.nodes, w.cpu, w.ram, w.disk);
  }
  {
    const n = vvfOpsNodes(s.vvfOpsModel);
    const z = s.vvfOpsSize;
    add(24, 'VCF Operations', n, lk(T.vcfops_appliance_cpu, z) * n, lk(T.vcfops_appliance_ram, z) * n, lk(T.vcfops_appliance_disk, z) * n);
  }
  if (s.vvfCollectorSize !== 'Exclude') {
    const z = s.vvfCollectorSize;
    add(25, 'Cloud Proxy', 1, lk(T.vcfo_p_cpu, z), lk(T.vcfo_p_ram, z), lk(T.vcfo_p_disk, z));
  }
  add(26, 'License Server', 1, 2, 4, 12);
  return list;
}

// VCF Operations node count for the VVF profile: single node, primary +
// replica (HA), or primary + replica + one data node.
export function vvfOpsNodes(model: string): number {
  return model === 'HA - 3 nodes' ? 3 : model === 'HA - 2 nodes' ? 2 : 1;
}

export function components(s: SizingState): Component[] {
  if (s.platform === 'VVF') return vvfComponents(s);
  const list: Component[] = [];
  const add = (row: number, name: string, nodes: number, cpu: number, ram: number, disk: number) => {
    if (nodes || cpu || ram || disk) list.push({ row, name, nodes, cpu, ram, disk });
  };
  const ha = s.deploymentModel === 'High Availability';
  const size = s.deploymentSize;
  const first = s.instanceModel === 'First Instance';
  const d = deriveMgmtSizes(s);
  const wlds = s.workloadDomains;

  // 8 SDDC Manager
  add(8, 'SDDC Manager', 1, T.sddc_manager_cpu, T.sddc_manager_ram, T.sddc_manager_disk);
  // 9 Management vCenter
  add(9, 'Management vCenter', 1, lk(T.vcenter_appliance_cpu, d.vcenterSize), lk(T.vcenter_appliance_ram, d.vcenterSize),
    lk(T.vcenter_disk_gb, d.vcenterSize + d.vcenterStorage));
  // 10 Management NSX Managers (+ Global Manager)
  {
    const lmNodes = d.nsxHaCluster ? 3 : 1;
    const gm = s.nsxGmSize !== 'Excluded';
    add(10, 'Management NSX Managers (Local / Global)', lmNodes + (gm ? 3 : 0),
      lk(T.nsxt_manager_cpu, d.nsxManagerSize) * lmNodes + (gm ? lk(T.nsxt_manager_cpu, s.nsxGmSize) * 3 : 0),
      lk(T.nsxt_manager_ram, d.nsxManagerSize) * lmNodes + (gm ? lk(T.nsxt_manager_ram, s.nsxGmSize) * 3 : 0),
      lk(T.nsxt_manager_disk_gb, d.nsxManagerSize) * lmNodes + (gm ? lk(T.nsxt_manager_disk_gb, s.nsxGmSize) * 3 : 0));
  }
  // 11 / 12 Management NSX Edges or Virtual Network Appliances (2 nodes)
  if (s.nsxEdgeSize !== 'Excluded') {
    const vna = s.nsxEdgeSize.startsWith('VNA');
    add(vna ? 12 : 11, vna ? 'Management Virtual Network Appliances' : 'Management NSX Edges', 2,
      lk(T.nsxt_edge_cpu, s.nsxEdgeSize) * 2, lk(T.nsxt_edge_ram, s.nsxEdgeSize) * 2, lk(T.nsxt_edge_disk_gb, s.nsxEdgeSize) * 2);
  }
  // 13 Management Supervisor
  if (s.supervisorMode !== 'Excluded') {
    const n = s.supervisorMode === 'High Availability' ? 3 : 1;
    add(13, 'Management Supervisor', n, lk(T.supervisor_cpu, s.supervisorSize) * n, lk(T.supervisor_ram, s.supervisorSize) * n,
      lk(T.supervisor_disk, s.supervisorSize) * n);
  }
  // 14 Management Avi Load Balancer (3 controllers)
  if (s.aviSize !== 'Excluded') {
    add(14, 'Management Avi Load Balancer', 3, lk(T.avi_lb_cpu, s.aviSize) * 3, lk(T.avi_lb_ram, s.aviSize) * 3, lk(T.avi_lb_disk, s.aviSize) * 3);
  }
  // 15 Management Security Services Platform — sized by the mgmt NSX Manager size.
  // Nodes = workers + controller; the installer is row 16 only (v1.9.1.102
  // also counted it here).
  const mgmtSsp = s.ssp === 'Include';
  if (mgmtSsp) {
    const z = SSP_SIZE(d.nsxManagerSize);
    add(15, 'Management Security Services Platform', lk(T.ssp_workers, z) + lk(T.ssp_controller, z),
      lk(T.ssp_cpu, z), lk(T.ssp_ram, z), lk(T.ssp_disk, z));
  }
  // 16 SSP Installer — one per five SSP deployments (mgmt first, then WLDs)
  {
    const seq: Array<[boolean, string]> = [[mgmtSsp, d.nsxManagerSize], ...wlds.map((w) => [w.ssp, w.nsxSize] as [boolean, string])];
    let cnt = 0;
    let n = 0, cpu = 0, ram = 0, disk = 0;
    for (const [inc, sz] of seq) {
      if (!inc) continue;
      cnt += 1;
      if (cnt % 5 === 1) {
        const z = SSP_SIZE(sz);
        n += lk(T.ssp_sspi, z); cpu += lk(T.ssp_sspi_cpu, z); ram += lk(T.ssp_sspi_ram, z); disk += lk(T.ssp_sspi_disk, z);
      }
    }
    add(16, 'Security Services Platform Installer', n, cpu, ram, disk);
  }
  // 17 License Hub (vDefend / Avi)
  if (s.licenseHub) add(17, 'License Hub (vDefend / Avi licensing)', 1, T.ssp_lic_cpu, T.ssp_lic_ram, T.ssp_lic_disk);
  // 18-21 Workload domain components hosted in the management domain
  {
    let vn = 0, vc = 0, vr = 0, vd = 0;
    let nn = 0, nc = 0, nr = 0, nd = 0;
    let an = 0, ac = 0, ar = 0, ad = 0;
    let sn = 0, sc = 0, sr = 0, sd = 0;
    for (const w of wlds) {
      vn += 1; vc += lk(T.vcenter_appliance_cpu, w.vcenterSize); vr += lk(T.vcenter_appliance_ram, w.vcenterSize);
      vd += lk(T.vcenter_disk_gb, w.vcenterSize + w.vcenterStorage);
      if (w.nsxModel !== 'Shared') {
        const k = w.nsxModel === 'Dedicated - HA Cluster' ? 3 : 1;
        nn += k; nc += lk(T.nsxt_manager_cpu, w.nsxSize) * k; nr += lk(T.nsxt_manager_ram, w.nsxSize) * k; nd += lk(T.nsxt_manager_disk_gb, w.nsxSize) * k;
      }
      if (w.gm === 'Active GM' || w.gm === 'Standby GM') {
        nn += 3; nc += lk(T.nsxt_manager_cpu, w.gmSize) * 3; nr += lk(T.nsxt_manager_ram, w.gmSize) * 3; nd += lk(T.nsxt_manager_disk_gb, w.gmSize) * 3;
      }
      if (w.aviSize !== 'Excluded') {
        an += 3; ac += lk(T.avi_lb_cpu, w.aviSize) * 3; ar += lk(T.avi_lb_ram, w.aviSize) * 3; ad += lk(T.avi_lb_disk, w.aviSize) * 3;
      }
      if (w.ssp) {
        const z = SSP_SIZE(w.nsxSize);
        sn += lk(T.ssp_workers, z) + lk(T.ssp_controller, z); sc += lk(T.ssp_cpu, z); sr += lk(T.ssp_ram, z); sd += lk(T.ssp_disk, z);
      }
    }
    add(18, 'Workload Domain vCenters', vn, vc, vr, vd);
    add(19, 'Workload Domain NSX Managers (Local / Global)', nn, nc, nr, nd);
    add(20, 'Workload Domain Avi Load Balancers', an, ac, ar, ad);
    add(21, 'Workload Domain Security Services Platform', sn, sc, sr, sd);
  }
  // 22 VCF services runtime — control nodes
  {
    const n = lk(T.vcfms_control_nodes, s.deploymentModel);
    add(22, 'VCF services runtime (control nodes)', n, lk(T.vcfms_control_cpu, size) * n, lk(T.vcfms_control_ram, size) * n,
      lk(T.vcfms_control_disk, size) * n);
  }
  // 23 VCF services runtime — worker nodes (hosts Log Management, Real-time
  // Metrics and, on an additional instance, Software Depot / Identity Broker)
  {
    const w = vcfmsWorkers(s);
    add(23, 'VCF services runtime (worker nodes)', w.nodes, w.cpu, w.ram, w.disk);
  }
  // 24 VCF Operations (HA-Small = 2 x Small, HA-Medium = 3 x Medium,
  // HA-Large = 3 x Large, Simple = 1 x Small; HA-Small uses the Medium disk).
  // Advanced mode: its own model (HA Cluster 3 / Single Node 1) and size.
  {
    const adv = s.advanced;
    let n = 0;
    if (adv && s.advVcfOpsSize === 'Exclude') n = 0;
    else if (adv && s.advVcfOpsModel === 'HA Cluster') n = 3;
    else if (adv && s.advVcfOpsModel === 'Single Node') n = 1;
    else if (s.vcfOps === 'Include') n = ha ? (size === 'Small' ? 2 : 3) : 1;
    if (n) {
      const z = adv ? s.advVcfOpsSize : ha ? size : 'Small';
      const dz = adv ? z : ha && size === 'Small' ? 'Medium' : z;
      add(24, 'VCF Operations', n, lk(T.vcfops_appliance_cpu, z) * n, lk(T.vcfops_appliance_ram, z) * n, lk(T.vcfops_appliance_disk, dz) * n);
    }
  }
  // 25 Cloud Proxy — with VCF Operations (Include or Existing), or on its own.
  // Advanced mode: its own size; Exclude removes it. (As in the workbook, the
  // advanced size is counted even when no proxy node is — rows J25 vs K25.)
  {
    const want = s.vcfOps !== 'Exclude' || s.vcfOpsCollector;
    if (s.advanced) {
      if (s.advCollectorSize !== 'Exclude') {
        const z = s.advCollectorSize;
        add(25, 'Cloud Proxy', want ? 1 : 0, lk(T.vcfo_p_cpu, z), lk(T.vcfo_p_ram, z), lk(T.vcfo_p_disk, z));
      }
    } else if (want) {
      const z = !ha || size === 'Small' ? 'Small' : 'Standard';
      add(25, 'Cloud Proxy', 1, lk(T.vcfo_p_cpu, z), lk(T.vcfo_p_ram, z), lk(T.vcfo_p_disk, z));
    }
  }
  // 26 License Server — first instance, with VCF Operations (Include or
  // Existing, or an advanced VCF Operations model)
  {
    const advOps = s.advanced && s.advVcfOpsModel !== 'Exclude';
    if (first && (s.vcfOps !== 'Exclude' || advOps)) add(26, 'License Server', 1, 2, 4, 12);
  }
  // 27 VCF Automation — on its own size, which decides the node count.
  // Advanced mode: the advanced size (Exclude removes it).
  {
    const z = s.advanced ? s.advVcfaSize : s.vcfAutomation ? s.vcfAutomationSize : 'Exclude';
    if (z !== 'Exclude') {
      const n = vcfAutomationNodes(z);
      add(27, 'VCF Automation', n, lk(T.vcfa_appliance_cpu, z) * n, lk(T.vcfa_appliance_ram, z) * n, lk(T.vcfa_appliance_disk, z) * n);
    }
  }
  // 28 / 29 VCF Operations for Networks platform (first instance) + collector
  if (s.opsNetSize !== 'Excluded') {
    const n = first ? 1 : 0;
    add(28, 'VCF Operations for Networks', n, lk(T.vcfopsnet_appliance_cpu, s.opsNetSize) * n,
      lk(T.vcfopsnet_appliance_ram, s.opsNetSize) * n, lk(T.vcfopsnet_appliance_disk, s.opsNetSize) * n);
    add(29, 'VCF Operations for Networks (collector)', 1, lk(T.vcfopsnet_collector_cpu, s.opsNetSize),
      lk(T.vcfopsnet_collector_ram, s.opsNetSize), lk(T.vcfopsnet_collector_disk, s.opsNetSize));
  }
  // 30 Protection blueprints (rows 88-91): Live Recovery appliance(s), Standard size
  {
    const mo = s.spr === 'Management Only', wo = s.spr === 'Workload Only', mw = s.spr === 'Management & Workload';
    const mgmtN = mo || mw ? 1 : 0;
    const wldN = mo ? 0 : wlds.filter((w) => w.spr).length;
    const wldPer = wo || mw;
    const rwrN = s.rwr ? 1 : 0;
    const per = (t: Record<string, number>) => lk(t, 'Standard');
    add(30, 'Protection blueprints (Live Recovery)', mgmtN + wldN + rwrN,
      mgmtN * per(T.srm_cpu) + (wldPer ? wldN * per(T.srm_cpu) : 0) + rwrN * 8,
      mgmtN * per(T.srm_ram) + (wldPer ? wldN * per(T.srm_ram) : 0) + rwrN * 24,
      mgmtN * per(T.srm_disk) + (wldPer ? wldN * per(T.srm_disk) : 0) + rwrN * 800);
  }
  return list;
}

// ---------------------------------------------------------------------------
// Requirement + capacity + fit
// ---------------------------------------------------------------------------

export interface Dimension {
  required: number;
  available: number;
  fits: boolean;
  headroomPct: number;
}

export interface SizingResult {
  components: Component[];
  totals: { nodes: number; cpu: number; ram: number; disk: number };
  vsan: { vmCapacity: number; swap: number; interim: number; redundancy: number; reserve: number; growth: number; raw: number; policy: string; policyFactor: number };
  workbookHosts: number; // the workbook's own minimum host count (cell R8); VVF: vvfHostCount
  requiredHosts: number; // workbook R8, raised for vSAN capacity and stretched clusters
  derived: DerivedSizes;
  workers: WorkerSizing;
  perHostRaw: number;
  storageAvailable: number;
  survivorHosts: number;
  survivorBasis: string;
  perHostN1: { cpu: number; ram: number; storage: number } | null;
  fit: { cpu: Dimension; ram: Dimension; storage: Dimension; hosts: Dimension; overall: boolean; binding: string };
}

// Minimum host count exactly as the workbook computes it (cell R8). Note the
// workbook's RAM term ignores RAM oversubscription for High Availability, and
// for Simple divides only the protection row by it — reproduced as-is so the
// result matches the sheet; the fit check below applies oversubscription fully.
export function workbookHostCount(s: SizingState, comps: Component[]): number {
  const sum = (k: 'cpu' | 'ram', rows?: (r: number) => boolean) =>
    comps.filter((c) => (rows ? rows(c.row) : true)).reduce((a, c) => a + c[k], 0);
  const cpuAll = sum('cpu');
  const ramNoProt = sum('ram', (r) => r !== 30);
  const ramProt = sum('ram', (r) => r === 30);
  const cpuHosts = ceil(cpuAll / s.cpuOver / s.coresPerHost);
  if (deriveMgmtSizes(s).nsxHaCluster) {
    return Math.max(4, cpuHosts, ceil((ramNoProt + ramProt) / s.ramPerHost) + 1);
  }
  const ramHosts = ceil((ramNoProt + ramProt / s.ramOver) / s.ramPerHost) + 1;
  return Math.max(isVsan(s.storageType) ? 3 : 2, cpuHosts, ramHosts);
}

// VVF minimum hosts (no workbook cell to follow): enough cores and RAM with
// oversubscription applied, plus one host for N-1; at least 3 hosts on vSAN, 2 otherwise.
export function vvfHostCount(s: SizingState, totals: { cpu: number; ram: number }): number {
  const cpuHosts = ceil(totals.cpu / s.cpuOver / s.coresPerHost);
  const ramHosts = ceil(totals.ram / s.ramOver / s.ramPerHost) + 1;
  return Math.max(isVsan(s.storageType) ? 3 : 2, cpuHosts, ramHosts);
}

// ---------------------------------------------------------------------------
// Licensing (KB 313548, "Counting Cores for VMware Cloud Foundation and
// vSphere Foundation and TiBs for vSAN")
// ---------------------------------------------------------------------------

export const LICENSE_MIN_CORES_PER_CPU = 16;
// vSAN entitlement per licensed core: VCF 1 TiB; VVF 0.25 TiB, rounded up to the next TiB.
export const VSAN_TIB_PER_CORE: Record<string, number> = { VCF: 1, VVF: 0.25 };
const GB_PER_TIB = 1024 ** 4 / 1e9; // disk sizes are entered in decimal GB

export interface Licensing {
  platform: string;
  sockets: number;
  coresPerCpu: number;
  evenSplit: boolean; // cores per host divide evenly over the sockets
  physicalCores: number; // across the proposed hosts
  licensedCoresPerHost: number;
  licensedCores: number;
  vsan: boolean;
  rawTiB: number; // raw vSAN capacity across the proposed hosts
  entitledTiB: number;
  addOnTiB: number; // vSAN add-on capacity to buy (0 when the entitlement covers it)
}

export function licensing(s: SizingState): Licensing {
  const sockets = Math.max(1, Math.round(s.socketsPerHost) || 1);
  const coresPerCpu = s.coresPerHost / sockets;
  const licensedCoresPerHost = sockets * Math.max(LICENSE_MIN_CORES_PER_CPU, Math.ceil(coresPerCpu));
  const licensedCores = licensedCoresPerHost * s.proposedHosts;
  const vsan = isVsan(s.storageType);
  const rawTiB = vsan ? (s.capacityDisksPerHost * s.capacityDiskSizeGb * s.proposedHosts) / GB_PER_TIB : 0;
  const entitledTiB = ceil(licensedCores * (VSAN_TIB_PER_CORE[s.platform] ?? 1));
  const addOnTiB = vsan ? Math.max(0, ceil(rawTiB - entitledTiB)) : 0;
  return {
    platform: s.platform, sockets, coresPerCpu, evenSplit: Number.isInteger(coresPerCpu),
    physicalCores: s.coresPerHost * s.proposedHosts, licensedCoresPerHost, licensedCores,
    vsan, rawTiB, entitledTiB, addOnTiB,
  };
}

// vSAN storage policy the workbook sizes with (cells O18 / R18, v1.9.1.200):
// picked from the workbook's own host count (R8, "calculated_mgmt_host_count"),
// i.e. the recommended host count, not the minimum. ESA: RAID-6 4+2 from 7
// hosts (x1.5), Adaptive RAID-5 4+1 at 6 (x1.25), Adaptive RAID-5 2+1 below
// (x1.5). OSA: RAID-5 3+1 from 5 hosts (x1.33), RAID-1 below (x2). NFS / FC
// take the OSA factor in R18 too, but their growth step reads R17, so it has no
// effect there.
export function vsanPolicy(storageType: string, hosts: number): { name: string; factor: number } {
  if (storageType === 'vSAN-ESA') {
    if (hosts >= 7) return { name: 'vSAN ESA RAID-6 4+2 (FTT2)', factor: 1.5 };
    if (hosts >= 6) return { name: 'vSAN ESA Adaptive RAID-5 4+1', factor: 1.25 };
    return { name: 'vSAN ESA Adaptive RAID-5 2+1', factor: 1.5 };
  }
  if (hosts >= 5) return { name: 'vSAN OSA RAID-5 3+1', factor: 1.33 };
  return { name: 'vSAN OSA RAID-1', factor: 2 };
}

export function compute(s: SizingState): SizingResult {
  const comps = components(s);
  const totals = comps.reduce(
    (a, c) => ({ nodes: a.nodes + c.nodes, cpu: a.cpu + c.cpu, ram: a.ram + c.ram, disk: a.disk + c.disk }),
    { nodes: 0, cpu: 0, ram: 0, disk: 0 },
  );

  // Capacity (cells R15..R20). vSAN: FTT redundancy -> rebuild/ops reserve ->
  // growth; NFS / FC: VM disk + swap -> growth only.
  const stretched = s.clusterType !== 'Standard';
  // vMSC (NFS / FC metro storage cluster, KB 417356): the array mirrors between
  // sites, so the vSAN x2 and the vSAN-stretch 8-host floor do not apply.
  const vmsc = s.clusterType === 'Stretched (vMSC)';
  const vmCapacity = totals.disk;
  const swap = totals.ram;
  const interim = vmCapacity + swap;
  const workbookHosts = s.platform === 'VVF' ? vvfHostCount(s, totals) : workbookHostCount(s, comps);
  const policy = vsanPolicy(s.storageType, workbookHosts);
  const redundancy = ceil(interim * policy.factor);
  const reserve = ceil(redundancy * (1 + s.reservePct / 100));
  const growth = isVsan(s.storageType) ? ceil(reserve * (1 + s.growthPct / 100)) : ceil(interim * (1 + s.growthPct / 100));
  // Stretched vSAN mirrors the full dataset into each AZ (sizer addition).
  const raw = stretched && !vmsc && isVsan(s.storageType) ? growth * 2 : growth;

  const n = s.proposedHosts;
  const perHostRaw = s.capacityDisksPerHost * s.capacityDiskSizeGb;
  const storageAvailable = isVsan(s.storageType) ? perHostRaw * n : s.externalStorageGb;

  let requiredHosts = workbookHosts;
  const hostsForStorage = isVsan(s.storageType) && perHostRaw > 0 ? ceil(raw / perHostRaw) : 0;
  requiredHosts = Math.max(requiredHosts, hostsForStorage);
  if (stretched) requiredHosts = Math.max(vmsc ? 2 : 8, requiredHosts + (requiredHosts % 2));
  const perHostN1 = n > 1
    ? { cpu: ceil(totals.cpu / (n - 1) / s.cpuOver), ram: ceil(totals.ram / (n - 1) / s.ramOver), storage: ceil(raw / (n - 1)) }
    : null;

  // Fit check (sizer addition): CPU/RAM must survive one host (N-1), or a
  // whole AZ (N/2) when stretched; storage uses full N.
  const survivorHosts = stretched ? Math.floor(n / 2) : Math.max(0, n - 1);
  const survivorBasis = stretched ? 'one AZ down, N/2' : 'N-1';
  const dim = (required: number, available: number): Dimension => ({
    required, available, fits: available >= required && required >= 0,
    headroomPct: required > 0 ? (available / required - 1) * 100 : Infinity,
  });
  const cpu = dim(totals.cpu, survivorHosts * s.coresPerHost * s.cpuOver);
  const ram = dim(totals.ram, survivorHosts * s.ramPerHost * s.ramOver);
  const storage = dim(raw, storageAvailable);
  const hosts = dim(requiredHosts, n);
  const named: Array<[string, Dimension]> = [['CPU', cpu], ['RAM', ram], ['storage', storage], ['host count', hosts]];
  const overall = named.every(([, x]) => x.fits);
  const binding = named.reduce((min, cur) => (cur[1].headroomPct < min[1].headroomPct ? cur : min))[0];

  return {
    components: comps, totals,
    vsan: { vmCapacity, swap, interim, redundancy, reserve, growth, raw, policy: policy.name, policyFactor: policy.factor },
    workbookHosts, requiredHosts,
    derived: deriveMgmtSizes(s),
    workers: vcfmsWorkers(s),
    perHostRaw, storageAvailable, survivorHosts, survivorBasis, perHostN1,
    fit: { cpu, ram, storage, hosts, overall, binding },
  };
}
