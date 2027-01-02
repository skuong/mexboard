$kit = "${env:ProgramFiles(x86)}\Windows Kits\10\App Certification Kit\appcert.exe"
$msix = (Get-ChildItem artifacts -Recurse -Filter '*.msix' | Select-Object -First 1).FullName
$cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=PLACEHOLDER' -CertStoreLocation Cert:\CurrentUser\My
Export-Certificate -Cert $cert -FilePath "$env:RUNNER_TEMP\t.cer" | Out-Null
Import-Certificate "$env:RUNNER_TEMP\t.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
$signtool = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" | Sort-Object FullName | Select-Object -Last 1
& $signtool sign /fd SHA256 /sha1 $cert.Thumbprint $msix
& $kit reset
$report = "$env:RUNNER_TEMP\certification.xml"
$run = Start-Process $kit "test -appxpackagepath `"$msix`" -reportoutputpath `"$report`"" -PassThru -NoNewWindow
if (-not $run.WaitForExit(1000 * 60 * 15)) { 'STILL RUNNING after 15 minutes'; Get-Process | Where-Object ProcessName -match 'appcert|mexboard|te|wac' | Select-Object ProcessName, Id, StartTime | Format-Table; $run.Kill() }
if (Test-Path $report) {
  [xml]$xml = Get-Content $report
  "OVERALL: $($xml.REPORT.OVERALL_RESULT)"
  foreach ($test in $xml.SelectNodes('//TEST')) { "$($test.RESULT.InnerText) | optional=$($test.OPTIONAL) | $($test.NAME)"; foreach ($m in $test.SelectNodes('.//MESSAGE')) { "    $($m.TEXT)" } }
}
exit 0
