$ErrorActionPreference = 'Stop'

$python = Get-Command python -ErrorAction Stop
$managedVariables = @(
  'STORE_DB_ENGINE', 'MYSQL_HOST', 'MYSQL_PORT', 'MYSQL_DATABASE', 'MYSQL_USER',
  'MYSQL_PASSWORD', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD'
)
$previousVariables = @{}
foreach ($variable in $managedVariables) {
  $previousVariables[$variable] = [Environment]::GetEnvironmentVariable($variable, 'Process')
}

$passwordPointer = [IntPtr]::Zero
$mailPasswordPointer = [IntPtr]::Zero
$exitCode = 0

try {
  $env:STORE_DB_ENGINE = 'mysql'
  $env:MYSQL_HOST = '127.0.0.1'
  $env:MYSQL_PORT = '3306'
  $env:MYSQL_DATABASE = 'meeraj'
  $env:SMTP_HOST = 'smtp.gmail.com'
  $env:SMTP_PORT = '587'
  $env:SMTP_USER = 'saminasubhan54@gmail.com'

  if (-not $env:MYSQL_USER) {
    $env:MYSQL_USER = Read-Host 'MySQL username'
  }
  $password = Read-Host 'MySQL password' -AsSecureString
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
  $mailPassword = Read-Host 'Gmail App Password' -AsSecureString
  $mailPasswordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($mailPassword)

  $env:MYSQL_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  $env:SMTP_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($mailPasswordPointer)
  & $python.Source (Join-Path $PSScriptRoot 'store_server.py')
  $exitCode = $LASTEXITCODE
} finally {
  foreach ($variable in $managedVariables) {
    [Environment]::SetEnvironmentVariable($variable, $previousVariables[$variable], 'Process')
  }
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
  if ($mailPasswordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($mailPasswordPointer)
  }
}

if ($exitCode -ne 0) {
  exit $exitCode
}
