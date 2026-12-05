#!/usr/bin/env bash
# Banana ADM — instalador para Linux
# Uso: bash install-linux.sh
# O que ele faz: baixa o painel, instala em ~/.local/share/banana-adm
# e cria um atalho no menu do sistema (Banana ADM).
set -e
REPO="DevJosueflores/Banana-adm"
BRANCH="main"
DEST="$HOME/.local/share/banana-adm"
APPS_DIR="$HOME/.local/share/applications"

echo "🍌 Instalando o Banana ADM no Linux..."

mkdir -p "$DEST" "$APPS_DIR"

# Baixa os arquivos do painel (desktop + mobile)
for f in index.html banana-adm.html; do
  curl -fsSL "https://raw.githubusercontent.com/$REPO/$BRANCH/$f" -o "$DEST/$f"
done
mkdir -p "$DEST/mobile" "$DEST/mobile/css" "$DEST/mobile/js"
for f in mobile/index.html mobile/banana-adm-mobile.html mobile/css/style.css mobile/js/app.js; do
  curl -fsSL "https://raw.githubusercontent.com/$REPO/$BRANCH/$f" -o "$DEST/$f"
done

# Atalho no menu
cat > "$APPS_DIR/banana-adm.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Banana ADM
Comment=Painel de gestão financeira — clientes, entradas e saídas
Exec=xdg-open $HOME/.local/share/banana-adm/index.html
Icon=utilities-terminal
Terminal=false
Categories=Office;Finance;
EOF

# Atualiza o banco de atalhos, se disponível
update-desktop-database "$APPS_DIR" 2>/dev/null || true

echo ""
echo "✅ Banana ADM instalado em $DEST"
echo "   Abra pelo menu do sistema (Banana ADM)"
echo "   ou abra o arquivo $DEST/index.html no navegador."
echo "   Versão mobile: $DEST/mobile/index.html"
