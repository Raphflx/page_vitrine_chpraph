# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site for a Networking & Telecommunications student. Vanilla HTML/CSS/JS — no framework, no build step. Open `index.html` directly in a browser to run it.


## Architecture

Single-page site. Key files:
- `index.html` — the only HTML page; all sections live here
- `assets/css/themes.css` — CSS custom properties for every color (both themes)
- `assets/css/style.css` — layout and component styles that consume `themes.css` variables
- `assets/js/main.js` — JavaScript interactions (theme toggle, nav menu, animations…)
- `assets/js/theme-favicon.js` — swaps the favicon to match the theme

No framework. No build step. No dependencies.

## Theme switching

Theme is controlled via a `data-theme` attribute on `<html>` (`light` / `dark`), toggled by `assets/js/main.js` on `#theme-toggle` and persisted in `localStorage` (key `theme`). With no stored value, the OS preference (`prefers-color-scheme`) is used.

An inline `<script>` in `<head>`, right after the CSP meta and before any CSS, sets `data-theme` (and the `js` class used by scroll reveals) to avoid a flash of the wrong theme. The CSP allows it through a `sha256-…` hash: **if you change that inline script, recompute the hash** (`printf '%s' '<script content>' | openssl dgst -sha256 -binary | base64`) and update `script-src`.

```css
/* In themes.css */
:root, [data-theme="light"] { /* light mode variables */ }
[data-theme="dark"] { /* dark mode variables */ }
```

### Favicon

The favicon follows the page theme: `assets/js/theme-favicon.js` watches `data-theme` on `<html>` and swaps `#favicon` between `favicon-light.svg` and `favicon-dark.svg` (site root). `favicon.svg` is the no-JS fallback (follows the OS theme), `favicon.ico` serves old browsers and Safari, `apple-touch-icon.png` the iOS home screen. Keep icon paths relative so `index.html` still works when opened directly.

## Mobile nav menu

Controlled via JS by toggling a CSS class:

```js
const burger = document.getElementById('burger');
const nav = document.getElementById('main-nav');
burger.addEventListener('click', () => nav.classList.toggle('is-open'));
```

## Adding a project

Add a new project block directly in `index.html` inside `#projectsGrid`. No loader script, no JSON files — static HTML is sufficient and preferable for SEO and performance.

```html
<a class="project-item reveal" href="<url>" target="_blank" rel="noopener noreferrer">
  <article class="project">
    <figure class="project-image">
      <img src="assets/img/projects/<slug>.webp" alt="Description du projet" loading="lazy" width="1280" height="720">
    </figure>
    <div class="project-body">
      <h3 class="project-title">Nom du projet</h3>
      <p class="project-description">Description courte.</p>
      <ul class="project-tags" role="list">
        <li class="tag">Tag1</li>
        <li class="tag">Tag2</li>
      </ul>
      <span class="project-link">Ouvrir le projet</span>
    </div>
  </article>
</a>
```

Pages of this site (like `games/socket-jump.html`) open in the same tab: drop `target`/`rel` and make the page link back to `index.html#projets`. External sites keep `target="_blank" rel="noopener noreferrer"`.

Without a link, use `<div class="project-item reveal">` instead of `<a>` and drop the `.project-link` span. Also add the project as a node in the hero topology SVGs (both `.topo-wide` and `.topo-tall`), wrapped in `<a class="topo-link" href="…" tabindex="-1">` (a mouse shortcut; the card stays the keyboard-accessible link).

### Case studies

A project with a case study gets its own page in `projets/<slug>.html` (same `<head>` and header as the other pages, paths prefixed with `../`, its own `canonical`, OG tags and a 1200 × 630 image in `assets/img/og/<slug>.jpg`, plus an entry in `sitemap.xml`). Its card in `index.html` is then an `<article class="project-item project-item--case reveal">` instead of an `<a>`: the title link `.project-main-link` stretches over the whole card (→ case study) and a `.project-link--ext` link sits on top of it (→ live site, new tab). The hero topology node for the project points to the case study.

## Animations / scroll effects

Prefer `IntersectionObserver` for scroll-driven entrance animations — better browser support than `animation-timeline: view()` and easier to control.

```js
const observer = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.classList.add('is-visible');
      observer.unobserve(el.target); // animate once
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
```

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }
  .reveal.is-visible {
    opacity: 1;
    transform: none;
  }
}
```

## SEO files

- `robots.txt` and `sitemap.xml` live at the site root. When a page is added or changes, add/update its `<url>` and `<lastmod>` in `sitemap.xml`.
- Each page declares `<link rel="canonical">` with its `https://chpraph.fr/…` URL (the official host, without `www`).
- Each page has Open Graph tags (`og:*` + `twitter:card`) with absolute URLs. Share images are 1200 × 630 in `assets/img/og/`, in PNG/JPG rather than WebP (not every social network reads WebP).

## 404 page

`404.html` is served by the web server for any unknown URL (`.htaccess`: `ErrorDocument 404 /404.html`, or Plesk's custom error documents). Since it can be served at any depth (`/a/b/c`), it is the only page whose links use root-absolute paths (`/assets/…`, `/#projets`); it does not work when opened directly from disk. It carries `noindex` and is not in the sitemap. `assets/js/not-found.js` shows the requested path in the diagram.

## Code rules

- HTML must be semantic: `<section>`, `<article>`, `<nav>`, `<main>`, `<header>`, `<footer>`
- Mobile-first responsive; breakpoints: 480 px / 768 px / 1200 px
- All images need `alt` text; focus states must be visible
- 2-space indentation
- Images in `.webp` format
- All color values through CSS variables in `themes.css`, never hard-coded
- JS files go in `assets/js/` — one file per concern, loaded with `defer`
- No JS frameworks, no bundler — plain ES modules if needed

## Interaction patterns

| Feature | Approach |
|---|---|
| Dark/light toggle | JS `data-theme` on `<html>` + `localStorage` |
| Mobile nav menu | JS `.classList.toggle('is-open')` |
| Accordion / FAQ | `<details>` / `<summary>` (CSS-native, no JS needed) |
| Tabs | JS + `aria-selected` for accessibility |
| Tooltips | CSS `:hover` / `:focus-visible` + `::after` pseudo-element |
| Smooth scroll | `scroll-behavior: smooth` on `html` |
| Scroll animations | `IntersectionObserver` |

## Validation

- HTML: https://validator.w3.org/
- Accessibility: https://wave.webaim.org/
- CSS: https://jigsaw.w3.org/css-validator/
