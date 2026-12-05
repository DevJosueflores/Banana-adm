# Banana ADM — instalador para Windows (PowerShell)
# Uso: clique com o botão direito > Executar com o PowerShell
# O que ele faz: baixa o painel para a pasta do usuário
# e cria um atalho na Área de Trabalho (Banana ADM).
$Repo = "DevJosueflores/Banana-adm"
$Branch = "main"
$Dest = Join-Path $env:USERPROFILE "BananaADM"

Write-Host "🍌 Instalando o Banana ADM no Windows..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Dest "mobile\css") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Dest "mobile\js") | Out-Null

$Files = @(
  "index.html",
  "banana-adm.html",
  "mobile/index.html",
  "mobile/banana-adm-mobile.html",
  "mobile/css/style.css",
  "mobile/js/app.js"
)

foreach ($f in $Files) {
  $Url = "https://raw.githubusercontent.com/$Repo/$Branch/$f"
  $Out = Join-Path $Dest $f
  Invoke-WebRequest -Uri $Url -OutFile $Out -UseBasicParsing
  Write-Host "  baixado: $f" -ForegroundColor Green
}

# Atalho na Área de Trabalho
$Wsh = New-Object -ComObject WScript.Shell
$Shortcut = $Wsh.CreateShortcut((Join-Path ([Environment]::GetFolderPath("Desktop")) "Banana ADM.lnk"))
$Shortcut.TargetPath = Join-Path $Dest "index.html"
$Shortcut.Description = "Banana ADM — painel de gestão financeira"
$Shortcut.Save()

Write-Host ""
Write-Host "✅ Banana ADM instalado em $Dest" -ForegroundColor Green
Write-Host "   Abra pelo atalho 'Banana ADM' na Área de Trabalho"
Write-Host "   ou abra o arquivo $Dest\index.html no navegador."
Write-Host "   Versão mobile: $Dest\mobile\index.html"
