# Métricas

Línea base para comparar entregas. Se actualiza en cada release y no se rellena a ojo: los datos salen de la API de GitHub el día que se anota.

## Línea base

**Fecha:** 2026-12-10 · **Tag publicado:** `v0.3.0`

| Métrica | Valor |
|---|---:|
| Estrellas | 3 |
| Forks | 1 |
| Issues abiertos | 13 |
| Issues cerrados | 8 |
| Contribuidores | 3 |

## Cómo se actualiza

```bash
gh api repos/iagorobo24-hub/awesome-tia-portal --jq '"stars=\(.stargazers_count) forks=\(.forks_count)"'
gh api "repos/iagorobo24-hub/awesome-tia-portal/issues?state=open&per_page=100" --jq 'length'
gh api "repos/iagorobo24-hub/awesome-tia-portal/issues?state=closed&per_page=100" --jq 'length'
gh api "repos/iagorobo24-hub/awesome-tia-portal/contributors?per_page=100" --jq 'length'
```

Notas para leer la tabla:

- Los issues cuentan también las pull requests: GitHub las trata como issues.
- Las estrellas y los forks miden visibilidad, no calidad ni uso real. No se usan para decidir qué se publica.
- Si un número baja (por ejemplo, issues cerrados por duplicado), se anota igual: la serie importa más que el valor.
