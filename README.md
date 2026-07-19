# GestorHub — Scaffold React (Vite)

App de gestão de tarefas/agenda para profissionais corporativos, recriado como projeto React padrão a partir do protótipo GestorHub.

## Rodar localmente no VS Code

Pré-requisito: [Node.js](https://nodejs.org) 18+ instalado.

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (geralmente `http://localhost:5173`).

## Build de produção

```bash
npm run build
npm run preview
```

## Estrutura

- `index.html` — HTML raiz.
- `src/main.jsx` — bootstrap do React.
- `src/App.jsx` — app inteiro: header (calendário + configurações), aba Início (Day Pulse + Agenda com botão "Entrar" em reuniões), aba Lembretes (lista + modal de criação/edição), aba Análise (dashboard estilo Power BI).

## Próximos passos sugeridos
- Conectar dados reais: calendário Outlook (Microsoft Graph API), banco de chamados, API do Power BI.
- Trocar `joinUrl` mockado das reuniões pelo link real vindo do Graph/Teams.
- Persistir lembretes em backend (hoje ficam apenas em memória — recarregar a página reseta).
- Extrair componentes (Header, DayPulse, Agenda, TaskModal, Analytics) em arquivos separados conforme o projeto crescer.
