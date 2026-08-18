[CmdletBinding()]
param(
  [Parameter(Mandatory)]
  [ValidateSet('claude', 'codex', 'gemini')]
  [string]$Runtime
)

$agentId = $env:SUPERSET_WORKSPACE_ID
$contextFile = if ($agentId) {
  Join-Path $env:USERPROFILE ".ade\agents\$agentId\memory\BELLEVILLE.md"
}

if (-not $agentId -or -not (Test-Path -LiteralPath $contextFile)) {
  Write-Error 'This launcher is only for provisioned Belleville ADE agent workspaces.'
  exit 1
}

switch ($Runtime) {
  'claude' {
    & claude --permission-mode acceptEdits --append-system-prompt-file $contextFile
  }
  'codex' {
    # CODEX_HOME is set by ADE's terminal environment for this workspace.
    & codex --ask-for-approval on-request --sandbox workspace-write
  }
  'gemini' {
    Write-Host "Read the Belleville session context before beginning: $contextFile"
    & gemini
  }
}

exit $LASTEXITCODE
