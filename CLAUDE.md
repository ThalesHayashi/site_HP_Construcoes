# HP Construções

Site de apresentação com pedidos de orçamento e painel administrativo. Interface em português de Portugal.

## Comandos

```sh
npm run dev         # servidor local
npm run build       # build para dist/
npm test            # Vitest, uma execução (npm run test:watch para observar)
npm run test:rules  # firestore.rules, no emulador (precisa de Java)
npm run test:hosting # cache e 404 do Hosting, no emulador; exige build antes
npm run test:e2e    # Playwright, no emulador; aceita filtro: npm run test:e2e -- quote
npm run lint        # Biome (npm run lint:fix corrige)
npm run typecheck   # tsc
npm run check       # tudo acima, mais o build
npm run baseline    # mede build, bundle e consultas (docs/BASELINE.md)
```

## Stack

- React 19, Vite 6, npm. CSS puro por componente.
- Firebase: Firestore, Authentication e Hosting. Não há servidor próprio.
- Biome, Vitest + Testing Library + MSW, Playwright, Husky + lint-staged.
- Zod pelo `zod/mini`, TanStack Query só no painel, React Hook Form só no pedido de orçamento. `@hookform/resolvers` está instalado e sem uso.
- Decisão: não usar Tailwind, TanStack Router nem outro backend. Não migre sem perguntar.

O código é TypeScript (`.ts`/`.tsx`) e o `npm run typecheck` verifica-o.

## Estrutura

```text
src/
  App.tsx        rotas, por pathname: /, /admin, /privacidade
  main.tsx       entrada React
  styles.css     tokens de cor e estilos globais
  components/    seções da landing, cada uma com o seu .css
  features/admin/ painel: sessão, pedidos, paginação e expirados
  pages/         entrada do painel e política de privacidade
  lib/           acesso a pedidos, autenticação e Firebase
  schemas/       schemas Zod
  test/          setup do Vitest e do MSW
e2e/             testes Playwright e capturas de referência (Windows)
tests/           testes de firestore.rules e do Hosting
scripts/         emuladores e baseline
firestore.rules  validação e autorização dos dados
```

Schemas Zod ficam em `src/schemas/` e são a fonte de verdade dos tipos. `firestore.rules` não importa Zod: mantenha os dois iguais à mão; `npm run test:rules` acusa divergências.

## Armadilhas

- Zod e Firebase não entram no JS inicial: carregue-os com `import()`. Serviços e estados vêm de `src/lib/quoteConstants.ts`, que não importa Zod.
- Leia pedidos com `getDocsFromServer`. Sem rede, `getDocs` devolve uma lista vazia em vez de um erro.
- Nada é apagado sem confirmação do administrador, nem os pedidos expirados.
- Depois de confirmar o e-mail, o token antigo ainda diz que não está confirmado; `observeSession` renova-o.
- As capturas de `e2e/visual.spec.ts` são do Windows e não correm no CI. Atualize só as que mudaram de propósito.

## Regras inegociáveis

- TypeScript strict, sem `any`.
- Zod em toda entrada de dados nova.
- Nenhum segredo no código. `VITE_*` é público, vai para o bundle.
- Nunca commitar sem lint, typecheck e testes passando. Não use `--no-verify`.
- Mudança no formato dos dados vai sempre com `firestore.rules` e um plano para os documentos existentes.
- Deploy só com pedido explícito.
- Não adicionar dependência nova sem perguntar.

## Preferências

- Responda em português.
- Antes de refatorar mais de 3 arquivos, mostre o plano e espere aprovação.
