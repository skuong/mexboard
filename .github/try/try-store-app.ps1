$out = "$env:GITHUB_WORKSPACE\try-output"; mkdir $out -Force | Out-Null
$local = $env:LOCALAPPDATA; $roaming = $env:APPDATA
$alias = "$local\Microsoft\WindowsApps"
function Step($name, [scriptblock]$body) { Write-Host "`n##### $name"; try { & $body 2>&1 | Out-Host } catch { Write-Host "FAILED: $_" } }
function Clips($db) { python -I -c "import sqlite3,sys; c=sqlite3.connect('file:'+sys.argv[1].replace('\\','/')+'?mode=ro',uri=True); print([r[0] for r in c.execute('select content from clipboards order by id')])" $db }
function HashOf($file) { python -I -c "import hashlib,sys; print(hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest())" $file }
function Shot($name) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  [System.Drawing.Graphics]::FromImage($bmp).CopyFromScreen(0, 0, 0, 0, $bmp.Size); $bmp.Save("$out\$name.png")
}
Step 'windows' { Get-ComputerInfo OsName, OsVersion, WindowsVersion | Format-List; Get-Process explorer -ea SilentlyContinue }
Step 'install exe' {
  $setup = Get-ChildItem artifacts -Recurse -Filter '*-setup.exe' | Select-Object -First 1
  Start-Process $setup.FullName '/S' -Wait
  mkdir "$roaming\com.mexboard\drawings" -Force | Out-Null
  Set-Content "$roaming\com.mexboard\settings.json" '{"mxbAllowed":true,"agentsAllowed":true}' -NoNewline
  Set-Content "$roaming\com.mexboard\drawings\plan.excalidraw" '{"type":"excalidraw","elements":[]}' -NoNewline
  cmdkey /generic:session_token.com.mexboard /user:session_token /pass:not-a-real-token
  Start-Process "$local\Mexboard\mexboard.exe"; Start-Sleep 12
  Set-Clipboard 'copied in the exe version'; Start-Sleep 3
  & "$local\Mexboard\mxb.exe" status
  Get-ChildItem "$roaming\com.mexboard" -Recurse | Select-Object FullName, Length | Format-Table -AutoSize
  Clips "$roaming\com.mexboard\clipboards.db"
}
Step 'install msix' {
  $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject 'CN=PLACEHOLDER' -CertStoreLocation Cert:\CurrentUser\My
  Export-Certificate -Cert $cert -FilePath "$env:RUNNER_TEMP\t.cer" | Out-Null
  Import-Certificate "$env:RUNNER_TEMP\t.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
  $msix = Get-ChildItem artifacts -Recurse -Filter '*.msix' | Select-Object -First 1
  Copy-Item $msix.FullName "$env:RUNNER_TEMP\signed.msix"
  $signtool = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" | Sort-Object FullName | Select-Object -Last 1
  & $signtool sign /fd SHA256 /sha1 $cert.Thumbprint "$env:RUNNER_TEMP\signed.msix"
  Add-AppxPackage "$env:RUNNER_TEMP\signed.msix"
  Get-AppxPackage PLACEHOLDER.Mexboard | Format-List Name, Version, PackageFamilyName, Status, InstallLocation
}
$pkg = Get-AppxPackage PLACEHOLDER.Mexboard; $pfn = $pkg.PackageFamilyName
$cache = "$local\Packages\$pfn\LocalCache"
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = '--remote-debugging-port=9222'
foreach ($root in 'HKLM:', 'HKCU:') { $key = "$root\Software\Policies\Microsoft\Edge\WebView2\AdditionalBrowserArguments"; New-Item $key -Force | Out-Null; Set-ItemProperty $key '*' '--remote-debugging-port=9222' }
Step 'start store app beside the exe' {
  $before = (HashOf "$roaming\com.mexboard\clipboards.db")
  explorer.exe "shell:AppsFolder\$pfn!com.mexboard.store"; Start-Sleep 15
  Get-Process mexboard -ea SilentlyContinue | Select-Object Id, Path | Format-List
  "original unchanged: $($before -eq (HashOf "$roaming\com.mexboard\clipboards.db"))"
  Get-ChildItem $cache -Recurse -Depth 3 | Where-Object FullName -notmatch 'EBWebView' | Select-Object FullName, Length | Format-Table -AutoSize -Wrap
  "in the real AppData: $(Test-Path "$roaming\com.mexboard.store")"
  Clips "$cache\Roaming\com.mexboard.store\clipboards.db"
  Get-Content "$cache\Local\com.mexboard.store\logs\*.log"
}
Step 'store mxb' { & "$alias\mxb.exe" --version; & "$alias\mxb.exe" status; & "$alias\mxb.exe" clip list; & "$alias\mxb.exe" mcp install --client cursor; & "$alias\mxb.exe" logs; "exit $LASTEXITCODE" }
Step 'mxb in cmd' { $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User'); cmd /c "where mxb & where mexboard" }
Step 'apps keep their own histories' {
  Set-Clipboard 'copied while both run'; Start-Sleep 3
  Get-Process mexboard -ea SilentlyContinue | Where-Object Path -notmatch 'WindowsApps' | Stop-Process -Force -ea SilentlyContinue
  Set-Clipboard 'copied with only the store app'; Start-Sleep 3
  'exe:'; Clips "$roaming\com.mexboard\clipboards.db"; 'store:'; Clips "$cache\Roaming\com.mexboard.store\clipboards.db"
}
Step 'second start' { explorer.exe "shell:AppsFolder\$pfn!com.mexboard.store"; Start-Sleep 4; Get-Process mexboard -ea SilentlyContinue | Select-Object Id, Path; Shot 'desktop' }
Step 'link with both installed' { Start-Process 'mexboard://library/0b7c'; Start-Sleep 5; Shot 'link-both'; Get-Content "$cache\Local\com.mexboard.store\logs\*.log" -Tail 6 }
Step 'remove exe' { Get-Process mexboard -ea SilentlyContinue | Where-Object Path -notmatch 'WindowsApps' | Stop-Process -Force -ea SilentlyContinue; Start-Process "$local\Mexboard\uninstall.exe" '/S' -Wait; Start-Sleep 5; Test-Path "$local\Mexboard\mexboard.exe"; Clips "$roaming\com.mexboard\clipboards.db" }
Step 'start again' { explorer.exe "shell:AppsFolder\$pfn!com.mexboard.store"; Start-Sleep 8; Get-Process mexboard | Select-Object Id, Path | Format-List; netstat -ano | Select-String 9222 }
Step 'inside the window' { node .github/try/inside-window.mjs $out }
Step 'sign-in link' { Start-Process 'mexboard://api/auth/magic-link/verify?token=x'; Start-Sleep 6; Get-Content "$cache\Local\com.mexboard.store\logs\*.log" -Tail 8; Shot 'link-alone' }
Step 'notifications' { python -I -c "import sqlite3,os; p=os.environ['LOCALAPPDATA'].replace('\\','/')+'/Microsoft/Windows/Notifications/wpndatabase.db'; c=sqlite3.connect('file:'+p+'?mode=ro',uri=True); print([r for r in c.execute('select PrimaryId,HandlerType from NotificationHandler') if 'exboard' in r[0]]); print([(r[0],str(r[1])[:300]) for r in c.execute('select h.PrimaryId,n.Payload from Notification n join NotificationHandler h on h.RecordId=n.HandlerId') if 'exboard' in r[0]])" }
Step 'link starts the app' { Get-Process mexboard -ea SilentlyContinue | Stop-Process -Force -ea SilentlyContinue; Start-Sleep 2; Start-Process 'mexboard://library/0b7c'; Start-Sleep 10; Get-Process mexboard -ea SilentlyContinue | Select-Object Id, Path; Get-Content "$cache\Local\com.mexboard.store\logs\*.log" -Tail 6 }
Step 'mxb starts the app' { Get-Process mexboard -ea SilentlyContinue | Stop-Process -Force; Start-Sleep 2; Start-Process "$alias\mxb.exe" 'clip list' -RedirectStandardOutput "$env:RUNNER_TEMP\clips.txt" -NoNewWindow; Start-Sleep 8; Get-Content "$env:RUNNER_TEMP\clips.txt"; Get-Process mexboard | Select-Object Id, Path }
Step 'start menu entry' { Get-StartApps | Where-Object Name -match 'mex|mxb'; Get-Process mexboard -ea SilentlyContinue | Stop-Process -Force -ea SilentlyContinue; explorer.exe "shell:AppsFolder\$pfn!com.mexboard.store"; Start-Sleep 8; Get-Process mexboard -ea SilentlyContinue | Select-Object Id, Path }
Step 'libraries the programs need' { $d = Get-ChildItem 'C:\Program Files\Microsoft Visual Studio\*\*\VC\Tools\MSVC\*\bin\Hostx64\x64\dumpbin.exe' | Select-Object -First 1; foreach ($p in 'mexboard.exe','mxb.exe') { $p; & $d /dependents "$($pkg.InstallLocation)\$p" | Select-String '\.dll' } }
Step 'uninstall store app' { Get-Process mexboard -ea SilentlyContinue | Stop-Process -Force -ea SilentlyContinue; Get-AppxPackage PLACEHOLDER.Mexboard | Remove-AppxPackage; "store data left: $(Test-Path "$cache\Roaming\com.mexboard.store")"; Clips "$roaming\com.mexboard\clipboards.db"; cmdkey /list | Select-String mexboard }
exit 0
