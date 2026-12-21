# dennismai.dev

My personal website: home, about me, and contact. My client work lives at my business,
[Mai Digital Services](https://maidigital.dev).

Built with [Astro](https://astro.build), Sass and a lot of [GSAP](https://gsap.com) animations.
Netlify builds and deploys it from `master` (see `netlify.toml`).

## Develop

```sh
npm install
npm run dev       # dev server
npm run build     # static site in dist/
npm run preview   # serve dist/
npm run check     # type-check .astro files
```

## Layout

- `src/pages/`: one `.astro` file per page; pages keep their old `/about.html` style URLs.
- `src/layouts/Base.astro`: the shared `<head>`, header and footer.
- `src/components/`: header, footer, the hero cube and the cat-facts box.
- `src/scripts/`: the animations and small interactions, loaded from each page's `<script>`.
- `src/styles/`: one Sass entry file per page, plus shared partials.
- `src/images/`: SVGs inlined into the HTML. `public/imgs/`: photos, favicons and the CV, served as is.

The old blog, projects page and the webpack setup live in git history (before the Astro migration).
