# Sinh chuoi hex ngau nhien bang RNG co mat cua he dieu hanh.
# Goi tu start.bat: powershell -NoProfile -File scripts\random-hex.ps1 -Length 32
# Dung API co tren ca Windows PowerShell 5.1 va PowerShell 7.
param(
    [Parameter(Mandatory = $true)][int]$Length
)

$byteCount = [int][Math]::Ceiling($Length / 2)
$bytes = New-Object byte[] $byteCount
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }

$sb = New-Object System.Text.StringBuilder
foreach ($b in $bytes) { [void]$sb.Append($b.ToString('x2')) }
Write-Output $sb.ToString().Substring(0, $Length)
