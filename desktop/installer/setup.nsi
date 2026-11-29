Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!define APP "AdrrexAI"
!define VER "1.0.0"
!define PUB "AdrrexStudio"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\cz.adrrexstudio.adrrexai"
Name "${APP}"
OutFile "..\out\AdrrexAI-Setup-${VER}.exe"
InstallDir "$LOCALAPPDATA\Programs\${APP}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\AdrrexAI.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Spustit AdrrexAI"
!define MUI_WELCOMEPAGE_TITLE "Vítej v AdrrexAI 🪐"
!define MUI_WELCOMEPAGE_TEXT "Tvůj AI parťák od AdrrexStudio.$\r$\n$\r$\nAplikace se bude sama aktualizovat."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Czech"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=${LANG_CZECH} "ProductName" "${APP}"
VIAddVersionKey /LANG=${LANG_CZECH} "CompanyName" "${PUB}"
VIAddVersionKey /LANG=${LANG_CZECH} "FileVersion" "${VER}"
VIAddVersionKey /LANG=${LANG_CZECH} "FileDescription" "Instalátor AdrrexAI"
VIAddVersionKey /LANG=${LANG_CZECH} "LegalCopyright" "© AdrrexStudio"

Section "Install"
  nsExec::Exec 'taskkill /F /IM AdrrexAI.exe'
  Sleep 500
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Odinstalovat AdrrexAI.exe"
  CreateShortCut "$SMPROGRAMS\AdrrexAI.lnk" "$INSTDIR\AdrrexAI.exe" "" "$INSTDIR\icon.ico"
  CreateShortCut "$DESKTOP\AdrrexAI.lnk" "$INSTDIR\AdrrexAI.exe" "" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "${PUB}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Odinstalovat AdrrexAI.exe"'
  WriteRegStr HKCU "${UNKEY}" "QuietUninstallString" '"$INSTDIR\Odinstalovat AdrrexAI.exe" /S'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  ; tiché aktualizace: po instalaci znovu spustit
  ${GetParameters} $0
  ${GetOptions} $0 "--force-run" $1
  IfErrors +2 0
  Exec '"$INSTDIR\AdrrexAI.exe"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM AdrrexAI.exe'
  Delete "$SMPROGRAMS\AdrrexAI.lnk"
  Delete "$DESKTOP\AdrrexAI.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
