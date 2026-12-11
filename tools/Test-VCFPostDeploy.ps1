#Requires -Version 7.4

<#
.SYNOPSIS
    Runs the vCenter-side checks of the VCF 9.1 post-deploy settings check
    (docs/43) against one or more vCenters and reports PASS / WARN / FAIL
    per check, with what it found.

.DESCRIPTION
    Read-only. For every vCenter given, the script connects with PowerCLI and
    the vCenter REST API and runs these checks from
    docs/43-post-deploy-checks.md (the check numbers are the same):

        1    vCenter file-based backup (VAMI): an enabled schedule, and the
             last job succeeded
        5    no host or vCenter on an evaluation licence
        7a   vCenter and ESX machine certificates: issuer and days to expiry
        10   NTP: the same servers on every host (service running, policy
             on) and on vCenter (time sync mode NTP)
        11   Dump Collector service started on vCenter, and every host
             sends its coredump to it
        12b  ESX syslog: every host sends to ssl://...:1514 with certificate
             checking on; with -SendSyslogMark also a marker per host to
             search for in Log Management
        13a  vSphere HA with admission control, percentage-based, one host
             failure (VCF design recommendation VCF-CLS-RCMD-CFG-001)
        15b  vCenter mail server set (alarm email)

    Everything else in docs/43 (backups in VCF Operations, the vault,
    certificates auto-renewal, passwords, identity, Log Management adapters,
    vSAN HCL, Real-Time Metrics, alerting in VCF Operations, fleet health,
    depot) is not readable from vCenter; tick those off by hand in the
    Post-Deploy Checklist tool:
    https://vcf-planning.hollebollevsan.nl/tools/post-deploy-checks/

    Output, in -OutputDirectory (default .\Reports next to the script):
        PostDeploy_<timestamp>.json  load it in the checklist tool (Load):
                                     PASS checks are ticked with the
                                     evidence as note, WARN and FAIL stay
                                     open with the finding as note
        PostDeploy_<timestamp>.csv   one row per vCenter, check and object
    and a log file per run in -LogDirectory (default .\Logs).

    Credentials are saved as <hostname>.cred next to the script using
    Export-Clixml (DPAPI-protected on Windows, tied to the current user; NOT
    encrypted on Linux/macOS).

    The checks reuse what VCFHealthCheck (Invoke-vCenterHealthCheck.ps1)
    already does: the VAMI backup schedule and job details, time sync and the
    coredump target are read the same way.

.PARAMETER vCenterServer
    One or more vCenter FQDNs or IPs (management and every workload domain).
    If omitted, the script asks for them and lists the vCenters with a saved
    credential (<host>.cred next to the script) as numbers; several can be
    given separated by commas.

.PARAMETER LogManagementFqdn
    FQDN (or VIP) of Log Management. When given, check 12b also requires
    every host's syslog target to point at it.

.PARAMETER NtpServer
    The NTP servers the design names. When given, check 10 requires exactly
    these on every host and on vCenter; otherwise it requires them to be the
    same everywhere.

.PARAMETER SendSyslogMark
    Check 12b: also send a marker message from every host's syslog
    (esxcli system syslog mark), so you can search for it in Log Management.
    This is the only thing the script writes, and only into the hosts' logs.

.PARAMETER LocalCoredump
    Check 11: the design keeps core dumps on the hosts' local dump file
    instead of sending them to the vCenter Dump Collector (a recorded
    choice, docs/11 section 6). The Dump Collector is then not checked, a
    host with an active local dump file is PASS, and a host with neither a
    network target nor an active local dump file stays FAIL.

.PARAMETER OutputDirectory
    Where the JSON and CSV go. Default: Reports next to the script.

.PARAMETER LogDirectory
    Where the log file goes. Default: Logs next to the script.

.PARAMETER CredentialDirectory
    Folder with the saved <host>.cred files. Default: the script's own folder.
    Point it at a toolkit folder to reuse the credentials saved there.

.PARAMETER ResetCredentials
    Ask for new credentials and overwrite the saved <host>.cred files.

.PARAMETER SkipCertificateValidation
    Accept an untrusted vCenter certificate for this run (lab, self-signed).
    Without it the script asks when it meets one; an unattended run stops.

.EXAMPLE
    # Both vCenters of an instance, compare NTP with the design
    .\Test-VCFPostDeploy.ps1 -vCenterServer vc-mgmt-a.sfo.rainpole.io,vc-wld01-a.sfo.rainpole.io -NtpServer ntp01.sfo.rainpole.io,ntp02.sfo.rainpole.io

.EXAMPLE
    # With Log Management: require the syslog target and send a marker per host
    .\Test-VCFPostDeploy.ps1 -vCenterServer vc-mgmt-a.sfo.rainpole.io -LogManagementFqdn logs.sfo.rainpole.io -SendSyslogMark

.EXAMPLE
    # Core dumps stay on the hosts by design (no Dump Collector)
    .\Test-VCFPostDeploy.ps1 -vCenterServer vc-mgmt-a.sfo.rainpole.io -LocalCoredump

.EXAMPLE
    # Interactive: pick the vCenters from the saved credentials
    .\Test-VCFPostDeploy.ps1

