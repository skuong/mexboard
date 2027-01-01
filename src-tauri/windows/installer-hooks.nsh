!macro CloseRunningMxb
  nsis_tauri_utils::KillProcessCurrentUser "mxb.exe"
  Pop $R0
  ; Windows takes a moment to unlock the file.
  Sleep 500
!macroend

!macro TellNewTerminalsAboutPath
  SendMessage ${HWND_BROADCAST} ${WM_SETTINGCHANGE} 0 "STR:Environment" /TIMEOUT=5000
!macroend

!macro NSIS_HOOK_PREINSTALL
  !insertmacro CloseRunningMxb
!macroend

!macro NSIS_HOOK_POSTINSTALL
  nsExec::Exec '"$INSTDIR\mxb.exe" windows-path add'
  Pop $R0
  !insertmacro TellNewTerminalsAboutPath
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
    nsExec::Exec '"$INSTDIR\mxb.exe" windows-path remove'
    Pop $R0
    !insertmacro TellNewTerminalsAboutPath
  ${EndIf}
  !insertmacro CloseRunningMxb
!macroend
