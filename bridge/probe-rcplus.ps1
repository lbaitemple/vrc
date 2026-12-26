# Read-only Epson RC+ recognition. Windows PowerShell 5.1 (.NET Framework).
# No motion, I/O, program transfer, configuration or project changes.
param(
    [Parameter(Mandatory=$true)][string]$ApiDll,
    [ValidateRange(-1,64)][int]$ConnectionNumber=-1,
    [ValidateRange(1,64)][int]$RobotNumber=1
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$result = [ordered]@{format='vrcl-epson-identification-v1';source='rcplus';status='error';observed_at=[DateTime]::UtcNow.ToString('o')}
$spel = $null
$phase = 'load Epson API'
try {
    $dll = (Resolve-Path -LiteralPath $ApiDll).Path
    $result['api_assembly'] = [System.IO.Path]::GetFileName($dll)
    $result['api_version'] = [System.Diagnostics.FileVersionInfo]::GetVersionInfo($dll).FileVersion
    # Only a locally installed, operator-selected vendor DLL is accepted by the server.
    Add-Type -Path $dll
    $phase = 'initialize RC+ API'
    $spel = New-Object RCAPINet.Spel
    $spel.Initialize()
    $phase = 'read configured connections'
    $usb = @($spel.GetConnectionInfo() | Where-Object { [string]$_.ConnectionType -ieq 'USB' })
    $result['connections'] = @($usb | ForEach-Object { @{number=[int]$_.ConnectionNumber; name=[string]$_.ConnectionName; type='USB'} })
    if ($usb.Count -eq 0) {
        $result['status']='no-usb-profile'
        $result['message']='No USB connection profile was found. Configure and verify a physical USB connection in Epson RC+ first.'
    } else {
        # Do not auto-connect to a random profile or a virtual controller.
        if ($ConnectionNumber -eq -1 -and $usb.Count -eq 1) {
            $selected = $usb[0]
        } elseif ($ConnectionNumber -ge 0) {
            $selected = @($usb | Where-Object { [int]$_.ConnectionNumber -eq $ConnectionNumber })
            if ($selected.Count -eq 1) { $selected=$selected[0] } else { $selected=$null }
        } else { $selected=$null }
        if ($null -eq $selected) {
            $result['status']='choose-connection'
            $result['message']='Select one of the configured USB connections; a robot model has not been read.'
        } else {
            $phase='connect to selected USB profile'
            $spel.Connect([int]$selected.ConnectionNumber)
            $phase='verify active connection'
            $current=$spel.GetCurrentConnectionInfo()
            if ([string]$current.ConnectionType -ine 'USB' -or [int]$current.ConnectionNumber -ne [int]$selected.ConnectionNumber) {
                throw 'The active RC+ connection does not match the selected USB profile.'
            }
            $result['connection']=@{number=[int]$current.ConnectionNumber;name=[string]$current.ConnectionName;type='USB'}
            $phase='read robot information'
            $robot=$spel.GetRobotInfo($RobotNumber)
            if ([string]::IsNullOrWhiteSpace([string]$robot.RobotModel) -or [int]$robot.RobotNumber -ne $RobotNumber) {
                throw "No configured robot information was returned for robot $RobotNumber."
            }
            $result['robot']=@{number=[int]$robot.RobotNumber;model=[string]$robot.RobotModel;type=[string]$robot.RobotType;name=[string]$robot.RobotName;serial=[string]$robot.RobotSerial}
            $result['status']='identified'
            $result['message']='Model reported by Epson RC+ over its configured USB connection. This is not calibration or a safety validation.'
        }
    }
} catch {
    $result['status']='error'
    $result['message']=("$phase failed: " + $_.Exception.Message)
} finally {
    if ($null -ne $spel) {
        # Release this API instance only. No motion or I/O commands are sent.
        try { $spel.Dispose() } catch {
            $result['cleanup_warning']='The Epson API session could not be disposed cleanly; ask the lab instructor to inspect RC+.'
        }
    }
    $result['observed_at']=[DateTime]::UtcNow.ToString('o')
    # A marker allows Python to ignore unrelated vendor initialization output.
    Write-Output ('VRCL_RESULT:' + (ConvertTo-Json -InputObject $result -Depth 6 -Compress))
}
