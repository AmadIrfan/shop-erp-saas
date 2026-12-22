!macro customInit
  StrCpy $R0 "0"

  ; 1. Check 64-bit Windows Registry (official PostgreSQL installer)
  SetRegView 64
  EnumRegKey $1 HKLM "SOFTWARE\PostgreSQL\Installations" 0
  SetRegView lastused
  ${If} $1 != ""
    StrCpy $R0 "1"
  ${EndIf}

  ; 2. Check 32-bit Windows Registry (if not found yet)
  ${If} $R0 == "0"
    SetRegView 32
    EnumRegKey $1 HKLM "SOFTWARE\PostgreSQL\Installations" 0
    SetRegView lastused
    ${If} $1 != ""
      StrCpy $R0 "1"
    ${EndIf}
  ${EndIf}

  ; 3. Check standard 64-bit Program Files paths (14-18)
  ${If} $R0 == "0"
    ${If} ${FileExists} "$PROGRAMFILES64\PostgreSQL\18\bin\pg_ctl.exe"
    ${OrIf} ${FileExists} "$PROGRAMFILES64\PostgreSQL\17\bin\pg_ctl.exe"
    ${OrIf} ${FileExists} "$PROGRAMFILES64\PostgreSQL\16\bin\pg_ctl.exe"
    ${OrIf} ${FileExists} "$PROGRAMFILES64\PostgreSQL\15\bin\pg_ctl.exe"
    ${OrIf} ${FileExists} "$PROGRAMFILES64\PostgreSQL\14\bin\pg_ctl.exe"
      StrCpy $R0 "1"
    ${EndIf}
  ${EndIf}

  ; 4. Fallback: check if psql.exe is in PATH (e.g. Scoop / Chocolatey / custom bin)
  ${If} $R0 == "0"
    nsExec::Exec 'cmd.exe /c where psql >nul 2>&1'
    Pop $0
    ${If} $0 == 0
      StrCpy $R0 "1"
    ${EndIf}
  ${EndIf}

  ${If} $R0 == "0"
    MessageBox MB_OK|MB_ICONSTOP "PostgreSQL is NOT installed on this computer.$\r$\n$\r$\nShop CRM requires PostgreSQL (14, 15, 16, 17, or 18) to be installed locally before installation can continue.$\r$\n$\r$\nPlease install PostgreSQL first, then run this setup again."
    Abort
  ${EndIf}
!macroend

!macro customInstall
  ; Create locked backup directory inside installation folder and deny Delete permission to standard Users (*S-1-5-32-545)
  CreateDirectory "$INSTDIR\ShopPOS_Data\backups"
  nsExec::Exec 'icacls "$INSTDIR\ShopPOS_Data\backups" /grant "*S-1-5-32-544:(OI)(CI)F" /grant "SYSTEM:(OI)(CI)F" /grant "*S-1-5-32-545:(OI)(CI)(RX,W)" /deny "*S-1-5-32-545:(OI)(CI)(DE,DC)"'
  Pop $0
!macroend
