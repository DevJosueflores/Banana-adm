# Banana ADM para Windows — programa (.exe)

Programa de verdade para Windows, não é só abrir o painel no navegador e não é script.

## Como baixar o instalador pronto

1. No GitHub, vá em **Actions** → **Build Windows installer** → última execução.
2. Baixe o artefato **BananaADM-Windows-Setup**.
3. Rode o `.exe`, instale e abra o **Banana ADM** pelo menu Iniciar ou pela Área de Trabalho.

O instalador é gerado automaticamente pelo GitHub Actions a cada atualização do projeto.

## Como compilar no seu Windows

```powershell
cd desktop\windows-app
npm install
npm run dist
```

O instalador `.exe` sai em `desktop\windows-app\dist\`.

## O que o programa faz

Abre o painel Banana ADM numa janela própria: criar conta, entrar, recuperar senha, dashboard, clientes, financeiro, relatórios, configurações e suporte — igual à versão web, mas como programa instalado.
