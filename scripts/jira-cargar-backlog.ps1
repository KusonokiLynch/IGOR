<#
.SYNOPSIS
  Carga docs/historias/backlog.md en Jira (epicas, historias y tareas).

.DESCRIPTION
  - "## E<n> . Titulo"      -> Epic
  - "### HU-x.y . Titulo"   -> Historia (hija de la epica)
  - "### T-x.y . Titulo"    -> Tarea    (hija de la epica)
  Cada issue lleva la etiqueta "ref-<ID>" (ej. ref-HU-1.1). Si ya existe un issue
  con esa etiqueta se ACTUALIZA en vez de crear uno nuevo, asi que el script se
  puede correr cuantas veces haga falta.

  Credenciales (nunca en el repo):
    $env:JIRA_EMAIL       correo de la cuenta Atlassian
    $env:JIRA_TOKEN_FILE  ruta a un archivo con el API token (por defecto C:\Tokens\jira.txt)

.EXAMPLE
  $env:JIRA_EMAIL = "tu@correo.com"
  .\scripts\jira-cargar-backlog.ps1 -DryRun     # solo muestra lo que haria
  .\scripts\jira-cargar-backlog.ps1             # carga en Jira
#>
param(
    [string]$Archivo  = (Join-Path $PSScriptRoot "..\docs\historias\backlog.md"),
    [string]$Sitio    = "https://kusonoki.atlassian.net",
    [string]$Proyecto = "SCRUM",
    [switch]$DryRun
)
$ErrorActionPreference = "Stop"
$punto = [char]0x00B7   # separador del titulo

# ---------- 1. Leer y separar el markdown en items ----------
$lineas = Get-Content -Path $Archivo -Encoding UTF8
$items = New-Object System.Collections.ArrayList
$actual = $null
$epicaActual = $null
$enCodigo = $false

foreach ($l in $lineas) {
    if ($l -match '^```') { $enCodigo = -not $enCodigo }
    if (-not $enCodigo -and $l -match "^## (E\d+) $punto (.+)$") {
        $actual = [pscustomobject]@{ Id = $Matches[1]; Tipo = "Epic"; Titulo = $Matches[2].Trim(); Padre = $null; Cuerpo = New-Object System.Collections.ArrayList; Prioridad = $null }
        $epicaActual = $actual.Id
        [void]$items.Add($actual); continue
    }
    if (-not $enCodigo -and $l -match "^### ((HU|T)-\d+\.\d+) $punto (.+)$") {
        $tipo = if ($Matches[2] -eq "HU") { "Historia" } else { "Tarea" }
        $actual = [pscustomobject]@{ Id = $Matches[1]; Tipo = $tipo; Titulo = $Matches[3].Trim(); Padre = $epicaActual; Cuerpo = New-Object System.Collections.ArrayList; Prioridad = $null }
        [void]$items.Add($actual); continue
    }
    if (-not $enCodigo -and ($l -match '^## ' -or $l -match '^---\s*$')) {
        if ($actual -and $actual.Tipo -ne "Epic") { $actual = $null }
        if ($l -match '^---\s*$') { $actual = $null }
        continue
    }
    if ($actual) {
        if ($l -match '^- \*\*Prioridad:\*\* (\w+)') { $actual.Prioridad = $Matches[1].ToLower(); continue }
        [void]$actual.Cuerpo.Add($l)
    }
}

# ---------- 2. Markdown -> wiki markup de Jira ----------
function ConvertTo-Wiki([string[]]$cuerpo) {
    $sb = New-Object System.Text.StringBuilder
    $codigo = $false
    foreach ($l in $cuerpo) {
        if ($l -match '^```') {
            if (-not $codigo) { [void]$sb.AppendLine("h4. Criterios de aceptaci$([char]0x00F3)n"); [void]$sb.AppendLine("{noformat}") }
            else { [void]$sb.AppendLine("{noformat}") }
            $codigo = -not $codigo; continue
        }
        if ($codigo) { [void]$sb.AppendLine($l); continue }
        $w = $l -replace '\*\*(.+?)\*\*', '*$1*'
        $w = $w -replace '^- ', '* '
        $w = $w -replace '^> ', 'bq. '
        [void]$sb.AppendLine($w)
    }
    return $sb.ToString().Trim()
}

# ---------- 3. Jira ----------
$h = $null
if (-not $DryRun) {
    if (-not $env:JIRA_EMAIL) { throw "Falta la variable de entorno JIRA_EMAIL" }
    $tokenFile = if ($env:JIRA_TOKEN_FILE) { $env:JIRA_TOKEN_FILE } else { "C:\Tokens\jira.txt" }
    $token = (Get-Content $tokenFile -Raw).Trim()
    $auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("$($env:JIRA_EMAIL):$token"))
    $h = @{ Authorization = "Basic $auth"; Accept = "application/json" }
}

function Invoke-Jira([string]$metodo, [string]$ruta, $cuerpo) {
    $params = @{ Method = $metodo; Uri = "$Sitio$ruta"; Headers = $h }
    if ($cuerpo) {
        $json = $cuerpo | ConvertTo-Json -Depth 10
        $params.Body = [Text.Encoding]::UTF8.GetBytes($json)
        $params.ContentType = "application/json; charset=utf-8"
    }
    return Invoke-RestMethod @params
}

function Find-Issue([string]$ref) {
    $jql = [uri]::EscapeDataString("project = $Proyecto AND labels = `"ref-$ref`"")
    $r = Invoke-Jira GET "/rest/api/3/search/jql?jql=$jql&fields=key&maxResults=10"
    # El indice de busqueda de Jira puede ir atrasado tras cambiar etiquetas:
    # se confirma leyendo cada issue directamente.
    foreach ($i in $r.issues) {
        $issue = Invoke-Jira GET "/rest/api/3/issue/$($i.key)?fields=labels"
        if ($issue.fields.labels -contains "ref-$ref") { return $i.key }
    }
    return $null
}

$claves = @{}
$creados = 0; $actualizados = 0
foreach ($it in $items) {
    $resumen = "$($it.Id) $punto $($it.Titulo)"
    $etiquetas = @("ref-$($it.Id)")
    if ($it.Prioridad) { $etiquetas += "prioridad-$($it.Prioridad)" }
    $descripcion = ConvertTo-Wiki $it.Cuerpo

    if ($DryRun) {
        $padre = if ($it.Padre) { " (padre $($it.Padre))" } else { "" }
        Write-Output ("[{0}] {1}{2} - etiquetas: {3}" -f $it.Tipo, $resumen, $padre, ($etiquetas -join ", "))
        continue
    }

    $campos = @{
        summary     = $resumen
        description = $descripcion
        labels      = $etiquetas
    }
    if ($it.Padre) { $campos.parent = @{ key = $claves[$it.Padre] } }

    $existente = Find-Issue $it.Id
    if ($existente) {
        Invoke-Jira PUT "/rest/api/2/issue/$existente" @{ fields = $campos } | Out-Null
        $claves[$it.Id] = $existente; $actualizados++
        Write-Output "actualizado $existente  $resumen"
    } else {
        $campos.project   = @{ key = $Proyecto }
        $campos.issuetype = @{ name = $it.Tipo }
        $r = Invoke-Jira POST "/rest/api/2/issue" @{ fields = $campos }
        $claves[$it.Id] = $r.key; $creados++
        Write-Output "creado     $($r.key)  $resumen"
    }
}
if ($DryRun) { Write-Output "`nTotal: $($items.Count) items (dry run, no se envio nada)" }
else { Write-Output "`nCreados: $creados  Actualizados: $actualizados" }
