# HP Construções

Site de apresentação e pedidos de orçamento, construído com React, Vite e Firebase.

## Requisitos

- Node.js e npm
- Firebase CLI autenticada numa conta com acesso ao projeto

## Desenvolvimento

Crie o `.env.local` na raiz com a configuração da aplicação Web Firebase:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
VITE_ADMIN_EMAIL=
```

Instale as dependências e inicie o servidor local:

```sh
npm install
npm run dev
```

## Build e publicação

```sh
npm run build
firebase deploy --only hosting
```

O Firebase Hosting publica a pasta `dist`, gerada pelo build. Para publicar as regras do Firestore ou a configuração de Authentication:

```sh
firebase deploy --only firestore:rules
firebase deploy --only auth
```

## Firebase

- O formulário cria pedidos na coleção `quoteRequests`.
- As regras em `firestore.rules` permitem a criação de pedidos validados e reservam leitura, atualização e exclusão para o administrador verificado.
- `VITE_ADMIN_EMAIL` e o e-mail autorizado em `firestore.rules` devem corresponder.
- A conta de administrador é criada na consola do Firebase (Authentication, Users). No primeiro início de sessão o painel envia o e-mail de confirmação. Mantenha o registo público desativado.
- O painel está em `/admin`; a política de privacidade está em `/privacidade`.
- A configuração atual usa Authentication e Firestore, sem Cloud Functions. A limpeza de pedidos expirados ocorre quando o painel administrativo é aberto; notificações automáticas por e-mail não estão configuradas.

## Estrutura

```text
src/
  components/  Secções e componentes reutilizáveis
  lib/         Inicialização e operações Firebase
  pages/       Painel administrativo e política de privacidade
  App.tsx      Rotas da aplicação
  main.tsx     Entrada React
public/        Assets estáticos copiados para o build
```

Não versionar `.env.local` nem ficheiros locais de segredos.
