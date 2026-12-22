# Baseline do rebuild

"Antes" é o código anterior ao rebuild; "Depois", o final da branch `rebuild`. Medidas de 22 de dezembro de 2026. Repita com `npm run baseline`.

| Medida | Antes | Depois |
|---|---|---|
| Build, mediana de 5 | 2,5 s | 2,6 s |
| JS inicial | 243 504 B (75 455 B gzip) | 287 017 B (91 352 B gzip) |
| CSS inicial | 19 637 B (4 667 B gzip) | 22 474 B (5 098 B gzip) |
| JS do painel | 6 808 B (2 582 B gzip) | 53 869 B (16 471 B gzip) |
| JS do Firebase, sob demanda | 733 976 B (185 745 B gzip) | 735 862 B (186 567 B gzip) |
| JS da validação, sob demanda | não existia | 23 619 B (8 063 B gzip) |
| Logo | 918 874 B | 36 142 B |
| Lista de 100 pedidos | 36 ms | 34 ms |
| Procura de expirados | 31 ms | 32 ms |

O JS inicial cresceu por causa do React Hook Form e o do painel por causa do TanStack Query. Numa primeira visita, a logo mais leve compensa com folga.

As consultas são medidas no emulador local, com 500 pedidos, e não representam a produção. O tempo de build e o das consultas variam com a máquina: só compare medidas feitas na mesma, e desconfie de diferenças pequenas.
