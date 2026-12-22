!macro customInit
  nsExec::ExecToStack 'powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "if ((Get-Service -Name ''*postgres*'' -ErrorAction SilentlyContinue) -or (Test-Path (Join-Path $env:ProgramFiles ''PostgreSQL\*\bin\pg_ctl.exe'')) -or (Get-Command psql -ErrorAction SilentlyContinue)) { exit 0 } else { exit 1 }"'
  Pop $0
  ${If} $0 != 0
    MessageBox MB_OK|MB_ICONSTOP "PostgreSQL is NOT installed on this computer.$\r$\n$\r$\nShop CRM requires PostgreSQL (15, 16, 17, or 18) to be installed locally before installation can continue.$\r$\n$\r$\nPlease install PostgreSQL first, then run this setup again."
    Abort
  ${EndIf}
!macroend
