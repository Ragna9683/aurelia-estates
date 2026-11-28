# Aurelia Estates

[Open the live site](https://ragna9683.github.io/aurelia-estates/)

A React and TypeScript rental collection with four residence concepts and a dedicated walkthrough for the Courtyard Residence. The other homes are labelled concept previews. The Courtyard film uses all 29 original photographs in 19 scroll-driven frames. Portraits are paired where their proportions work together, and photographs retain their full frame at rest in the walkthrough.

## Run locally

```sh
npm ci
npm run dev
```

To serve a compiled build, run `npm run build` followed by `npm run preview`.

## GitHub Pages

GitHub Actions builds and publishes the site on pushes to `main`. To preview that build locally, run `npm run build:pages` followed by `npm run preview -- --mode pages` and open the `/aurelia-estates/` path.

## Walkthrough

Select the Courtyard Residence from the collection to open its own page. Scroll through the entrance and interior film or use the arrow controls and chapter selector. Use **←** and **→** to step through frames with the keyboard. The **+** controls open notes about an interior detail. The details button opens a list of the same notes. Press **D** and click a photograph to log its percentage coordinates for editing in `src/data/filmDetails.ts`.

After the tour, **A slower kind of stay** presents three moments around the courtyard, pool and terrace. The brand drawing plays on entry and during section navigation. The introduction and scroll animations respect the operating system’s reduced-motion setting.

The rental application saves locally in the browser. Aurelia Estates is a concept listing, and the rates and submission destination have yet to be supplied.

Photography © Pol Viladoms. [Mediterranean House by Dom Arquitectura](https://www.archdaily.com/1148800/mediterranean-house-dom-arquitectura).
