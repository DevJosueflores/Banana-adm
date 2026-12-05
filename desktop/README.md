# Banana ADM — Baixar e instalar

O Banana ADM é um painel web. Ele roda no navegador, sem servidor, e pode ser instalado como programa no computador ou adicionado à tela inicial do celular.

## 📱 Celular — iPhone e Android

É a **mesma versão mobile** para os dois, não são dois aplicativos diferentes.

- **iPhone (iOS):** abra `mobile/index.html` no Safari e toque em Compartilhar → **Adicionar à Tela de Início**.
- **Android:** abra `mobile/index.html` no Chrome e toque no menu → **Adicionar à tela inicial** / **Instalar app**.

A versão mobile está na pasta [`mobile/`](../mobile/index.html), com `css/style.css` e `js/app.js` separados.

## 💻 Windows — baixar e instalar

1. Baixe o repositório ou rode o instalador:
   - Arquivo: [`install-windows.ps1`](install-windows.ps1)
   - Clique com o botão direito → **Executar com o PowerShell**.
2. Ele baixa o painel para a pasta `BananaADM` do usuário e cria o atalho **Banana ADM** na Área de Trabalho.
3. Abra pelo atalho ou abra `index.html` no navegador.

Sem instalador, também funciona: baixe `index.html` e abra no navegador.

## 🐧 Linux — instalar via terminal

```bash
bash install-linux.sh
```

O script baixa o painel para `~/.local/share/banana-adm` e cria o atalho **Banana ADM** no menu do sistema. Depois é só abrir pelo menu, ou abrir `~/.local/share/banana-adm/index.html` no navegador.

Versão mobile no Linux: `~/.local/share/banana-adm/mobile/index.html`

## Conta de demonstração

- E-mail: `demo@bananaadm.com`
- Senha: `banana123`