.NOTES
    Script   : Test-VCFPostDeploy.ps1
    Version  : 0.1.2
    Author   : Paul van Dieen
    Blog     : https://www.hollebollevsan.nl
    Requires : PowerShell 7.4+, VCF.PowerCLI 9.0+ (VMware.VimAutomation.Core)
    Tested   : VCF 9.1.1 management vCenter (Holodeck lab, 2026-12-04)
    Exit     : 0 = every check PASS, 1 = the run failed, 2 = no console
               input for a prompt, 3 = at least one WARN or FAIL
    Credits  : backup, time sync and coredump logic follow VCFHealthCheck
               (Invoke-vCenterHealthCheck.ps1, Paul van Dieen)
#>

<# CHANGELOG
    v0.1.2  2026-12-11  Paul van Dieen
        - Check 12b accepts options after the port in the syslog target
          (ssl://<fqdn>:1514?formatter=RFC_5424&framing=octet_counting);
          0.1.1 failed every host with such a target on a field run (#501)
    v0.1.1  2026-12-11  Paul van Dieen
        - Check 12b no longer WARNs on every host without -LogManagementFqdn
          ('Count' under StrictMode on an unrolled array) (#501)
        - Check 10 reads the NTP servers (also from ntp.conf lines) and the
          ntpd service from the host object instead of Get-VMHostNtpServer /
          Get-VMHostService, which threw 'Index was outside the bounds of the
          array' on a field host; a WARN names the step that failed (#501)
        - New -LocalCoredump for a design that keeps core dumps on the hosts:
          check 11 skips the Dump Collector and passes a host with an active
          local dump file; without any dump target a host is FAIL (#501)
    v0.1.0  2026-12-04  Paul van Dieen
        - First version (#494): checks 1, 5, 7a, 10, 11, 12b, 13a and 15b of
          docs/43 against one or more vCenters, PASS / WARN / FAIL with the
          evidence, JSON for the Post-Deploy Checklist tool, CSV, log per run
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string[]]$vCenterServer = @(),

    [Parameter(Mandatory = $false)]
    [string]$LogManagementFqdn = '',

    [Parameter(Mandatory = $false)]
    [string[]]$NtpServer = @(),

    [Parameter(Mandatory = $false)]
    [switch]$SendSyslogMark,

    [Parameter(Mandatory = $false)]
    [switch]$LocalCoredump,

    [Parameter(Mandatory = $false)]
    [string]$OutputDirectory = '',

    [Parameter(Mandatory = $false)]
    [string]$LogDirectory = '',

    [Parameter(Mandatory = $false)]
    [string]$CredentialDirectory = '',

    [Parameter(Mandatory = $false)]
    [switch]$ResetCredentials,

    [Parameter(Mandatory = $false)]
    [switch]$SkipCertificateValidation
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$scriptVersion = '0.1.2'
$scriptAuthor  = 'Paul van Dieen'
$scriptBlogUrl = 'https://www.hollebollevsan.nl'
$scriptDir     = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }

# --- Console Banner -----------------------------------------------------------
Write-Host ('=' * 62) -ForegroundColor DarkCyan
Write-Host ('  Test-VCFPostDeploy.ps1' + (' ' * 23) + "v$scriptVersion") -ForegroundColor Cyan
Write-Host "  Author : $scriptAuthor"  -ForegroundColor Cyan
Write-Host "  Blog   : $scriptBlogUrl" -ForegroundColor DarkGray
Write-Host ('=' * 62) -ForegroundColor DarkCyan

if (-not $OutputDirectory) { $OutputDirectory = Join-Path $scriptDir 'Reports' }
if (-not $LogDirectory)    { $LogDirectory    = Join-Path $scriptDir 'Logs' }
if (-not $CredentialDirectory) { $CredentialDirectory = $scriptDir }
$script:RunFailed = $false
$checklistUrl = 'https://vcf-planning.hollebollevsan.nl/tools/post-deploy-checks/'
$jumpHostGuide = 'https://vcf-planning.hollebollevsan.nl/docs/42-jump-host-powershell/'

# --- PowerCLI Module Check ----------------------------------------------------
# Same loader as the toolkits: only VMware.VimAutomation.Core is needed, and a
# loading problem is explained rather than shown as PowerShell's error record.
function Get-ShortError {
    param($ErrorRecord)
    $m = if ($ErrorRecord -is [System.Management.Automation.ErrorRecord]) { "$($ErrorRecord.Exception.Message)" } else { "$ErrorRecord" }
    if ($m -match "`t") { $m = @($m -split "`t" | Where-Object { $_.Trim() })[-1].Trim() }
    if ($m -match '^Exception calling "[^"]+" with "\d+" argument\(s\): "(.*)"$') { $m = $Matches[1] }
    return $m.Trim()
}
function Stop-ModuleLoadFailure {
    param([string]$Reason)
    Write-Host '  [ERROR] Could not load PowerCLI (VMware.VimAutomation.Core).' -ForegroundColor Red
    if ($Reason) { Write-Host "          $Reason" -ForegroundColor Red }
    Write-Host '          Start a clean session with "pwsh -NoProfile" and run the script first.' -ForegroundColor Yellow
    Write-Host "          Jump-host guide, sections 4 and 6: $jumpHostGuide" -ForegroundColor Yellow
    exit 1
}
if (-not (Get-Module -ListAvailable -Name VMware.VimAutomation.Core)) {
    Write-Host '  [ERROR] No PowerCLI found (VMware.VimAutomation.Core is not installed).' -ForegroundColor Red
    Write-Host '          Install-Module -Name VCF.PowerCLI -Scope CurrentUser' -ForegroundColor Yellow
    Write-Host "          Without internet access: $jumpHostGuide (section 3)" -ForegroundColor Yellow
    exit 1
}
$loadedVersions = @(Get-Module -Name VMware.VimAutomation.* |
    Where-Object { $_.Name -ne 'VMware.VimAutomation.StorageUtility' } |
    ForEach-Object { "$($_.Version)" } | Select-Object -Unique)
if ($loadedVersions.Count -gt 1) {
    Stop-ModuleLoadFailure -Reason "PowerCLI modules of different versions are already loaded in this session ($($loadedVersions -join ', '))."
}
try {
    Import-Module -Name VMware.VimAutomation.Core -ErrorAction Stop -WarningAction SilentlyContinue 6>$null
} catch {
    Stop-ModuleLoadFailure -Reason (Get-ShortError $_)
}
Write-Host "  [INFO] PowerCLI $(@(Get-Module -Name VMware.VimAutomation.Core)[0].Version) loaded." -ForegroundColor Cyan

# --- Logging ------------------------------------------------------------------
foreach ($d in @($LogDirectory, $OutputDirectory)) {
    if (-not (Test-Path -Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}
$timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$LogFile   = Join-Path $LogDirectory "PostDeploy_$timestamp.log"
$script:LogWriter = $null

function Write-Log {
    param(
        [Parameter(Mandatory = $true)][string]$Message,
        [ValidateSet('INFO', 'SUCCESS', 'WARNING', 'ERROR')][string]$Level = 'INFO',
        [switch]$FileOnly
    )
    $entry = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [$Level] $Message"
    if ($null -eq $script:LogWriter) {
        $fs = [System.IO.FileStream]::new($LogFile, [System.IO.FileMode]::Append, [System.IO.FileAccess]::Write,
            [System.IO.FileShare]::ReadWrite -bor [System.IO.FileShare]::Delete)
        $script:LogWriter = [System.IO.StreamWriter]::new($fs, [System.Text.UTF8Encoding]::new($false))
        $script:LogWriter.AutoFlush = $true
    }
    $script:LogWriter.WriteLine($entry)
    if ($FileOnly) { return }
    switch ($Level) {
        'SUCCESS' { Write-Host "  $entry" -ForegroundColor Green  }
        'WARNING' { Write-Host "  $entry" -ForegroundColor Yellow }
        'ERROR'   { Write-Host "  $entry" -ForegroundColor Red    }
        default   { Write-Host "  $entry" -ForegroundColor Cyan   }
    }
}

# --- Console input ------------------------------------------------------------
$CancelWords = @('cancel', 'exit', 'quit', 'q')
function Read-Input {
    param([string]$Prompt, [switch]$AsSecureString)
    try {
        $value = if ($AsSecureString) { Read-Host $Prompt -AsSecureString } else { Read-Host $Prompt }
    } catch {
        $value = $null
    }
    if ($null -eq $value) {
        Write-Host "`n  [ERROR] No console input available (unattended run?). The script asked: $($Prompt.Trim())" -ForegroundColor Red
        Write-Host '  Pass -vCenterServer, and save each credential first with one interactive run.' -ForegroundColor Yellow
        exit 2
    }
    if ($AsSecureString) { return $value }
    return $value.Trim()
}

trap {
    try { Write-Log "Stopped on an unexpected error at line $($_.InvocationInfo.ScriptLineNumber): $($_.Exception.Message)" -Level ERROR } catch { Write-Host "  [ERROR] $($_.Exception.Message)" -ForegroundColor Red }
    try { $script:LogWriter.Dispose() } catch { }
    exit 1
}

# --- vCenters -------------------------------------------------------------------
# Without -vCenterServer: ask, with the vCenters that have a saved credential
# (<host>.cred next to the script; file names only) as numbers.
if ($vCenterServer.Count -eq 0) {
    $savedVc = @(Get-ChildItem -LiteralPath $CredentialDirectory -Filter '*.cred' -File -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime -Descending | ForEach-Object { $_.BaseName })
    Write-Host "`n  vCenter Server(s)" -ForegroundColor Cyan
    if ($savedVc.Count -gt 0) {
        Write-Host '  Saved credential for:' -ForegroundColor DarkGray
        for ($i = 0; $i -lt $savedVc.Count; $i++) { Write-Host ("    [{0}] {1}" -f ($i + 1), $savedVc[$i]) }
        Write-Host "  Type numbers and/or FQDNs, separated by commas ('q' to quit)." -ForegroundColor DarkGray
    } else {
        Write-Host "  Type one or more vCenter FQDNs or IPs, separated by commas ('q' to quit)." -ForegroundColor DarkGray
    }
    while ($vCenterServer.Count -eq 0) {
        $answer = Read-Input '  vCenter(s)'
        if (-not $answer) { continue }
        if ($answer -in $CancelWords) { Write-Host '  Cancelled.' -ForegroundColor Yellow; exit 0 }
        $picked = [System.Collections.Generic.List[string]]::new()
        $bad = $false
        foreach ($part in ($answer -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })) {
            if ($part -match '^\d+$') {
                $n = [int]$part
                if ($n -ge 1 -and $n -le $savedVc.Count) { $picked.Add($savedVc[$n - 1]) }
                else { Write-Host "  $part is not in the list." -ForegroundColor Red; $bad = $true }
            } else {
                $picked.Add(($part -replace '^https?://', '' -replace '/+$', ''))
            }
        }
        if (-not $bad -and $picked.Count -gt 0) { $vCenterServer = $picked.ToArray() }
    }
}
$vCenterServer = @($vCenterServer | Select-Object -Unique)

# --- Results ------------------------------------------------------------------
$checkTitles = [ordered]@{
    '1'   = 'vCenter file-based backup'
    '5'   = 'No evaluation licence'
    '7a'  = 'Machine certificates'
    '10'  = 'NTP'
    '11'  = 'Dump Collector and host coredump'
    '12b' = 'ESX syslog to Log Management'
    '13a' = 'HA admission control'
    '15b' = 'vCenter mail server'
}
$script:Results = [System.Collections.Generic.List[object]]::new()

function Add-Result {
    param(
        [string]$vCenter, [string]$CheckId, [string]$Target,
        [ValidateSet('PASS', 'WARN', 'FAIL')][string]$Status, [string]$Detail
    )
    $script:Results.Add([pscustomobject]@{
        vCenter = $vCenter; CheckId = $CheckId; Check = $checkTitles[$CheckId]
        Target  = $Target;  Status  = $Status;  Detail = $Detail
    })
    Write-Log "  [$Status] $CheckId $Target - $Detail" -FileOnly -Level $(switch ($Status) { 'PASS' { 'SUCCESS' } 'WARN' { 'WARNING' } default { 'ERROR' } })
}

function Write-CheckLine {
    # One console line per check and vCenter: the worst status, and the first findings.
    param([string]$vCenter, [string]$CheckId)
    $rows = @($script:Results | Where-Object { $_.vCenter -eq $vCenter -and $_.CheckId -eq $CheckId })
    if ($rows.Count -eq 0) { return }
    $worst = if (@($rows | Where-Object Status -eq 'FAIL').Count) { 'FAIL' } elseif (@($rows | Where-Object Status -eq 'WARN').Count) { 'WARN' } else { 'PASS' }
    $bad   = @($rows | Where-Object Status -ne 'PASS')
    $text  = if ($bad.Count -eq 0) {
        if ($rows.Count -eq 1) { $rows[0].Detail } else { "$($rows.Count) objects OK" }
    } else {
        $first = @($bad | Select-Object -First 3 | ForEach-Object { if ($_.Target -ne $vCenter) { "$($_.Target): $($_.Detail)" } else { $_.Detail } })
        ($first -join '; ') + $(if ($bad.Count -gt 3) { " (+$($bad.Count - 3) more, see the log)" } else { '' })
    }
    $color = switch ($worst) { 'PASS' { 'Green' } 'WARN' { 'Yellow' } default { 'Red' } }
    Write-Host ("  [{0}] {1,-4} {2,-34} {3}" -f $worst, $CheckId, $checkTitles[$CheckId], $text) -ForegroundColor $color
    Write-Log "$worst $CheckId $($checkTitles[$CheckId]): $text" -FileOnly -Level $(switch ($worst) { 'PASS' { 'SUCCESS' } 'WARN' { 'WARNING' } default { 'ERROR' } })
}

Write-Log "===== Post-deploy check started (v$scriptVersion) ====="
Write-Log "vCenter(s): $($vCenterServer -join ', ')"
Write-Log "Log File:   $LogFile"
if ($LogManagementFqdn) { Write-Log "Log Management: $LogManagementFqdn" }
if ($NtpServer.Count)   { Write-Log "NTP (design):   $($NtpServer -join ', ')" }
if ($LocalCoredump)     { Write-Log 'Core dumps:     local dump file by design (no Dump Collector)' }

$certAction = if ($SkipCertificateValidation) { 'Ignore' } else { 'Fail' }
$vcIndex = 0

foreach ($vc in $vCenterServer) {
    $vcIndex++
    Write-Log "----- vCenter $vcIndex of $($vCenterServer.Count): $vc -----"

    # --- Credential ---------------------------------------------------------------
    $safeVc   = $vc -replace '[^\w\-.]', '_'
    $credPath = Join-Path $CredentialDirectory "$safeVc.cred"
    if ($ResetCredentials -or -not (Test-Path $credPath)) {
        Write-Host "  [INFO] No saved credentials for $vc - prompting." -ForegroundColor Cyan
        $credUser   = Read-Input "  Username for ${vc}"
        $credPass   = Read-Input '  Password' -AsSecureString
        $credential = [System.Management.Automation.PSCredential]::new($credUser, $credPass)
        $credential | Export-Clixml -Path $credPath
        $credNote = if ($IsWindows) { 'DPAPI, this user only' } else { 'NOT encrypted on this platform' }
        Write-Host "  [OK]   Credentials saved to $credPath ($credNote)." -ForegroundColor Green
    } else {
        Write-Log "Loading saved credentials from $credPath."
        $credential = Import-Clixml -Path $credPath
    }

    # --- Connect (PowerCLI) ---------------------------------------------------------
    $viConn = $null
    while (-not $viConn) {
        try {
            $null = Set-PowerCLIConfiguration -InvalidCertificateAction $certAction -Confirm:$false -Scope Session -WarningAction SilentlyContinue
            $viConn = Connect-VIServer -Server $vc -Credential $credential -ErrorAction Stop -WarningAction SilentlyContinue
            Write-Log "Connected to $vc (version $($viConn.Version), build $($viConn.Build))." -Level SUCCESS
        } catch {
            $reason = Get-ShortError $_
            if ($certAction -eq 'Fail' -and $reason -match '(?i)certificate') {
                Write-Log "The certificate of $vc is not trusted by this machine (self-signed, or its CA is not imported)." -Level WARNING
                Write-Host '  Unattended runs: pass -SkipCertificateValidation, or trust the certificate.' -ForegroundColor DarkGray
                $answer = Read-Input '  Continue without checking the certificate for this run? (y/N)'
                if ($answer -match '^(y|yes|j|ja)$') {
                    $certAction = 'Ignore'
                    $SkipCertificateValidation = [switch]$true
                    Write-Log 'Certificate check off for this run. Next time add -SkipCertificateValidation.' -Level WARNING
                    continue
                }
            }
            Write-Log "Failed to connect to vCenter '$vc': $reason - its checks are skipped." -Level ERROR
            break
        }
    }
    if (-not $viConn) { $script:RunFailed = $true; continue }

    # --- REST session (as VCFHealthCheck) ---------------------------------------------
    $rest = @{ ErrorAction = 'Stop' }
    if ($SkipCertificateValidation) { $rest['SkipCertificateCheck'] = $true }
    $restOk = $false
    try {
        $basic = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes(
            "$($credential.UserName):$($credential.GetNetworkCredential().Password)"))
        $sid = Invoke-RestMethod @rest -Method Post -Uri "https://$vc/api/session" -Headers @{ Authorization = "Basic $basic" }
        $rest['Headers'] = @{ 'vmware-api-session-id' = $sid }
        $restOk = $true
    } catch {
        Write-Log "REST session failed: $(Get-ShortError $_) - checks 1, 10 (vCenter part) and 11 (service) are skipped." -Level WARNING
    }

    $hosts    = @(Get-VMHost -Server $viConn | Sort-Object Name)
    $clusters = @(Get-Cluster -Server $viConn | Sort-Object Name)
    Write-Log "$($hosts.Count) host(s) in $($clusters.Count) cluster(s)."

    # --- 1 vCenter backup ---------------------------------------------------------
    Write-Log 'Check 1: vCenter file-based backup...'
    if ($restOk) {
        try {
            $sched = Invoke-RestMethod @rest -Uri "https://$vc/api/appliance/recovery/backup/schedules"
            # @(if ...) keeps an empty result an empty array (a bare if yields $null)
            $all = @(if ($sched -is [array]) { $sched } elseif ($sched -and $sched -isnot [string]) { $sched.PSObject.Properties | ForEach-Object { $_.Value } })
            $enabled = @($all | Where-Object {
                ($_.PSObject.Properties['enable'] -and $_.enable) -or ($_.PSObject.Properties['enabled'] -and $_.enabled) })
            $jobs = Invoke-RestMethod @rest -Uri "https://$vc/api/appliance/recovery/backup/job/details"
            $jobList = @(if ($jobs -is [array]) { $jobs } elseif ($jobs -and $jobs -isnot [string]) { $jobs.PSObject.Properties | ForEach-Object { $_.Value } })
            $last = @($jobList | Where-Object { $_.PSObject.Properties['start_time'] } | Sort-Object { [datetime]$_.start_time } -Descending | Select-Object -First 1)
            if ($enabled.Count -eq 0) {
                $why = if ($all.Count -gt 0) { 'a schedule exists but is disabled' } else { 'no backup schedule' }
                Add-Result $vc '1' $vc 'FAIL' $why
            } elseif ($last.Count -eq 0) {
                Add-Result $vc '1' $vc 'WARN' 'schedule set, but no backup job has run yet'
            } else {
                $j = $last[0]
                $state = if ($j.PSObject.Properties['status']) { "$($j.status)" } else { 'UNKNOWN' }
                $age = [math]::Round(((Get-Date) - [datetime]$j.start_time).TotalDays, 1)
                $loc = if ($enabled[0].PSObject.Properties['location']) { " to $($enabled[0].location -replace '//[^@/]*@', '//')" } else { '' }
                if ($state -ne 'SUCCEEDED') { Add-Result $vc '1' $vc 'FAIL' "last job $state ($age days ago)" }
                elseif ($age -gt 8)        { Add-Result $vc '1' $vc 'WARN' "last successful job $age days ago" }
                else                       { Add-Result $vc '1' $vc 'PASS' "schedule enabled$loc, last job SUCCEEDED $age days ago" }
            }
        } catch {
            Add-Result $vc '1' $vc 'WARN' "could not read the backup configuration: $(Get-ShortError $_)"
        }
    }
    Write-CheckLine $vc '1'

    # --- 5 evaluation licence -------------------------------------------------------
    Write-Log 'Check 5: evaluation licences...'
    try {
        $si  = Get-View -Server $viConn ServiceInstance
        $lm  = Get-View -Server $viConn $si.Content.LicenseManager
        $lam = Get-View -Server $viConn $lm.LicenseAssignmentManager
        $evalEnd = $null
        if ($lm.Evaluation) {
            $p = @($lm.Evaluation.Properties | Where-Object Key -eq 'expirationDate')
            if ($p.Count) { $evalEnd = [datetime]$p[0].Value }
        }
        $daysLeft = if ($evalEnd) { " ($([int]($evalEnd - (Get-Date)).TotalDays) days left)" } else { '' }
        $entities = @([pscustomobject]@{ Name = "$vc (vCenter)"; Id = $si.Content.About.InstanceUuid }) +
                    @($hosts | ForEach-Object { [pscustomobject]@{ Name = $_.Name; Id = $_.ExtensionData.MoRef.Value } })
        foreach ($e in $entities) {
            $a = @($lam.QueryAssignedLicenses($e.Id))
            $names = @($a | ForEach-Object { "$($_.AssignedLicense.Name)" }) -join ', '
            $isEval = @($a | Where-Object { "$($_.AssignedLicense.EditionKey)" -match '(?i)eval' -or "$($_.AssignedLicense.Name)" -match '(?i)evaluation' }).Count -gt 0
            if ($a.Count -eq 0)  { Add-Result $vc '5' $e.Name 'WARN' 'no licence assignment found' }
            elseif ($isEval)     { Add-Result $vc '5' $e.Name 'FAIL' "evaluation$daysLeft" }
            else                 { Add-Result $vc '5' $e.Name 'PASS' $names }
        }
    } catch {
        Add-Result $vc '5' $vc 'WARN' "could not read the licences: $(Get-ShortError $_)"
    }
    Write-CheckLine $vc '5'

    # --- 7a certificates ------------------------------------------------------------
    Write-Log 'Check 7a: machine certificates...'
    try {
        foreach ($c in @(Get-VIMachineCertificate -Server $viConn)) {
            $days = [int]($c.NotValidAfter - (Get-Date)).TotalDays
            $issuer = "$($c.Issuer)"
            $issuerText = if ($issuer -eq 'CA') { 'VMCA' } else { $issuer }
            $subject = "$($c.Subject)"
            $d = "issuer $issuerText, $days days left"
            if ($days -lt 30)     { Add-Result $vc '7a' $subject 'FAIL' $d }
            elseif ($days -lt 60) { Add-Result $vc '7a' $subject 'WARN' $d }
            else                  { Add-Result $vc '7a' $subject 'PASS' $d }
        }
    } catch {
        Add-Result $vc '7a' $vc 'WARN' "could not read the certificates: $(Get-ShortError $_)"
    }
    Write-CheckLine $vc '7a'

    # --- 10 NTP ---------------------------------------------------------------------
    Write-Log 'Check 10: NTP...'
    $norm = { param($list) (@($list | ForEach-Object { "$_".Trim().ToLower() } | Where-Object { $_ } | Sort-Object -Unique)) -join ', ' }
    $want = if ($NtpServer.Count) { & $norm $NtpServer } else { '' }
    $hostSets = @{}
    foreach ($h in $hosts) {
        $step = 'host configuration'
        try {
            # Read from the host object itself, not Get-VMHostNtpServer / Get-VMHostService:
            # one of those threw "Index was outside the bounds of the array" on a field host (#501).
            $cfg = $h.ExtensionData.Config
            if (-not $cfg) {
                Add-Result $vc '10' $h.Name 'WARN' "host configuration not readable (connection state $($h.ConnectionState))"
                continue
            }
            $step = 'NTP configuration'
            $ntp = if ($cfg.DateTimeInfo) { $cfg.DateTimeInfo.NtpConfig } else { $null }
            $servers = @()
            if ($ntp) {
                $servers += @($ntp.Server)
                # Servers set with options (esxcli system ntp set) are also in the ntp.conf lines.
                $servers += @($ntp.ConfigFile | ForEach-Object { if ("$_" -match '^\s*server\s+(\S+)') { $Matches[1] } })
            }
            $set = & $norm $servers
            $step = 'ntpd service'
            $svc = @(if ($cfg.Service) { $cfg.Service.Service | Where-Object Key -eq 'ntpd' })
            $running = $svc.Count -and $svc[0].Running
            $policy  = if ($svc.Count) { "$($svc[0].Policy)" } else { 'n/a' }
            $hostSets[$h.Name] = $set
            if (-not $set)                       { Add-Result $vc '10' $h.Name 'FAIL' 'no NTP server' }
            elseif (-not $running -or $policy -ne 'on') { Add-Result $vc '10' $h.Name 'FAIL' "ntpd running=$running, policy=$policy ($set)" }
            elseif ($want -and $set -ne $want)   { Add-Result $vc '10' $h.Name 'WARN' "$set (design: $want)" }
            else                                 { Add-Result $vc '10' $h.Name 'PASS' $set }
        } catch {
            Add-Result $vc '10' $h.Name 'WARN' "could not read NTP ($step): $(Get-ShortError $_)"
        }
    }
    if (-not $want) {
        $distinct = @($hostSets.Values | Where-Object { $_ } | Select-Object -Unique)
        if ($distinct.Count -gt 1) { Add-Result $vc '10' 'hosts' 'WARN' "hosts differ: $($distinct -join ' | ')" }
        $want = if ($distinct.Count -eq 1) { $distinct[0] } else { '' }
    }
    if ($restOk) {
        try {
            $ts = Invoke-RestMethod @rest -Uri "https://$vc/api/appliance/timesync"
            $mode = if ($ts -is [string]) { $ts } elseif ($ts.PSObject.Properties['mode']) { "$($ts.mode)" } else { "$ts" }
            $vcSet = & $norm @(Invoke-RestMethod @rest -Uri "https://$vc/api/appliance/ntp" | ForEach-Object { if ($_ -is [string]) { $_ } elseif ($_.PSObject.Properties['server']) { $_.server } else { "$_" } })
            if ($mode -ne 'NTP')               { Add-Result $vc '10' "$vc (appliance)" 'FAIL' "time sync mode $mode ($vcSet)" }
            elseif ($want -and $vcSet -ne $want) { Add-Result $vc '10' "$vc (appliance)" 'WARN' "$vcSet (hosts/design: $want)" }
            else                               { Add-Result $vc '10' "$vc (appliance)" 'PASS' "mode NTP, $vcSet" }
        } catch {
            Add-Result $vc '10' "$vc (appliance)" 'WARN' "could not read time sync: $(Get-ShortError $_)"
        }
    }
    Write-CheckLine $vc '10'

    # --- 11 Dump Collector + coredump ---------------------------------------------------
    Write-Log 'Check 11: Dump Collector and host coredump...'
    if ($LocalCoredump) {
        Write-Log 'Dump Collector not checked: -LocalCoredump (local dump file by design).' -FileOnly
    } elseif ($restOk) {
        try {
            $svcs = Invoke-RestMethod @rest -Uri "https://$vc/api/vcenter/services"
            $nd = @($svcs.PSObject.Properties | Where-Object { $_.Name -match '(?i)netdump' })
            if ($nd.Count -eq 0) { Add-Result $vc '11' "$vc (Dump Collector)" 'WARN' 'Dump Collector service not found in the service list' }
            else {
                $s = $nd[0].Value
                $state = if ($s.PSObject.Properties['state']) { "$($s.state)" } else { '?' }
                $start = if ($s.PSObject.Properties['startup_type']) { "$($s.startup_type)" } else { '?' }
                if ($state -eq 'STARTED' -and $start -eq 'AUTOMATIC') { Add-Result $vc '11' "$vc (Dump Collector)" 'PASS' 'started, startup automatic' }
                else { Add-Result $vc '11' "$vc (Dump Collector)" 'FAIL' "state $state, startup $start (VAMI > Services > VMware vSphere ESXi Dump Collector)" }
            }
        } catch {
            Add-Result $vc '11' "$vc (Dump Collector)" 'WARN' "could not read the services: $(Get-ShortError $_)"
        }
    }
    foreach ($h in $hosts) {
        try {
            $esxcli = Get-EsxCli -VMHost $h -V2
            $n = $esxcli.system.coredump.network.get.Invoke()
            $ip = if ($n.PSObject.Properties['NetworkServerIP']) { "$($n.NetworkServerIP)" } else { '' }
            if ("$($n.Enabled)" -eq 'true' -and $ip) {
                Add-Result $vc '11' $h.Name 'PASS' "network coredump to ${ip}:$($n.NetworkServerPort)"
            } else {
                $file = @($esxcli.system.coredump.file.list.Invoke() | Where-Object { "$($_.Active)" -eq 'true' })
                if ($file.Count -eq 0) {
                    Add-Result $vc '11' $h.Name $(if ($LocalCoredump) { 'FAIL' } else { 'WARN' }) 'no network target and no active local dump file'
                } elseif ($LocalCoredump) {
                    Add-Result $vc '11' $h.Name 'PASS' "local dump file active (recorded choice)$(if ($file[0].PSObject.Properties['Path']) { ': ' + $file[0].Path })"
                } else {
                    Add-Result $vc '11' $h.Name 'WARN' 'only the local dump file is active'
                }
            }
        } catch {
            Add-Result $vc '11' $h.Name 'WARN' "could not read the coredump setting: $(Get-ShortError $_)"
        }
    }
    Write-CheckLine $vc '11'

    # --- 12b ESX syslog -----------------------------------------------------------------
    Write-Log 'Check 12b: ESX syslog...'
    $markTag = 'POSTDEPLOY_{0:yyyyMMddHHmm}' -f (Get-Date)
    foreach ($h in $hosts) {
        try {
            $lh  = "$((Get-AdvancedSetting -Entity $h -Name 'Syslog.global.logHost').Value)".Trim()
            $chk = "$((Get-AdvancedSetting -Entity $h -Name 'Syslog.global.logCheckSSLCerts').Value)"
            $targets = @($lh -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
            # Options after the port (?formatter=RFC_5424&framing=octet_counting) are allowed (#501).
            $ssl = @($targets | Where-Object { $_ -match '^ssl://[^:/?]+:1514/?(\?.*)?$' })
            # @() around the whole if: an if/else assignment unrolls an array, and .Count on the
            # resulting scalar or $null throws under StrictMode (#501).
            $lm2 = @(if ($LogManagementFqdn) { $ssl | Where-Object { $_ -match [regex]::Escape($LogManagementFqdn) } } else { $ssl })
            if ($targets.Count -eq 0)          { Add-Result $vc '12b' $h.Name 'FAIL' 'no syslog target' }
            elseif ($lm2.Count -eq 0)          { Add-Result $vc '12b' $h.Name 'FAIL' "target $lh$(if ($LogManagementFqdn) { " (expected ssl://${LogManagementFqdn}:1514)" } else { ' (not ssl://...:1514)' })" }
            elseif ($chk -notmatch '(?i)true') { Add-Result $vc '12b' $h.Name 'WARN' "target $lh, but logCheckSSLCerts=$chk" }
            else                               { Add-Result $vc '12b' $h.Name 'PASS' "target $lh, certificate check on" }
            if ($SendSyslogMark) {
                $null = (Get-EsxCli -VMHost $h -V2).system.syslog.mark.Invoke(@{ message = "$markTag $($h.Name)" })
                Write-Log "Syslog marker sent from $($h.Name)." -FileOnly
            }
        } catch {
            Add-Result $vc '12b' $h.Name 'WARN' "could not read or mark syslog: $(Get-ShortError $_)"
        }
    }
    Write-CheckLine $vc '12b'
    if ($SendSyslogMark -and $hosts.Count) {
        Write-Host "         Search Log Management for '$markTag' (allow up to 20 minutes): one entry per host." -ForegroundColor DarkGray
        Write-Log "Syslog marker: $markTag" -FileOnly
    }

    # --- 13a HA admission control -----------------------------------------------------
    Write-Log 'Check 13a: HA admission control...'
    foreach ($cl in $clusters) {
        $das = $cl.ExtensionData.Configuration.DasConfig
        $pol = $das.AdmissionControlPolicy
        $polName = if ($pol) { $pol.GetType().Name } else { 'none' }
        if (-not $cl.HAEnabled) { Add-Result $vc '13a' $cl.Name 'FAIL' 'vSphere HA is off' }
        elseif (-not $cl.HAAdmissionControlEnabled) { Add-Result $vc '13a' $cl.Name 'FAIL' 'admission control is off' }
        elseif ($polName -ne 'ClusterFailoverResourcesAdmissionControlPolicy') { Add-Result $vc '13a' $cl.Name 'WARN' "policy $polName (recommended: percentage-based)" }
        else {
            $lvl = if ($pol.PSObject.Properties['FailoverLevel']) { $pol.FailoverLevel } else { $null }
            $d = "percentage-based, $lvl host failure(s), CPU $($pol.CpuFailoverResourcesPercent)% / memory $($pol.MemoryFailoverResourcesPercent)%"
            if ($lvl -and $lvl -ne 1) { Add-Result $vc '13a' $cl.Name 'WARN' "$d (recommended: 1, or record the deviation)" }
            else { Add-Result $vc '13a' $cl.Name 'PASS' $d }
        }
    }
    Write-CheckLine $vc '13a'

    # --- 15b mail server ----------------------------------------------------------------
    Write-Log 'Check 15b: vCenter mail server...'
    try {
        $smtp = @(Get-AdvancedSetting -Entity $viConn -Name 'mail.smtp.server' -ErrorAction Stop)
        $val = if ($smtp.Count) { "$($smtp[0].Value)".Trim() } else { '' }
        if ($val) { Add-Result $vc '15b' $vc 'PASS' "mail.smtp.server = $val" }
        else      { Add-Result $vc '15b' $vc 'WARN' 'mail.smtp.server is empty: vCenter alarms send no email (fine if recorded that alerts go through VCF Operations)' }
    } catch {
        Add-Result $vc '15b' $vc 'WARN' "could not read the mail settings: $(Get-ShortError $_)"
    }
    Write-CheckLine $vc '15b'

    # --- Disconnect ----------------------------------------------------------------------
    if ($restOk) { try { $null = Invoke-RestMethod @rest -Method Delete -Uri "https://$vc/api/session" } catch { } }
    Disconnect-VIServer -Server $viConn -Confirm:$false -ErrorAction SilentlyContinue
    Write-Log "Disconnected from $vc."
}

# --- Output ---------------------------------------------------------------------------
$base     = Join-Path $OutputDirectory "PostDeploy_$timestamp"
$csvPath  = "$base.csv"
$jsonPath = "$base.json"
$script:Results | Export-Csv -Path $csvPath -NoTypeInformation -Encoding utf8

# One entry per check over all vCenters, in the shape the checklist tool imports.
$checks = foreach ($id in $checkTitles.Keys) {
    $rows = @($script:Results | Where-Object CheckId -eq $id)
    if ($rows.Count -eq 0) { continue }
    $status = if (@($rows | Where-Object Status -eq 'FAIL').Count) { 'FAIL' } elseif (@($rows | Where-Object Status -eq 'WARN').Count) { 'WARN' } else { 'PASS' }
    $bad = @($rows | Where-Object Status -ne 'PASS')
    $summary = if ($bad.Count -eq 0) {
        # The evidence itself, not just a count: the distinct findings, at most three.
        $uniq = @($rows | ForEach-Object { $_.Detail } | Select-Object -Unique)
        "OK on $($rows.Count) object(s): " + (@($uniq | Select-Object -First 3) -join '; ') + $(if ($uniq.Count -gt 3) { " (+$($uniq.Count - 3) more)" } else { '' })
    } else {
        "$($bad.Count) of $($rows.Count) not OK: " + (@($bad | Select-Object -First 5 | ForEach-Object { "$($_.Target): $($_.Detail)" }) -join '; ') +
            $(if ($bad.Count -gt 5) { " (+$($bad.Count - 5) more)" } else { '' })
    }
    [ordered]@{
        id      = $id
        status  = $status
        summary = $summary
        details = @($rows | ForEach-Object { [ordered]@{ vCenter = $_.vCenter; target = $_.Target; status = $_.Status; detail = $_.Detail } })
    }
}
$payload = [ordered]@{
    tool          = 'vcf9-post-deploy-script'
    version       = 1
    scriptVersion = $scriptVersion
    ranAt         = (Get-Date).ToString('o')
    vCenters      = $vCenterServer
    checks        = @($checks)
}
$payload | ConvertTo-Json -Depth 6 | Set-Content -Path $jsonPath -Encoding utf8

$pass = @($checks | Where-Object { $_.status -eq 'PASS' }).Count
$warn = @($checks | Where-Object { $_.status -eq 'WARN' }).Count
$fail = @($checks | Where-Object { $_.status -eq 'FAIL' }).Count
$level = if ($fail) { 'ERROR' } elseif ($warn) { 'WARNING' } else { 'SUCCESS' }
Write-Log "Done: $pass PASS, $warn WARN, $fail FAIL over $(@($checks).Count) checks on $($vCenterServer.Count) vCenter(s)." -Level $level
Write-Log "JSON (load it in the checklist tool): $jsonPath"
Write-Log "CSV  (one row per object):            $csvPath"
Write-Host "  Checklist tool: $checklistUrl" -ForegroundColor DarkGray
try { $script:LogWriter.Dispose() } catch { }

if ($script:RunFailed) { exit 1 }
if ($warn -or $fail) { exit 3 }
exit 0
