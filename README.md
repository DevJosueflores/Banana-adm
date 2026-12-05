# 🍌 Banana ADM

> **Sua gestão financeira mais simples e eficiente!**
> Controle suas finanças, gerencie clientes e acompanhe seus resultados em um só lugar.

![Banana ADM](https://img.shields.io/badge/Banana%20ADM-painel%20financeiro-FFC800?style=for-the-badge)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-pronto-161616?style=for-the-badge)
![Licença](https://img.shields.io/badge/uso-livre-brightgreen?style=for-the-badge)

## 👀 Prévia do painel

### Página inicial

![Página inicial do Banana ADM](assets/preview-landing.jpg)

### Dashboard

![Dashboard do Banana ADM](assets/preview-dashboard.jpg)

## ✨ O que o painel faz

| Recurso | Descrição |
|---|---|
| 👥 Clientes | Cadastro com nome, telefone, e-mail e CPF/CNPJ |
| 💰 Entradas | Lançar cobranças com valor, vencimento e forma de pagamento |
| 💸 Saídas | Registrar despesas |
| 🧾 Quem deve | Lista de devedores, vencidos e pendentes |
| ✅ Quem pagou | Baixa com data e forma de pagamento |
| 📊 Totais automáticos | Saldo, entradas, saídas e a receber atualizando sozinhos |
| 📈 Relatórios | Movimentação dos últimos 30 dias |

## 📱 Versão mobile

A versão mobile do Banana ADM está na pasta [`mobile/`](mobile/index.html), com navegação inferior, botão “+” e folhas inferiores, pensada pro celular.

- Abrir no navegador: [`mobile/index.html`](mobile/index.html)
- No GitHub Pages: `https://DevJosueflores.github.io/Banana-adm/mobile/`
- Mesma conta de demonstração: `demo@bananaadm.com` / `banana123`
- Estrutura separada por pastas: `mobile/css/style.css`, `mobile/js/app.js` e `mobile/index.html` — veja [`mobile/README.md`](mobile/README.md)
- **iPhone e Android:** é a mesma versão mobile para os dois. No iPhone, abra no Safari → Compartilhar → Adicionar à Tela de Início. No Android, abra no Chrome → menu → Adicionar à tela inicial.

## 💻 Baixar e instalar no computador

Veja a pasta [`desktop/`](desktop/README.md): instalador para **Windows** (`install-windows.ps1`, cria atalho na Área de Trabalho) e instalador para **Linux via terminal** (`bash install-linux.sh`, cria atalho no menu do sistema).

A página inicial da versão mobile já mostra uma prévia do painel, com os valores da conta demo.

## 🚀 Como abrir

Abra `index.html` no navegador, ou publique o repositório no GitHub Pages.

O painel é uma página única (`index.html` / `banana-adm.html`). Não precisa de servidor nem de instalação.

## 🌐 GitHub Pages

1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Branch: `main`, pasta: `/ (root)`.
4. Salve. O site fica em `https://DevJosueflores.github.io/Banana-adm/`.

## 🔗 Domínio próprio (provisório ou definitivo)

1. Em **Settings → Pages → Custom domain**, digite o seu domínio e salve.
2. No provedor do domínio, crie os registros DNS indicados pelo GitHub Pages (geralmente 4 registros `A` e/ou um `CNAME` para `DevJosueflores.github.io`).
3. Aguarde a propagação do DNS e a emissão do certificado HTTPS pelo GitHub.

## 🔑 Conta de demonstração

- E-mail: `demo@bananaadm.com`
- Senha: `banana123`

Qualquer visitante pode criar a própria conta com nome, e-mail e senha, fazer login e recuperar a senha por código de 6 dígitos.

## ⚠️ Importante

Nesta versão pública, os dados ficam apenas na sessão do navegador de cada visitante. Não persistem ao fechar a página nem sincronizam entre aparelhos, e o código de recuperação aparece na própria tela, não vai por e-mail. Um banco central compartilhado precisaria da versão com servidor.
