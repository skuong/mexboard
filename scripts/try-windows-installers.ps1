$ErrorActionPreference = 'Stop'
$bundle = 'src-tauri\target\release\bundle'
$setup = (Get-Item "$bundle\nsis\*-setup.exe").FullName
$msi = (Get-Item "$bundle\msi\*.msi").FullName
$installed = "$env:LOCALAPPDATA\Mexboard"

function RawPath($hive) {
  $sub = if ($hive -eq 'HKCU') { [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment') } else { [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey('SYSTEM\CurrentControlSet\Control\Session Manager\Environment') }
  "$($sub.GetValueKind('Path')) $($sub.GetValue('Path', '', 'DoNotExpandEnvironmentNames'))"
}
function Expect($what, $ok) { if ($ok) { Write-Host "OK    $what" } else { Write-Host "FAIL  $what"; $script:failed = $true } }

New-ItemProperty -Path 'HKCU:\Environment' -Name Path -PropertyType ExpandString -Value '%USERPROFILE%\bin;C:\Tools' -Force | Out-Null
$before = RawPath 'HKCU'; Write-Host "before:  $before"

Start-Process $setup '/S' -Wait
$after = RawPath 'HKCU'; Write-Host "after:   $after"
Expect 'setup.exe adds the folder once and keeps the rest' ($after -eq "$before;$installed")
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
Expect "a new terminal finds mxb: $(mxb --version)" ((Get-Command mxb).Source -eq "$installed\mxb.exe")

$info = New-Object System.Diagnostics.ProcessStartInfo "$installed\mxb.exe", '--no-start mcp'
$info.RedirectStandardInput = $true; $info.UseShellExecute = $false
$agent = [System.Diagnostics.Process]::Start($info); Start-Sleep 2
Expect 'an agent is using mxb' (-not $agent.HasExited)
$old = (Get-Item "$installed\mxb.exe").CreationTimeUtc
$locked = $false; try { [IO.File]::OpenWrite("$installed\mxb.exe").Close() } catch { $locked = $true }
Expect 'Windows locks the running mxb' $locked
$update = Start-Process $setup '/S /UPDATE' -Wait -PassThru
Expect "an update works while an agent uses mxb (exit $($update.ExitCode))" ($update.ExitCode -eq 0 -and $agent.HasExited -and (Test-Path "$installed\mxb.exe"))
Expect 'the update does not add the folder twice' ((RawPath 'HKCU') -eq $after)

Start-Process "$installed\uninstall.exe" '/S' -Wait; Start-Sleep 15
Expect 'uninstall removes mxb' (-not (Test-Path "$installed\mxb.exe"))
Expect "uninstall restores the PATH: $(RawPath 'HKCU')" ((RawPath 'HKCU') -eq $before)

$machineBefore = RawPath 'HKLM'
$i = Start-Process msiexec "/i `"$msi`" /qn" -Wait -PassThru
$machineAfter = RawPath 'HKLM'
Expect "msi installs (exit $($i.ExitCode)) and adds the folder" ($machineAfter -like '*\Mexboard*')
Expect 'msi keeps the entries already there' ($machineAfter.StartsWith($machineBefore.TrimEnd(';')))
$x = Start-Process msiexec "/x `"$msi`" /qn" -Wait -PassThru
Expect "msi uninstall (exit $($x.ExitCode)) restores the PATH" ((RawPath 'HKLM').TrimEnd(';') -eq $machineBefore.TrimEnd(';'))
if ($script:failed) { exit 1 }
