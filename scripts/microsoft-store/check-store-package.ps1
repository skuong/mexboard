param([Parameter(Mandatory)][string]$ExpectedMxbVersion)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true

$packageSources = 'src-tauri/windows/microsoft-store'
$outputFolder = 'src-tauri/target/release/bundle/microsoft-store'
$signedCopy = Join-Path $env:RUNNER_TEMP 'mexboard-signed-for-this-check.msix'
$certificateFile = Join-Path $env:RUNNER_TEMP 'mexboard-check.cer'
$identity = Get-Content "$packageSources/store-identity.json" | ConvertFrom-Json

function Install-SignedCopy {
    $certificate = New-SelfSignedCertificate -Type CodeSigningCert -Subject $identity.publisher `
        -CertStoreLocation Cert:\CurrentUser\My
    Export-Certificate -Cert $certificate -FilePath $certificateFile | Out-Null
    Import-Certificate -FilePath $certificateFile -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null

    Copy-Item "$outputFolder/*.msix" $signedCopy
    $signtool = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" |
        Sort-Object FullName | Select-Object -Last 1
    & $signtool sign /fd SHA256 /sha1 $certificate.Thumbprint $signedCopy
    Add-AppxPackage $signedCopy
}

function Assert-Equal($Actual, $Expected, $What) {
    if ($Actual -ne $Expected) { throw "${What}: expected '$Expected', got '$Actual'." }
    Write-Host "${What}: $Actual"
}

Install-SignedCopy
$package = Get-AppxPackage $identity.packageName
$mxb = "$env:LOCALAPPDATA\Microsoft\WindowsApps\mxb.exe"
$schemes = (Get-AppxPackageManifest $package).Package.Applications.Application.Extensions.Extension.Protocol.Name

Assert-Equal $package.Status 'Ok' 'Installed package'
Assert-Equal (& $mxb --version) "mxb $ExpectedMxbVersion" 'mxb in a terminal'
Assert-Equal $schemes 'mexboard' 'Sign-in link scheme'
Remove-AppxPackage $package
