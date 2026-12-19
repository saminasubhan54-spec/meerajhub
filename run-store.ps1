$ErrorActionPreference = 'Stop'

$python = Get-Command python -ErrorAction Stop
$managedVariables = @(
  'STORE_DB_ENGINE', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD'
)
$previousVariables = @{}
foreach ($variable in $managedVariables) {
  $previousVariables[$variable] = [Environment]::GetEnvironmentVariable($variable, 'Process')
}

$passwordPointer = [IntPtr]::Zero
$exitCode = 0

try {
  $env:STORE_DB_ENGINE = 'sqlite'
  $env:SMTP_HOST = 'smtp.gmail.com'
  $env:SMTP_PORT = '587'
  $env:SMTP_USER = 'saminasubhan54@gmail.com'
  $env:SMTP_PASSWORD = 'Abubakar@12345'

  $password = Read-Host 'Gmail App Password (Enter to skip email)' -AsSecureString
  if ($password.Length -gt 0) {
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
    $env:SMTP_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  }

  & $python.Source (Join-Path $PSScriptRoot 'store_server.py')
  $exitCode = $LASTEXITCODE
} finally {
  foreach ($variable in $managedVariables) {
    [Environment]::SetEnvironmentVariable($variable, $previousVariables[$variable], 'Process')
  }
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
}

if ($exitCode -ne 0) {
  exit $exitCode
}
