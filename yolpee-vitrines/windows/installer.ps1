# Installation des 1000 modèles Yolpee dans E:\yolpai
# Ce script COPIE uniquement : il ne supprime rien. Un ancien dossier « exemples » est renommé, pas effacé.
$ErrorActionPreference = 'Stop'
$pkg = Split-Path -Parent $PSScriptRoot
$root = if (Test-Path 'E:\yolpai') { 'E:\yolpai' } else { Split-Path -Parent $pkg }
$dest = Join-Path $root 'vitrines'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$log = Join-Path $dest 'installation.log'
function Log($m) { $l = (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + ' ' + $m; Add-Content -Path $log -Value $l -Encoding UTF8; Write-Host $m }

Log "=== Installation Yolpee vitrines ($stamp) ==="
Log "Paquet : $pkg"
Log "Dossier cible : $root"

# 1. Copier l'atelier (serveur + comptes) dans E:\yolpai\vitrines, sans toucher aux comptes déjà créés (dossier data)
if ((Resolve-Path $pkg).Path.TrimEnd('\') -ne (Resolve-Path $dest).Path.TrimEnd('\')) {
  robocopy $pkg $dest /E /XD data node_modules .git /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { Log "ERREUR : la copie vers $dest a échoué (code $LASTEXITCODE)."; Read-Host 'Entrée pour fermer'; exit 1 }
  Log "Atelier copié dans $dest"
}
$static = Join-Path $dest 'static'
if (-not (Test-Path (Join-Path $static 'exemples\index.html'))) {
  if (Get-Command node -ErrorAction SilentlyContinue) {
    Log 'Génération des 1000 pages (une seconde environ)...'
    Push-Location $dest; node scripts\export-static.js static | Out-Null; Pop-Location
  } else { Log 'ERREUR : pages statiques absentes et Node.js introuvable.'; Read-Host 'Entrée pour fermer'; exit 1 }
}

# 2. Trouver le dossier public du site actuel : celui qui contient css\site.css et img\logo.svg
$cands = @(Get-ChildItem -Path $root -Recurse -Depth 5 -Filter 'site.css' -File -ErrorAction SilentlyContinue |
  Where-Object { $_.Directory.Name -eq 'css' -and $_.FullName -notmatch '\\(node_modules|vitrines|\.git)\\' } |
  ForEach-Object { $_.Directory.Parent } |
  Where-Object { Test-Path (Join-Path $_.FullName 'img\logo.svg') })
$withIndex = @($cands | Where-Object { Test-Path (Join-Path $_.FullName 'index.html') })
if ($withIndex.Count -gt 0) { $cands = $withIndex }
$pub = $cands | Sort-Object { $_.FullName.Length } | Select-Object -First 1

if (-not $pub) {
  Log "Dossier public du site introuvable sous $root."
  Log "Les modèles restent disponibles avec demarrer-vitrines.bat (http://localhost:3100/exemples/)."
  Log "Pour les ajouter au site à la main : copier $static\exemples et $static\css\vitrines.css dans le dossier public du site."
  Read-Host 'Entrée pour fermer'; exit 0
}
$pub = $pub.FullName
Log "Site actuel trouvé : $pub"

# 3. Mettre de côté un ancien dossier exemples (renommé, pas supprimé)
$ex = Join-Path $pub 'exemples'
if (Test-Path $ex) {
  Rename-Item -Path $ex -NewName "exemples.avant-$stamp"
  Log "Ancien dossier exemples renommé en exemples.avant-$stamp"
}
$css = Join-Path $pub 'css\vitrines.css'
if (Test-Path $css) { Copy-Item $css "$css.avant-$stamp"; Log "Ancien vitrines.css sauvegardé" }

# 4. Copier les 1000 modèles et la feuille de style du catalogue
robocopy (Join-Path $static 'exemples') $ex /E /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { Log "ERREUR : copie des modèles impossible (code $LASTEXITCODE)."; Read-Host 'Entrée pour fermer'; exit 1 }
Copy-Item (Join-Path $static 'css\vitrines.css') $css -Force
# logo et feuille d'origine : seulement s'ils manquent
foreach ($f in @('css\site.css', 'img\logo.svg', 'img\favicon.svg', 'img\apple-touch-icon.png')) {
  $t = Join-Path $pub $f
  if (-not (Test-Path $t)) { Copy-Item (Join-Path $static "_si-absent\$f") $t; Log "Ajouté (manquait) : $f" }
}
$n = @(Get-ChildItem -Path $ex -Directory).Count
Log "Terminé : $n dossiers de modèles copiés dans $ex"
Log 'Redémarrez le site : les modèles seront sur https://www.yolpee.com/exemples/'
Read-Host 'Entrée pour fermer'
