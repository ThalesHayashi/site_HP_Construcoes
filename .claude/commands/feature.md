---
description: Planeja uma feature, delega front e back e só então implementa
argument-hint: "<descrição da feature>"
---

Feature: $ARGUMENTS

Se a descrição estiver vazia, peça-a e pare.

1. **Planejar.** Leia o código afetado, sem editar nada. Apresente um plano curto: comportamento esperado, contrato de dados (schema Zod e `firestore.rules`), arquivos afetados, divisão entre front e back, testes e riscos. Espere minha aprovação.
2. **Contrato.** Depois de aprovado, defina primeiro o schema Zod em `src/schemas/`, que os dois lados usam.
3. **Delegar.** Passe a parte de dados ao agente `backend-api` e a de interface ao `frontend-react`, cada um com o contrato, os arquivos que lhe cabem e o critério de pronto. Rode em paralelo só se não tocarem os mesmos arquivos. Se a feature só tem um lado, use só um agente.
4. **Testar.** Use o agente `test-engineer` para cobrir o comportamento novo.
5. **Verificar.** Rode `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`.
6. **Revisar.** Use o agente `code-reviewer` no diff e corrija os achados críticos e importantes.

Termine com o que mudou, o resultado das verificações e o que ficou pendente. Não faça commit nem deploy sem eu pedir.
