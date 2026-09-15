<#
.SYNOPSIS
  Sequenced commit helper for Evahhglam (Windows PowerShell equivalent of commit.sh).

.EXAMPLE
  .\commit.ps1 "add cart page"     →   [EGM-0001]: add cart page

  Reads .commit-seq, increments it, zero-pads to 4 digits, stages everything,
  commits with the [EGM-XXXX] prefix, and persists the new number.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [ValidateNotNullOrEmpty()]
  [string]$Message
)

$ErrorActionPreference = 'Stop'
$Prefix = 'EGM'

$Root = (git rev-parse --show-toplevel).Trim()
if (-not $Root) { throw 'Not inside a git repository.' }
$SeqFile = Join-Path $Root '.commit-seq'

if (-not (Test-Path $SeqFile)) {
  Set-Content -Path $SeqFile -Value '0' -Encoding ascii -NoNewline
}

$CurrentRaw = (Get-Content -Path $SeqFile -Raw).Trim()
if ($CurrentRaw -notmatch '^\d+$') {
  throw "$SeqFile must contain a whole number (found: '$CurrentRaw')"
}
$Current = [int]$CurrentRaw
$Next = $Current + 1
$Padded = $Next.ToString('0000')
$FullMessage = "[$Prefix-$Padded]: $Message"

function Write-Seq([int]$n) {
  # LF line ending, no BOM — identical to what commit.sh writes.
  [System.IO.File]::WriteAllText($SeqFile, "$n`n")
}

Push-Location $Root
try {
  git add -A

  # Refuse before touching the counter, so an empty run never burns a number.
  git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) {
    Write-Error "Nothing to commit; .commit-seq left at $Current."
    exit 1
  }

  # Persist the number so it is part of the same commit.
  Write-Seq $Next
  git add $SeqFile

  git commit -m $FullMessage
  if ($LASTEXITCODE -ne 0) {
    Write-Seq $Current
    git add $SeqFile
    Write-Error "Commit failed; .commit-seq rolled back to $Current."
    exit 1
  }

  Write-Host ''
  Write-Host "Committed as: $FullMessage"
}
finally {
  Pop-Location
}
