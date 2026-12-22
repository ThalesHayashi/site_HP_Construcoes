# Baseline do rebuild

Medida em 22 de dezembro de 2026, antes de alterar o código de produção. Repita com `npm run baseline`.

| Medida | Antes | Depois |
|---|---|---|
| Build, mediana de 5 | 2,5 s | |
| JS inicial | 243 504 B (75 455 B gzip) | |
| CSS inicial | 19 637 B (4 667 B gzip) | |
| JS do painel | 6 808 B (2 582 B gzip) | |
| JS do Firebase, sob demanda | 733 976 B (185 745 B gzip) | |
| Logo | 918 874 B | |
| Lista de 100 pedidos | 36 ms | |
| Procura de expirados | 31 ms | |

As consultas são medidas no emulador local, com 500 pedidos, e não representam a produção. O tempo de build e o das consultas variam com a máquina: só compare medidas feitas na mesma, e desconfie de diferenças pequenas.
