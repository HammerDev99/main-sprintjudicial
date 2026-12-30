# Sprint Judicial — Roadmap

> Última actualización: 2026-12-30

## Visión

Mantener sprintjudicial.com como espacio personal y académico: software libre, mentoría abierta, docencia y escritos sobre automatización de trámites judiciales. El sitio no ofrece servicios comerciales ni recibe pagos.

## Fases completadas

| Fase | Resultado | Fecha | Referencia |
|------|-----------|-------|------------|
| Landing v2 | Separación CSS/JS, BEM, accesibilidad, SEO, headers de seguridad nginx | 2026-03-10 | SPEC-001 (superada), PLAN-005 |
| Reposicionamiento académico | Contenido reescrito como espacio personal; reglas de contenido verificadas por tests | 2026-10-09 | SPEC-004, PLAN-006 |
| Estructura visual y dinamismo | Secciones en bloques con tarjetas, banda de reconocimientos, hero con frase rotativa pausable, microinteracciones | 2026-10-09 | SPEC-005, PLAN-007, RES-003 |
| Imagen social y linters | `src/og-image.png` (1200x630) con `summary_large_image`; ESLint y stylelint sin hallazgos; frase «a título personal» retirada de la política de privacidad y vetada por test | 2026-12-30 | `agent_docs/seo.md`, `agent_docs/verification_metrics.md` |

## Próximos pasos

| Tarea | Estado | Nota |
|-------|--------|------|
| Agregar Relevo y HabeasSafe a Herramientas | En espera | Revisados el 2026-12-30: siguen privados y todavía no cumplen las condiciones (repo público, licencia, sin datos laborales ni afirmaciones sin fuente). Entran cuando su repo público esté listo |
| PrismaRPA | En espera | En desarrollo; piloto sujeto a autorización institucional. No se publica por ahora |
| Limpiar los otros repos y sitios | Pendiente | Revisión hecha el 2026-12-30 (links, portfolio, hammerdev99.github.io, justicia-sana, gexcom-docs-site y relevo-docs-site). Las correcciones se hacen en cada repo; el detalle se lleva fuera de este repositorio |
| Evaluar si la portada necesita fotografías | Pendiente | Decidir cuando el portafolio con fotos esté desplegado, para comparar ambos sitios |
| Elevación de las tarjetas al pasar el cursor | Opcional | La regla `.reveal--stagger.reveal--visible > *` de `animations.css` anula el `transform` del `:hover` en las tarjetas escalonadas (anterior a esta fecha) |

## Métricas actuales

| Métrica | Valor |
|---------|-------|
| Tests (`npm test`) | 289 passed, 0 failed (9 archivos) |
| Linters | ESLint y stylelint: 0 hallazgos; html-validate: solo `no-redundant-role` (intencional) |
| Secciones de la portada | Hero, Qué hago, Herramientas (con Reconocimientos), Mentoría abierta, Docencia y conferencias, Escritos, Pie |
| Herramientas publicadas | 3 (AgilEx, TYBABot, DisciplinaJudicialAI), licencia MIT |
| Dependencias en producción | 0 |

## Histórico

Las fases comerciales anteriores (servicios nuevos, plataforma, migración a framework) quedaron fuera del alcance con SPEC-004. Su contexto sigue en SPEC-002, SPEC-003, RES-001 y RES-002.
