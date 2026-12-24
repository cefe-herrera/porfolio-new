# Portfolio — Cefe Herrera

Next.js 16 (App Router) · TypeScript · Tailwind 4 · GSAP + ScrollTrigger · Lenis.

```bash
npm run dev     # desarrollo
npm run build   # build de producción
npm start       # servir el build
```

## Editar contenido

| Qué | Dónde |
| --- | --- |
| Nombre, rol, enlaces de contacto, créditos de fotos | `src/content/site.ts` (`site`, `contact`) |
| Relato de la home: presentación, qué hago y disponibilidad, curiosidades, frase de proyectos, cierre | `src/content/site.ts` (`story`) |
| Proyectos y casos de estudio | `src/content/projects.ts` |
| Experiencia profesional | `src/content/experience.ts` |
| Textos de interfaz (botones, menú, etiquetas), en los dos idiomas | `src/content/ui.ts` |
| Traducción al inglés del contenido | `src/content/en.ts` |

- Los campos vacíos (`""`, `[]`) se ocultan: `period`, `metrics`, `results`, `cover`, `gallery`, `links`.
- `results` y `metrics` son solo para datos **verificados**.
- Los textos marcados `// BORRADOR` en `projects.ts` hay que revisarlos antes de publicar.
- Para reemplazar la composición gráfica de un proyecto por una captura, subí la imagen a `public/images/` y completá `cover: { src, alt, width, height }`.
- Un enlace de contacto con `href: ""` no se muestra.
- `story.curiosity.photo` es para una fotografía **propia**: subila a `public/images/` y completá `{ src, alt, width, height, caption }`. Mientras esté vacío, la sección se compone solo con texto.
- En cada proyecto, `scope` marca qué capas hiciste (Producto, Interfaz, Integraciones, Backend, Despliegue) y `results` es "qué quedó funcionando". Los dos se ocultan si están vacíos.

## Idiomas

Una sola página por contenido: el botón EN/ES del encabezado cambia el texto en el lugar, sin navegar. La elección se guarda en el navegador (`localStorage`).

- `useContent()` (`src/lib/lang.ts`) devuelve todo el contenido en el idioma activo. Los componentes que muestran texto son componentes cliente.
- El HTML del servidor sale en español. Los buscadores y las vistas previas de enlaces ven esa versión.
- Al cambiar un texto en español hay que actualizar `src/content/en.ts`. Si se agrega un proyecto, experiencia o cliente sin traducir, el build falla.
- En las listas, usar claves que no dependan del idioma (índice, slug): así el cambio no desmonta elementos animados.

## Imágenes

Las originales están en `assets-src/`. `node scripts/process-images.mjs` regenera el retrato tramado y las fotos monocromas en `public/images/`. Las fotos de Salta son CC BY-SA (créditos en el pie de página).

Las láminas del relato (Cajal, Doré, ENIAC; dominio público) se regeneran con `node scripts/process-story-images.mjs`. Cada frase de `story.curiosity.body` tiene su `plate` (imagen) y su `glyph` (animación). El stack se edita en `stack` (`src/content/site.ts`).

`public/images/globo-inicial.webp` es el primer cuadro del globo de la portada: se ve mientras carga el JavaScript. Si cambia el dibujo o la pose inicial en `HeroFigure.tsx`, hay que volver a exportarlo desde el canvas (640 × 640).

`src/app/opengraph-image.png` (1200 × 630) es la vista previa al compartir el enlace; su descripción está en `opengraph-image.alt.txt`.

## Secciones de la home

El orden y el tipo de scroll de cada sección están en `src/components/home/sections.ts`; `src/components/pages/HomePage.tsx` solo recorre esa lista. Los comportamientos reutilizables viven en `src/components/scroll/`.

| Sección | Archivo | Scroll | Módulo |
| --- | --- | --- | --- |
| Presentación / De dónde vengo | `Hero.tsx` | Fijado con cambio de estado | propio |
| Proyectos | `ProjectsGallery.tsx` | Título letra por letra + portadas que se arman en píxeles | `scroll/RiseLetters` + `scroll/PixelReveal` |
| Cómo trabajo | `Process.tsx` | Fijado: un ovillo se desenreda y ordena la lista | `lib/thread.ts` |
| Experiencia | `Experience.tsx` | Foto en estratos que encajan + riel de progreso | `scroll/Strata` + `scroll/ProgressRail` |
| Stack | `Stack.tsx` | Columna pegajosa + lista que se enciende | CSS sticky + `scroll/TextFill` |
| Lo que me da curiosidad | `Curiosity.tsx` | Fijado: cada tema reemplaza al anterior | propio |
| Contacto | `Contact.tsx` | La foto de Salta se arma en píxeles | `scroll/PixelReveal` |

## Tipografía

Una sola familia: Rajdhani (`src/app/layout.tsx`), pesos 400 (títulos), 500 (texto y etiquetas) y 600 (énfasis). Los roles `font-sans`, `font-display` y `font-mono` de `globals.css` apuntan a la misma.

## Movimiento

- Las animaciones pequeñas en bucle (`.motif`, en `src/components/Glyph.tsx`) solo corren mientras están en pantalla y quedan quietas con movimiento reducido.

- Piezas animadas (componentes cliente): `src/components/home/Hero.tsx`, `src/components/motion/*`, `src/components/scroll/*`.
- Al abrir un proyecto desde su fila, la portada viaja hasta su lugar en el caso (`cover` en `<TransitionLink>`, `data-case-cover` en el destino). Los demás enlaces usan las franjas. Los bloques con `data-route-intro` entran en cadena al llegar.
- Con `prefers-reduced-motion: reduce`: sin pins, sin Lenis, imágenes enteras desde el principio y navegación inmediata.
- La transición entre rutas intercepta `onNavigate` de `<Link>`: los enlaces siguen siendo `<a href>` reales (pestaña nueva, historial y URL directa funcionan). Atrás y Adelante no muestran la transición.
