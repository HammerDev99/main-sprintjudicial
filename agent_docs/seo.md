# SEO y Meta Tags — Sprint Judicial

Estado de `index.html` al 2026-12-30. El sitio es un espacio personal y académico; el SEO describe a la persona y su trabajo, no una oferta de servicios. `tests/test-seo.js` verifica lo esencial de esta guía.

## `<head>`

### Básicos
- `lang="es"`, `charset` UTF-8, `viewport`.
- Título: `Daniel Arbeláez Álvarez | Sprint Judicial` (41 caracteres).
- Descripción: "Enseño y documento cómo automatizar trámites judiciales con software libre: herramientas de código abierto, mentoría abierta y docencia sobre IA en la justicia." (unos 160 caracteres).
- `<link rel="canonical" href="https://sprintjudicial.com/">`.
- Favicons: `/favicon.ico` y `/favicon.svg`.
- RSS: `<link rel="alternate" type="application/rss+xml">` hacia `https://blog.sprintjudicial.com/index.xml`.

En el HTML los caracteres acentuados van como entidades (`&aacute;`).

### Open Graph
`og:title`, `og:description` (igual que la meta description), `og:url`, `og:type=website`, `og:locale=es_CO`, `og:site_name=Sprint Judicial`, y la imagen social: `og:image` (`https://sprintjudicial.com/src/og-image.png`), `og:image:type`, `og:image:width=1200`, `og:image:height=630` y `og:image:alt`.

### Twitter
`twitter:card=summary_large_image`, con `twitter:title`, `twitter:description`, `twitter:image` (la misma imagen) y `twitter:image:alt`.

### Imagen social
`src/og-image.png` (1200x630, menos de 300 KB) se genera desde la plantilla `docs/others/og-image.html`, que no se sirve en producción. Repite el texto del hero con la identidad del sitio; no lleva fotos ni logos de terceros. Para regenerarla tras cambiar el texto del hero:

```bash
chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=8000 \
  --screenshot=src/og-image.png docs/others/og-image.html
```

nginx sirve los PNG con caché de 30 días (`immutable`) y las redes guardan su propia copia: si la imagen cambia, versionar la URL (`og-image.png?v=AAAAMMDD`, ajustando `OG_IMAGE_URL` en `test-seo.js` y la captura de `test-links.js`) y volver a inspeccionar la página en el Post Inspector de LinkedIn. `test-seo.js` verifica URL, medidas y peso; `test-links.js`, que el archivo esté en uso.

### Schema.org (JSON-LD)
Un solo `<script type="application/ld+json">` con `@graph`:

- **Person** (`@id` `https://sprintjudicial.com/#autor`): nombre, `jobTitle` "Ingeniero de software", `url`, `knowsAbout` (informática jurídica, automatización de trámites judiciales, gobernanza de IA en la justicia), `award` (JusticIALab 2024, equipo Marduk) y `sameAs` (LinkedIn, GitHub, Google Scholar, blog y portafolio).
- **WebSite** (`@id` `.../#sitio`): nombre, `url`, `inLanguage` `es-CO`, `author` apuntando a la Person y `license` CC BY 4.0.

No se usan `ProfessionalService`, `FAQPage`, `telephone` ni `address`: el sitio no ofrece servicios comerciales ni publica datos de contacto personal. Los acentos van como escapes JSON (`á`).

## Archivos públicos

| Archivo | Contenido |
|---------|-----------|
| `robots.txt` | `Allow: /` y enlace al sitemap |
| `sitemap.xml` | Dos URL (`https://sprintjudicial.com/` y `/privacidad/`); `lastmod` de ambas 2026-12-30 |
| `llms.txt` | Resumen para modelos de lenguaje: herramientas MIT, mentoría abierta, docencia, escritos, nota de transparencia y licencia CC BY 4.0 |
| `humans.txt` | Autoría, estándares y licencia de contenidos |
| `security.txt` y `.well-known/` | Contacto de seguridad |

`llms.txt`, `humans.txt` y `README.md` están sujetos a las mismas reglas de contenido que la página (`test-compliance.js`). Actualizar `lastmod` del sitemap cuando cambie el contenido de la portada.

## Estructura de contenido

- Un solo `h1` (el título del hero, con texto completo para lectores de pantalla), `h2` por sección y `h3` por tarjeta o bloque.
- Alt descriptivo en el logo de AgilEx; iconos decorativos con `aria-hidden`.
- Enlaces externos con `rel="noopener noreferrer"`.
- Los datos de herramientas (licencia, versión, fechas) deben coincidir con los repositorios; no se publican cifras de uso sin fuente.

## Checklist

- [x] Título único y descriptivo
- [x] Meta description
- [x] Canonical
- [x] Open Graph y Twitter `summary_large_image`
- [x] JSON-LD `@graph` Person + WebSite
- [x] Un solo `h1` y jerarquía correcta
- [x] `robots.txt`, `sitemap.xml`, `llms.txt`
- [x] HTTPS con HSTS (nginx)
- [x] `src/og-image.png` (1200x630) y `summary_large_image` (2026-12-30)
- [ ] Medir Lighthouse (ver `verification_metrics.md`)

## Verificación

```bash
npm run test:seo
npx html-validate index.html
```

Validar el JSON-LD con el validador de datos estructurados de Schema.org tras cada cambio.
