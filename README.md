# HP Construções

Site de apresentação e pedidos de orçamento, construído com React, Vite e Firebase.

## Requisitos

- Node.js e npm
- Java 21, para os emuladores usados nos testes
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

## Testes

`npm run check` corre tudo: lint, tipos, testes unitários, build, Hosting, regras do Firestore e testes de navegador. Os três últimos usam emuladores locais e nunca o projeto real. Na primeira vez, instale o navegador com `npx playwright install chromium`.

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
- A configuração atual usa Authentication e Firestore, sem Cloud Functions. O painel avisa quando há pedidos com o prazo de conservação terminado e só os apaga depois de confirmação; notificações automáticas por e-mail não estão configuradas.

## Estrutura

```text
src/
  components/      Secções da página e formulário de orçamento
  features/admin/  Painel: sessão, lista de pedidos e expirados
  lib/             Inicialização e operações Firebase
  pages/           Entrada do painel e política de privacidade
  schemas/         Validação dos pedidos
  App.tsx          Rotas da aplicação
  main.tsx         Entrada React
public/            Assets estáticos copiados para o build
e2e/, tests/       Testes de navegador, das regras e do Hosting
```

Não versionar `.env.local` nem ficheiros locais de segredos.
